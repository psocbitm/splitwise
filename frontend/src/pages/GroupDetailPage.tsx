// src/pages/GroupDetailPage.tsx
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import {
  fetchGroupById,
  deleteGroup,
  leaveGroup,
} from "../features/groups/groupThunk";
import { clearSelectedGroup } from "../features/groups/groupSlice";
import {
  fetchTransactions,
  fetchGroupBalances,
} from "../features/transactions/transactionThunk";
import { clearTransactions } from "../features/transactions/transactionSlice";
import { Spinner } from "../components/Spinner";
import { GroupSettings } from "../components/groups/GroupSettings";
import { MembersList } from "../components/groups/MembersList";
import { CreateTransactionModal } from "../components/transactions/CreateTransactionModal";
import { TransactionsList } from "../components/transactions/TransactionsList";
import { BalancesView } from "../components/transactions/BalancesView";

export const GroupDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const {
    selectedGroup: group,
    loading: groupLoading,
    error: groupError,
  } = useAppSelector((s) => s.groups);
  const { user } = useAppSelector((s) => s.auth);
  const { page, pages } = useAppSelector((s) => s.transactions);

  const [activeTab, setActiveTab] = useState<
    "transactions" | "balances" | "members"
  >("transactions");
  const [showSettings, setShowSettings] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [showCreateTransaction, setShowCreateTransaction] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(fetchGroupById(id));
      dispatch(fetchTransactions({ groupId: id }));
      dispatch(fetchGroupBalances(id));
    }
    return () => {
      dispatch(clearSelectedGroup());
      dispatch(clearTransactions());
    };
  }, [dispatch, id]);

  const handleLoadMore = () => {
    if (id && page < pages) {
      dispatch(fetchTransactions({ groupId: id, page: page + 1 }));
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    const action = await dispatch(deleteGroup(id));
    if (deleteGroup.fulfilled.match(action)) {
      navigate("/groups");
    }
  };

  const handleLeave = async () => {
    if (!id) return;
    const action = await dispatch(leaveGroup(id));
    if (leaveGroup.fulfilled.match(action)) {
      navigate("/groups");
    }
  };

  if (groupLoading && !group) {
    return <Spinner />;
  }

  if (!group) {
    return (
      <div className="text-center py-12 text-slate-400">
        <p>Group not found</p>
      </div>
    );
  }

  const isCreator = group.createdBy._id === user?._id;
  const userMember = group.members.find((m) => m.user._id === user?._id);
  const isAdmin = userMember?.role === "admin";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <button
            onClick={() => navigate("/groups")}
            className="text-sm text-sky-400 hover:text-sky-300 mb-2"
          >
            ← Back to Groups
          </button>
          <h1 className="text-2xl font-semibold">{group.name}</h1>
          {group.description && (
            <p className="text-slate-400 mt-1">{group.description}</p>
          )}
          <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
            <span>{group.members.length} members</span>
            <span>•</span>
            <span>
              {group.simplifyDebts ? "Simplified debts" : "Full debts"}
            </span>
            {isCreator && (
              <>
                <span>•</span>
                <span className="text-slate-400">You're the creator</span>
              </>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          {isAdmin && (
            <button
              onClick={() => setShowSettings(true)}
              className="px-3 py-2 rounded bg-slate-800 hover:bg-slate-700 text-sm"
            >
              Settings
            </button>
          )}
          {!isCreator && (
            <button
              onClick={() => setShowLeaveConfirm(true)}
              className="px-3 py-2 rounded bg-slate-800 hover:bg-slate-700 text-sm text-red-400"
            >
              Leave Group
            </button>
          )}
          {isCreator && (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="px-3 py-2 rounded bg-red-900/20 hover:bg-red-900/30 text-sm text-red-400"
            >
              Delete Group
            </button>
          )}
        </div>
      </div>

      {groupError && (
        <div className="text-sm text-red-400 bg-red-950/40 border border-red-900 rounded px-4 py-3">
          {groupError}
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-slate-800">
        <div className="flex gap-6">
          <button
            onClick={() => setActiveTab("transactions")}
            className={`pb-3 border-b-2 transition ${
              activeTab === "transactions"
                ? "border-sky-500 text-sky-400"
                : "border-transparent text-slate-400 hover:text-slate-300"
            }`}
          >
            Transactions
          </button>
          <button
            onClick={() => setActiveTab("balances")}
            className={`pb-3 border-b-2 transition ${
              activeTab === "balances"
                ? "border-sky-500 text-sky-400"
                : "border-transparent text-slate-400 hover:text-slate-300"
            }`}
          >
            Balances
          </button>
          <button
            onClick={() => setActiveTab("members")}
            className={`pb-3 border-b-2 transition ${
              activeTab === "members"
                ? "border-sky-500 text-sky-400"
                : "border-transparent text-slate-400 hover:text-slate-300"
            }`}
          >
            Members
          </button>
        </div>
      </div>

      {/* Add Transaction Button */}
      {activeTab === "transactions" && (
        <button
          onClick={() => setShowCreateTransaction(true)}
          className="w-full sm:w-auto px-4 py-2 rounded bg-sky-600 hover:bg-sky-500 text-sm font-medium"
        >
          + Add Expense
        </button>
      )}

      {/* Tab Content */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        {activeTab === "transactions" && (
          <div>
            <h2 className="font-semibold mb-4">All Transactions</h2>
            <TransactionsList
              onLoadMore={handleLoadMore}
              hasMore={page < pages}
            />
          </div>
        )}

        {activeTab === "balances" && (
          <div>
            <h2 className="font-semibold mb-4">Current Balances</h2>
            <BalancesView groupId={group._id} />
          </div>
        )}

        {activeTab === "members" && <MembersList group={group} />}
      </div>

      {/* Modals */}
      {showSettings && (
        <GroupSettings group={group} onClose={() => setShowSettings(false)} />
      )}

      {showCreateTransaction && (
        <CreateTransactionModal
          group={group}
          onClose={() => setShowCreateTransaction(false)}
        />
      )}

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-2">Delete Group?</h3>
            <p className="text-sm text-slate-400 mb-4">
              This will permanently delete the group and all its data. This
              cannot be undone.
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
                disabled={groupLoading}
                className="px-4 py-2 rounded bg-red-600 hover:bg-red-500 disabled:opacity-60 text-sm font-medium"
              >
                {groupLoading ? "Deleting..." : "Delete Group"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showLeaveConfirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-2">Leave Group?</h3>
            <p className="text-sm text-slate-400 mb-4">
              You'll no longer be able to access this group's transactions and
              balances.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowLeaveConfirm(false)}
                className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleLeave}
                disabled={groupLoading}
                className="px-4 py-2 rounded bg-red-600 hover:bg-red-500 disabled:opacity-60 text-sm font-medium"
              >
                {groupLoading ? "Leaving..." : "Leave Group"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
