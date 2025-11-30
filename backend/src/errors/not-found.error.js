import HttpError from "./http-error.js";
export class NotFoundError extends HttpError {
  constructor(message = "Not Found") {
    super(message, 404);
  }
}
