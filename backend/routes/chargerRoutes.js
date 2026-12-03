import express from "express";
import {
  getAll,
  insert,
  getMyChargers,
  getMyEarnings,
  updateCharger,
} from "../controllers/chargerController.js";
import { auth } from "../middleware/authenticate.js";
const wrap = (fn) => (req, res, next) =>
  Promise.resolve()
    .then(() => fn(req, res))
    .catch(next);

const router = express.Router();

router.get("/api/chargers", wrap(getAll));
router.post("/api/chargers", auth, wrap(insert));
router.get("/api/owner/chargers", auth, wrap(getMyChargers));
router.get("/api/owner/earnings", auth, wrap(getMyEarnings));
router.put("/api/owner/chargers/:id", auth, wrap(updateCharger));

export default router;
