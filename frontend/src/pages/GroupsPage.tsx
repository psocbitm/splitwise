// src/pages/GroupsPage.tsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { fetchGroups } from "../features/groups/groupThunk";
import { Spinner } from "../components/Spinner";
import { CreateGroupModal } from "../components/groups/CreateGroupModal";

export const GroupsPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { groups, loading, error } = useAppSelector((s) => s.groups);
  const { user } = useAppSelector((s) => s.auth);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    dispatch(fetchGroups());
  }, [dispatch]);

  if (loading && groups.length === 0) {
    return <Spinner />;
  }

  return (
    <div className="space-y-6 w-screen">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Your Groups</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 rounded bg-sky-600 hover:bg-sky-500 text-sm font-medium"
        >
          Create Group
        </button>
      </div>

      {error && (
        <div className="text-sm text-red-400 bg-red-950/40 border border-red-900 rounded px-4 py-3">
          {error}
        </div>
      )}

      {groups.length === 0 ? (
        <div className="text-center py-12 text-slate-400">
          <p className="text-lg mb-2">No groups yet</p>
          <p className="text-sm">Create a group to start splitting expenses</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => {
            const isCreator = group.createdBy._id === user?._id;
            const memberCount = group.members.length;

            return (
              <div
                key={group._id}
                onClick={() => navigate(`/groups/${group._id}`)}
                className="bg-slate-900 border border-slate-800 rounded-lg p-4 hover:border-slate-700 cursor-pointer transition"
              >
                <h3 className="font-semibold text-lg mb-1">{group.name}</h3>
                {group.description && (
                  <p className="text-sm text-slate-400 mb-3 line-clamp-2">
                    {group.description}
                  </p>
                )}
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>
                    {memberCount} member{memberCount !== 1 ? "s" : ""}
                  </span>
                  {isCreator && (
                    <span className="px-2 py-1 rounded bg-slate-800 text-slate-300">
                      Admin
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showCreateModal && (
        <CreateGroupModal onClose={() => setShowCreateModal(false)} />
      )}
    </div>
  );
};
