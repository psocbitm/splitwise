


import jwt from "jsonwebtoken";

const { JWT_SECRET, JWT_EXPIRES_IN = "7d", NODE_ENV } = process.env;

export const signToken = (payload) =>
  jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

export const verifyToken = (token) => jwt.verify(token, JWT_SECRET);

export const setJwtCookie = (res, token) => {
  const isProduction = NODE_ENV === "production";

  res.cookie("jwt", token, {
    httpOnly: true,
    secure: isProduction, 
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, 
    
    signed: false, 
    
    
    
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
