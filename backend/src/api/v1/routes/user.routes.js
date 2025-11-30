// backend/src/api/v1/routes/user.routes.js
// NEW: User management routes

import { Router } from "express";
import * as userCtrl from "../controllers/user.controller.js";
import { protect } from "../../../middleware/auth.middleware.js";
import { validate } from "../../../middleware/validate.middleware.js";
import {
  updateProfileSchema,
  changePasswordSchema,
} from "../../../validators/user.validator.js";

const router = Router();

router.use(protect);

// Search users (for adding to groups)
router.get("/search", userCtrl.search);

// Update own profile
router.patch("/me", validate(updateProfileSchema), userCtrl.updateMe);

// Change password
router.patch(
  "/me/password",
  validate(changePasswordSchema),
  userCtrl.updatePassword,
);

// Get user by ID
router.get("/:id", userCtrl.getOne);

export default router;
