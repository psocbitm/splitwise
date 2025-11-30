// src/components/transactions/CreateTransactionModal.tsx
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { createTransaction } from "../../features/transactions/transactionThunk";
import type { Group } from "../../features/groups/groupTypes";

const schema = z.object({
  description: z.string().min(2, "At least 2 characters").max(200),
  totalAmount: z.string().min(1, "Amount is required"),
  category: z.enum(["EXPENSE", "SETTLEMENT"]),
  paidBy: z.string().min(1, "Payer is required"),
  date: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface Split {
  userId: string;
  userName: string;
  amount: string;
}

interface Props {
  group: Group;
  onClose: () => void;
}

export const CreateTransactionModal = ({ group, onClose }: Props) => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const { loading, error } = useAppSelector((s) => s.transactions);

  const [splitType, setSplitType] = useState<"equal" | "custom">("equal");
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [customSplits, setCustomSplits] = useState<Split[]>([]);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      category: "EXPENSE",
      paidBy: user?._id || "",
      date: new Date().toISOString().split("T")[0],
    },
  });

  const totalAmount = watch("totalAmount");
  const category = watch("category");

  // Initialize splits when members or total amount changes
  useEffect(() => {
    if (splitType === "equal" && selectedMembers.length > 0) {
      const cents = Math.round(parseFloat(totalAmount || "0") * 100);
      const perPerson = Math.floor(cents / selectedMembers.length);
      const remainder = cents - perPerson * selectedMembers.length;

      const splits = selectedMembers.map((userId, idx) => {
        const member = group.members.find((m) => m.user._id === userId);
        return {
          userId,
          userName: member?.user.name || "",
          amount: ((perPerson + (idx === 0 ? remainder : 0)) / 100).toFixed(2),
        };
      });
      setCustomSplits(splits);
    }
  }, [totalAmount, selectedMembers, splitType, group.members]);

  const handleMemberToggle = (userId: string) => {
    if (selectedMembers.includes(userId)) {
      setSelectedMembers(selectedMembers.filter((id) => id !== userId));
    } else {
      setSelectedMembers([...selectedMembers, userId]);
    }
  };

  const handleSplitAmountChange = (userId: string, value: string) => {
    setCustomSplits(
      customSplits.map((s) =>
        s.userId === userId ? { ...s, amount: value } : s,
      ),
    );
  };

  const onSubmit = async (data: FormData) => {
    const cents = Math.round(parseFloat(data.totalAmount) * 100);

    // Calculate splits
    const splits = customSplits.map((s) => ({
      user: s.userId,
      owedAmount: Math.round(parseFloat(s.amount) * 100),
    }));

    const totalSplit = splits.reduce((sum, s) => sum + s.owedAmount, 0);

    if (totalSplit !== cents) {
      alert(
        `Split amounts ($${(totalSplit / 100).toFixed(2)}) must equal total amount ($${data.totalAmount})`,
      );
      return;
    }

    if (splits.length === 0) {
      alert("Please select at least one member");
      return;
    }

    const action = await dispatch(
      createTransaction({
        groupId: group._id,
        data: {
          description: data.description,
          category: data.category,
          totalAmount: cents,
          paidBy: data.paidBy,
          splits,
          date: data.date,
        },
      }),
    );

    if (createTransaction.fulfilled.match(action)) {
      onClose();
    }
  };

  const isSettlement = category === "SETTLEMENT";

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-semibold mb-4">
          {isSettlement ? "Record Settlement" : "Add Expense"}
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Category */}
          <div>
            <label className="block text-sm mb-2">Type</label>
            <div className="flex gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value="EXPENSE"
                  {...register("category")}
                  className="rounded"
                />
                <span className="text-sm">Expense</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value="SETTLEMENT"
                  {...register("category")}
                  className="rounded"
                />
                <span className="text-sm">Settlement</span>
              </label>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm mb-1">Description</label>
            <input
              className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
              placeholder={
                isSettlement ? "Settlement payment" : "Dinner, groceries, etc."
              }
              {...register("description")}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-400">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm mb-1">Amount ($)</label>
            <input
              type="number"
              step="0.01"
              className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
              placeholder="0.00"
              {...register("totalAmount")}
            />
            {errors.totalAmount && (
              <p className="mt-1 text-xs text-red-400">
                {errors.totalAmount.message}
              </p>
            )}
          </div>

          {/* Paid by */}
          <div>
            <label className="block text-sm mb-1">Paid by</label>
            <select
              className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
              {...register("paidBy")}
            >
              <option value="">Select member</option>
              {group.members.map((member) => (
                <option key={member.user._id} value={member.user._id}>
                  {member.user.name} {member.user._id === user?._id && "(you)"}
                </option>
              ))}
            </select>
            {errors.paidBy && (
              <p className="mt-1 text-xs text-red-400">
                {errors.paidBy.message}
              </p>
            )}
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm mb-1">Date</label>
            <input
              type="date"
              className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
              {...register("date")}
            />
          </div>

          {/* Split Configuration */}
          {!isSettlement && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-sm">Split between</label>
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setSplitType("equal")}
                    className={`px-3 py-1 rounded ${
                      splitType === "equal"
                        ? "bg-sky-600"
                        : "bg-slate-800 hover:bg-slate-700"
                    }`}
                  >
                    Equal
                  </button>
                  <button
                    type="button"
                    onClick={() => setSplitType("custom")}
                    className={`px-3 py-1 rounded ${
                      splitType === "custom"
                        ? "bg-sky-600"
                        : "bg-slate-800 hover:bg-slate-700"
                    }`}
                  >
                    Custom
                  </button>
                </div>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto">
                {group.members.map((member) => {
                  const isSelected = selectedMembers.includes(member.user._id);
                  const split = customSplits.find(
                    (s) => s.userId === member.user._id,
                  );

                  return (
                    <div
                      key={member.user._id}
                      className="flex items-center gap-3 p-3 bg-slate-950 rounded border border-slate-800"
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleMemberToggle(member.user._id)}
                        className="rounded"
                      />
                      <div className="flex-1">
                        <div className="text-sm font-medium">
                          {member.user.name}
                        </div>
                        <div className="text-xs text-slate-400">
                          {member.user.email}
                        </div>
                      </div>
                      {isSelected && splitType === "custom" && (
                        <input
                          type="number"
                          step="0.01"
                          value={split?.amount || "0.00"}
                          onChange={(e) =>
                            handleSplitAmountChange(
                              member.user._id,
                              e.target.value,
                            )
                          }
                          className="w-24 rounded bg-slate-900 border border-slate-700 px-2 py-1 text-sm text-right"
                          placeholder="0.00"
                        />
                      )}
                      {isSelected && splitType === "equal" && split && (
                        <div className="w-24 text-sm text-right text-slate-400">
                          ${split.amount}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="text-xs text-slate-400">
                Total split: $
                {customSplits
                  .reduce((sum, s) => sum + parseFloat(s.amount || "0"), 0)
                  .toFixed(2)}{" "}
                / ${totalAmount || "0.00"}
              </div>
            </div>
          )}

          {/* Settlement: Single recipient */}
          {isSettlement && (
            <div>
              <label className="block text-sm mb-1">Paid to</label>
              <select
                className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
                value={selectedMembers[0] || ""}
                onChange={(e) => {
                  const userId = e.target.value;
                  setSelectedMembers(userId ? [userId] : []);
                  if (userId) {
                    const cents = Math.round(
                      parseFloat(totalAmount || "0") * 100,
                    );
                    setCustomSplits([
                      {
                        userId,
                        userName:
                          group.members.find((m) => m.user._id === userId)?.user
                            .name || "",
                        amount: (cents / 100).toFixed(2),
                      },
                    ]);
                  }
                }}
              >
                <option value="">Select recipient</option>
                {group.members
                  .filter((m) => m.user._id !== watch("paidBy"))
                  .map((member) => (
                    <option key={member.user._id} value={member.user._id}>
                      {member.user.name}
                    </option>
                  ))}
              </select>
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
              disabled={loading}
              className="px-4 py-2 rounded bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-sm font-medium"
            >
              {loading
                ? "Creating..."
                : isSettlement
                  ? "Record Settlement"
                  : "Add Expense"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
