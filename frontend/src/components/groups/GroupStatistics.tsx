// src/components/groups/GroupStatistics.tsx
import { useMemo } from "react";
import type { Group } from "../../features/groups/groupTypes";
import type { Transaction } from "../../features/transactions/transactionTypes";

interface Props {
  group: Group;
  transactions: Transaction[];
}

export const GroupStatistics = ({ group, transactions }: Props) => {
  const stats = useMemo(() => {
    const expenses = transactions.filter((t) => t.category === "EXPENSE");
    const settlements = transactions.filter((t) => t.category === "SETTLEMENT");

    const totalExpenses = expenses.reduce((sum, t) => sum + t.totalAmount, 0);
    const totalSettlements = settlements.reduce(
      (sum, t) => sum + t.totalAmount,
      0,
    );

    // Member statistics
    const memberStats: Record<
      string,
      { paid: number; owed: number; count: number }
    > = {};

    group.members.forEach((m) => {
      memberStats[m.user._id] = { paid: 0, owed: 0, count: 0 };
    });

    transactions.forEach((tx) => {
      const payerId = typeof tx.paidBy === "string" ? tx.paidBy : tx.paidBy._id;

      if (memberStats[payerId]) {
        memberStats[payerId].paid += tx.totalAmount;
        memberStats[payerId].count++;
      }

      tx.splits.forEach((split) => {
        const userId =
          typeof split.user === "string" ? split.user : split.user._id;
        if (memberStats[userId]) {
          memberStats[userId].owed += split.owedAmount;
        }
      });
    });

    // Calculate average expense
    const avgExpense =
      expenses.length > 0 ? totalExpenses / expenses.length : 0;

    // Find most active member
    let mostActiveId = "";
    let maxCount = 0;
    Object.entries(memberStats).forEach(([id, stats]) => {
      if (stats.count > maxCount) {
        maxCount = stats.count;
        mostActiveId = id;
      }
    });

    const mostActiveMember = group.members.find(
      (m) => m.user._id === mostActiveId,
    )?.user.name;

    return {
      totalExpenses,
      totalSettlements,
      expenseCount: expenses.length,
      settlementCount: settlements.length,
      avgExpense,
      mostActiveMember,
      memberStats,
    };
  }, [transactions, group]);

  const formatAmount = (cents: number) => (cents / 100).toFixed(2);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
          <div className="text-xs text-slate-400 mb-1">Total Expenses</div>
          <div className="text-2xl font-bold">
            ${formatAmount(stats.totalExpenses)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {stats.expenseCount} transactions
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
          <div className="text-xs text-slate-400 mb-1">Total Settlements</div>
          <div className="text-2xl font-bold text-green-400">
            ${formatAmount(stats.totalSettlements)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {stats.settlementCount} payments
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
          <div className="text-xs text-slate-400 mb-1">Average Expense</div>
          <div className="text-2xl font-bold">
            ${formatAmount(stats.avgExpense)}
          </div>
          <div className="text-xs text-slate-500 mt-1">per transaction</div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
          <div className="text-xs text-slate-400 mb-1">Most Active</div>
          <div className="text-lg font-bold truncate">
            {stats.mostActiveMember || "N/A"}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {Object.values(stats.memberStats).reduce(
              (max, s) => Math.max(max, s.count),
              0,
            )}{" "}
            transactions
          </div>
        </div>
      </div>

      {/* Member Statistics */}
      <div>
        <h3 className="text-sm font-semibold mb-3">Member Breakdown</h3>
        <div className="space-y-2">
          {group.members.map((member) => {
            const memberStat = stats.memberStats[member.user._id] || {
              paid: 0,
              owed: 0,
              count: 0,
            };
            const netBalance = memberStat.paid - memberStat.owed;

            return (
              <div
                key={member.user._id}
                className="bg-slate-950 border border-slate-800 rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-sm font-medium">
                      {member.user.name[0].toUpperCase()}
                    </div>
                    <div>
                      <div className="font-medium">{member.user.name}</div>
                      <div className="text-xs text-slate-400">
                        {memberStat.count} transactions
                      </div>
                    </div>
                  </div>
                  <div
                    className={`text-lg font-semibold ${
                      netBalance > 0
                        ? "text-green-400"
                        : netBalance < 0
                          ? "text-orange-400"
                          : "text-slate-400"
                    }`}
                  >
                    {netBalance > 0 ? "+" : ""}$
                    {formatAmount(Math.abs(netBalance))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="text-slate-500 mb-1">Total Paid</div>
                    <div className="font-medium">
                      ${formatAmount(memberStat.paid)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 mb-1">Total Owed</div>
                    <div className="font-medium">
                      ${formatAmount(memberStat.owed)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
