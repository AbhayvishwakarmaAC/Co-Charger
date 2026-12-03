import React, { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerRetina from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
const icon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerRetina,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});
function Move({ pos }) {  
  const map = useMap();
  useEffect(() => {
    if (pos) map.setView(pos, 14);
  }, [pos?.[0], pos?.[1], map]);
  return null;
}
function Pick({ onPick }) {
  useMapEvents({
    click(e) {
      onPick?.([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}
export default function ChargerMap({
  center,
  chargers = [],
  onPick,
  pinLabel = "Selected charger location",
  zoom = 12,
}) {
  const valid = (p) =>
    Array.isArray(p) &&
    p.length === 2 &&
    p.every((x) => Number.isFinite(Number(x)));
  const selected = valid(center) ? center.map(Number) : [19.076, 72.878];
  return (
    <div className="map">
      <MapContainer
        center={selected}
        zoom={zoom}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <Move pos={valid(center) ? selected : null} />
        {onPick && <Pick onPick={onPick} />}
        {valid(center) && (
          <Marker position={selected} icon={icon}>
            <Popup>{pinLabel}</Popup>
          </Marker>
        )}
        {chargers   // Array 
          .filter(
            (c) =>
              Number.isFinite(Number(c.approximate_latitude)) &&
              Number.isFinite(Number(c.approximate_longitude)),
          )
          .map((c) => (
            <Marker
              key={c.id}
              icon={icon}
              position={[
                Number(c.approximate_latitude),
                Number(c.approximate_longitude),
              ]}
            >
              <Popup>{c.title} — approximate area only</Popup>
            </Marker>
          ))}
      </MapContainer>
    </div>
  );
}
