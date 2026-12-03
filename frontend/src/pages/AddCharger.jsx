import React, { useEffect, useState } from "react";
import ChargerMap from "../components/ChargerMap.jsx";
import { showAlert } from "../services/alerts.js";
const fields = [
  ["title", "Charger title"],
  ["connector_type", "Connector type"],
  ["power_kw", "Power (kW)"],
  ["price_per_hour", "Price per hour (₹)"],
  ["address", "Full address"],
  ["latitude", "Latitude"],
  ["longitude", "Longitude"],
];
export default function AddCharger({
  initial,
  onSave,
  onCancel,
  onDetect,
  locating = false,
  detectedLocation,
}) {
  const [form, setForm] = useState(
    initial
      ? { ...initial }
      : {
          title: "",
          connector_type: "",
          power_kw: "",
          price_per_hour: "",
          address: "",
          latitude: "",
          longitude: "",
      },
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (detectedLocation)
      setForm((v) => ({
        ...v,
        latitude: detectedLocation[0],
        longitude: detectedLocation[1],
      }));
  }, [detectedLocation?.[0], detectedLocation?.[1]]);
  const pick = ([lat, lng]) =>
    setForm((v) => ({
      ...v,
      latitude: lat.toFixed(7),
      longitude: lng.toFixed(7),
    }));
  const lat = Number(form.latitude),
    lng = Number(form.longitude);
  const hasPin =
    form.latitude !== "" &&
    form.longitude !== "" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180;
  async function submit(e) {
    e.preventDefault();

    const requiredTextFields = ["title", "connector_type", "address"];
    if (requiredTextFields.some((field) => !form[field]?.trim())) {
      await showAlert("Please complete all text fields.", "warning");
      return;
    }

    if (!hasPin) {
      await showAlert("Select a valid charger location on the map.", "warning");
      return;
    }

    const power = Number(form.power_kw);
    const price = Number(form.price_per_hour);
    if (
      !Number.isFinite(power) ||
      power <= 0 ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      await showAlert("Power and price must be greater than zero.", "warning");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await onSave({
        ...form,
        title: form.title.trim(),
        connector_type: form.connector_type.trim(),
        address: form.address.trim(),
        power_kw: power,
        price_per_hour: price,
        latitude: lat,
        longitude: lng,
      });
    } catch (err) {
      setError(err.message);
      await showAlert(err.message, "error");
    } finally {
      setSaving(false);
    }
  }
  return (
    <section className="panel wide">
      <h2>{initial ? "Update charger" : "Add your charger"}</h2>
      <p>
        Allow location access to detect your position, or click on the map to
        place the charger pin. Confirm the address and pin before submitting.
      </p>
      <button
        type="button"
        onClick={onDetect}
        disabled={locating}
        aria-live="polite"
      >
        {locating ? (
          <>
            <span className="loading-spinner" aria-hidden="true" />
            Finding location...
          </>
        ) : (
          "📍 Detect my location"
        )}
      </button>
      <ChargerMap
        center={hasPin ? [lat, lng] : null}
        onPick={pick}
        pinLabel="Your charger — exact location (private)"
        zoom={15}
      />
      <p>
        {hasPin
          ? `Selected: ${lat.toFixed(6)}, ${lng.toFixed(6)}`
          : "Click the map or detect your location to select a charger position."}
      </p>
      <form onSubmit={submit}>
        {fields.map(([name, label]) => (
          <label key={name}>
            {label}
            <input
              name={name}
              minLength={name === "title" || name === "address" ? 2 : undefined}
              maxLength={
                name === "title" ? 100 : name === "address" ? 255 : undefined
              }
              type={
                [
                  "power_kw",
                  "price_per_hour",
                  "latitude",
                  "longitude",
                ].includes(name)
                  ? "number"
                  : "text"
              }
              step={
                ["latitude", "longitude"].includes(name)
                  ? "any"
                  : name === "power_kw" || name === "price_per_hour"
                    ? "0.01"
                    : undefined
              }
              min={
                name === "power_kw" || name === "price_per_hour"
                  ? "0.01"
                  : name === "latitude"
                    ? "-90"
                    : name === "longitude"
                      ? "-180"
                      : undefined
              }
              max={
                name === "latitude"
                  ? "90"
                  : name === "longitude"
                    ? "180"
                    : undefined
              }
              value={form[name] ?? ""}
              onChange={(e) =>
                setForm((v) => ({ ...v, [name]: e.target.value }))
              }
              required
            />
          </label>
        ))}
        {error && <aside>{error}</aside>}
        <div className="actions">
          <button disabled={saving}>
            {saving
              ? "Saving..."
              : initial
                ? "Update & request approval"
                : "Submit for approval"}
          </button>
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
      <small>
        Exact location is kept private from public search results. Updates
        require admin re-approval.
      </small>
    </section>
  );
}
