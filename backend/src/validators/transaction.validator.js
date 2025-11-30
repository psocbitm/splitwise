// backend/src/validators/transaction.validator.js
// FIXED: Added validation to ensure paidBy is in splits for EXPENSE

import Joi from "joi";

const objectId = Joi.string()
  .pattern(/^[0-9a-fA-F]{24}$/)
  .message("Invalid ID");

const splitSchema = Joi.object({
  user: objectId.required(),
  owedAmount: Joi.number().integer().min(0).required(),
});

export const createTransactionSchema = Joi.object({
  description: Joi.string().trim().max(200).required(),
  category: Joi.string().valid("EXPENSE", "SETTLEMENT").required(),
  totalAmount: Joi.number().integer().min(1).required(),
  paidBy: objectId.required(),
  splits: Joi.array()
    .items(splitSchema)
    .min(1)
    .required()
    .custom((value, helpers) => {
      const sum = value.reduce((a, s) => a + s.owedAmount, 0);
      const total = helpers.state.ancestors[0].totalAmount;
      const paidBy = helpers.state.ancestors[0].paidBy;
      const category = helpers.state.ancestors[0].category;

      // Check sum equals total
      if (sum !== total) {
        return helpers.error("custom.splitSum");
      }

      // Check for duplicate users in splits
      const userIds = value.map((s) => s.user);
      const uniqueUsers = new Set(userIds);

      if (userIds.length !== uniqueUsers.size) {
        return helpers.error("custom.duplicateSplits");
      }

      // FIXED: For EXPENSE, verify paidBy is in splits (paying for themselves too)
      if (category === "EXPENSE") {
        const paidByInSplits = userIds.some(
          (userId) => userId.toString() === paidBy.toString(),
        );

        if (!paidByInSplits) {
          return helpers.error("custom.paidByNotInSplits");
        }
      }

      // Settlement validation
      if (category === "SETTLEMENT") {
        if (value.length !== 1 || value[0].owedAmount <= 0) {
          return helpers.error("custom.settlement");
        }
        // Settlement: paidBy pays, split[0].user receives
        if (value[0].user === paidBy) {
          return helpers.error("custom.settlementSelf");
        }
      }

      return value;
    }),
  date: Joi.date().iso().optional(),
}).messages({
  "custom.splitSum": "Splits sum must equal totalAmount",
  "custom.settlement": "Settlement must have exactly one positive split",
  "custom.settlementSelf": "Cannot settle with yourself",
  "custom.duplicateSplits": "Duplicate users in splits",
  "custom.paidByNotInSplits":
    "For expenses, the payer must be included in splits",
});

export const updateTransactionSchema = Joi.object({
  description: Joi.string().trim().max(200),
  date: Joi.date().iso(),
  splits: Joi.array().items(splitSchema).min(1),
  totalAmount: Joi.number().integer().min(1),
})
  .min(1)
  .custom((value, helpers) => {
    // If both splits and totalAmount updated, validate they match
    if (value.splits && value.totalAmount) {
      const sum = value.splits.reduce((a, s) => a + s.owedAmount, 0);
      if (sum !== value.totalAmount) {
        return helpers.error("custom.splitSum");
      }

      // Check for duplicates in updated splits
      const userIds = value.splits.map((s) => s.user);
      const uniqueUsers = new Set(userIds);
      if (userIds.length !== uniqueUsers.size) {
        return helpers.error("custom.duplicateSplits");
      }
    }
    // If only one is updated, must update both
    if (
      (value.splits && !value.totalAmount) ||
      (!value.splits && value.totalAmount)
    ) {
      return helpers.error("custom.splitAmountMismatch");
    }
    return value;
  })
  .messages({
    "custom.splitSum": "Splits sum must equal totalAmount",
    "custom.splitAmountMismatch":
      "Must update both splits and totalAmount together",
    "custom.duplicateSplits": "Duplicate users in splits",
  });
