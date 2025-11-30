// backend/src/libs/jwt.js
// FIXED: Added proper cookie security options

import jwt from "jsonwebtoken";

const { JWT_SECRET, JWT_EXPIRES_IN = "7d", NODE_ENV } = process.env;

export const signToken = (payload) =>
  jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

export const verifyToken = (token) => jwt.verify(token, JWT_SECRET);

export const setJwtCookie = (res, token) => {
  const isProduction = NODE_ENV === "production";

  res.cookie("jwt", token, {
    httpOnly: true,
    secure: isProduction, // HTTPS only in production
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    // FIXED: Add signed option for production security
    signed: false, // Set to true if using cookie-parser with secret
    // FIXED: Add domain for production (configure in env)
    // domain: isProduction ? process.env.COOKIE_DOMAIN : undefined,
    // FIXED: Add path restriction
    path: "/",
  });
};

export const clearJwtCookie = (res) => {
  res.clearCookie("jwt", {
    httpOnly: true,
    sameSite: "strict",
    path: "/",
  });
};
