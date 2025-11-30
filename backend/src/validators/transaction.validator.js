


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

      
      if (sum !== total) {
        return helpers.error("custom.splitSum");
      }

      
      const userIds = value.map((s) => s.user);
      const uniqueUsers = new Set(userIds);

      if (userIds.length !== uniqueUsers.size) {
        return helpers.error("custom.duplicateSplits");
      }

      
      if (category === "EXPENSE") {
        const paidByInSplits = userIds.some(
          (userId) => userId.toString() === paidBy.toString(),
        );

        if (!paidByInSplits) {
          return helpers.error("custom.paidByNotInSplits");
        }
      }

      
      if (category === "SETTLEMENT") {
        if (value.length !== 1 || value[0].owedAmount <= 0) {
          return helpers.error("custom.settlement");
        }
        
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
    
    if (value.splits && value.totalAmount) {
      const sum = value.splits.reduce((a, s) => a + s.owedAmount, 0);
      if (sum !== value.totalAmount) {
        return helpers.error("custom.splitSum");
      }

      
      const userIds = value.splits.map((s) => s.user);
      const uniqueUsers = new Set(userIds);
      if (userIds.length !== uniqueUsers.size) {
        return helpers.error("custom.duplicateSplits");
      }
    }
    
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
