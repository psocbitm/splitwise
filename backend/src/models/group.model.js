
import mongoose from "mongoose";

const memberSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  joinedAt: { type: Date, default: Date.now },
  role: { type: String, enum: ["admin", "member"], default: "member" },
});

const groupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, maxlength: 500 },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    members: [memberSchema],
    simplifyDebts: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    autoIndex: false,
  },
);



groupSchema.index(
  { _id: 1, "members.user": 1 },
  { unique: true, sparse: true, name: "unique_member_per_group" },
);


groupSchema.index({ "members.user": 1, isActive: 1 });

export default mongoose.model("Group", groupSchema);
