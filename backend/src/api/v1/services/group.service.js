// backend/src/api/v1/services/group.service.js
// FIXED: Added duplicate checking within same request

import { BadRequestError } from "../../../errors/bad-request.error.js";
import { NotFoundError } from "../../../errors/not-found.error.js";
import { UnauthorizedError } from "../../../errors/unauthorized.error.js";
import Group from "../../../models/group.model.js";
import User from "../../../models/user.model.js";
import Transaction from "../../../models/transaction.model.js";
import Balance from "../../../models/balance.model.js";
import { recalculateBalances } from "../../../utils/recalculateBalances.js";

export const createGroup = async (
  name,
  userId,
  { simplifyDebts = true, memberIds = [] } = {},
) => {
  // FIXED: Check for duplicates within the request itself
  const uniqueMemberIds = [...new Set(memberIds)];
  if (uniqueMemberIds.length !== memberIds.length) {
    throw new BadRequestError("Duplicate user IDs in request");
  }

  // Validate users exist
  if (uniqueMemberIds.length > 0) {
    const users = await User.find({ _id: { $in: uniqueMemberIds } });
    if (users.length !== uniqueMemberIds.length) {
      throw new BadRequestError("One or more user IDs are invalid");
    }
  }

  // Remove creator from member list to avoid duplication
  const filteredMemberIds = uniqueMemberIds.filter(
    (id) => id.toString() !== userId.toString(),
  );

  const members = [
    { user: userId, role: "admin", joinedAt: new Date() },
    ...filteredMemberIds.map((id) => ({ user: id, joinedAt: new Date() })),
  ];

  const group = await Group.create({
    name,
    createdBy: userId,
    members,
    simplifyDebts,
  });

  return await Group.findById(group._id)
    .populate("members.user", "name email avatar")
    .populate("createdBy", "name email avatar");
};

export const getMyGroups = async (userId) => {
  return await Group.find({ "members.user": userId, isActive: true })
    .populate("members.user", "name email avatar")
    .populate("createdBy", "name email avatar")
    .sort({ updatedAt: -1 });
};

export const getGroupById = async (groupId, userId) => {
  const group = await Group.findOne({
    _id: groupId,
    "members.user": userId,
    isActive: true,
  })
    .populate("members.user", "name email avatar")
    .populate("createdBy", "name email avatar");

  if (!group) {
    throw new NotFoundError("Group not found or you're not a member");
  }

  return group;
};

export const updateGroup = async (groupId, userId, updates) => {
  const group = await Group.findOne({ _id: groupId, createdBy: userId });
  if (!group) {
    throw new UnauthorizedError("Only creator can update group settings");
  }

  // Prevent updating sensitive fields
  const allowedUpdates = ["name", "description", "simplifyDebts"];
  const filteredUpdates = {};

  for (const key of allowedUpdates) {
    if (updates[key] !== undefined) {
      filteredUpdates[key] = updates[key];
    }
  }

  Object.assign(group, filteredUpdates);
  await group.save();

  // If simplifyDebts setting changed, recalculate balances
  if (updates.simplifyDebts !== undefined) {
    await recalculateBalances(groupId);
  }

  return await Group.findById(group._id)
    .populate("members.user", "name email avatar")
    .populate("createdBy", "name email avatar");
};

export const deleteGroup = async (groupId, userId) => {
  const group = await Group.findOne({ _id: groupId, createdBy: userId });
  if (!group) {
    throw new NotFoundError("Group not found or you're not the creator");
  }

  // Check if there are unsettled balances
  const balances = await Balance.find({ group: groupId, amount: { $gt: 0 } });
  if (balances.length > 0) {
    throw new BadRequestError(
      "Cannot delete group with unsettled balances. Settle all debts first.",
    );
  }

  group.isActive = false;
  await group.save();

  return { message: "Group deleted successfully" };
};

export const addMembers = async (groupId, userId, newUserIds) => {
  const group = await Group.findOne({
    _id: groupId,
    "members.user": userId,
    isActive: true,
  });
  if (!group) {
    throw new NotFoundError("Group not found");
  }

  // Only admins can add members
  const member = group.members.find(
    (m) => m.user.toString() === userId.toString(),
  );
  if (member?.role !== "admin") {
    throw new UnauthorizedError("Only admins can add members");
  }

  // FIXED: Check for duplicates within request itself
  const uniqueNewUserIds = [...new Set(newUserIds)];
  if (uniqueNewUserIds.length !== newUserIds.length) {
    throw new BadRequestError("Duplicate user IDs in request");
  }

  // Check if users exist
  const users = await User.find({ _id: { $in: uniqueNewUserIds } });
  if (users.length !== uniqueNewUserIds.length) {
    throw new BadRequestError("One or more user IDs are invalid");
  }

  // Prevent duplicates with existing members
  const existingUserIds = group.members.map((m) => m.user.toString());
  const duplicates = uniqueNewUserIds.filter((id) =>
    existingUserIds.includes(id.toString()),
  );
  if (duplicates.length > 0) {
    throw new BadRequestError("Some users are already in the group");
  }

  const newMembers = uniqueNewUserIds.map((id) => ({
    user: id,
    joinedAt: new Date(),
  }));

  group.members.push(...newMembers);
  await group.save();

  return await Group.findById(group._id)
    .populate("members.user", "name email avatar")
    .populate("createdBy", "name email avatar");
};

export const removeMember = async (groupId, userId, memberIdToRemove) => {
  const group = await Group.findOne({
    _id: groupId,
    "members.user": userId,
    isActive: true,
  });
  if (!group) {
    throw new NotFoundError("Group not found");
  }

  // Only admins can remove members (or members can remove themselves)
  const requester = group.members.find(
    (m) => m.user.toString() === userId.toString(),
  );
  const isSelfRemoval = userId.toString() === memberIdToRemove.toString();

  if (!isSelfRemoval && requester?.role !== "admin") {
    throw new UnauthorizedError("Only admins can remove other members");
  }

  // Creator cannot be removed
  if (group.createdBy.toString() === memberIdToRemove) {
    throw new BadRequestError("Creator cannot be removed from group");
  }

  // Check if member has unsettled balances
  const hasBalances = await Balance.findOne({
    group: groupId,
    $or: [{ from: memberIdToRemove }, { to: memberIdToRemove }],
    amount: { $gt: 0 },
  });

  if (hasBalances) {
    throw new BadRequestError(
      "Cannot remove member with unsettled balances. Settle debts first.",
    );
  }

  const member = group.members.find(
    (m) => m.user.toString() === memberIdToRemove,
  );
  if (!member) {
    throw new BadRequestError("User is not in this group");
  }

  group.members.pull({ _id: member._id });
  await group.save();

  // If no members left, deactivate
  if (group.members.length === 0) {
    group.isActive = false;
    await group.save();
  }

  return await Group.findById(group._id)
    .populate("members.user", "name email avatar")
    .populate("createdBy", "name email avatar");
};

export const leaveGroup = async (groupId, userId) => {
  const group = await Group.findById(groupId);
  if (!group || !group.isActive) {
    throw new NotFoundError("Group not found");
  }

  if (group.createdBy.toString() === userId) {
    throw new BadRequestError("Creator cannot leave group. Delete it instead.");
  }

  // Check for unsettled balances
  const hasBalances = await Balance.findOne({
    group: groupId,
    $or: [{ from: userId }, { to: userId }],
    amount: { $gt: 0 },
  });

  if (hasBalances) {
    throw new BadRequestError(
      "Cannot leave group with unsettled balances. Settle all debts first.",
    );
  }

  const result = await Group.updateOne(
    { _id: groupId },
    { $pull: { members: { user: userId } } },
  );

  if (result.modifiedCount === 0) {
    throw new BadRequestError("You are not a member of this group");
  }

  return { message: "Left group successfully" };
};
