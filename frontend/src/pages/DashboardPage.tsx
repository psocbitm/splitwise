// src/pages/DashboardPage.tsx
import { useState } from "react";
import { useNavigate } from "react-router";
import { useAppSelector } from "../app/hooks";
import { DashboardBalances } from "../components/dashboard/DashboardBalances";
import { DashboardActivity } from "../components/dashboard/DashboardActivity";
import { ChartColumnDecreasing, IndianRupee, Users } from "lucide-react";

export const DashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useAppSelector((s) => s.auth);
  const [activeTab, setActiveTab] = useState<
    "overview" | "balances" | "activity"
  >("overview");

  return (
    <div className="space-y-6 w-full py-8">
      <div>
        <h1 className="text-2xl font-semibold mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-slate-400 text-sm">
          Manage your shared expenses and settle debts with friends
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-800">
        <div className="flex gap-6">
          <button
            onClick={() => setActiveTab("overview")}
            className={`pb-3 border-b-2 transition ${
              activeTab === "overview"
                ? "border-sky-500 text-sky-400"
                : "border-transparent text-slate-400 hover:text-slate-300"
            }`}
          >
            Overview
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
            onClick={() => setActiveTab("activity")}
            className={`pb-3 border-b-2 transition ${
              activeTab === "activity"
                ? "border-sky-500 text-sky-400"
                : "border-transparent text-slate-400 hover:text-slate-300"
            }`}
          >
            Activity
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <button
              onClick={() => navigate("/groups")}
              className="bg-slate-900 border border-slate-800 rounded-lg p-6 hover:border-slate-700 text-left transition"
            >
              <div className="text-3xl mb-2">
                <Users />
              </div>
              <h2 className="font-semibold mb-1">Your Groups</h2>
              <p className="text-sm text-slate-400">
                View and manage your expense groups
              </p>
            </button>

            <button
              onClick={() => setActiveTab("balances")}
              className="bg-slate-900 border border-slate-800 rounded-lg p-6 hover:border-slate-700 text-left transition"
            >
              <div className="text-3xl mb-2">
                <IndianRupee />
              </div>
              <h2 className="font-semibold mb-1">Balances</h2>
              <p className="text-sm text-slate-400">
                See who owes you and who you owe
              </p>
            </button>

            <button
              onClick={() => setActiveTab("activity")}
              className="bg-slate-900 border border-slate-800 rounded-lg p-6 hover:border-slate-700 text-left transition"
            >
              <div className="text-3xl mb-2">
                <ChartColumnDecreasing />
              </div>
              <h2 className="font-semibold mb-1">Activity</h2>
              <p className="text-sm text-slate-400">
                Recent transactions and updates
              </p>
            </button>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
            <h2 className="font-semibold mb-3">Quick Start</h2>
            <ol className="space-y-2 text-sm text-slate-300">
              <li className="flex gap-2">
                <span className="text-sky-400">1.</span>
                <span>Create a group or get added to one by a friend</span>
              </li>
              <li className="flex gap-2">
                <span className="text-sky-400">2.</span>
                <span>Add expenses and choose how to split them</span>
              </li>
              <li className="flex gap-2">
                <span className="text-sky-400">3.</span>
                <span>View balances and settle up when ready</span>
              </li>
            </ol>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
            <h2 className="font-semibold mb-4">Recent Activity</h2>
            <DashboardActivity />
          </div>
        </>
      )}

      {activeTab === "balances" && (
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
          <DashboardBalances />
        </div>
      )}

      {activeTab === "activity" && (
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
          <h2 className="font-semibold mb-4">Recent Activity</h2>
          <DashboardActivity />
        </div>
      )}
    </div>
  );
};
