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
    
    snapshot: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    
    changedFields: [
      {
        type: String,
      },
    ],
    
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


transactionHistorySchema.index(
  { transaction: 1, recordedAt: -1 },
  { name: "ix_transaction_recordedAt" },
);


transactionHistorySchema.index(
  { modifiedBy: 1, recordedAt: -1 },
  { name: "ix_modifiedBy_recordedAt" },
);

export default mongoose.model("TransactionHistory", transactionHistorySchema);
