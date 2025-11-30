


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


app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  }),
);


app.use(express.json({ limit: "10mb" }));

app.use(express.urlencoded({ extended: true, limit: "10mb" }));


app.use(cookieParser());


if (process.env.NODE_ENV !== "production") {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
  });
}


app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/groups", groupRoutes);
app.use("/api/v1/groups/:groupId/transactions", transactionRoutes);


app.get("/health", (req, res) =>
  res.json({ status: "OK", time: new Date().toISOString() }),
);



app.use((req, res, next) => {
  next(new NotFoundError(`Route ${req.originalUrl} not found`));
});


app.use(errorHandler);

export default app;
