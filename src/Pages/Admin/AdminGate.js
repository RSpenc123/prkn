import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// Wraps every /admin/* page. Not signed in -> bounce to sign-in with a
// return path (same ?next= pattern the host portal uses). Signed in but
// not an admin -> explicit access-denied, not a redirect loop. Admin ->
// render the page.
export default function AdminGate({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isSignedIn, user } = useAuth();

  if (!isSignedIn) {
    navigate(`/signin?next=${encodeURIComponent(location.pathname)}`, { replace: true });
    return null;
  }

  if (!user.role?.includes("admin")) {
    return (
      <div className="booking-page">
        <div className="booking-header">
          <button className="booking-back" aria-label="Back to site" onClick={() => navigate("/")}>
            ←
          </button>
          <span className="booking-header-title">Admin</span>
        </div>
        <div className="booking-content">
          <p className="help-text">This account doesn't have admin access.</p>
        </div>
      </div>
    );
  }

  return children;
}
