import { registerUser, loginUser } from "../services/auth.service.js";
import { setJwtCookie, clearJwtCookie } from "../../../libs/jwt.js";

const handle = (fn) => (req, res, next) => fn(req, res, next).catch(next);

export const register = handle(async (req, res) => {
  const { user, token } = await registerUser(req.body);
  setJwtCookie(res, token);
  res.status(201).json({ status: "success", data: { user } });
});

export const login = handle(async (req, res) => {
  const { user, token } = await loginUser(req.body);
  setJwtCookie(res, token);
  res.json({ status: "success", data: { user } });
});

export const logout = (req, res) => {
  clearJwtCookie(res);
  res.json({ status: "success", message: "Logged out" });
};

export const me = (req, res) => {
  res.json({ status: "success", data: { user: req.user } });
};
