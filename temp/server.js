import express from "express";
import cors from "cors";
import "dotenv/config";
import authRoutes from "./routes/authRoutes.js";
import chargerRoutes from "./routes/chargerRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());
app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use(authRoutes, chargerRoutes, bookingRoutes, paymentRoutes, adminRoutes);
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.code === "ER_DUP_ENTRY" ? 409 : 500).json({
    error: err.code === "ER_DUP_ENTRY" ? "Duplicate record" : "Server error",
  });
});
app.listen(process.env.PORT || 5000, () =>
  console.log("API running on port " + (process.env.PORT || 5000)),
);
