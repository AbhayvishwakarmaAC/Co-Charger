import express from "express";
import {
  createPaymentOrder,
  verifyPayment,
} from "../controllers/paymentController.js";
import { auth } from "../middleware/authenticate.js";
const wrap = (fn) => (req, res, next) =>
  Promise.resolve()
    .then(() => fn(req, res))
    .catch(next);

const router = express.Router();

router.post("/api/payments/order/:id", auth, wrap(createPaymentOrder));
router.post("/api/payments/verify/:id", auth, wrap(verifyPayment));

export default router;
