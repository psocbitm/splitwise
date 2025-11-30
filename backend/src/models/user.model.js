// backend/src/models/user.model.js
// FIXED: Proper toJSON that keeps _id and removes __v

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 50 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Invalid email"],
    },
    password: { type: String, required: true, minlength: 6, select: false },
    avatar: { type: String },
  },
  {
    timestamps: true,
    autoIndex: false,
  },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.matchPassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

// FIXED: Proper toJSON that converts _id to string and removes sensitive fields
userSchema.methods.toJSON = function () {
  const obj = this.toObject();

  // Remove sensitive fields
  delete obj.password;
  delete obj.__v;

  // Convert _id to string for consistency
  obj._id = obj._id.toString();

  return obj;
};

// FIXED: Add transform option to schema for automatic conversion
userSchema.set("toJSON", {
  transform: function (doc, ret) {
    ret._id = ret._id.toString();
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model("User", userSchema);
