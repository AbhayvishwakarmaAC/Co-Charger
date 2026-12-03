import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useChargerContext } from "../context/ChargerContext.jsx";
export default function AdminRoute() {
 const { token, user } = useChargerContext();
 
 if (!token) return <Navigate to="/login" replace />;
 return user?.role === "ADMIN" ? <Outlet /> : <Navigate to="/" replace />;
}