// backend/src/api/v1/services/transaction.service.js
import Transaction from "../../../models/transaction.model.js";
import TransactionHistory from "../../../models/transactionHistory.model.js";
import Group from "../../../models/group.model.js";
import { recalculateBalances } from "../../../utils/recalculateBalances.js";
import { BadRequestError } from "../../../errors/bad-request.error.js";
import { NotFoundError } from "../../../errors/not-found.error.js";
import { UnauthorizedError } from "../../../errors/unauthorized.error.js";

const createHistory = async (transaction, action, modifiedBy, note = "") => {
  await TransactionHistory.create({
    transaction: transaction._id,
    modifiedBy,
    action,
    snapshot: transaction.toObject(),
    note,
  });
};

const validateUsersInGroup = async (group, userIds) => {
  const memberIds = group.members.map((m) => m.user.toString());
  for (const id of userIds) {
    if (!memberIds.includes(id.toString())) {
      throw new BadRequestError(`User ${id} is not in this group`);
    }
  }
};

export const createTransaction = async (groupId, userId, data) => {
  const group = await Group.findOne({
    _id: groupId,
    "members.user": userId,
    isActive: true,
  });
  if (!group)
    throw new NotFoundError("Group not found or you are not a member");

  const { description, category, totalAmount, paidBy, splits, date } = data;

  // Validate paidBy and split users are in group
  const allUserIds = [paidBy, ...splits.map((s) => s.user)];
  await validateUsersInGroup(group, allUserIds);

  // FIXED: Additional validation for SETTLEMENT
  if (category === "SETTLEMENT") {
    if (splits.length !== 1) {
      throw new BadRequestError("Settlement must have exactly one split");
    }
    if (splits[0].user.toString() === paidBy.toString()) {
      throw new BadRequestError("Cannot settle with yourself");
    }
  }

  const transaction = await Transaction.create({
    group: groupId,
    description,
    category,
    totalAmount,
    paidBy,
    splits,
    date: date ? new Date(date) : undefined,
  });

  await createHistory(transaction, "CREATED", userId);

  const balances = await recalculateBalances(groupId);

  return {
    transaction: await transaction.populate(
      "paidBy splits.user",
      "name email avatar",
    ),
    balances,
  };
};

export const getTransactions = async (
  groupId,
  userId,
  page = 1,
  limit = 20,
) => {
  const group = await Group.findOne({
    _id: groupId,
    "members.user": userId,
    isActive: true,
  });
  if (!group) throw new NotFoundError("Group not found or access denied");

  // FIXED: Ensure page and limit are positive integers
  const validPage = Math.max(1, parseInt(page) || 1);
  const validLimit = Math.max(1, Math.min(100, parseInt(limit) || 20)); // Cap at 100

  const skip = (validPage - 1) * validLimit;

  const transactions = await Transaction.find({
    group: groupId,
    isDeleted: false,
  })
    .sort({ date: -1, createdAt: -1 })
    .skip(skip)
    .limit(validLimit)
    .populate("paidBy", "name email avatar")
    .populate("splits.user", "name email avatar");

  const total = await Transaction.countDocuments({
    group: groupId,
    isDeleted: false,
  });

  const totalPages = Math.ceil(total / validLimit);

  return {
    transactions,
    total,
    page: validPage,
    limit: validLimit,
    pages: totalPages,
    hasNext: validPage < totalPages,
    hasPrev: validPage > 1,
  };
};

export const getTransactionById = async (groupId, transactionId, userId) => {
  const group = await Group.findOne({
    _id: groupId,
    "members.user": userId,
    isActive: true,
  });
  if (!group) throw new NotFoundError("Group not found or access denied");

  const transaction = await Transaction.findOne({
    _id: transactionId,
    group: groupId,
    isDeleted: false,
  }).populate("paidBy splits.user", "name email avatar");

  if (!transaction) throw new NotFoundError("Transaction not found");

  return transaction;
};

const canModifyTransaction = async (transaction, userId) => {
  const group = await Group.findById(transaction.group);
  const member = group.members.find(
    (m) => m.user.toString() === userId.toString(),
  );
  const isAdmin = member?.role === "admin";
  const isPayer = transaction.paidBy.toString() === userId.toString();

  if (!isAdmin && !isPayer)
    throw new UnauthorizedError("Not allowed to modify this transaction");
};

export const updateTransaction = async (
  groupId,
  transactionId,
  userId,
  updates,
) => {
  const transaction = await Transaction.findOne({
    _id: transactionId,
    group: groupId,
    isDeleted: false,
  });
  if (!transaction) throw new NotFoundError("Transaction not found");

  await canModifyTransaction(transaction, userId);

  // FIXED: Allow updating totalAmount and splits together
  // Prevent changing immutable fields
  delete updates.group;
  delete updates.category;
  delete updates.paidBy; // Cannot change who paid

  // If updating splits, validate users are in group
  if (updates.splits) {
    const group = await Group.findById(groupId);
    const userIds = updates.splits.map((s) => s.user);
    await validateUsersInGroup(group, userIds);
  }

  Object.assign(transaction, updates);
  await transaction.save();

  await createHistory(
    transaction,
    "UPDATED",
    userId,
    "Updated transaction details",
  );

  const balances = await recalculateBalances(groupId);

  return {
    transaction: await transaction.populate(
      "paidBy splits.user",
      "name email avatar",
    ),
    balances,
  };
};

export const softDeleteTransaction = async (groupId, transactionId, userId) => {
  const transaction = await Transaction.findOne({
    _id: transactionId,
    group: groupId,
    isDeleted: false,
  });
  if (!transaction) throw new NotFoundError("Transaction not found");

  await canModifyTransaction(transaction, userId);

  transaction.isDeleted = true;
  await transaction.save();

  await createHistory(transaction, "DELETED", userId, "Soft deleted");

  const balances = await recalculateBalances(groupId);

  return { message: "Transaction deleted", balances };
};

export const restoreTransaction = async (groupId, transactionId, userId) => {
  const transaction = await Transaction.findOne({
    _id: transactionId,
    group: groupId,
    isDeleted: true,
  });
  if (!transaction) throw new NotFoundError("Deleted transaction not found");

  // Only group admin can restore
  const group = await Group.findById(groupId);
  const member = group.members.find(
    (m) => m.user.toString() === userId.toString(),
  );
  if (member?.role !== "admin")
    throw new UnauthorizedError("Only admins can restore transactions");

  transaction.isDeleted = false;
  await transaction.save();

  await createHistory(transaction, "RESTORED", userId, "Transaction restored");

  const balances = await recalculateBalances(groupId);

  return {
    transaction: await transaction.populate(
      "paidBy splits.user",
      "name email avatar",
    ),
    balances,
  };
};

// FIXED: Add transaction history retrieval
export const getTransactionHistory = async (groupId, transactionId, userId) => {
  // Verify access
  const group = await Group.findOne({
    _id: groupId,
    "members.user": userId,
    isActive: true,
  });
  if (!group) throw new NotFoundError("Group not found or access denied");

  const transaction = await Transaction.findOne({
    _id: transactionId,
    group: groupId,
  });
  if (!transaction) throw new NotFoundError("Transaction not found");

  const history = await TransactionHistory.find({ transaction: transactionId })
    .populate("modifiedBy", "name email avatar")
    .sort({ recordedAt: -1 });

  return history;
};
