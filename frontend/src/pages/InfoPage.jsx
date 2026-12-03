import React from "react";

export default function InfoPage({ page }) {
  if (page === "about") {
    return (
      <section className="panel wide">
        <p className="eyebrow">ABOUT US</p>
        <h2>Making local EV charging easier</h2>
        <p>
          Co-Charger brings electric vehicle drivers and local charger owners
          together. Drivers can discover available charging locations, reserve a
          time, and pay for a booking online. Charger owners can share their
          equipment with the community and earn from bookings.
        </p>
        <div className="cards">
          <article>
            <h3>For drivers</h3>
            <p>
              Explore nearby approved chargers, compare connector types and
              hourly prices, then book a future time slot. Map locations are
              approximate until a paid booking unlocks the exact directions.
            </p>
          </article>
          <article>
            <h3>For charger owners</h3>
            <p>
              Add your charger, provide its details and pricing, and manage your
              listing. Once approved, it can be discovered by drivers. Track
              your booking earnings and payouts from your account.
            </p>
          </article>
        </div>
      </section>
    );
  }

  return (
    <section className="panel wide">
      <p className="eyebrow">CONTACT</p>
      <h2>How can we help?</h2>
      <p>
        For help with Co-Charger, contact your platform administrator using the
        support channel provided by your organization. Include enough
        information for them to investigate, but never share your password or
        payment credentials.
      </p>
      <div className="cards">
        <article>
          <h3>Booking or payment question</h3>
          <p>
            Include the booking number, the email on your account, and a short
            description of the issue. For a payment concern, note whether the
            booking still appears as pending.
          </p>
        </article>
        <article>
          <h3>Charger listing question</h3>
          <p>
            Include the charger title and account email, and mention whether you
            are asking about a new submission, its approval status, or an
            existing listing.
          </p>
        </article>
      </div>
    </section>
  );
}
