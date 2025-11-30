// backend/src/api/v1/services/user.service.js
// NEW: User management service

import User from "../../../models/user.model.js";
import { NotFoundError } from "../../../errors/not-found.error.js";
import { BadRequestError } from "../../../errors/bad-request.error.js";

export const searchUsers = async (query, currentUserId, limit = 10) => {
  if (!query || query.trim().length < 2) {
    throw new BadRequestError("Search query must be at least 2 characters");
  }

  const users = await User.find({
    _id: { $ne: currentUserId }, // Exclude current user
    $or: [
      { name: { $regex: query, $options: "i" } },
      { email: { $regex: query, $options: "i" } },
    ],
  })
    .select("name email avatar")
    .limit(limit);

  return users;
};

export const getUserById = async (userId) => {
  const user = await User.findById(userId).select("name email avatar");
  if (!user) {
    throw new NotFoundError("User not found");
  }
  return user;
};

export const updateProfile = async (userId, updates) => {
  const allowedUpdates = ["name", "avatar"];
  const filteredUpdates = {};

  for (const key of allowedUpdates) {
    if (updates[key] !== undefined) {
      filteredUpdates[key] = updates[key];
    }
  }

  if (Object.keys(filteredUpdates).length === 0) {
    throw new BadRequestError("No valid fields to update");
  }

  const user = await User.findByIdAndUpdate(userId, filteredUpdates, {
    new: true,
    runValidators: true,
  }).select("name email avatar");

  if (!user) {
    throw new NotFoundError("User not found");
  }

  return user;
};

export const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId).select("+password");
  if (!user) {
    throw new NotFoundError("User not found");
  }

  const isMatch = await user.matchPassword(currentPassword);
  if (!isMatch) {
    throw new BadRequestError("Current password is incorrect");
  }

  user.password = newPassword;
  await user.save();

  return { message: "Password changed successfully" };
};
