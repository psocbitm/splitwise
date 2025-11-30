// src/routes/group.routes.js
import { Router } from "express";
import * as groupCtrl from "../controllers/group.controller.js";
import { protect } from "../../../middleware/auth.middleware.js";
import { validate } from "../../../middleware/validate.middleware.js";
import {
  createGroupSchema,
  updateGroupSchema,
  addMembersSchema,
} from "../../../validators/group.validator.js";

const router = Router();

router.use(protect);

router
  .route("/")
  .post(validate(createGroupSchema), groupCtrl.create)
  .get(groupCtrl.getAll);

router
  .route("/:id")
  .get(groupCtrl.getOne)
  .patch(validate(updateGroupSchema), groupCtrl.update)
  .delete(groupCtrl.remove);

router.post(
  "/:id/members",
  validate(addMembersSchema),
  groupCtrl.addMembersCtrl,
);
router.delete("/:id/members/:memberId", groupCtrl.removeMemberCtrl);
router.post("/:id/leave", groupCtrl.leave);

export default router;
