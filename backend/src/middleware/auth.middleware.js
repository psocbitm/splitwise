import { verifyToken } from "../libs/jwt.js";
import User from "../models/user.model.js";
import { UnauthorizedError } from "../errors/unauthorized.error.js";

export const protect = async (req, res, next) => {
  const token = req.cookies.jwt;
  if (!token) return next(new UnauthorizedError("Not authorized"));

  try {
    const { id } = verifyToken(token);
    const user = await User.findById(id);
    if (!user) return next(new UnauthorizedError("User not found"));

    req.user = user;
    next();
  } catch (err) {
    next(new UnauthorizedError("Invalid token"));
  }
};
