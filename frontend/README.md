# Co-Charger frontend — React Router refactor

## Start

```bash
npm install
npm run dev
```

The old `page` state has been replaced by `Routes`, `Route`, `Navigate`, `Outlet`, `NavLink`, and `useNavigate` from `react-router-dom`. The backend API endpoints are unchanged.

## Routes

| URL | Component | Access |
|---|---|---|
| `/` | HomePage | Public |
| `/login` | AuthPage | Logged-out users |
| `/about` | InfoPage | Public |
| `/contact` | InfoPage | Public |
| `/chargers/new` | AddCharger | Logged-in |
| `/chargers/:id/edit` | AddCharger (edit) | Logged-in |
| `/my-chargers` | OwnerPage | Logged-in |
| `/bookings` | BookingsPage | Logged-in |
| `/admin` | AdminPage | Admin |

`main.jsx` wraps the app in `BrowserRouter`. `SiteHeader.jsx` uses `NavLink`. `ProtectedRoute.jsx` redirects unauthenticated visitors to `/login` and non-admin users away from `/admin`. `App.jsx` retains the existing backend requests, state, forms, and handlers while routing page content.

Note: BrowserRouter needs a server fallback to `index.html` for direct links in production. Vite's development server handles this. Authentication and admin permissions must still be enforced by the backend.
