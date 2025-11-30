// src/components/transactions/TransactionFilters.tsx
import { useState } from "react";
import type { Group } from "../../features/groups/groupTypes";

interface FilterOptions {
  category: "ALL" | "EXPENSE" | "SETTLEMENT";
  memberId: string;
  dateFrom: string;
  dateTo: string;
  searchQuery: string;
}

interface Props {
  group: Group;
  onFilterChange: (filters: FilterOptions) => void;
}

export const TransactionFilters = ({ group, onFilterChange }: Props) => {
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    category: "ALL",
    memberId: "",
    dateFrom: "",
    dateTo: "",
    searchQuery: "",
  });

  const handleFilterChange = (key: keyof FilterOptions, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const clearFilters = () => {
    const defaultFilters: FilterOptions = {
      category: "ALL",
      memberId: "",
      dateFrom: "",
      dateTo: "",
      searchQuery: "",
    };
    setFilters(defaultFilters);
    onFilterChange(defaultFilters);
  };

  const hasActiveFilters =
    filters.category !== "ALL" ||
    filters.memberId ||
    filters.dateFrom ||
    filters.dateTo ||
    filters.searchQuery;

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex gap-3">
        <input
          type="text"
          value={filters.searchQuery}
          onChange={(e) => handleFilterChange("searchQuery", e.target.value)}
          placeholder="Search transactions..."
          className="flex-1 rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
        />
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-sm flex items-center gap-2"
        >
          <span>Filters</span>
          {hasActiveFilters && (
            <span className="px-2 py-0.5 rounded-full bg-sky-600 text-xs">
              {Object.values(filters).filter((v) => v && v !== "ALL").length}
            </span>
          )}
        </button>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-medium text-sm">Filters</h3>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-xs text-sky-400 hover:text-sky-300"
              >
                Clear all
              </button>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {/* Category Filter */}
            <div>
              <label className="block text-xs text-slate-400 mb-1">Type</label>
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange("category", e.target.value)}
                className="w-full rounded bg-slate-900 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
              >
                <option value="ALL">All Types</option>
                <option value="EXPENSE">Expenses</option>
                <option value="SETTLEMENT">Settlements</option>
              </select>
            </div>

            {/* Member Filter */}
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Member
              </label>
              <select
                value={filters.memberId}
                onChange={(e) => handleFilterChange("memberId", e.target.value)}
                className="w-full rounded bg-slate-900 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
              >
                <option value="">All Members</option>
                {group.members.map((member) => (
                  <option key={member.user._id} value={member.user._id}>
                    {member.user.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Date From */}
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                From Date
              </label>
              <input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => handleFilterChange("dateFrom", e.target.value)}
                className="w-full rounded bg-slate-900 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
            </div>

            {/* Date To */}
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                To Date
              </label>
              <input
                type="date"
                value={filters.dateTo}
                onChange={(e) => handleFilterChange("dateTo", e.target.value)}
                className="w-full rounded bg-slate-900 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
