// backend/src/api/v1/controllers/transaction.controller.js
import {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  softDeleteTransaction,
  restoreTransaction,
  getTransactionHistory,
} from "../services/transaction.service.js";
import {
  getBalances,
  getBalancesPreview,
} from "../services/balance.service.js";

const handle = (fn) => (req, res, next) => fn(req, res).catch(next);

export const create = handle(async (req, res) => {
  const { groupId } = req.params;
  const result = await createTransaction(groupId, req.user._id, req.body);
  res.status(201).json({ status: "success", data: result });
});

export const getAll = handle(async (req, res) => {
  const { groupId } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const result = await getTransactions(groupId, req.user._id, page, limit);
  res.json({ status: "success", data: result });
});

export const getOne = handle(async (req, res) => {
  const { groupId, id } = req.params;
  const transaction = await getTransactionById(groupId, id, req.user._id);
  res.json({ status: "success", data: { transaction } });
});

export const update = handle(async (req, res) => {
  const { groupId, id } = req.params;
  const result = await updateTransaction(groupId, id, req.user._id, req.body);
  res.json({ status: "success", data: result });
});

export const remove = handle(async (req, res) => {
  const { groupId, id } = req.params;
  const result = await softDeleteTransaction(groupId, id, req.user._id);
  res.json({ status: "success", data: result });
});

export const restore = handle(async (req, res) => {
  const { groupId, id } = req.params;
  const result = await restoreTransaction(groupId, id, req.user._id);
  res.json({ status: "success", data: result });
});

export const getGroupBalances = handle(async (req, res) => {
  const balances = await getBalances(req.params.groupId, req.user._id);
  res.json({ status: "success", data: { balances } });
});

// NEW: Preview balances with different simplification setting
export const getBalancesPreviewCtrl = handle(async (req, res) => {
  const { groupId } = req.params;
  const simplifyDebts = req.query.simplifyDebts === "true";
  const balances = await getBalancesPreview(
    groupId,
    req.user._id,
    simplifyDebts,
  );
  res.json({ status: "success", data: { balances } });
});

export const getHistory = handle(async (req, res) => {
  const { groupId, id } = req.params;
  const history = await getTransactionHistory(groupId, id, req.user._id);
  res.json({ status: "success", data: { history } });
});
