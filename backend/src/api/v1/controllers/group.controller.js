// src/controllers/group.controller.js
import {
  createGroup,
  getMyGroups,
  getGroupById,
  updateGroup,
  deleteGroup,
  addMembers,
  removeMember,
  leaveGroup,
} from "../services/group.service.js";

const handle = (fn) => (req, res, next) => fn(req, res, next).catch(next);

export const create = handle(async (req, res) => {
  const { name, simplifyDebts, memberIds } = req.body;
  const userId = req.user._id;

  const group = await createGroup(name, userId, { simplifyDebts, memberIds });
  res.status(201).json({ status: "success", data: { group } });
});

export const getAll = handle(async (req, res) => {
  const groups = await getMyGroups(req.user._id);
  res.json({ status: "success", data: { groups } });
});

export const getOne = handle(async (req, res) => {
  const group = await getGroupById(req.params.id, req.user._id);
  res.json({ status: "success", data: { group } });
});

export const update = handle(async (req, res) => {
  const group = await updateGroup(req.params.id, req.user._id, req.body);
  res.json({ status: "success", data: { group } });
});

export const remove = handle(async (req, res) => {
  await deleteGroup(req.params.id, req.user._id);
  res.json({ status: "success", message: "Group deleted" });
});

export const addMembersCtrl = handle(async (req, res) => {
  const { userIds } = req.body;
  const group = await addMembers(req.params.id, req.user._id, userIds);
  res.json({ status: "success", data: { group } });
});

export const removeMemberCtrl = handle(async (req, res) => {
  const { memberId } = req.params;
  const group = await removeMember(req.params.id, req.user._id, memberId);
  res.json({ status: "success", data: { group } });
});

export const leave = handle(async (req, res) => {
  await leaveGroup(req.params.id, req.user._id);
  res.json({ status: "success", message: "You have left the group" });
});
