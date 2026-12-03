import React from "react";

export default function OwnerPage({ chargers, earnings, onEdit }) {
  return (
    <>
      <h2>My chargers</h2>
      {chargers.map((charger) => (
        <article key={charger.id}>
          {charger.title} — {charger.status} — ₹{charger.price_per_hour}/hour{" "}
          <button onClick={() => onEdit(charger)}>Edit charger & location</button>
        </article>
      ))}
      <h2>Owner earnings (payout tracking)</h2>
      {earnings.map((earning) => (
        <article key={earning.id}>
          Booking #{earning.booking_id}: ₹{earning.owner_amount} earned, ₹
          {earning.commission} commission — payout {earning.payout_status}
        </article>
      ))}
    </>
  );
}
