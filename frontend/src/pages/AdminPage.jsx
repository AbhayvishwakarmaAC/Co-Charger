import React from "react";

export default function AdminPage({
  chargers,
  users,
  bookings,
  commission,
  form,
  onChange,
  onUpdateCharger,
  onCreateAdmin,
}) {
  return (
    <section className="admin-dashboard">
      <div className="admin-heading">
        <div>
          <p className="eyebrow">CONTROL CENTER</p>
          <h2>Admin dashboard</h2>
          <p>Review chargers and monitor platform activity.</p>
        </div>
      </div>

      <div className="admin-stats">
        <article>
          <span>Pending review</span>
          <strong>
            {chargers.filter((charger) => charger.status === "PENDING").length}
          </strong>
        </article>
        <article>
          <span>Registered users</span>
          <strong>{users.length}</strong>
        </article>
        <article>
          <span>Total bookings</span>
          <strong>{bookings.length}</strong>
        </article>
        <article>
          <span>Total commission earned</span>
          <strong>
            {Number(commission).toLocaleString("en-IN", {
              style: "currency",
              currency: "INR",
            })}
          </strong>
        </article>
      </div>

      <section className="admin-section">
        <div className="admin-section-heading">
          <h3>Charger approvals</h3>
          <span>{chargers.length} total</span>
        </div>
        {chargers.length === 0 ? (
          <p className="empty-state">No chargers have been submitted yet.</p>
        ) : (
          <div className="admin-list">
            {chargers.map((charger) => (
              <article className="admin-list-item" key={charger.id}>
                <div className="admin-item-info">
                  <strong>{charger.title}</strong>
                  <span>Owner: {charger.owner_name}</span>
                </div>
                <span
                  className={`status-badge status-${charger.status.toLowerCase()}`}
                >
                  {charger.status}
                </span>
                <div className="admin-actions">
                  {charger.status === "APPROVED" ? (
                    <button
                      className="danger-button"
                      onClick={() => onUpdateCharger(charger.id, "REJECTED")}
                    >
                      Disapprove
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => onUpdateCharger(charger.id, "APPROVED")}
                      >
                        Approve
                      </button>
                      <button
                        className="danger-button"
                        onClick={() => onUpdateCharger(charger.id, "REJECTED")}
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="admin-section">
        <div className="admin-section-heading">
          <h3>Users</h3>
          <span>{users.length} total</span>
        </div>
        {users.length === 0 ? (
          <p className="empty-state">No users found.</p>
        ) : (
          <div className="admin-list">
            {users.map((user) => (
              <article className="admin-list-item" key={user.id}>
                <div className="admin-item-info">
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                </div>
                <span className="status-badge status-role">{user.role}</span>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="admin-section">
        <div className="admin-section-heading">
          <h3>Bookings</h3>
          <span>{bookings.length} total</span>
        </div>
        {bookings.length === 0 ? (
          <p className="empty-state">No bookings found.</p>
        ) : (
          <div className="admin-list">
            {bookings.map((booking) => (
              <article className="admin-list-item" key={booking.id}>
                <div className="admin-item-info">
                  <strong>Booking #{booking.id}</strong>
                  <span>Amount: ₹{booking.amount}</span>
                </div>
                <span
                  className={`status-badge status-${booking.status.toLowerCase()}`}
                >
                  {booking.status}
                </span>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="admin-section">
        <h3>Create another admin</h3>
        <form className="panel admin-form" onSubmit={onCreateAdmin}>
          <input
            name="name"
            placeholder="Admin name"
            value={form.name || ""}
            minLength={2}
            maxLength={100}
            autoComplete="name"
            onChange={onChange}
            required
          />
          <input
            name="email"
            type="email"
            placeholder="Admin email"
            value={form.email || ""}
            maxLength={254}
            autoComplete="email"
            onChange={onChange}
            required
          />
          <input
            name="password"
            type="password"
            placeholder="Secure password (12+ characters)"
            value={form.password || ""}
            minLength={12}
            maxLength={128}
            autoComplete="new-password"
            onChange={onChange}
            required
          />
          <button>Create admin</button>
        </form>
      </section>
    </section>
  );
}
