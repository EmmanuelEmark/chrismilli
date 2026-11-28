import { useEffect, useState } from "react";

import type { ReactNode } from "react";

import { Navigate } from "react-router-dom";

import api from "../services/api";

export default function ProtectedRoute({
  children
}: {
  children: ReactNode;
}) {

  const [status, setStatus] = useState<
    "loading" | "allowed" | "denied" | "error"
  >("loading");

  useEffect(() => {

    const token = sessionStorage.getItem(
      "chrismilli_admin_token"
    );

    if (!token) {
      setStatus("denied");
      return;
    }

    const controller = new AbortController();

    api
      .get("/auth/me", {
        signal: controller.signal
      })
      .then(() => setStatus("allowed"))
      .catch((error) => {
        if (controller.signal.aborted) return;

        const code = error.response?.status;

        if (code === 401 || code === 403) {
          sessionStorage.removeItem(
            "chrismilli_admin_token"
          );

          setStatus("denied");
        } else {
          setStatus("error");
        }
      });

    return () => controller.abort();

  }, []);

  if (status === "loading") {
    return (
      <div className="empty-state">
        Verifying administrator access...
      </div>
    );
  }

  if (status === "denied") {
    return (
      <Navigate
        to="/admin/login"
        replace
      />
    );
  }

  if (status === "error") {
    return (
      <div className="empty-state">
        <p>Unable to verify your session.</p>

        <button
          className="primary-button"
          onClick={() => window.location.reload()}
        >
          Try again
        </button>
      </div>
    );
  }

  return <>{children}</>;
}