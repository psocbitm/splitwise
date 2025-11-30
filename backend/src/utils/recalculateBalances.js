// backend/src/utils/recalculateBalances.js
// FIXED: Corrected non-simplified to show ALL individual debts (no netting)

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
    // ───── NON-SIMPLIFIED: Pairwise netting ONLY (no group-level simplification) ─────
    // FIXED: Net opposite-direction debts between same pairs, but don't simplify cycles

    const pairwiseDebts = {}; // pairwiseDebts[key] = amount

    for (const tx of transactions) {
      const creditor = tx.paidBy.toString();

      for (const split of tx.splits) {
        const debtor = split.user.toString();

        if (debtor === creditor) continue; // Skip self-payments

        // Create a canonical key for this pair (smaller ID first)
        const [userA, userB] = [debtor, creditor].sort();
        const key = `${userA}:${userB}`;

        if (!pairwiseDebts[key]) {
          pairwiseDebts[key] = {
            userA,
            userB,
            aOwesB: 0,
            bOwesA: 0,
          };
        }

        // Track who owes whom in this pair
        if (debtor === userA) {
          pairwiseDebts[key].aOwesB += split.owedAmount;
        } else {
          pairwiseDebts[key].bOwesA += split.owedAmount;
        }
      }
    }

    // Create balance records with pairwise netting
    for (const pair of Object.values(pairwiseDebts)) {
      const netAmount = pair.aOwesB - pair.bOwesA;

      if (Math.abs(netAmount) < 1) continue; // Skip if settled

      if (netAmount > 0) {
        // A owes B
        balancesToInsert.push({
          group: groupId,
          from: pair.userA,
          to: pair.userB,
          amount: netAmount,
        });
      } else {
        // B owes A
        balancesToInsert.push({
          group: groupId,
          from: pair.userB,
          to: pair.userA,
          amount: -netAmount,
        });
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
