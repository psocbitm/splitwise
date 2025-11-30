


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


router.get("/search", userCtrl.search);


router.patch("/me", validate(updateProfileSchema), userCtrl.updateMe);


router.patch(
  "/me/password",
  validate(changePasswordSchema),
  userCtrl.updatePassword,
);


router.get("/:id", userCtrl.getOne);

export default router;
