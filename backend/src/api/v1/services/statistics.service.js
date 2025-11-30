// backend/src/api/v1/services/statistics.service.js
// NEW: Analytics and statistics service

import Transaction from "../../../models/transaction.model.js";
import Group from "../../../models/group.model.js";
import Balance from "../../../models/balance.model.js";
import { NotFoundError } from "../../../errors/not-found.error.js";

export const getGroupStatistics = async (groupId, userId) => {
  // Verify access
  const group = await Group.findOne({
    _id: groupId,
    "members.user": userId,
    isActive: true,
  });
  if (!group) {
    throw new NotFoundError("Group not found or access denied");
  }

  // Get all transactions
  const transactions = await Transaction.find({
    group: groupId,
    isDeleted: false,
  });

  // Calculate statistics
  const totalExpenses = transactions
    .filter((t) => t.category === "EXPENSE")
    .reduce((sum, t) => sum + t.totalAmount, 0);

  const totalSettlements = transactions
    .filter((t) => t.category === "SETTLEMENT")
    .reduce((sum, t) => sum + t.totalAmount, 0);

  const transactionCount = transactions.length;
  const expenseCount = transactions.filter(
    (t) => t.category === "EXPENSE",
  ).length;
  const settlementCount = transactions.filter(
    (t) => t.category === "SETTLEMENT",
  ).length;

  // Get member statistics
  const memberStats = {};
  group.members.forEach((m) => {
    memberStats[m.user.toString()] = {
      totalPaid: 0,
      totalOwed: 0,
      transactionCount: 0,
    };
  });

  transactions.forEach((tx) => {
    const payerId = tx.paidBy.toString();
    if (memberStats[payerId]) {
      memberStats[payerId].totalPaid += tx.totalAmount;
      memberStats[payerId].transactionCount++;
    }

    tx.splits.forEach((split) => {
      const userId = split.user.toString();
      if (memberStats[userId]) {
        memberStats[userId].totalOwed += split.owedAmount;
      }
    });
  });

  // Get current balances
  const balances = await Balance.find({ group: groupId }).populate(
    "from to",
    "name email",
  );

  const totalOutstanding = balances.reduce((sum, b) => sum + b.amount, 0);

  // Get recent activity
  const recentTransactions = await Transaction.find({
    group: groupId,
    isDeleted: false,
  })
    .sort({ createdAt: -1 })
    .limit(5)
    .populate("paidBy", "name email avatar")
    .populate("splits.user", "name email");

  return {
    summary: {
      totalExpenses,
      totalSettlements,
      totalOutstanding,
      transactionCount,
      expenseCount,
      settlementCount,
      memberCount: group.members.length,
    },
    memberStats,
    recentActivity: recentTransactions,
  };
};

export const getUserStatistics = async (userId) => {
  // Get all groups user is part of
  const groups = await Group.find({
    "members.user": userId,
    isActive: true,
  });

  const groupIds = groups.map((g) => g._id);

  // Get user's transactions
  const paidTransactions = await Transaction.find({
    group: { $in: groupIds },
    paidBy: userId,
    isDeleted: false,
  });

  const owedTransactions = await Transaction.find({
    group: { $in: groupIds },
    "splits.user": userId,
    isDeleted: false,
  });

  const totalPaid = paidTransactions.reduce((sum, t) => sum + t.totalAmount, 0);

  let totalOwed = 0;
  owedTransactions.forEach((tx) => {
    const userSplit = tx.splits.find(
      (s) => s.user.toString() === userId.toString(),
    );
    if (userSplit) {
      totalOwed += userSplit.owedAmount;
    }
  });

  // Get balances involving user
  const balancesOwed = await Balance.find({
    group: { $in: groupIds },
    from: userId,
  }).populate("to", "name email");

  const balancesOwedTo = await Balance.find({
    group: { $in: groupIds },
    to: userId,
  }).populate("from", "name email");

  const totalOwing = balancesOwed.reduce((sum, b) => sum + b.amount, 0);
  const totalOwedToUser = balancesOwedTo.reduce((sum, b) => sum + b.amount, 0);

  return {
    summary: {
      groupCount: groups.length,
      totalPaid,
      totalOwed,
      netBalance: totalOwedToUser - totalOwing,
    },
    owedBy: balancesOwed,
    owedTo: balancesOwedTo,
  };
};
