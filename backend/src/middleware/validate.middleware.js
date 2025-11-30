import { BadRequestError } from "../errors/bad-request.error.js";

export const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    const msg = error.details.map((d) => d.message).join(", ");
    return next(new BadRequestError(msg));
  }
  next();
};
