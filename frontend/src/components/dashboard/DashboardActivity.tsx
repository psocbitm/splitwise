// src/components/dashboard/DashboardActivity.tsx
// FIXED: Removed state setting in useEffect, used proper data fetching pattern

import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchGroups } from "../../features/groups/groupThunk";
import { fetchTransactions } from "../../features/transactions/transactionThunk";
import type { Transaction } from "../../features/transactions/transactionTypes";
import { IndianRupee, ReceiptIndianRupee } from "lucide-react";

interface ActivityItem {
  transaction: Transaction;
  groupId: string;
  groupName: string;
}

export const DashboardActivity = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { groups } = useAppSelector((s) => s.groups);
  const { user } = useAppSelector((s) => s.auth);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  // FIXED: Move data fetching to proper effect with cleanup
  useEffect(() => {
    let cancelled = false;

    const loadActivity = async () => {
      try {
        // Fetch groups first
        const groupsAction = await dispatch(fetchGroups());

        if (cancelled) return;

        if (!fetchGroups.fulfilled.match(groupsAction)) {
          setLoading(false);
          return;
        }

        const fetchedGroups = groupsAction.payload;

        // Fetch transactions for each group
        const activityPromises = fetchedGroups.map(async (group) => {
          const action = await dispatch(
            fetchTransactions({ groupId: group._id, limit: 5 }),
          );
          if (fetchTransactions.fulfilled.match(action)) {
            return action.payload.transactions.map((tx: Transaction) => ({
              transaction: tx,
              groupId: group._id,
              groupName: group.name,
            }));
          }
          return [];
        });

        const results = await Promise.all(activityPromises);

        if (cancelled) return;

        const allActivities = results.flat();

        // Sort by date (most recent first)
        allActivities.sort(
          (a, b) =>
            new Date(b.transaction.date).getTime() -
            new Date(a.transaction.date).getTime(),
        );

        setActivities(allActivities.slice(0, 10));
        setLoading(false);
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to load activity:", error);
          setLoading(false);
        }
      }
    };

    loadActivity();

    // Cleanup function to prevent state updates after unmount
    return () => {
      cancelled = true;
    };
  }, [dispatch]); // FIXED: Only depend on dispatch

  const formatAmount = (cents: number) => (cents / 100).toFixed(2);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const getActivityIcon = (transaction: Transaction) => {
    if (transaction.category === "SETTLEMENT") {
      return <IndianRupee />;
    }
    return <ReceiptIndianRupee />;
  };

  const getActivityDescription = (activity: ActivityItem) => {
    const { transaction } = activity;
    const paidByUser =
      typeof transaction.paidBy === "string"
        ? { name: "Someone", _id: transaction.paidBy }
        : transaction.paidBy;

    const isYou = paidByUser._id === user?._id;
    const payer = isYou ? "You" : paidByUser.name;

    if (transaction.category === "SETTLEMENT") {
      return `${payer} recorded a settlement`;
    }

    return `${payer} added "${transaction.description}"`;
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8 text-slate-400 text-sm">
        Loading activity...
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400">
        <p className="text-lg mb-2">No recent activity</p>
        <p className="text-sm">Start by adding an expense to a group</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {activities.map((activity) => {
        const { transaction, groupId, groupName } = activity;

        return (
          <div
            key={transaction._id}
            onClick={() => navigate(`/groups/${groupId}`)}
            className="flex items-start gap-3 p-4 bg-slate-900 border border-slate-800 rounded-lg hover:border-slate-700 cursor-pointer transition"
          >
            <div className="text-2xl">{getActivityIcon(transaction)}</div>

            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium mb-1">
                {getActivityDescription(activity)}
              </div>
              <div className="text-xs text-slate-400">
                {groupName} • {formatDate(transaction.date)}
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-sm font-semibold">
                ${formatAmount(transaction.totalAmount)}
              </div>
              {transaction.category === "SETTLEMENT" && (
                <div className="text-xs text-green-400 mt-0.5">Settlement</div>
              )}
            </div>
          </div>
        );
      })}

      {activities.length >= 10 && (
        <button
          onClick={() => navigate("/groups")}
          className="w-full py-2 text-sm text-sky-400 hover:text-sky-300"
        >
          View all activity →
        </button>
      )}
    </div>
  );
};
