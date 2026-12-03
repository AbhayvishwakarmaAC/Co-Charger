import React from "react";
import { Outlet } from "react-router-dom";
import SiteHeader from "./SiteHeader.jsx";
import { useChargerContext } from "../context/ChargerContext.jsx";
export default function Layout() {
 const { token, user, logout, message } = useChargerContext();
 return <>
  <SiteHeader token={token} user={user} onLogout={logout} />
  <main>{message && <aside>{message}</aside>}<Outlet /></main>
  <footer>© Co-Charger • Community EV charging</footer>
 </>;
}
