import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

export default function SiteHeader({ token, user, onLogout }) {
  const navigate = useNavigate();
  const pages = [
    ["/", "HOME"], ["/about", "ABOUT"], ["/contact", "CONTACT"],
    ...(token ? [["/chargers/new", "ADD"], ["/my-chargers", "MINE"], ["/bookings", "BOOKINGS"]] : []),
    ...(user?.role === "ADMIN" ? [["/admin", "ADMIN"]] : []),
  ];
  return (
    <header>
      <strong>⚡ Co-Charger</strong>
      <nav>
        {pages.map(([path, label]) => (
          <NavLink key={path} to={path} end={path === "/"}
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            {label}
          </NavLink>
        ))}
        {token ? <button onClick={() => { onLogout(); navigate("/"); }}>LOGOUT</button>
          : <NavLink className="nav-link" to="/login">LOGIN / REGISTER</NavLink>}
      </nav>
    </header>
  );
}
