// backend/src/models/balance.model.js
import mongoose from "mongoose";

const balanceSchema = new mongoose.Schema(
  {
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      required: true,
    },
    from: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, // debtor
    to: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, // creditor
    amount: {
      type: Number,
      required: true,
      min: 0,
      validate: { validator: Number.isInteger, message: "Amount in cents" },
    },
  },
  {
    timestamps: true,
    autoIndex: false,
  },
);

// FIXED: Canonical ordering - maintain amount direction when swapping
balanceSchema.pre("save", async function () {
  // Ensure from._id < to._id for canonical form
  // But this doesn't make semantic sense - we should NOT swap debtor/creditor
  // Remove this hook as it breaks the semantic meaning of from/to
  // The recalculateBalances function should create them correctly
});

// Indexes (schema-level)
balanceSchema.index({ group: 1, from: 1, to: 1 }, { unique: true });
balanceSchema.index({ group: 1, from: 1 });
balanceSchema.index({ group: 1, to: 1 });

export default mongoose.model("Balance", balanceSchema);
