import HttpError from "../errors/http-error.js";

export const errorHandler = (err, req, res, next) => {
  if (err instanceof HttpError) {
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });
  }

  console.error("UNHANDLED ERROR:", err);
  res.status(500).json({
    status: "error",
    message: "Something went wrong",
  });
};
