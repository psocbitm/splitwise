import mongoose from "mongoose";

const splitSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  owedAmount: {
    type: Number,
    required: true,
    min: [0, "Owed amount cannot be negative"],
    validate: {
      validator: Number.isInteger,
      message: "Must be integer (cents)",
    },
  },
});

const transactionSchema = new mongoose.Schema(
  {
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      required: true,
    },
    description: { type: String, required: true, trim: true, maxlength: 200 },
    category: { type: String, enum: ["EXPENSE", "SETTLEMENT"], required: true },
    totalAmount: {
      type: Number,
      required: true,
      min: [0, "Amount cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Must be integer (cents)",
      },
    },
    paidBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    splits: [splitSchema],
    date: { type: Date, default: Date.now },
    isDeleted: { type: Boolean, default: false, select: false },
  },
  {
    timestamps: true,
    autoIndex: false, // Production: disable auto-indexing
  },
);

// FIX: In Mongoose 9, errors in middleware take priority.
// Throw errors instead of calling next(err)
transactionSchema.pre("save", async function () {
  if (!this.splits?.length) throw new Error("Splits required");

  const sum = this.splits.reduce((acc, s) => acc + s.owedAmount, 0);
  if (sum !== this.totalAmount) {
    throw new Error(`Splits sum (${sum}) ≠ totalAmount (${this.totalAmount})`);
  }

  if (this.category === "SETTLEMENT") {
    if (this.splits.length !== 1 || this.splits[0].owedAmount <= 0) {
      throw new Error("Settlement must have exactly one positive split");
    }
  }
});

// Indexes (schema-level for compounds)
// REMOVED: background option is no longer supported in Mongoose 9
transactionSchema.index({ group: 1, isDeleted: 1, date: -1 });
transactionSchema.index({ paidBy: 1, date: -1 });
transactionSchema.index({ "splits.user": 1 });

export default mongoose.model("Transaction", transactionSchema);
