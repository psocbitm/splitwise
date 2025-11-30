// src/utils/catch-async.js - Minimal async error wrapper (no bloat, explicit next(err))
const catchAsync = (fn) => (req, res, next) => fn(req, res, next).catch(next);

export default catchAsync;