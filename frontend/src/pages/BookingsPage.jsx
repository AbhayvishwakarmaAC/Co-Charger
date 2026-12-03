import React from "react";

export default function BookingsPage({
  bookings,
  details,
  onPay,
  onShowDetails,
}) {
  return (
    <>
      <h2>My bookings</h2>
      {bookings.map((booking) => (
        <article key={booking.id}>
          <h3>
            {booking.title} — Booking #{booking.id}
          </h3>
          <p>
            ₹{booking.amount} • {booking.status} •{" "}
            {new Date(booking.start_at).toLocaleString()}
          </p>
          {booking.status === "PENDING" && (
            <button onClick={() => onPay(booking)}>Pay with Razorpay</button>
          )}
          {booking.status === "PAID" && (
            <button onClick={() => onShowDetails(booking.id)}>
              Show exact details
            </button>
          )}
          {details[booking.id] && (
            <div>
              <p>{details[booking.id].address}</p>
              <p>
                Owner: {details[booking.id].owner_name} —{" "}
                {details[booking.id].owner_phone || "Phone not provided"}
              </p>
              <a
                target="_blank"
                rel="noreferrer"
                href={`https://www.google.com/maps/dir/?api=1&destination=${details[booking.id].latitude},${details[booking.id].longitude}`}
              >
                Open exact directions
              </a>
            </div>
          )}
        </article>
      ))}
    </>
  );
}
