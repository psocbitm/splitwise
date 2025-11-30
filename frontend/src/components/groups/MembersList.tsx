// src/components/groups/MembersList.tsx
import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { addMembers, removeMember } from "../../features/groups/groupThunk";
import type { Group } from "../../features/groups/groupTypes";
import { UserSearchInput } from "./UserSearchInput";

interface Props {
  group: Group;
}

export const MembersList = ({ group }: Props) => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const { loading } = useAppSelector((s) => s.groups);
  const [showAddMembers, setShowAddMembers] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);

  const userMember = group.members.find((m) => m.user._id === user?._id);
  const isAdmin = userMember?.role === "admin";

  const handleAddMembers = async () => {
    if (selectedUsers.length === 0) return;
    const action = await dispatch(
      addMembers({ groupId: group._id, data: { userIds: selectedUsers } }),
    );
    if (addMembers.fulfilled.match(action)) {
      setSelectedUsers([]);
      setShowAddMembers(false);
    }
  };

  const handleRemove = async (memberId: string) => {
    await dispatch(removeMember({ groupId: group._id, memberId }));
    setConfirmRemove(null);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold">Members ({group.members.length})</h2>
        {isAdmin && !showAddMembers && (
          <button
            onClick={() => setShowAddMembers(true)}
            className="text-sm text-sky-400 hover:text-sky-300"
          >
            + Add Members
          </button>
        )}
      </div>

      {showAddMembers && (
        <div className="mb-4 p-4 bg-slate-950 rounded border border-slate-700">
          <h3 className="text-sm font-medium mb-2">Add New Members</h3>
          <UserSearchInput
            selectedUserIds={[
              ...selectedUsers,
              ...group.members.map((m) => m.user._id),
            ]}
            onSelect={(userId) => setSelectedUsers([...selectedUsers, userId])}
            onRemove={(userId) =>
              setSelectedUsers(selectedUsers.filter((id) => id !== userId))
            }
          />
          <div className="flex gap-2 mt-3">
            <button
              onClick={handleAddMembers}
              disabled={loading || selectedUsers.length === 0}
              className="px-3 py-1.5 rounded bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-sm"
            >
              Add
            </button>
            <button
              onClick={() => {
                setShowAddMembers(false);
                setSelectedUsers([]);
              }}
              className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {group.members.map((member) => {
          const isCurrentUser = member.user._id === user?._id;
          const isCreator = member.user._id === group.createdBy._id;
          const canRemove = isAdmin && !isCreator && !isCurrentUser;

          return (
            <div
              key={member._id}
              className="flex items-center justify-between p-3 bg-slate-950 rounded border border-slate-800"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-sm font-medium">
                  {member.user.name[0].toUpperCase()}
                </div>
                <div>
                  <div className="font-medium text-sm">
                    {member.user.name}
                    {isCurrentUser && (
                      <span className="ml-2 text-xs text-slate-500">(you)</span>
                    )}
                  </div>
                  <div className="text-xs text-slate-400">
                    {member.user.email}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {member.role === "admin" && (
                  <span className="text-xs px-2 py-1 rounded bg-slate-800 text-slate-300">
                    Admin
                  </span>
                )}
                {isCreator && (
                  <span className="text-xs px-2 py-1 rounded bg-slate-800 text-slate-300">
                    Creator
                  </span>
                )}
                {canRemove && (
                  <button
                    onClick={() => setConfirmRemove(member.user._id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {confirmRemove && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-2">Remove Member?</h3>
            <p className="text-sm text-slate-400 mb-4">
              This member will lose access to this group immediately.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirmRemove(null)}
                className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => handleRemove(confirmRemove)}
                disabled={loading}
                className="px-4 py-2 rounded bg-red-600 hover:bg-red-500 disabled:opacity-60 text-sm"
              >
                {loading ? "Removing..." : "Remove"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
