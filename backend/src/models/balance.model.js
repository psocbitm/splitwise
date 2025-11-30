// backend/src/models/balance.model.js
// FIXED: Removed broken canonicalization hook that destroyed semantic meaning

import mongoose from "mongoose";

const balanceSchema = new mongoose.Schema(
  {
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      required: true,
    },
    from: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    }, // debtor
    to: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    }, // creditor
    amount: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Amount in cents",
      },
    },
  },
  {
    timestamps: true,
    autoIndex: false,
  },
);

// REMOVED: The broken pre-save hook that swapped from/to
// This was destroying the semantic meaning of debtor/creditor
// The recalculateBalances function creates them correctly

// Indexes (schema-level)
// FIXED: Proper index for unique balance records
balanceSchema.index(
  { group: 1, from: 1, to: 1 },
  { unique: true, name: "ix_group_from_to" },
);

balanceSchema.index({ group: 1, from: 1 }, { name: "ix_group_from" });

balanceSchema.index({ group: 1, to: 1 }, { name: "ix_group_to" });

export default mongoose.model("Balance", balanceSchema);
