import { db } from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const MIN_PASSWORD_LENGTH = 8;

function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function register(req, res) {
    console.log("Register request body:", req.body); // Debugging line
  const { name, email, password, phone } = req.body;

  if (!name || !email || !password || password.length < MIN_PASSWORD_LENGTH) {
    return res.status(400).json({
      error: "Name, email and password (8+ characters) required",
    });
  }

  const [existingUsers] = await db.query(
    "SELECT id FROM users WHERE email = ?",
    [email],
  );
  if (existingUsers.length > 0) {
    return res.status(409).json({ error: "Email already exists" });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const insertQuery =
    "INSERT INTO users(name, email, password_hash, phone) VALUES (?, ?, ?, ?)";
  await db.query(insertQuery, [name, email, passwordHash, phone || null]);

  return res.status(201).json({ message: "Registered; please login" });
}

export async function login(req, res) {
    console.log("Login request body:", req.body); // Debugging line
  const { email, password } = req.body;

  const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
  const user = rows[0];

  if (!user || !(await bcrypt.compare(password || "", user.password_hash))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "2h" },
  );

  return res.json({
    token,
    user: toPublicUser(user),
  });
}

export async function getMe(req, res) {
  const [rows] = await db.query(
    "SELECT id, name, email, role FROM users WHERE id = ?",
    [req.user.id],
  );
  const currentUser = rows[0];

  if (!currentUser) {
    return res.sendStatus(401);
  }

  return res.json(currentUser);
}
