import { db } from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function register(req, res) {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password || password.length < 8)
    return res
      .status(400)
      .json({ error: "Name, email and password (8+ characters) required" });
  const [old] = await db.query("SELECT id FROM users WHERE email=?", [email]);
  if (old.length)
    return res.status(409).json({ error: "Email already exists" });
  const hash = await bcrypt.hash(password, 12);
  await db.query(
    "INSERT INTO users(name,email,password_hash,phone) VALUES(?,?,?,?)",
    [name, email, hash, phone || null],
  );
  res.status(201).json({ message: "Registered; please login" });
}

export async function login(req, res) {
  const [rows] = await db.query("SELECT * FROM users WHERE email=?", [
    req.body.email,
  ]);
  const u = rows[0];
  if (!u || !(await bcrypt.compare(req.body.password || "", u.password_hash)))
    return res.status(401).json({ error: "Invalid credentials" });
  const user = publicUser(u);
  const token = jwt.sign({ id: u.id, role: u.role }, process.env.JWT_SECRET, {
    expiresIn: "2h",
  });
  res.json({ token, user });
}

export async function getMe(req, res) {
  const [[u]] = await db.query(
    "SELECT id,name,email,role FROM users WHERE id=?",
    [req.user.id],
  );
  if (!u) return res.sendStatus(401);
  res.json(u);
}
