// src/validators/group.validator.js
import Joi from "joi";

const objectId = Joi.string()
  .pattern(/^[0-9a-fA-F]{24}$/)
  .message("{{#label}} must be a valid MongoDB ObjectId (24 hex characters)");

export const createGroupSchema = Joi.object({
  name: Joi.string().trim().max(100).required(),
  simplifyDebts: Joi.boolean().default(true),
  memberIds: Joi.array().items(objectId).optional().unique(),
});

export const updateGroupSchema = Joi.object({
  name: Joi.string().trim().max(100),
  simplifyDebts: Joi.boolean(),
}).min(1);

export const addMembersSchema = Joi.object({
  userIds: Joi.array().items(objectId).min(1).required().unique().messages({
    "array.min": "At least one user ID is required",
    "array.unique": "Duplicate user IDs are not allowed",
  }),
});
