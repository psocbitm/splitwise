// src/components/transactions/TransactionDetailModal.tsx
import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import {
  deleteTransaction,
  updateTransaction,
} from "../../features/transactions/transactionThunk";
import type { Transaction } from "../../features/transactions/transactionTypes";

interface Props {
  transaction: Transaction;
  onClose: () => void;
}

export const TransactionDetailModal = ({ transaction, onClose }: Props) => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const { selectedGroup } = useAppSelector((s) => s.groups);
  const { loading } = useAppSelector((s) => s.transactions);

  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [editDescription, setEditDescription] = useState(
    transaction.description,
  );
  const [editDate, setEditDate] = useState(
    new Date(transaction.date).toISOString().split("T")[0],
  );

  const formatAmount = (cents: number) => (cents / 100).toFixed(2);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const paidByUser =
    typeof transaction.paidBy === "string"
      ? { name: "Unknown", _id: transaction.paidBy, email: "" }
      : transaction.paidBy;

  const canEdit =
    paidByUser._id === user?._id ||
    selectedGroup?.members.find((m) => m.user._id === user?._id)?.role ===
      "admin";

  const handleUpdate = async () => {
    if (!selectedGroup) return;

    const action = await dispatch(
      updateTransaction({
        groupId: selectedGroup._id,
        transactionId: transaction._id,
        data: {
          description: editDescription,
          date: editDate,
        },
      }),
    );

    if (updateTransaction.fulfilled.match(action)) {
      setIsEditing(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedGroup) return;

    const action = await dispatch(
      deleteTransaction({
        groupId: selectedGroup._id,
        transactionId: transaction._id,
      }),
    );

    if (deleteTransaction.fulfilled.match(action)) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between mb-6">
          <div className="flex-1">
            {isEditing ? (
              <input
                type="text"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="text-xl font-semibold bg-slate-950 border border-slate-700 rounded px-3 py-2 w-full focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
            ) : (
              <h2 className="text-xl font-semibold">
                {transaction.description}
              </h2>
            )}
            <div className="flex items-center gap-2 mt-2">
              {transaction.category === "SETTLEMENT" && (
                <span className="px-2 py-1 rounded text-xs bg-green-900/30 text-green-400 border border-green-800">
                  Settlement
                </span>
              )}
              {transaction.category === "EXPENSE" && (
                <span className="px-2 py-1 rounded text-xs bg-slate-800 text-slate-300">
                  Expense
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="space-y-6">
          {/* Amount */}
          <div>
            <div className="text-sm text-slate-400 mb-1">Total Amount</div>
            <div className="text-3xl font-bold">
              ${formatAmount(transaction.totalAmount)}
            </div>
          </div>

          {/* Paid by */}
          <div>
            <div className="text-sm text-slate-400 mb-2">Paid by</div>
            <div className="flex items-center gap-3 p-3 bg-slate-950 rounded border border-slate-800">
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-sm font-medium">
                {paidByUser.name[0].toUpperCase()}
              </div>
              <div>
                <div className="font-medium">{paidByUser.name}</div>
                <div className="text-xs text-slate-400">{paidByUser.email}</div>
              </div>
              {paidByUser._id === user?._id && (
                <span className="ml-auto text-xs text-slate-500">(you)</span>
              )}
            </div>
          </div>

          {/* Date */}
          <div>
            <div className="text-sm text-slate-400 mb-2">Date</div>
            {isEditing ? (
              <input
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
            ) : (
              <div className="text-sm">{formatDate(transaction.date)}</div>
            )}
          </div>

          {/* Split details */}
          <div>
            <div className="text-sm text-slate-400 mb-2">Split between</div>
            <div className="space-y-2">
              {transaction.splits.map((split) => {
                const splitUser =
                  typeof split.user === "string"
                    ? { name: "Unknown", _id: split.user, email: "" }
                    : split.user;

                return (
                  <div
                    key={split._id || splitUser._id}
                    className="flex items-center justify-between p-3 bg-slate-950 rounded border border-slate-800"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-medium">
                        {splitUser.name[0].toUpperCase()}
                      </div>
                      <div>
                        <div className="text-sm font-medium">
                          {splitUser.name}
                        </div>
                        <div className="text-xs text-slate-400">
                          {splitUser.email}
                        </div>
                      </div>
                      {splitUser._id === user?._id && (
                        <span className="text-xs text-slate-500">(you)</span>
                      )}
                    </div>
                    <div className="text-sm font-medium">
                      ${formatAmount(split.owedAmount)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Metadata */}
          <div className="pt-4 border-t border-slate-800 text-xs text-slate-500">
            <div>Created: {formatDate(transaction.createdAt)}</div>
            {transaction.createdAt !== transaction.updatedAt && (
              <div>Last updated: {formatDate(transaction.updatedAt)}</div>
            )}
          </div>
        </div>

        {/* Actions */}
        {canEdit && (
          <div className="flex gap-3 justify-end pt-6 mt-6 border-t border-slate-800">
            {isEditing ? (
              <>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setEditDescription(transaction.description);
                    setEditDate(
                      new Date(transaction.date).toISOString().split("T")[0],
                    );
                  }}
                  className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdate}
                  disabled={loading}
                  className="px-4 py-2 rounded bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-sm font-medium"
                >
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="px-4 py-2 rounded bg-red-900/20 hover:bg-red-900/30 text-red-400 text-sm"
                >
                  Delete
                </button>
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-sm"
                >
                  Edit
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60] p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-2">Delete Transaction?</h3>
            <p className="text-sm text-slate-400 mb-4">
              This will delete the transaction and recalculate all balances.
              This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={loading}
                className="px-4 py-2 rounded bg-red-600 hover:bg-red-500 disabled:opacity-60 text-sm font-medium"
              >
                {loading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
