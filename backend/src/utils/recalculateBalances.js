// backend/src/utils/recalculateBalances.js
import Balance from "../models/balance.model.js";
import Transaction from "../models/transaction.model.js";
import Group from "../models/group.model.js";

export const recalculateBalances = async (groupId) => {
  const group = await Group.findById(groupId).select("simplifyDebts");
  if (!group) throw new Error("Group not found");

  const transactions = await Transaction.find({
    group: groupId,
    isDeleted: false,
    category: "EXPENSE",
  }).select("paidBy splits totalAmount");

  await Balance.deleteMany({ group: groupId });

  const balancesToInsert = [];

  if (group.simplifyDebts) {
    // ───── SIMPLIFIED: Minimize number of transactions (greedy matching) ─────
    const net = {};

    for (const tx of transactions) {
      net[tx.paidBy] = (net[tx.paidBy] || 0) + tx.totalAmount;
      for (const split of tx.splits) {
        net[split.user] = (net[split.user] || 0) - split.owedAmount;
      }
    }

    const debtors = [];
    const creditors = [];

    for (const [userId, amount] of Object.entries(net)) {
      if (Math.abs(amount) < 1) continue;
      if (amount > 0) creditors.push({ user: userId, amount });
      else debtors.push({ user: userId, amount: -amount });
    }

    let i = 0,
      j = 0;
    while (i < debtors.length && j < creditors.length) {
      const d = debtors[i];
      const c = creditors[j];
      const settle = Math.min(d.amount, c.amount);

      balancesToInsert.push({
        group: groupId,
        from: d.user,
        to: c.user,
        amount: settle,
      });

      d.amount -= settle;
      c.amount -= settle;
      if (d.amount < 1) i++;
      if (c.amount < 1) j++;
    }
  } else {
    // ───── NON-SIMPLIFIED: Pairwise net balances (NO cross-reduction) ─────
    // We build a 2D matrix of who owes whom
    const owes = {}; // owes[from][to] = amount

    for (const tx of transactions) {
      for (const split of tx.splits) {
        const debtor = split.user.toString();
        const creditor = tx.paidBy.toString();

        if (debtor === creditor) continue;

        if (!owes[debtor]) owes[debtor] = {};
        if (!owes[debtor][creditor]) owes[debtor][creditor] = 0;

        owes[debtor][creditor] += split.owedAmount;
      }
    }

    // Now net per pair (in both directions)
    const visited = new Set();
    for (const debtor in owes) {
      for (const creditor in owes[debtor]) {
        const revKey = `${creditor}-${debtor}`;
        if (visited.has(revKey)) continue;
        visited.add(`${debtor}-${creditor}`);

        const forward = owes[debtor][creditor] || 0;
        const backward = (owes[creditor] && owes[creditor][debtor]) || 0;

        if (forward > backward) {
          balancesToInsert.push({
            group: groupId,
            from: debtor,
            to: creditor,
            amount: forward - backward,
          });
        } else if (backward > forward) {
          balancesToInsert.push({
            group: groupId,
            from: creditor,
            to: debtor,
            amount: backward - forward,
          });
        }
        // else equal → zero → skip
      }
    }
  }

  if (balancesToInsert.length > 0) {
    await Balance.insertMany(balancesToInsert);
  }

  return await Balance.find({ group: groupId }).populate(
    "from to",
    "name email avatar",
  );
};
