// backend/src/api/v1/services/balance.service.js
import Balance from "../../../models/balance.model.js";
import Transaction from "../../../models/transaction.model.js";
import Group from "../../../models/group.model.js";
import User from "../../../models/user.model.js";
import { NotFoundError } from "../../../errors/not-found.error.js";

export const getBalances = async (groupId, userId) => {
  // Ensure user is member (security)
  const group = await Group.findOne({
    _id: groupId,
    "members.user": userId,
    isActive: true,
  });

  if (!group) {
    throw new NotFoundError("Group not found or access denied");
  }

  return await Balance.find({ group: groupId }).populate(
    "from to",
    "name email avatar",
  );
};

// NEW: Preview balances with different simplification setting
export const getBalancesPreview = async (groupId, userId, simplifyDebts) => {
  // Ensure user is member (security)
  const group = await Group.findOne({
    _id: groupId,
    "members.user": userId,
    isActive: true,
  });

  if (!group) {
    throw new NotFoundError("Group not found or access denied");
  }

  // Get all transactions
  const transactions = await Transaction.find({
    group: groupId,
    isDeleted: false,
    category: "EXPENSE",
  }).select("paidBy splits totalAmount");

  const balances = [];

  if (simplifyDebts) {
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

      balances.push({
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
    // ───── NON-SIMPLIFIED: Pairwise netting ONLY ─────
    const pairwiseDebts = {};

    for (const tx of transactions) {
      const creditor = tx.paidBy.toString();

      for (const split of tx.splits) {
        const debtor = split.user.toString();

        if (debtor === creditor) continue;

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

        if (debtor === userA) {
          pairwiseDebts[key].aOwesB += split.owedAmount;
        } else {
          pairwiseDebts[key].bOwesA += split.owedAmount;
        }
      }
    }

    for (const pair of Object.values(pairwiseDebts)) {
      const netAmount = pair.aOwesB - pair.bOwesA;

      if (Math.abs(netAmount) < 1) continue;

      if (netAmount > 0) {
        balances.push({
          from: pair.userA,
          to: pair.userB,
          amount: netAmount,
        });
      } else {
        balances.push({
          from: pair.userB,
          to: pair.userA,
          amount: -netAmount,
        });
      }
    }
  }

  // Populate user details
  const userIds = new Set();
  balances.forEach((b) => {
    userIds.add(b.from.toString());
    userIds.add(b.to.toString());
  });

  const users = await User.find({ _id: { $in: Array.from(userIds) } }).select(
    "name email avatar",
  );

  const userMap = new Map();
  users.forEach((user) => {
    userMap.set(user._id.toString(), user);
  });

  const populatedBalances = balances.map((b) => ({
    from: userMap.get(b.from.toString()) || {
      _id: b.from,
      name: "Unknown",
      email: "",
    },
    to: userMap.get(b.to.toString()) || {
      _id: b.to,
      name: "Unknown",
      email: "",
    },
    amount: b.amount,
  }));

  return populatedBalances;
};
