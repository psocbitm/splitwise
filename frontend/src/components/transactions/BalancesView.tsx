import { useState } from "react";
import { useAppSelector } from "../../app/hooks";
import { SettlementModal } from "./SettlementModal";
import type { Balance } from "../../features/transactions/transactionTypes";

interface Props {
  groupId: string;
}

export const BalancesView = ({ groupId }: Props) => {
  const { balances, loading } = useAppSelector((s) => s.transactions);
  const { user } = useAppSelector((s) => s.auth);
  const [settlementBalance, setSettlementBalance] = useState<Balance | null>(
    null,
  );

  const formatAmount = (cents: number) => (cents / 100).toFixed(2);

  const userBalances = balances.filter(
    (b) => b.from._id === user?._id || b.to._id === user?._id,
  );

  const totalOwed = balances
    .filter((b) => b.from._id === user?._id)
    .reduce((sum, b) => sum + b.amount, 0);

  const totalOwedToYou = balances
    .filter((b) => b.to._id === user?._id)
    .reduce((sum, b) => sum + b.amount, 0);

  const netBalance = totalOwedToYou - totalOwed;

  const groupedBalances = Object.values(
    userBalances.reduce(
      (acc, balance) => {
        const youOwe = balance.from._id === user?._id;
        const otherUser = youOwe ? balance.to : balance.from;
        const key = otherUser._id;

        if (!acc[key]) {
          acc[key] = {
            user: otherUser,
            balances: [],
          };
        }
        acc[key].balances.push(balance);
        return acc;
      },
      {} as Record<
        string,
        {
          user: Balance["from"];
          balances: Balance[];
        }
      >,
    ),
  );

  if (loading) {
    return (
      <div className="flex justify-center py-8 text-slate-400 text-sm">
        Loading balances...
      </div>
    );
  }

  if (balances.length === 0) {
    return (
      <div className="text-center py-8 text-slate-400">
        <p className="text-lg mb-2">All settled up! 🎉</p>
        <p className="text-sm">No outstanding balances in this group</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        <div className="bg-slate-950 border border-slate-800 rounded-lg p-6">
          <h3 className="text-sm text-slate-400 mb-2">Your Net Balance</h3>
          <div
            className={`text-3xl font-bold ${
              netBalance > 0
                ? "text-green-400"
                : netBalance < 0
                  ? "text-orange-400"
                  : "text-slate-400"
            }`}
          >
            {netBalance > 0 ? "+" : ""}${formatAmount(Math.abs(netBalance))}
          </div>
          <div className="mt-2 text-xs text-slate-500">
            {netBalance > 0 && "You are owed this amount"}
            {netBalance < 0 && "You owe this amount"}
            {netBalance === 0 && "You're all settled up"}
          </div>
        </div>

        {userBalances.length > 0 && (
          <div>
            <h3 className="text-sm text-slate-400 mb-3">Your Balances</h3>
            <div className="space-y-4">
              {groupedBalances.map(
                ({ user: otherUser, balances: groupBalances }) => (
                  <div
                    key={otherUser._id}
                    className="bg-slate-950 rounded-lg border border-slate-800 overflow-hidden"
                  >
                    <div className="p-3 bg-slate-900/50 border-b border-slate-800 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-medium">
                        {otherUser.name[0].toUpperCase()}
                      </div>
                      <div className="font-medium text-sm">
                        {otherUser.name}
                      </div>
                    </div>
                    <div className="divide-y divide-slate-800">
                      {groupBalances.map((balance) => {
                        const youOwe = balance.from._id === user?._id;
                        return (
                          <div
                            key={balance._id}
                            className="flex items-center justify-between p-4"
                          >
                            <div className="text-sm text-slate-400">
                              {youOwe ? "You owe" : "Owes you"}
                            </div>
                            <div className="text-right">
                              <div
                                className={`font-semibold ${
                                  youOwe ? "text-orange-400" : "text-green-400"
                                }`}
                              >
                                ${formatAmount(balance.amount)}
                              </div>
                              {youOwe && (
                                <button
                                  onClick={() => setSettlementBalance(balance)}
                                  className="mt-1 text-xs text-sky-400 hover:text-sky-300"
                                >
                                  Settle up
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ),
              )}
            </div>
          </div>
        )}

        {balances.length > userBalances.length && (
          <div>
            <h3 className="text-sm text-slate-400 mb-3">All Group Balances</h3>
            <div className="space-y-2">
              {balances
                .filter(
                  (b) => b.from._id !== user?._id && b.to._id !== user?._id,
                )
                .map((balance) => (
                  <div
                    key={balance._id}
                    className="flex items-center justify-between p-4 bg-slate-950 rounded-lg border border-slate-800"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-medium">
                        {balance.from.name[0].toUpperCase()}
                      </div>
                      <div className="text-sm">
                        <span className="font-medium">{balance.from.name}</span>
                        <span className="text-slate-400 mx-2">→</span>
                        <span className="font-medium">{balance.to.name}</span>
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-slate-300">
                      ${formatAmount(balance.amount)}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {settlementBalance && (
        <SettlementModal
          balance={settlementBalance}
          groupId={groupId}
          onClose={() => setSettlementBalance(null)}
        />
      )}
    </>
  );
};
