import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API } from "../services/api.js";
import { showAlert } from "../services/alerts.js";

export default function useCharger() {
  const [token, setToken] = useState(sessionStorage.getItem("token") || "");
  const [user, setUser] = useState(
    JSON.parse(sessionStorage.getItem("user") || "null"),
  );
  const navigateTo = useNavigate();
  const [chargers, setChargers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [mine, setMine] = useState([]);
  const [earnings, setEarnings] = useState([]);
  const [adminChargers, setAdminChargers] = useState([]);
  const [users, setUsers] = useState([]);
  const [adminBookings, setAdminBookings] = useState([]);
  const [adminCommission, setAdminCommission] = useState(0);
  const [loc, setLoc] = useState(null);
  const [locating, setLocating] = useState(false);
  const [message, setMessage] = useState("");
  const [details, setDetails] = useState({});
  const [form, setForm] = useState({});
  const [mode, setMode] = useState("login");
  const [editing, setEditing] = useState(null);

  async function request(path, opts = {}) {
    const response = await fetch(API + path, {
      ...opts,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: "Bearer " + token } : {}),
        ...opts.headers,
      },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw Error(data.error || "Request failed");
    return data;
  }

  async function refresh() {
    try {
      setChargers(await request("/chargers"));
      if (token) {
        setBookings(await request("/bookings"));
        setMine(await request("/owner/chargers"));
        setEarnings(await request("/owner/earnings"));
        if (user?.role === "ADMIN") {
          setAdminChargers(await request("/admin/chargers"));
          setUsers(await request("/admin/users"));
          setAdminBookings(await request("/admin/bookings"));
          const commission = await request("/admin/commission");
          setAdminCommission(Number(commission.total_commission));
        }
      }
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    refresh();
  }, [token]);

  const change = (event) =>
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));

  const notify = (fn) => async (event) => {
    event?.preventDefault?.();
    try {
      setMessage("");
      await fn();
      await refresh();
    } catch (error) {
      setMessage(error.message);
      await showAlert(error.message, "error");
    }
  };

  const geolocate = () => {
    if (!navigator.geolocation) {
      const error = "Geolocation is not supported by this browser.";
      setMessage(error);
      showAlert(error, "warning");
      return;
    }

    if (locating) return;

    setLocating(true);
    setMessage("Finding your location...");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coordinates = [
          position.coords.latitude,
          position.coords.longitude,
        ];
        setLoc(coordinates);
        setForm((current) => ({
          ...current,
          latitude: coordinates[0],
          longitude: coordinates[1],
        }));
        setMessage("Location detected. Confirm the address before saving.");
        setLocating(false);
        showAlert(
          "Location detected. Confirm the address before saving.",
          "success",
        );
      },
      (error) => {
        let errorMessage = "Unable to get your location.";
        if (error.code === error.PERMISSION_DENIED) {
          errorMessage =
            "Location permission was denied. Allow location access and try again.";
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          errorMessage =
            "Your location is currently unavailable. Please try again.";
        } else if (error.code === error.TIMEOUT) {
          errorMessage = "Finding your location timed out. Please try again.";
        }

        setMessage(errorMessage);
        setLocating(false);
        showAlert(errorMessage, "error");
      },
      { enableHighAccuracy: true, timeout: 12000 },
    );
  };

  const logout = () => {
    sessionStorage.clear();
    setToken("");
    setUser(null);
    navigateTo("/");
    setMessage("Logged out");
    showAlert("You have been logged out.", "success");
  };

  const authSubmit = notify(async () => {
    const name = form.name?.trim();
    const email = form.email?.trim();
    const password = form.password || "";

    if (mode === "register" && (!name || name.length < 2)) {
      throw Error("Enter your name using at least 2 characters.");
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw Error("Enter a valid email address.");
    }

    if (mode === "register") {
      if (password.length < 8) {
        throw Error("Your password must be at least 8 characters long.");
      }

      const phone = form.phone?.trim();
      if (phone) {
        const digitCount = phone.replace(/\D/g, "").length;
        if (
          !/^[+]?[\d\s()-]+$/.test(phone) ||
          digitCount < 7 ||
          digitCount > 15
        ) {
          throw Error("Enter a valid phone number or leave the field blank.");
        }
      }

      await request("/auth/register", {
        method: "POST",
        body: JSON.stringify({ ...form, name, email, phone }),
      });
      setForm({});
      setMode("login");
      setMessage("Registered. Please login.");
      await showAlert("Registration successful. Please log in.", "success");
      return;
    }

    if (!password) throw Error("Enter your password.");
    const data = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    sessionStorage.setItem("token", data.token);
    sessionStorage.setItem("user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    setForm({});
    navigateTo(data.user.role === "ADMIN" ? "/admin" : "/");
    setMessage("Welcome " + data.user.name);
    await showAlert(`Welcome, ${data.user.name}!`, "success");
  });

  const saveCharger = async (data, chargerId = null) => {
    try {
      setMessage("");
      const result = await request(
        chargerId ? "/owner/chargers/" + chargerId : "/chargers",
        { method: chargerId ? "PUT" : "POST", body: JSON.stringify(data) },
      );
      setMessage(result.message);
      await showAlert(result.message, "success");
      setEditing(null);
      navigateTo("/my-chargers");
      await refresh();
    } catch (error) {
      setMessage(error.message);
      throw error;
    }
  };

  const book = (id) =>
    notify(async () => {
      const start = new Date(form.start_at);
      const end = new Date(form.end_at);
      const hours = (end - start) / 3600000;

      if (!form.start_at || !form.end_at || !Number.isFinite(hours)) {
        throw Error("Choose both a start time and an end time.");
      }
      if (start <= new Date()) {
        throw Error("The booking start time must be in the future.");
      }
      if (hours <= 0) {
        throw Error("The end time must be after the start time.");
      }
      if (hours > 24) {
        throw Error("Bookings can be no longer than 24 hours.");
      }

      const data = await request("/bookings", {
        method: "POST",
        body: JSON.stringify({
          charger_id: id,
          start_at: new Date(form.start_at).toISOString(),
          end_at: new Date(form.end_at).toISOString(),
        }),
      });
      setMessage(
        "Booking #" + data.id + " created. Complete payment in My Bookings.",
      );
      setForm({});
      navigateTo("/bookings");
      await showAlert(
        "Booking created. Complete payment in My Bookings.",
        "success",
      );
    });

  async function pay(booking) {
    if (!window.Razorpay) {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = resolve;
        script.onerror = reject;
        document.body.appendChild(script);
      });
    }
    const order = await request("/payments/order/" + booking.id, {
      method: "POST",
    });
    new window.Razorpay({
      key: order.key,
      amount: order.amount,
      currency: order.currency,
      order_id: order.order_id,
      name: "Co-Charger",
      description: "EV charger booking",
      handler: async (response) => {
        try {
          await request("/payments/verify/" + booking.id, {
            method: "POST",
            body: JSON.stringify(response),
          });
          setMessage("Payment verified. Exact charger details unlocked.");
          await showAlert(
            "Payment verified. Exact charger details are now available.",
            "success",
          );
          await refresh();
        } catch (error) {
          setMessage(error.message);
          await showAlert(error.message, "error");
        }
      },
      modal: {
        ondismiss: () => {
          setMessage("Payment window closed");
          showAlert("Payment window closed.", "info");
        },
      },
    }).open();
  }

  const showBookingDetails = (id) =>
    notify(async () => {
      const data = await request("/bookings/" + id + "/details");
      setDetails((current) => ({ ...current, [id]: data }));
    })();

  const updateCharger = (id, status) =>
    notify(async () => {
      await request("/admin/chargers/" + id, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await showAlert(`Charger ${status.toLowerCase()}.`, "success");
    })();

  const createAdmin = notify(async () => {
    const name = form.name?.trim();
    const email = form.email?.trim();
    const password = form.password || "";

    if (!name || name.length < 2) {
      throw Error("Enter an admin name using at least 2 characters.");
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw Error("Enter a valid admin email address.");
    }
    if (password.length < 12) {
      throw Error("The admin password must be at least 12 characters long.");
    }

    await request("/admin/admins", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
    setForm({});
    setMessage("Admin account created");
    await showAlert("Admin account created.", "success");
  });

  const navigate = (nextPage) => {
    const paths = { home: "/", auth: "/login", add: "/chargers/new", mine: "/my-chargers", bookings: "/bookings", admin: "/admin", about: "/about", contact: "/contact" };
    if (nextPage === "add") setEditing(null);
    navigateTo(paths[nextPage] || "/");
  };

  return {token,user,chargers,bookings,mine,earnings,adminChargers,users,adminBookings,adminCommission,loc,locating,message,details,form,mode,editing,change,geolocate,logout,authSubmit,saveCharger,book,pay,showBookingDetails,updateCharger,createAdmin,navigate,setForm,setMode,setEditing,notify,refresh};
}
