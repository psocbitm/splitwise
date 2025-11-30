// src/features/transactions/transactionThunk.ts
import { createAsyncThunk } from "@reduxjs/toolkit";
import { api, getErrorMessage } from "../../lib/apiClient";
import type {
  Transaction,
  Balance,
  CreateTransactionPayload,
  UpdateTransactionPayload,
} from "./transactionTypes";

export const fetchTransactions = createAsyncThunk<
  any,
  { groupId: string; page?: number; limit?: number },
  { rejectValue: string }
>(
  "transactions/fetchTransactions",
  async ({ groupId, page = 1, limit = 20 }, { rejectWithValue }) => {
    try {
      const res = await api.get(`/groups/${groupId}/transactions`, {
        params: { page, limit },
      });
      return res.data.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

export const fetchTransactionById = createAsyncThunk<
  Transaction,
  { groupId: string; transactionId: string },
  { rejectValue: string }
>(
  "transactions/fetchTransactionById",
  async ({ groupId, transactionId }, { rejectWithValue }) => {
    try {
      const res = await api.get(
        `/groups/${groupId}/transactions/${transactionId}`,
      );
      return res.data.data.transaction;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

export const createTransaction = createAsyncThunk<
  any,
  { groupId: string; data: CreateTransactionPayload },
  { rejectValue: string }
>(
  "transactions/createTransaction",
  async ({ groupId, data }, { rejectWithValue }) => {
    try {
      const res = await api.post(`/groups/${groupId}/transactions`, data);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

export const updateTransaction = createAsyncThunk<
  any,
  { groupId: string; transactionId: string; data: UpdateTransactionPayload },
  { rejectValue: string }
>(
  "transactions/updateTransaction",
  async ({ groupId, transactionId, data }, { rejectWithValue }) => {
    try {
      const res = await api.patch(
        `/groups/${groupId}/transactions/${transactionId}`,
        data,
      );
      return res.data.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

export const deleteTransaction = createAsyncThunk<
  any,
  { groupId: string; transactionId: string },
  { rejectValue: string }
>(
  "transactions/deleteTransaction",
  async ({ groupId, transactionId }, { rejectWithValue }) => {
    try {
      const res = await api.delete(
        `/groups/${groupId}/transactions/${transactionId}`,
      );
      return res.data.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

export const restoreTransaction = createAsyncThunk<
  any,
  { groupId: string; transactionId: string },
  { rejectValue: string }
>(
  "transactions/restoreTransaction",
  async ({ groupId, transactionId }, { rejectWithValue }) => {
    try {
      const res = await api.post(
        `/groups/${groupId}/transactions/${transactionId}/restore`,
      );
      return res.data.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

export const fetchGroupBalances = createAsyncThunk<
  Balance[],
  string,
  { rejectValue: string }
>("transactions/fetchGroupBalances", async (groupId, { rejectWithValue }) => {
  try {
    const res = await api.get(`/groups/${groupId}/transactions/balances`);
    console.log(res);
    return res.data.data.balances;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});
