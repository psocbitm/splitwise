import { useState } from "react";
import type { Transaction } from "../../features/transactions/transactionTypes";
import type { Group } from "../../features/groups/groupTypes";

interface Props {
  transactions: Transaction[];
  group: Group;
}

export const TransactionExport = ({ transactions, group }: Props) => {
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFormat, setExportFormat] = useState<"csv" | "json">("csv");

  const formatAmount = (cents: number) => (cents / 100).toFixed(2);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US");
  };

  const exportToCSV = () => {
    const headers = [
      "Date",
      "Description",
      "Type",
      "Amount",
      "Paid By",
      "Split Count",
    ];

    const rows = transactions.map((tx) => {
      const paidByUser =
        typeof tx.paidBy === "string" ? "Unknown" : tx.paidBy.name;

      return [
        formatDate(tx.date),
        `"${tx.description}"`,
        tx.category,
        formatAmount(tx.totalAmount),
        paidByUser,
        tx.splits.length.toString(),
      ];
    });

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\n");

    downloadFile(
      csvContent,
      `${group.name}-transactions-${new Date().toISOString().split("T")[0]}.csv`,
      "text/csv",
    );
  };

  const exportToJSON = () => {
    const data = {
      group: {
        name: group.name,
        id: group._id,
        exportDate: new Date().toISOString(),
      },
      transactions: transactions.map((tx) => ({
        id: tx._id,
        date: tx.date,
        description: tx.description,
        category: tx.category,
        amount: formatAmount(tx.totalAmount),
        amountCents: tx.totalAmount,
        paidBy:
          typeof tx.paidBy === "string"
            ? { id: tx.paidBy }
            : {
                id: tx.paidBy._id,
                name: tx.paidBy.name,
                email: tx.paidBy.email,
              },
        splits: tx.splits.map((split) => ({
          user:
            typeof split.user === "string"
              ? { id: split.user }
              : {
                  id: split.user._id,
                  name: split.user.name,
                  email: split.user.email,
                },
          amount: formatAmount(split.owedAmount),
          amountCents: split.owedAmount,
        })),
        createdAt: tx.createdAt,
        updatedAt: tx.updatedAt,
      })),
    };

    const jsonContent = JSON.stringify(data, null, 2);

    downloadFile(
      jsonContent,
      `${group.name}-transactions-${new Date().toISOString().split("T")[0]}.json`,
      "application/json",
    );
  };

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setShowExportModal(false);
  };

  const handleExport = () => {
    if (exportFormat === "csv") {
      exportToCSV();
    } else {
      exportToJSON();
    }
  };

  return (
    <>
      <button
        onClick={() => setShowExportModal(true)}
        className="px-3 py-2 rounded bg-slate-800 hover:bg-slate-700 text-sm"
      >
        Export
      </button>

      {showExportModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Export Transactions</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm mb-2">Format</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-3 p-3 bg-slate-950 rounded border border-slate-800 cursor-pointer hover:border-slate-700">
                    <input
                      type="radio"
                      name="format"
                      value="csv"
                      checked={exportFormat === "csv"}
                      onChange={(e) => setExportFormat(e.target.value as "csv")}
                      className="rounded"
                    />
                    <div>
                      <div className="font-medium text-sm">CSV</div>
                      <div className="text-xs text-slate-400">
                        Spreadsheet-friendly format
                      </div>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 bg-slate-950 rounded border border-slate-800 cursor-pointer hover:border-slate-700">
                    <input
                      type="radio"
                      name="format"
                      value="json"
                      checked={exportFormat === "json"}
                      onChange={(e) =>
                        setExportFormat(e.target.value as "json")
                      }
                      className="rounded"
                    />
                    <div>
                      <div className="font-medium text-sm">JSON</div>
                      <div className="text-xs text-slate-400">
                        Complete data with all details
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              <div className="text-xs text-slate-400 bg-slate-950 border border-slate-800 rounded p-3">
                <div className="font-medium mb-1">Export includes:</div>
                <ul className="list-disc list-inside space-y-0.5">
                  <li>{transactions.length} transactions</li>
                  <li>Group: {group.name}</li>
                  <li>Date range and split details</li>
                </ul>
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-4 mt-4 border-t border-slate-800">
              <button
                onClick={() => setShowExportModal(false)}
                className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleExport}
                className="px-4 py-2 rounded bg-sky-600 hover:bg-sky-500 text-sm font-medium"
              >
                Export
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
