import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "../Booking/booking.css";
import "./host.css";

// /host — deliberately not linked from anywhere in the main site nav;
// only reached by typing the URL directly. Gated on the same sign-in
// used everywhere else on the site (no separate host account system).
export default function HostLanding() {
  const navigate = useNavigate();
  const { isSignedIn, user } = useAuth();

  if (!isSignedIn) {
    return (
      <div className="booking-page">
        <div className="booking-header">
          <span className="booking-header-title">Host Portal</span>
        </div>
        <div className="booking-content">
          <p className="help-text">Sign in to list and manage parking spots.</p>
          <button className="btn-accent" onClick={() => navigate("/signin?next=/host")}>
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-page">
      <div className="booking-header">
        <button className="booking-back" aria-label="Back to site" onClick={() => navigate("/")}>
          ←
        </button>
        <span className="booking-header-title">Host Portal</span>
      </div>
      <div className="booking-content">
        <p className="help-text">Signed in as {user.name || user.contact}.</p>
        <div className="host-choice-row">
          <button className="host-choice-btn" onClick={() => navigate("/host/new-spot")}>
            <span className="host-choice-btn-title">Individual Spot</span>
            <span className="host-choice-btn-sub">List one parking spot at its own address.</span>
          </button>
          <button className="host-choice-btn" onClick={() => navigate("/host/new-lot")}>
            <span className="host-choice-btn-title">Lot</span>
            <span className="host-choice-btn-sub">Create several numbered spots at one property at once.</span>
          </button>
          <button className="host-choice-btn" onClick={() => navigate("/host/manage")}>
            <span className="host-choice-btn-title">Manage Spots</span>
            <span className="host-choice-btn-sub">View, edit, and bulk-update your existing spots and lots.</span>
          </button>
        </div>
      </div>
    </div>
  );
}
