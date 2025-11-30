// src/features/transactions/transactionSlice.ts
import { createSlice, isAnyOf, type PayloadAction } from "@reduxjs/toolkit";
import type { TransactionState, Transaction } from "./transactionTypes";
import {
  fetchTransactions,
  fetchTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  restoreTransaction,
  fetchGroupBalances,
} from "./transactionThunk";

const initialState: TransactionState = {
  transactions: [],
  selectedTransaction: null,
  balances: [],
  total: 0,
  page: 1,
  pages: 1,
  loading: false,
  error: null,
};

const transactionSlice = createSlice({
  name: "transactions",
  initialState,
  reducers: {
    clearTransactions(state) {
      state.transactions = [];
      state.total = 0;
      state.page = 1;
      state.pages = 1;
    },
    clearSelectedTransaction(state) {
      state.selectedTransaction = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch transactions
    builder.addCase(
      fetchTransactions.fulfilled,
      (state, action: PayloadAction<any>) => {
        state.transactions = action.payload.transactions;
        state.total = action.payload.total;
        state.page = action.payload.page;
        state.pages = action.payload.pages;
      },
    );

    // Fetch single transaction
    builder.addCase(
      fetchTransactionById.fulfilled,
      (state, action: PayloadAction<Transaction>) => {
        state.selectedTransaction = action.payload;
      },
    );

    // Create transaction
    builder.addCase(
      createTransaction.fulfilled,
      (state, action: PayloadAction<any>) => {
        state.transactions.unshift(action.payload.transaction);
        state.balances = action.payload.balances;
      },
    );

    // Update transaction
    builder.addCase(
      updateTransaction.fulfilled,
      (state, action: PayloadAction<any>) => {
        const idx = state.transactions.findIndex(
          (t) => t._id === action.payload.transaction._id,
        );
        if (idx !== -1) {
          state.transactions[idx] = action.payload.transaction;
        }
        if (state.selectedTransaction?._id === action.payload.transaction._id) {
          state.selectedTransaction = action.payload.transaction;
        }
        state.balances = action.payload.balances;
      },
    );

    // Delete transaction
    builder.addCase(
      deleteTransaction.fulfilled,
      (state, action: PayloadAction<any>) => {
        const txId = action.meta.arg.transactionId;
        state.transactions = state.transactions.filter((t) => t._id !== txId);
        if (state.selectedTransaction?._id === txId) {
          state.selectedTransaction = null;
        }
        state.balances = action.payload.balances;
      },
    );

    // Restore transaction
    builder.addCase(
      restoreTransaction.fulfilled,
      (state, action: PayloadAction<any>) => {
        state.transactions.unshift(action.payload.transaction);
        state.balances = action.payload.balances;
      },
    );

    // Fetch balances
    builder.addCase(
      fetchGroupBalances.fulfilled,
      (state, action: PayloadAction<any>) => {
        state.balances = action.payload;
      },
    );

    // Generic pending handler
    builder.addMatcher(
      isAnyOf(
        fetchTransactions.pending,
        fetchTransactionById.pending,
        createTransaction.pending,
        updateTransaction.pending,
        deleteTransaction.pending,
        restoreTransaction.pending,
        fetchGroupBalances.pending,
      ),
      (state) => {
        state.loading = true;
        state.error = null;
      },
    );

    // Generic rejected handler
    builder.addMatcher(
      isAnyOf(
        fetchTransactions.rejected,
        fetchTransactionById.rejected,
        createTransaction.rejected,
        updateTransaction.rejected,
        deleteTransaction.rejected,
        restoreTransaction.rejected,
        fetchGroupBalances.rejected,
      ),
      (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? "Request failed";
      },
    );

    // Generic fulfilled handler
    builder.addMatcher(
      isAnyOf(
        fetchTransactions.fulfilled,
        fetchTransactionById.fulfilled,
        createTransaction.fulfilled,
        updateTransaction.fulfilled,
        deleteTransaction.fulfilled,
        restoreTransaction.fulfilled,
        fetchGroupBalances.fulfilled,
      ),
      (state) => {
        state.loading = false;
        state.error = null;
      },
    );
  },
});

export const { clearTransactions, clearSelectedTransaction, clearError } =
  transactionSlice.actions;
export default transactionSlice.reducer;
