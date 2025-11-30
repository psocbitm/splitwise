// src/components/transactions/SettlementModal.tsx
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { createTransaction } from "../../features/transactions/transactionThunk";
import type { Balance } from "../../features/transactions/transactionTypes";

const schema = z.object({
  amount: z.string().min(1, "Amount is required"),
  description: z.string().min(2, "Description is required").max(200),
  date: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  balance: Balance;
  groupId: string;
  onClose: () => void;
}

export const SettlementModal = ({ balance, groupId, onClose }: Props) => {
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((s) => s.transactions);
  const [settleAmount, setSettleAmount] = useState(
    (balance.amount / 100).toFixed(2),
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      amount: (balance.amount / 100).toFixed(2),
      description: `Settlement: ${balance.from.name} → ${balance.to.name}`,
      date: new Date().toISOString().split("T")[0],
    },
  });

  const amount = watch("amount");

  const handleQuickAmount = (percentage: number) => {
    const cents = Math.round((balance.amount * percentage) / 100);
    const dollars = (cents / 100).toFixed(2);
    setValue("amount", dollars);
    setSettleAmount(dollars);
  };

  const onSubmit = async (data: FormData) => {
    const cents = Math.round(parseFloat(data.amount) * 100);

    if (cents > balance.amount) {
      alert("Settlement amount cannot exceed the owed amount");
      return;
    }

    if (cents <= 0) {
      alert("Settlement amount must be greater than zero");
      return;
    }

    const action = await dispatch(
      createTransaction({
        groupId,
        data: {
          description: data.description,
          category: "SETTLEMENT",
          totalAmount: cents,
          paidBy: balance.from._id, // The debtor pays
          splits: [
            {
              user: balance.to._id, // The creditor receives
              owedAmount: cents,
            },
          ],
          date: data.date,
        },
      }),
    );

    if (createTransaction.fulfilled.match(action)) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 max-w-md w-full">
        <h2 className="text-xl font-semibold mb-4">Record Settlement</h2>

        <div className="mb-6 p-4 bg-slate-950 rounded border border-slate-800">
          <div className="text-sm text-slate-400 mb-2">Outstanding Balance</div>
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">{balance.from.name}</div>
              <div className="text-xs text-slate-500">owes</div>
              <div className="font-medium">{balance.to.name}</div>
            </div>
            <div className="text-2xl font-bold text-orange-400">
              ${(balance.amount / 100).toFixed(2)}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Settlement Amount ($)</label>
            <input
              type="number"
              step="0.01"
              className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
              placeholder="0.00"
              {...register("amount")}
            />
            {errors.amount && (
              <p className="mt-1 text-xs text-red-400">
                {errors.amount.message}
              </p>
            )}
            <div className="flex gap-2 mt-2">
              <button
                type="button"
                onClick={() => handleQuickAmount(25)}
                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs"
              >
                25%
              </button>
              <button
                type="button"
                onClick={() => handleQuickAmount(50)}
                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs"
              >
                50%
              </button>
              <button
                type="button"
                onClick={() => handleQuickAmount(100)}
                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs"
              >
                Full
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm mb-1">Description</label>
            <input
              className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
              placeholder="Settlement payment"
              {...register("description")}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-400">
                {errors.description.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm mb-1">Date</label>
            <input
              type="date"
              className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
              {...register("date")}
            />
          </div>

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
              disabled={loading}
              className="px-4 py-2 rounded bg-green-600 hover:bg-green-500 disabled:opacity-60 text-sm font-medium"
            >
              {loading ? "Recording..." : "Record Settlement"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
