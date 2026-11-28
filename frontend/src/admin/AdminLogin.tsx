import { useState } from "react";

import {
  Link,
  useNavigate
} from "react-router-dom";

import {
  LockKeyhole,
  Eye,
  EyeOff
} from "lucide-react";

import toast from "react-hot-toast";

import api, {
  getErrorMessage
} from "../services/api";

import type { LoginResponse } from "../types";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);

  return (
    <main className="admin-login-page">

      <form
        className="admin-login-card"
        onSubmit={async (event) => {
          event.preventDefault();

          setLoading(true);

          try {
            const { data } =
              await api.post<LoginResponse>(
                "/auth/login",
                { email, password }
              );

            sessionStorage.setItem(
              "chrismilli_admin_token",
              data.token
            );

            toast.success(
              "Welcome to Chrismilli Admin"
            );

            navigate("/admin", {
              replace: true
            });

          } catch (error) {
            toast.error(
              getErrorMessage(error)
            );

          } finally {
            setLoading(false);
          }
        }}
      >

        <img
          className="login-logo"
          src="/logo.svg"
          alt="Chrismilli"
        />

        <span className="eyebrow">
          MANAGEMENT PORTAL
        </span>

        <h1>Welcome back</h1>

        <p className="muted">
          Sign in to manage your store.
        </p>

        <label>
          Email address

          <input
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
            placeholder="Enter your email"
          />
        </label>

        <label>
          Password

          <div className="password-field">

            <input
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              placeholder="Enter your password"
            />

            <button
              className="icon-button"
              type="button"
              aria-label="Toggle password visibility"
              onClick={() =>
                setShowPassword(!showPassword)
              }
            >
              {showPassword
                ? <EyeOff size={20} />
                : <Eye size={20} />}
            </button>

          </div>

        </label>

        <button
          className="primary-button full-width"
          disabled={loading}
          type="submit"
        >
          <LockKeyhole size={18} />

          {loading
            ? "Signing in..."
            : "Sign in"}

        </button>

        <Link to="/" className="text-link">
          Return to website
        </Link>

      </form>
    </main>
  );
}