import { db } from "../config/db.js";

export function healthCheck(req, res) {
  return res.json({ ok: true });
}

export async function getAll(req, res) {
  const [rows] = await db.query(
    "SELECT id, title, connector_type, power_kw, price_per_hour, ROUND(latitude, 2) approximate_latitude, ROUND(longitude, 2) approximate_longitude FROM chargers WHERE status = 'APPROVED' ORDER BY id DESC",
  );

  return res.json(rows);
}

export async function insert(req, res) {
  const {
    title,
    connector_type,
    power_kw,
    price_per_hour,
    address,
    latitude,
    longitude,
  } = req.body;

  if (
    !title ||
    !connector_type ||
    !address ||
    !Number.isFinite(Number(latitude)) ||
    !Number.isFinite(Number(longitude)) ||
    Math.abs(Number(latitude)) > 90 ||
    Math.abs(Number(longitude)) > 180 ||
    !(Number(power_kw) > 0) ||
    !(Number(price_per_hour) > 0)
  ) {
    return res
      .status(400)
      .json({ error: "Valid charger fields and location required" });
  }

  await db.query(
    "INSERT INTO chargers(owner_id, title, connector_type, power_kw, price_per_hour, address, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [
      req.user.id,
      title,
      connector_type,
      power_kw,
      price_per_hour,
      address,
      latitude,
      longitude,
    ],
  );

  return res
    .status(201)
    .json({ message: "Charger submitted for admin approval" });
}

export async function getMyChargers(req, res) {
  const [rows] = await db.query("SELECT * FROM chargers WHERE owner_id = ?", [
    req.user.id,
  ]);
  return res.json(rows);
}

export async function getMyEarnings(req, res) {
  const [rows] = await db.query(
    "SELECT e.* FROM earnings e WHERE owner_id = ? ORDER BY id DESC",
    [req.user.id],
  );
  return res.json(rows);
}

export async function updateCharger(req, res) {
  const {
    title,
    connector_type,
    power_kw,
    price_per_hour,
    address,
    latitude,
    longitude,
  } = req.body;

  if (
    !title ||
    !connector_type ||
    !address ||
    !Number.isFinite(Number(latitude)) ||
    !Number.isFinite(Number(longitude)) ||
    Math.abs(Number(latitude)) > 90 ||
    Math.abs(Number(longitude)) > 180 ||
    !(Number(power_kw) > 0) ||
    !(Number(price_per_hour) > 0)
  ) {
    return res
      .status(400)
      .json({ error: "Valid charger fields and location required" });
  }

  const [result] = await db.query(
    "UPDATE chargers SET title = ?, connector_type = ?, power_kw = ?, price_per_hour = ?, address = ?, latitude = ?, longitude = ?, status = 'PENDING' WHERE id = ? AND owner_id = ?",
    [
      title,
      connector_type,
      power_kw,
      price_per_hour,
      address,
      latitude,
      longitude,
      req.params.id,
      req.user.id,
    ],
  );

  if (!result.affectedRows) {
    return res
      .status(404)
      .json({ error: "Charger not found or not owned by you" });
  }

  return res.json({
    message: "Charger updated and submitted for admin re-approval",
  });
}
