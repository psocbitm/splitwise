// backend/src/api/v1/routes/transaction.routes.js
import { Router } from "express";
import * as txCtrl from "../controllers/transaction.controller.js";
import { protect } from "../../../middleware/auth.middleware.js";
import { validate } from "../../../middleware/validate.middleware.js";
import {
  createTransactionSchema,
  updateTransactionSchema,
} from "../../../validators/transaction.validator.js";

const router = Router({ mergeParams: true }); // important for :groupId

router.use(protect);

// Get balances before individual transaction routes
router.route("/balances").get(txCtrl.getGroupBalances);

// NEW: Balance preview endpoint - must be before /:id routes
router.route("/balances/preview").get(txCtrl.getBalancesPreviewCtrl);

router
  .route("/")
  .post(validate(createTransactionSchema), txCtrl.create)
  .get(txCtrl.getAll);

router
  .route("/:id")
  .get(txCtrl.getOne)
  .patch(validate(updateTransactionSchema), txCtrl.update)
  .delete(txCtrl.remove);

router.post("/:id/restore", txCtrl.restore);

router.get("/:id/history", txCtrl.getHistory);

export default router;
