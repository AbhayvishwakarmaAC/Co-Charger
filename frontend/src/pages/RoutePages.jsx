import React from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { useChargerContext } from "../context/ChargerContext.jsx";
import HomePage from "./HomePage.jsx";
import AuthPage from "./AuthPage.jsx";
import AddCharger from "./AddCharger.jsx";
import OwnerPage from "./OwnerPage.jsx";
import BookingsPage from "./BookingsPage.jsx";
import AdminPage from "./AdminPage.jsx";

export function HomeRoute() {
 const {chargers,loc,locating,geolocate,token,form,change,book,navigate} = useChargerContext();
 return <HomePage chargers={chargers} loc={loc} locating={locating} onLocate={geolocate} token={token} form={form} onChange={change} onBook={book} onNavigate={navigate} />;
}
export function LoginRoute() {
 const {token,mode,form,change,authSubmit,setForm,setMode} = useChargerContext();
 if(token) return <Navigate to="/" replace />;
 return <AuthPage mode={mode} form={form} onChange={change} onSubmit={authSubmit} onToggle={() => {setForm({});setMode(mode === "login" ? "register" : "login");}} />;
}
export function AddChargerRoute() {
 const {saveCharger,geolocate,locating,loc} = useChargerContext();
 const navigate = useNavigate();
 return <AddCharger initial={null} onSave={(data) => saveCharger(data)} onCancel={() => navigate("/my-chargers")} onDetect={geolocate} locating={locating} detectedLocation={loc} />;
}
export function EditChargerRoute() {
 const {id} = useParams();
 const navigate = useNavigate();
 const {mine,saveCharger,geolocate,locating,loc} = useChargerContext();
 const charger = mine.find(item => String(item.id) === id);
 if(!charger) return <p>Charger not found. Return to My Chargers.</p>;
 return <AddCharger key={id} initial={charger} onSave={(data) => saveCharger(data,charger.id)} onCancel={() => navigate("/my-chargers")} onDetect={geolocate} locating={locating} detectedLocation={loc} />;
}
export function OwnerRoute() {
 const {mine,earnings} = useChargerContext();
 const navigate = useNavigate();
 return <OwnerPage chargers={mine} earnings={earnings} onEdit={charger => navigate(`/chargers/${charger.id}/edit`)} />;
}
export function BookingsRoute() {
 const {bookings,details,notify,pay,showBookingDetails} = useChargerContext();
 return <BookingsPage bookings={bookings} details={details} onPay={booking => notify(() => pay(booking))()} onShowDetails={showBookingDetails} />;
}
export function AdminPageRoute() {
 const {adminChargers,users,adminBookings,adminCommission,form,change,updateCharger,createAdmin} = useChargerContext();
 return <AdminPage chargers={adminChargers} users={users} bookings={adminBookings} commission={adminCommission} form={form} onChange={change} onUpdateCharger={updateCharger} onCreateAdmin={createAdmin} />;
}
