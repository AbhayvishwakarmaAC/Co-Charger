# Co-Charger frontend — simple React Router structure

## Start
`npm install` then `npm run dev`.

## Read these files in this order
1. `src/main.jsx` wraps the app in BrowserRouter and ChargerProvider.
2. `src/App.jsx` defines URLs using Route, path, and element. No API logic here.
3. `src/components/Layout.jsx` displays navbar, message, footer, and Outlet (the active page).
4. `src/components/ProtectedRoute.jsx` allows only logged-in users.
5. `src/components/AdminRoute.jsx` allows only admins.
6. `src/pages/RoutePages.jsx` connects each existing UI page to the data/actions it needs. These small wrappers avoid putting props in App.jsx.
7. `src/context/ChargerContext.jsx` shares state and functions across routes.
8. `src/hooks/useCharger.js` holds API requests, auth, bookings, payments, geolocation, and state.
9. `src/pages/*.jsx` contains your original page UIs.

## Example
Click BOOKING link in SiteHeader → browser URL `/bookings` → App matches BookingsRoute → ProtectedRoute checks token → BookingsRoute reads bookings from context → BookingsPage renders inside Layout's Outlet.

The frontend still expects your original backend API and Razorpay configuration.
