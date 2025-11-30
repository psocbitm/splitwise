// backend/src/app.js
// FIXED: Express 5 compatibility and proper middleware setup

import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import authRoutes from "./api/v1/routes/auth.routes.js";
import groupRoutes from "./api/v1/routes/group.routes.js";
import userRoutes from "./api/v1/routes/user.routes.js";
import transactionRoutes from "./api/v1/routes/transaction.routes.js";
import { errorHandler } from "./middleware/error-handler.middleware.js";
import { NotFoundError } from "./errors/not-found.error.js";

const app = express();

// CORS configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  }),
);

// Body parsing middleware
app.use(express.json({ limit: "10mb" }));
// FIXED: Add urlencoded middleware with explicit extended option (Express 5 requirement)
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Cookie parser
app.use(cookieParser());

// FIXED: Add request logging in development
if (process.env.NODE_ENV !== "production") {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
  });
}

// Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/groups", groupRoutes);
app.use("/api/v1/groups/:groupId/transactions", transactionRoutes);

// Health check
app.get("/health", (req, res) =>
  res.json({ status: "OK", time: new Date().toISOString() }),
);

// FIXED: Catch-all 404 handler for Express 5
// Express 5 doesn't support "*" wildcard, use middleware without path
app.use((req, res, next) => {
  next(new NotFoundError(`Route ${req.originalUrl} not found`));
});

// Global error handler
app.use(errorHandler);

export default app;
