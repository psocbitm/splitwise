// backend/src/api/v1/services/auth.service.js
// FIXED: Return consistent user structure with _id

import User from "../../../models/user.model.js";
import { signToken } from "../../../libs/jwt.js";
import { UnauthorizedError } from "../../../errors/unauthorized.error.js";

export const registerUser = async (data) => {
  const user = await User.create(data);
  const token = signToken({ id: user._id });

  // FIXED: Return user object with _id (consistent with MongoDB/Mongoose)
  return {
    user: {
      _id: user._id.toString(),
      name: user.name,
      email: user.email,
    },
    token,
  };
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    throw new UnauthorizedError("Invalid credentials");
  }

  const token = signToken({ id: user._id });

  // FIXED: Return user object with _id (consistent with MongoDB/Mongoose)
  return {
    user: {
      _id: user._id.toString(),
      name: user.name,
      email: user.email,
    },
    token,
  };
};
