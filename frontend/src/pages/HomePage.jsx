import React, { useState } from "react";
import ChargerMap from "../components/ChargerMap.jsx";

const distance = (a, b, c, d) => {
  const R = 6371,
    r = Math.PI / 180,
    x = (c - a) * r,
    y = (d - b) * r,
    h =
      Math.sin(x / 2) ** 2 +
      Math.cos(a * r) * Math.cos(c * r) * Math.sin(y / 2) ** 2;
  return (2 * R * Math.asin(Math.sqrt(h))).toFixed(1);
};

export default function HomePage({
  chargers,
  loc,
  locating,
  onLocate,
  token,
  form,
  onChange,
  onBook,
  onNavigate,
}) {
  const [chargerSearch, setChargerSearch] = useState("");
  const [chargerSort, setChargerSort] = useState("recommended");
  const [showMap, setShowMap] = useState(true);
  const minBookingTime = new Date(
    Date.now() - new Date().getTimezoneOffset() * 60000,
  )
    .toISOString()
    .slice(0, 16);
  const visibleChargers = chargers
    .filter((charger) =>
      `${charger.title} ${charger.connector_type}`
        .toLowerCase()
        .includes(chargerSearch.trim().toLowerCase()),
    )
    .sort((a, b) => {
      if (chargerSort === "price") {
        return Number(a.price_per_hour) - Number(b.price_per_hour);
      }
      if (chargerSort === "power") {
        return Number(b.power_kw) - Number(a.power_kw);
      }
      if (chargerSort === "distance" && loc) {
        return (
          Number(
            distance(
              ...loc,
              Number(a.approximate_latitude),
              Number(a.approximate_longitude),
            ),
          ) -
          Number(
            distance(
              ...loc,
              Number(b.approximate_latitude),
              Number(b.approximate_longitude),
            ),
          )
        );
      }
      return 0;
    });

  return (
    <>
      <section className="hero home-hero">
        <div className="home-hero-copy">
          <p className="hero-eyebrow">THE CO-CHARGER NETWORK</p>
          <h1>More charge. Less searching.</h1>
          <p>
            Find a local charger, book a time that works, and get back on the
            road. Have a charger? Share it with your community.
          </p>
          <div className="hero-actions">
            <button
              onClick={() =>
                document
                  .getElementById("charger-results")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Explore chargers <span aria-hidden="true">↓</span>
            </button>
            <button
              className="hero-secondary-action"
              onClick={() => onNavigate(token ? "add" : "auth")}
            >
              List your charger
            </button>
          </div>
          <button
            className="location-action"
            onClick={onLocate}
            disabled={locating}
            aria-live="polite"
          >
            {locating ? (
              <>
                <span className="loading-spinner" aria-hidden="true" />
                Finding location...
              </>
            ) : loc ? (
              "Location enabled"
            ) : (
              "◎ Use my location for nearby results"
            )}
          </button>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="hero-orbit hero-orbit-outer" />
          <div className="hero-orbit hero-orbit-inner" />
          <div className="hero-charge-icon">⚡</div>
          <span className="hero-float-label hero-float-top">FIND</span>
          <span className="hero-float-label hero-float-bottom">CHARGE</span>
        </div>
        <div className="hero-metrics">
          <div>
            <strong>{chargers.length}</strong>
            <span>chargers listed</span>
          </div>
          <div>
            <strong>
              {new Set(chargers.map((charger) => charger.connector_type)).size}
            </strong>
            <span>connector types</span>
          </div>
          <div>
            <strong>
              {chargers.length
                ? `₹${Math.min(
                    ...chargers.map((charger) =>
                      Number(charger.price_per_hour),
                    ),
                  )}`
                : "—"}
            </strong>
            <span>starting price / hour</span>
          </div>
        </div>
      </section>

      <section className="charger-discovery" id="charger-results">
        <div className="discovery-heading">
          <div>
            <p className="eyebrow">YOUR NEXT CHARGE</p>
            <h2>Find your charger</h2>
            <p>Explore community chargers and book a convenient time.</p>
          </div>
          <span className="results-count">
            {visibleChargers.length}{" "}
            {visibleChargers.length === 1 ? "charger" : "chargers"}
          </span>
        </div>
        <div className="charger-tools">
          <label className="charger-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Search by charger or connector"
              value={chargerSearch}
              onChange={(event) => setChargerSearch(event.target.value)}
              aria-label="Search chargers by name or connector"
            />
          </label>
          <label className="charger-sort">
            <span>Sort by</span>
            <select
              value={chargerSort}
              onChange={(event) => setChargerSort(event.target.value)}
            >
              <option value="recommended">Recommended</option>
              {loc && <option value="distance">Nearest</option>}
              <option value="price">Lowest price</option>
              <option value="power">Highest power</option>
            </select>
          </label>
          <button
            className="map-toggle"
            onClick={() => setShowMap((isVisible) => !isVisible)}
            aria-expanded={showMap}
          >
            {showMap ? "Hide map" : "Show map"}
          </button>
        </div>
        {showMap && (
          <>
            <p className="map-note">
              Map pins show approximate areas. Distances are straight-line
              estimates, not driving routes.
            </p>
            <ChargerMap
              center={loc}
              chargers={chargers}
              pinLabel="Your location"
            />
          </>
        )}
        {visibleChargers.length === 0 ? (
          <div className="empty-chargers">
            <span aria-hidden="true">⚡</span>
            <h3>
              {chargers.length ? "No matching chargers" : "No chargers just yet"}
            </h3>
            <p>
              {chargers.length
                ? "Try another charger name or connector type."
                : "Check back soon, or be the first to share a charger with your community."}
            </p>
            {chargers.length > 0 && (
              <button
                className="map-toggle"
                onClick={() => setChargerSearch("")}
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="cards charger-cards">
            {visibleChargers.map((charger) => (
              <article className="charger-card" key={charger.id}>
                <div className="charger-card-top">
                  <span className="charger-icon" aria-hidden="true">
                    ⚡
                  </span>
                  <span className="charger-available">
                    <span /> Listed
                  </span>
                </div>
                <h3>{charger.title}</h3>
                <p className="charger-specs">
                  {charger.connector_type} <span>·</span> {charger.power_kw} kW
                </p>
                <div className="charger-price">
                  <strong>₹{charger.price_per_hour}</strong>
                  <span>/ hour</span>
                </div>
                <p className="charger-distance">
                  {loc
                    ? `About ${distance(
                        ...loc,
                        Number(charger.approximate_latitude),
                        Number(charger.approximate_longitude),
                      )} km away · approximate`
                    : "Enable location to see approximate distance"}
                </p>
                {token ? (
                  <form
                    className="booking-form"
                    onSubmit={onBook(charger.id)}
                  >
                    <label>
                      Start time
                      <input
                        type="datetime-local"
                        name="start_at"
                        value={form.start_at || ""}
                        min={minBookingTime}
                        onChange={onChange}
                        required
                      />
                    </label>
                    <label>
                      End time
                      <input
                        type="datetime-local"
                        name="end_at"
                        value={form.end_at || ""}
                        min={form.start_at || minBookingTime}
                        onChange={onChange}
                        required
                      />
                    </label>
                    <button type="submit">Book this charger</button>
                  </form>
                ) : (
                  <button
                    className="charger-book-button"
                    onClick={() => onNavigate("auth")}
                  >
                    Login to book
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
