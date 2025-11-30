// src/features/transactions/transactionTypes.ts
export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface Split {
  user: User | string;
  owedAmount: number;
  _id?: string;
}

export interface Transaction {
  _id: string;
  group: string;
  description: string;
  category: "EXPENSE" | "SETTLEMENT";
  totalAmount: number;
  paidBy: User | string;
  splits: Split[];
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface Balance {
  _id: string;
  group: string;
  from: User;
  to: User;
  amount: number;
}

export interface TransactionState {
  transactions: Transaction[];
  selectedTransaction: Transaction | null;
  balances: Balance[];
  total: number;
  page: number;
  pages: number;
  loading: boolean;
  error: string | null;
}

export interface CreateTransactionPayload {
  description: string;
  category: "EXPENSE" | "SETTLEMENT";
  totalAmount: number;
  paidBy: string;
  splits: { user: string; owedAmount: number }[];
  date?: string;
}

export interface UpdateTransactionPayload {
  description?: string;
  totalAmount?: number;
  splits?: { user: string; owedAmount: number }[];
  date?: string;
}
