import express from "express";
import cors from "cors";
import "dotenv/config";

import authRoutes from "./routes/authRoutes.js";
import chargerRoutes from "./routes/chargerRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

const app = express();
const port = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  }),
);
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.use(authRoutes, chargerRoutes, bookingRoutes, paymentRoutes, adminRoutes);

app.use((err, req, res, next) => {
  console.error(err);

  let statusCode = 500;
  let message = "Server error";

  if (err.code === "ER_DUP_ENTRY") {
    statusCode = 409;
    message = "Duplicate record";
  }

  res.status(statusCode).json({ error: message });
});

app.listen(port, () => {
  console.log(`API running on port ${port}`);
});
