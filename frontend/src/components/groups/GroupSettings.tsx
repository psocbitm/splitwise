// src/components/groups/GroupSettings.tsx
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { updateGroup } from "../../features/groups/groupThunk";
import { fetchGroupBalances } from "../../features/transactions/transactionThunk";
import type { Group } from "../../features/groups/groupTypes";
import type { Balance } from "../../features/transactions/transactionTypes";
import { api } from "../../lib/apiClient";

const schema = z.object({
  name: z.string().min(2, "At least 2 characters").max(100),
  simplifyDebts: z.boolean(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  group: Group;
  onClose: () => void;
}

export const GroupSettings = ({ group, onClose }: Props) => {
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((s) => s.groups);
  const [previewBalances, setPreviewBalances] = useState<Balance[] | null>(
    null,
  );
  const [previewLoading, setPreviewLoading] = useState(false);
  const currentBalances = useAppSelector((s) => s.transactions.balances);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isDirty },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: group.name,
      simplifyDebts: group.simplifyDebts,
    },
  });

  const simplifyDebtsValue = watch("simplifyDebts");

  // Fetch preview when simplifyDebts changes
  useEffect(() => {
    if (simplifyDebtsValue !== group.simplifyDebts) {
      fetchPreview(simplifyDebtsValue);
    } else {
      setPreviewBalances(null);
    }
  }, [simplifyDebtsValue, group.simplifyDebts, group._id]);

  const fetchPreview = async (simplifyDebts: boolean) => {
    setPreviewLoading(true);
    try {
      const response = await api.get(
        `/groups/${group._id}/transactions/balances/preview?simplifyDebts=${simplifyDebts}`,
      );
      setPreviewBalances(response.data.data.balances);
    } catch (err) {
      console.error("Failed to fetch preview:", err);
      setPreviewBalances(null);
    } finally {
      setPreviewLoading(false);
    }
  };

  const onSubmit = async (data: FormData) => {
    const action = await dispatch(
      updateGroup({
        groupId: group._id,
        data: {
          name: data.name,
          simplifyDebts: data.simplifyDebts,
        },
      }),
    );
    if (updateGroup.fulfilled.match(action)) {
      // Refresh balances after updating
      await dispatch(fetchGroupBalances(group._id));
      onClose();
    }
  };

  const formatAmount = (cents: number) => (cents / 100).toFixed(2);

  const balancesToShow = previewBalances || currentBalances;
  const showingPreview = previewBalances !== null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-semibold mb-4">Group Settings</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Group Name</label>
            <input
              className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
              {...register("name")}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                className="rounded"
                {...register("simplifyDebts")}
              />
              <span>Simplify debts</span>
            </label>
            <p className="text-xs text-slate-500 mt-1 ml-6">
              When enabled, minimizes the number of transactions needed to
              settle all debts (circular debt elimination)
            </p>
          </div>

          {/* Balance Preview */}
          {balancesToShow.length > 0 && (
            <div className="border-t border-slate-800 pt-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold">
                  {showingPreview ? "Preview: " : "Current Balances - "}
                  {simplifyDebtsValue ? "Simplified" : "Pairwise Netted"}
                </h3>
                {showingPreview && (
                  <span className="text-xs px-2 py-1 rounded bg-sky-900/30 text-sky-400 border border-sky-800">
                    Preview
                  </span>
                )}
              </div>

              {previewLoading ? (
                <div className="text-center py-4 text-slate-400 text-sm">
                  Loading preview...
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {balancesToShow.map((balance, idx) => (
                    <div
                      key={`${balance.from._id}-${balance.to._id}-${idx}`}
                      className="flex items-center justify-between p-3 bg-slate-950 rounded border border-slate-800"
                    >
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-medium">{balance.from.name}</span>
                        <span className="text-slate-500">→</span>
                        <span className="font-medium">{balance.to.name}</span>
                      </div>
                      <div className="text-sm font-semibold text-orange-400">
                        ${formatAmount(balance.amount)}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-3 text-xs text-slate-400">
                <div className="flex items-center gap-4">
                  <span>
                    Total transactions: <strong>{balancesToShow.length}</strong>
                  </span>
                  <span>
                    Total amount:{" "}
                    <strong>
                      $
                      {formatAmount(
                        balancesToShow.reduce((sum, b) => sum + b.amount, 0),
                      )}
                    </strong>
                  </span>
                </div>
                {showingPreview && (
                  <p className="mt-2 text-sky-400">
                    {balancesToShow.length < currentBalances.length
                      ? `✓ Reduces from ${currentBalances.length} to ${balancesToShow.length} transactions`
                      : balancesToShow.length > currentBalances.length
                        ? `Shows ${balancesToShow.length - currentBalances.length} more debt relationships`
                        : "No change in transaction count"}
                  </p>
                )}
              </div>
            </div>
          )}

          {error && (
            <div className="text-sm text-red-400 bg-red-950/40 border border-red-900 rounded px-3 py-2">
              {error}
            </div>
          )}

          <div className="flex gap-3 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !isDirty}
              className="px-4 py-2 rounded bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-sm font-medium"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
