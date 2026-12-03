import { db } from "../config/db.js";
import crypto from "node:crypto";
import { gateway } from "../config/payment.js";

export async function createPaymentOrder(req, res) {
  if (!gateway)
    return res
      .status(503)
      .json({ error: "Configure Razorpay test keys first" });
  const [[b]] = await db.query(
    "SELECT * FROM bookings WHERE id=? AND customer_id=?",
    [req.params.id, req.user.id],
  );
  if (!b || b.status !== "PENDING") return res.sendStatus(404);
  if (b.gateway_order_id)
    return res
      .status(409)
      .json({ error: "Payment order already created; reload bookings" });
  const order = await gateway.orders.create({
    amount: Math.round(Number(b.amount) * 100),
    currency: "INR",
    receipt: `booking_${b.id}`,
  });
  await db.query("UPDATE bookings SET gateway_order_id=? WHERE id=?", [
    order.id,
    b.id,
  ]);
  res.json({
    order_id: order.id,
    amount: order.amount,
    currency: "INR",
    key: process.env.RAZORPAY_KEY_ID,
  });
}

export async function verifyPayment(req, res) {
  if (!gateway) return res.sendStatus(503);
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    req.body;
  const [[b]] = await db.query(
    "SELECT b.*,c.owner_id FROM bookings b JOIN chargers c ON c.id=b.charger_id WHERE b.id=? AND b.customer_id=?",
    [req.params.id, req.user.id],
  );
  if (!b || b.status !== "PENDING" || b.gateway_order_id !== razorpay_order_id)
    return res.status(400).json({ error: "Invalid booking/order" });
  const signature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");
  if (
    typeof razorpay_signature !== "string" ||
    signature.length !== razorpay_signature.length ||
    !crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(razorpay_signature),
    )
  )
    return res.status(400).json({ error: "Invalid payment signature" });
  const payment = await gateway.payments.fetch(razorpay_payment_id);
  if (
    payment.order_id !== razorpay_order_id ||
    !["authorized", "captured"].includes(payment.status) ||
    Number(payment.amount) !== Math.round(Number(b.amount) * 100)
  )
    return res.status(400).json({ error: "Gateway payment not confirmed" });
  if (payment.status === "authorized")
    await gateway.payments.capture(
      razorpay_payment_id,
      Math.round(Number(b.amount) * 100),
      "INR",
    );
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [update] = await conn.query(
      "UPDATE bookings SET status='PAID',gateway_payment_id=? WHERE id=? AND status='PENDING'",
      [razorpay_payment_id, b.id],
    );
    if (update.affectedRows !== 1) throw Error("Booking already processed");
    const commission = Math.round(Number(b.amount) * 0.1 * 100) / 100;
    await conn.query(
      "INSERT INTO earnings(booking_id,owner_id,gross_amount,commission,owner_amount) VALUES(?,?,?,?,?)",
      [b.id, b.owner_id, b.amount, commission, Number(b.amount) - commission],
    );
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
  res.json({ ok: true });
}
