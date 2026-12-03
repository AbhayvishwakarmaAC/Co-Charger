import { db } from "../config/db.js";
import bcrypt from "bcryptjs";

export async function getAllChargers(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT c.*, u.name AS owner_name FROM chargers c JOIN users u ON u.id = c.owner_id ORDER BY c.id DESC",
    );

    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch chargers" });
  }
}

export async function updateChargerStatus(req, res) {
  try {
    const chargerId = req.params.id;
    const status = req.body.status;

    if (!["APPROVED", "REJECTED", "PENDING"].includes(status)) {
      return res.status(400).json({ error: "Invalid charger status" });
    }

    await db.query("UPDATE chargers SET status = ? WHERE id = ?", [
      status,
      chargerId,
    ]);

    return res.json({ ok: true });
  } catch (error) {
    return res.status(500).json({ error: "Failed to update charger" });
  }
}

export async function createAdmin(req, res) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password || password.length < 12) {
      return res.status(400).json({
        error: "Name, email and 12+ character password required",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await db.query(
      "INSERT INTO users(name, email, password_hash, role) VALUES(?, ?, ?, 'ADMIN')",
      [name, email, hashedPassword],
    );

    return res.status(201).json({ message: "Admin created" });
  } catch (error) {
    return res.status(500).json({ error: "Failed to create admin" });
  }
}

export async function getAllUsers(req, res) {
  try {
    const selectQuery =
      "SELECT id, name, email, role, created_at FROM users ORDER BY id DESC";
    const [rows] = await db.query(selectQuery);

    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch users" });
  }
}

export async function getAllBookings(req, res) {
  try {
    const selectQuery =
      "SELECT b.*, u.name AS user_name, c.title AS charger_name FROM bookings b JOIN users u ON u.id = b.customer_id JOIN chargers c ON c.id = b.charger_id ORDER BY b.id DESC";
    const [rows] = await db.query(selectQuery);

    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch bookings" });
  }
}

// Not Working
export async function getTotalCommission(req, res) {
  try {
    const [[row]] = await db.query(
      "SELECT COALESCE(SUM(commission), 0) AS total_commission FROM earnings",
    );

    return res.json({ total_commission: row.total_commission});
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch total commission" });
  }
}
