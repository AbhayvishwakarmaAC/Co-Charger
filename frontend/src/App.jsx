import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdminRoute from "./components/AdminRoute.jsx";
import InfoPage from "./pages/InfoPage.jsx";
import { HomeRoute, LoginRoute, AddChargerRoute, EditChargerRoute, OwnerRoute, BookingsRoute, AdminPageRoute } from "./pages/RoutePages.jsx";

export default function App() {
 return <Routes>
  <Route element={<Layout />}>
   <Route path="/" element={<HomeRoute />} />
   <Route path="/login" element={<LoginRoute />} />
   <Route path="/about" element={<InfoPage page="about" />} />
   <Route path="/contact" element={<InfoPage page="contact" />} />

   <Route element={<ProtectedRoute />}>
    <Route path="/chargers/new" element={<AddChargerRoute />} />
    <Route path="/chargers/:id/edit" element={<EditChargerRoute />} />
    <Route path="/my-chargers" element={<OwnerRoute />} />
    <Route path="/bookings" element={<BookingsRoute />} />
   </Route>

   <Route element={<AdminRoute />}>
    <Route path="/admin" element={<AdminPageRoute />} />
   </Route>
   <Route path="*" element={<Navigate to="/" replace />} />
  </Route>
 </Routes>;
}
