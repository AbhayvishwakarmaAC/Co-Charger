import express from "express";
import {
  getAllChargers,
  updateChargerStatus,
  createAdmin,
  getAllUsers,
  getAllBookings,
  getTotalCommission,
} from "../controllers/adminController.js";
import { auth } from "../middleware/authenticate.js";
import { admin } from "../middleware/authorize.js";

const router = express.Router();

router.get("/api/admin/chargers", auth, admin, getAllChargers);
router.patch("/api/admin/chargers/:id", auth, admin, updateChargerStatus);
router.post("/api/admin/admins", auth, admin, createAdmin);
router.get("/api/admin/users", auth, admin, getAllUsers);
router.get("/api/admin/bookings", auth, admin, getAllBookings);
router.get("/api/admin/commission", auth, admin, getTotalCommission);

export default router;
