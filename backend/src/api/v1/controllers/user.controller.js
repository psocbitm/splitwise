// backend/src/api/v1/controllers/user.controller.js
// NEW: User management controller

import {
  searchUsers,
  getUserById,
  updateProfile,
  changePassword,
} from "../services/user.service.js";

const handle = (fn) => (req, res, next) => fn(req, res, next).catch(next);

export const search = handle(async (req, res) => {
  const { q, limit } = req.query;
  const users = await searchUsers(q, req.user._id, limit);
  res.json({ status: "success", data: { users } });
});

export const getOne = handle(async (req, res) => {
  const user = await getUserById(req.params.id);
  res.json({ status: "success", data: { user } });
});

export const updateMe = handle(async (req, res) => {
  const user = await updateProfile(req.user._id, req.body);
  res.json({ status: "success", data: { user } });
});

export const updatePassword = handle(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const result = await changePassword(
    req.user._id,
    currentPassword,
    newPassword,
  );
  res.json({ status: "success", message: result.message });
});
