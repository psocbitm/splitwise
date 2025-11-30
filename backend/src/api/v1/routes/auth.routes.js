import { Router } from "express";
import * as authCtrl from "../controllers/auth.controller.js";
import { protect } from "../../../middleware/auth.middleware.js";
import { validate } from "../../../middleware/validate.middleware.js";
import {
  registerSchema,
  loginSchema,
} from "../../../validators/auth.validator.js";

const router = Router();

router.post("/register", validate(registerSchema), authCtrl.register);
router.post("/login", validate(loginSchema), authCtrl.login);
router.post("/logout", authCtrl.logout);
router.get("/me", protect, authCtrl.me);

export default router;
