// src/components/transactions/TransactionsList.tsx
import { useState } from "react";
import { useAppSelector } from "../../app/hooks";
import type { Transaction } from "../../features/transactions/transactionTypes";
import { TransactionDetailModal } from "./TransactionDetailModal";

interface Props {
  onLoadMore?: () => void;
  hasMore?: boolean;
}

export const TransactionsList = ({ onLoadMore, hasMore }: Props) => {
  const { transactions, loading } = useAppSelector((s) => s.transactions);
  const { user } = useAppSelector((s) => s.auth);
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);

  const formatAmount = (cents: number) => {
    return (cents / 100).toFixed(2);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year:
          date.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
      });
    }
  };

  const getUserInvolvement = (transaction: Transaction) => {
    const paidBy =
      typeof transaction.paidBy === "string"
        ? transaction.paidBy
        : transaction.paidBy._id;
    const userPaid = paidBy === user?._id;

    const userSplit = transaction.splits.find((s) => {
      const splitUserId = typeof s.user === "string" ? s.user : s.user._id;
      return splitUserId === user?._id;
    });

    const userOwes = userSplit ? userSplit.owedAmount : 0;

    if (userPaid && userOwes === transaction.totalAmount) {
      return { type: "self", amount: 0 };
    } else if (userPaid && userOwes > 0) {
      return { type: "paid", amount: transaction.totalAmount - userOwes };
    } else if (userPaid) {
      return { type: "paid", amount: transaction.totalAmount };
    } else if (userOwes > 0) {
      return { type: "owes", amount: userOwes };
    }

    return { type: "none", amount: 0 };
  };

  if (loading && transactions.length === 0) {
    return (
      <div className="flex justify-center py-8 text-slate-400 text-sm">
        Loading transactions...
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400">
        <p className="text-lg mb-2">No transactions yet</p>
        <p className="text-sm">Add an expense to get started</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-2">
        {transactions.map((transaction) => {
          const paidByUser =
            typeof transaction.paidBy === "string"
              ? { name: "Unknown", _id: transaction.paidBy }
              : transaction.paidBy;

          const involvement = getUserInvolvement(transaction);
          const isSettlement = transaction.category === "SETTLEMENT";

          return (
            <div
              key={transaction._id}
              onClick={() => setSelectedTransaction(transaction)}
              className="bg-slate-950 border border-slate-800 rounded-lg p-4 hover:border-slate-700 cursor-pointer transition"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-medium truncate">
                      {transaction.description}
                    </h3>
                    {isSettlement && (
                      <span className="px-2 py-0.5 rounded text-xs bg-green-900/30 text-green-400 border border-green-800">
                        Settlement
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-400">
                    {paidByUser.name} paid $
                    {formatAmount(transaction.totalAmount)}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {formatDate(transaction.date)}
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <div className="text-lg font-semibold">
                    ${formatAmount(transaction.totalAmount)}
                  </div>
                  {involvement.type === "paid" && involvement.amount > 0 && (
                    <div className="text-xs text-green-400 mt-1">
                      you lent ${formatAmount(involvement.amount)}
                    </div>
                  )}
                  {involvement.type === "owes" && involvement.amount > 0 && (
                    <div className="text-xs text-orange-400 mt-1">
                      you owe ${formatAmount(involvement.amount)}
                    </div>
                  )}
                  {involvement.type === "self" && (
                    <div className="text-xs text-slate-500 mt-1">personal</div>
                  )}
                </div>
              </div>

              {/* Split preview */}
              <div className="mt-3 pt-3 border-t border-slate-800 flex flex-wrap gap-2">
                {transaction.splits.map((split) => {
                  const splitUser =
                    typeof split.user === "string"
                      ? { name: "Unknown", _id: split.user }
                      : split.user;

                  return (
                    <div
                      key={split._id || splitUser._id}
                      className="text-xs text-slate-400"
                    >
                      {splitUser.name}: ${formatAmount(split.owedAmount)}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {hasMore && (
        <div className="mt-4 text-center">
          <button
            onClick={onLoadMore}
            disabled={loading}
            className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-60 text-sm"
          >
            {loading ? "Loading..." : "Load More"}
          </button>
        </div>
      )}

      {selectedTransaction && (
        <TransactionDetailModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
        />
      )}
    </>
  );
};
