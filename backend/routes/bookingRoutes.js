import express from "express";
import {
  createBooking,
  getMyBookings,
  getBookingDetails,
} from "../controllers/bookingController.js";
import { auth } from "../middleware/authenticate.js";
const wrap = (fn) => (req, res, next) =>
  Promise.resolve()
    .then(() => fn(req, res))
    .catch(next);

const router = express.Router();

router.post("/api/bookings", auth, wrap(createBooking));
router.get("/api/bookings", auth, wrap(getMyBookings));
router.get("/api/bookings/:id/details", auth, wrap(getBookingDetails));

export default router;
