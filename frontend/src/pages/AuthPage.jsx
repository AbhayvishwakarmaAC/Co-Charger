import React from "react";

export default function AuthPage({ mode, form, onChange, onSubmit, onToggle }) {
  return (
    <section className="panel">
      <h2>{mode === "login" ? "Login" : "Register"}</h2>
      <form onSubmit={onSubmit}>
        {mode === "register" && (
          <>
            <input
              name="name"
              placeholder="Full name"
              value={form.name || ""}
              onChange={onChange}
              minLength={2}
              maxLength={100}
              autoComplete="name"
              required
            />
            <input
              name="phone"
              type="tel"
              placeholder="Phone (optional)"
              value={form.phone || ""}
              maxLength={20}
              pattern="[+]?[0-9\s()-]{7,20}"
              title="Enter a valid phone number or leave blank"
              onChange={onChange}
            />
          </>
        )}
        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email || ""}
          autoComplete="email"
          maxLength={254}
          onChange={onChange}
          required
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          value={form.password || ""}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          minLength={mode === "register" ? 8 : undefined}
          maxLength={128}
          onChange={onChange}
          required
        />
        <button>Submit</button>
      </form>
      <button className="text-button" onClick={onToggle}>
        Switch to {mode === "login" ? "registration" : "login"}
      </button>
    </section>
  );
}
