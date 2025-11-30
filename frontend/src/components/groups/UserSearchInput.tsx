// src/components/groups/UserSearchInput.tsx
import { useState, useEffect } from "react";
import { searchUsers, type User } from "../../features/users/userThunk";
import { useAppDispatch } from "../../app/hooks";

interface Props {
  selectedUserIds: string[];
  onSelect: (userId: string) => void;
  onRemove: (userId: string) => void;
}

export const UserSearchInput = ({
  selectedUserIds,
  onSelect,
  onRemove,
}: Props) => {
  const dispatch = useAppDispatch();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<User[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      setShowResults(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      const action = await dispatch(searchUsers({ query, limit: 5 }));
      if (searchUsers.fulfilled.match(action)) {
        setResults(
          action.payload.filter((u) => !selectedUserIds.includes(u._id)),
        );
        setShowResults(true);
      }
      setLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, dispatch, selectedUserIds]);

  const handleSelect = (user: User) => {
    onSelect(user._id);
    setSelectedUsers([...selectedUsers, user]);
    setQuery("");
    setShowResults(false);
    setResults([]);
  };

  const handleRemove = (userId: string) => {
    onRemove(userId);
    setSelectedUsers(selectedUsers.filter((u) => u._id !== userId));
  };

  return (
    <div className="space-y-2">
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length >= 2 && setShowResults(true)}
          placeholder="Search by name or email..."
          className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
        />
        {loading && (
          <div className="absolute right-3 top-2.5 text-xs text-slate-500">
            Searching...
          </div>
        )}

        {showResults && results.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-slate-950 border border-slate-700 rounded shadow-lg z-10 max-h-48 overflow-y-auto">
            {results.map((user) => (
              <button
                key={user._id}
                type="button"
                onClick={() => handleSelect(user)}
                className="w-full px-3 py-2 hover:bg-slate-800 text-left text-sm"
              >
                <div className="font-medium">{user.name}</div>
                <div className="text-xs text-slate-400">{user.email}</div>
              </button>
            ))}
          </div>
        )}

        {showResults &&
          results.length === 0 &&
          query.length >= 2 &&
          !loading && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-slate-950 border border-slate-700 rounded shadow-lg z-10 px-3 py-2 text-sm text-slate-400">
              No users found
            </div>
          )}
      </div>

      {selectedUsers.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedUsers.map((user) => (
            <div
              key={user._id}
              className="flex items-center gap-2 bg-slate-800 rounded px-3 py-1 text-sm"
            >
              <span>{user.name}</span>
              <button
                type="button"
                onClick={() => handleRemove(user._id)}
                className="text-slate-400 hover:text-slate-200"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
