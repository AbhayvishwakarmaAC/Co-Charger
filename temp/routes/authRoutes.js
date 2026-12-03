import express from "express";
import { register, login, getMe } from "../controllers/authController.js";
import { auth } from "../middleware/authenticate.js";
const wrap = (fn) => (req, res, next) =>
  Promise.resolve()
    .then(() => fn(req, res))
    .catch(next);

const router = express.Router();

router.post("/api/auth/register", wrap(register));
router.post("/api/auth/login", wrap(login));
router.get("/api/auth/me", auth, wrap(getMe));

export default router;
