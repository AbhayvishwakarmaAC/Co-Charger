import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useChargerContext } from "../context/ChargerContext.jsx";
export default function ProtectedRoute() {
 const { token } = useChargerContext();
 return token ? <Outlet /> : <Navigate to="/login" replace />;
}
