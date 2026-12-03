import { db } from "./config/db.js";
import bcrypt from "bcryptjs";
import "dotenv/config";
if (
  !process.env.ADMIN_EMAIL ||
  !process.env.ADMIN_PASSWORD ||
  process.env.ADMIN_PASSWORD === "change_this_before_seed"
)
  throw Error("Set secure ADMIN_EMAIL and ADMIN_PASSWORD in .env");
const [existing] = await db.query(
  "SELECT id FROM users WHERE role='ADMIN' LIMIT 1",
);
if (existing.length)
  throw Error(
    "Admin already exists; create subsequent admins through admin endpoint",
  );
await db.query(
  "INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,'ADMIN')",
  [
    "Platform Admin",
    process.env.ADMIN_EMAIL,
    await bcrypt.hash(process.env.ADMIN_PASSWORD, 12),
  ],
);
console.log("Initial admin created");
await db.end();
