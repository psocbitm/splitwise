// src/components/dashboard/DashboardBalances.tsx
// FIXED: Proper async data fetching pattern without state updates in useEffect

import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchGroups } from "../../features/groups/groupThunk";
import { fetchGroupBalances } from "../../features/transactions/transactionThunk";
import type { Balance } from "../../features/transactions/transactionTypes";

export const DashboardBalances = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { groups } = useAppSelector((s) => s.groups);
  const { user } = useAppSelector((s) => s.auth);
  const [allBalances, setAllBalances] = useState<Record<string, Balance[]>>({});
  const [loading, setLoading] = useState(true);

  // FIXED: Proper data fetching with cleanup
  useEffect(() => {
    let cancelled = false;

    const loadBalances = async () => {
      try {
        // Fetch groups first
        const groupsAction = await dispatch(fetchGroups());

        if (cancelled) return;

        if (!fetchGroups.fulfilled.match(groupsAction)) {
          setLoading(false);
          return;
        }

        const fetchedGroups = groupsAction.payload;

        // Fetch balances for each group
        const balancePromises = fetchedGroups.map(async (group) => {
          const action = await dispatch(fetchGroupBalances(group._id));
          if (fetchGroupBalances.fulfilled.match(action)) {
            return { groupId: group._id, balances: action.payload };
          }
          return { groupId: group._id, balances: [] };
        });

        const results = await Promise.all(balancePromises);

        if (cancelled) return;

        const balanceMap: Record<string, Balance[]> = {};
        results.forEach((r) => {
          balanceMap[r.groupId] = r.balances;
        });

        setAllBalances(balanceMap);
        setLoading(false);
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to load balances:", error);
          setLoading(false);
        }
      }
    };

    loadBalances();

    return () => {
      cancelled = true;
    };
  }, [dispatch]); // FIXED: Only depend on dispatch

  const formatAmount = (cents: number) => (cents / 100).toFixed(2);

  // Calculate user's total balance across all groups
  const userBalances = Object.entries(allBalances).flatMap(
    ([groupId, balances]) =>
      balances
        .filter((b) => b.from._id === user?._id || b.to._id === user?._id)
        .map((b) => ({ ...b, groupId })),
  );

  const totalOwed = userBalances
    .filter((b) => b.from._id === user?._id)
    .reduce((sum, b) => sum + b.amount, 0);

  const totalOwedToYou = userBalances
    .filter((b) => b.to._id === user?._id)
    .reduce((sum, b) => sum + b.amount, 0);

  const netBalance = totalOwedToYou - totalOwed;

  if (loading) {
    return (
      <div className="flex justify-center py-8 text-slate-400 text-sm">
        Loading balances...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
          <div className="text-xs text-slate-400 mb-1">Total Owed to You</div>
          <div className="text-2xl font-bold text-green-400">
            ${formatAmount(totalOwedToYou)}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
          <div className="text-xs text-slate-400 mb-1">Total You Owe</div>
          <div className="text-2xl font-bold text-orange-400">
            ${formatAmount(totalOwed)}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
          <div className="text-xs text-slate-400 mb-1">Net Balance</div>
          <div
            className={`text-2xl font-bold ${
              netBalance > 0
                ? "text-green-400"
                : netBalance < 0
                  ? "text-orange-400"
                  : "text-slate-400"
            }`}
          >
            {netBalance > 0 ? "+" : ""}${formatAmount(Math.abs(netBalance))}
          </div>
        </div>
      </div>

      {/* Detailed Balances */}
      {userBalances.length > 0 ? (
        <div>
          <h3 className="text-lg font-semibold mb-3">Your Balances</h3>
          <div className="space-y-2">
            {userBalances.map((balance) => {
              const youOwe = balance.from._id === user?._id;
              const otherUser = youOwe ? balance.to : balance.from;
              const group = groups.find((g) => g._id === balance.groupId);

              return (
                <div
                  key={balance._id}
                  onClick={() => navigate(`/groups/${balance.groupId}`)}
                  className="flex items-center justify-between p-4 bg-slate-900 border border-slate-800 rounded-lg hover:border-slate-700 cursor-pointer transition"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-sm font-medium">
                      {otherUser.name[0].toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium">{otherUser.name}</div>
                      <div className="text-xs text-slate-400">
                        {group?.name || "Unknown Group"}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div
                      className={`text-lg font-semibold ${
                        youOwe ? "text-orange-400" : "text-green-400"
                      }`}
                    >
                      {youOwe ? "-" : "+"}${formatAmount(balance.amount)}
                    </div>
                    <div className="text-xs text-slate-500">
                      {youOwe ? "you owe" : "owes you"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="text-center py-12 text-slate-400">
          <p className="text-lg mb-2">All settled up! 🎉</p>
          <p className="text-sm">You have no outstanding balances</p>
        </div>
      )}
    </div>
  );
};
