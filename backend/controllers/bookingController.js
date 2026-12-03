import { db } from "../config/db.js";

export async function createBooking(req, res) {
  const { charger_id, start_at, end_at } = req.body;
  const start = new Date(start_at);
  const end = new Date(end_at);
  const hours = (end - start) / 3600000;

  if (
    !Number.isFinite(hours) ||
    hours <= 0 ||
    hours > 24 ||
    start <= new Date()
  ) {
    return res.status(400).json({
      error: "Choose a future slot between 0 and 24 hours",
    });
  }

  const [[charger]] = await db.query(
    "SELECT * FROM chargers WHERE id = ? AND status = 'APPROVED'",
    [charger_id],
  );

  if (!charger) {
    return res.sendStatus(404);
  }

  if (charger.owner_id === req.user.id) {
    return res.status(400).json({ error: "Cannot book your own charger" });
  }

  const [overlap] = await db.query(
    "SELECT id FROM bookings WHERE charger_id = ? AND status IN ('PENDING', 'PAID') AND start_at < ? AND end_at > ?",
    [charger_id, end, start],
  );

  if (overlap.length > 0) {
    return res.status(409).json({ error: "Time slot unavailable" });
  }

  const amount = Math.round(Number(charger.price_per_hour) * hours * 100) / 100;
  const [result] = await db.query(
    "INSERT INTO bookings(charger_id, customer_id, start_at, end_at, amount) VALUES (?, ?, ?, ?, ?)",
    [charger_id, req.user.id, start, end, amount],
  );

  return res.status(201).json({ id: result.insertId, amount });
}

export async function getMyBookings(req, res) {
  const [rows] = await db.query(
    "SELECT b.id, b.charger_id, b.start_at, b.end_at, b.amount, b.status, c.title FROM bookings b JOIN chargers c ON c.id = b.charger_id WHERE b.customer_id = ? ORDER BY b.id DESC",
    [req.user.id],
  );

  return res.json(rows);
}

export async function getBookingDetails(req, res) {
  const [[row]] = await db.query(
    "SELECT c.title, c.address, c.latitude, c.longitude, u.name owner_name, u.phone owner_phone FROM bookings b JOIN chargers c ON c.id = b.charger_id JOIN users u ON u.id = c.owner_id WHERE b.id = ? AND b.customer_id = ? AND b.status = 'PAID'",
    [req.params.id, req.user.id],
  );

  if (!row) {
    return res
      .status(403)
      .json({ error: "Details available only after verified payment" });
  }

  return res.json(row);
}
