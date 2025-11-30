import mongoose from "mongoose";

const transactionHistorySchema = new mongoose.Schema(
  {
    transaction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Transaction",
      required: true,
      index: true,
    },
    modifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    action: {
      type: String,
      enum: ["CREATED", "UPDATED", "DELETED", "RESTORED"],
      required: true,
    },
    // Full snapshot of the transaction at the time of change
    snapshot: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    // Optional: only changed fields (for faster UI diff)
    changedFields: [
      {
        type: String,
      },
    ],
    // Optional: reason/comment (e.g., "Fixed amount", "Wrong split")
    note: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  {
    timestamps: {
      createdAt: "recordedAt",
      updatedAt: false,
    },
    autoIndex: false,
  },
);

// Compound index for fast history lookup
transactionHistorySchema.index(
  { transaction: 1, recordedAt: -1 },
  { name: "ix_transaction_recordedAt" },
);

// Index for user activity log
transactionHistorySchema.index(
  { modifiedBy: 1, recordedAt: -1 },
  { name: "ix_modifiedBy_recordedAt" },
);

export default mongoose.model("TransactionHistory", transactionHistorySchema);
