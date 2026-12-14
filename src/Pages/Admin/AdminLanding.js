import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import AdminGate from "./AdminGate";
import "../Booking/booking.css";
import "../Host/host.css";

const SECTIONS = [
  { path: "/admin/validation-submissions", title: "Validation Submissions", sub: "Receipts submitted through the /validate page." },
  { path: "/admin/transactions", title: "Transactions", sub: "Bookings and payments." },
  { path: "/admin/users", title: "Users", sub: "Renter and host accounts." },
  { path: "/admin/spots", title: "Spots", sub: "Every listed parking spot." },
  { path: "/admin/contact-us", title: "Contact-Us Messages", sub: "Submissions from the contact form." },
  { path: "/admin/coupons", title: "Coupons", sub: "Create and manage discount codes." },
  { path: "/admin/pages", title: "Pages", sub: "Static site pages (e.g. legal)." },
  { path: "/admin/vehicle-types", title: "Vehicle Types", sub: "Vehicle type options." },
  { path: "/admin/sizes", title: "Sizes", sub: "Spot size options." },
  { path: "/admin/transportation", title: "Transportation", sub: "Transportation options." },
];

function AdminLandingContent() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="booking-page">
      <div className="booking-header">
        <button className="booking-back" aria-label="Back to site" onClick={() => navigate("/")}>
          ←
        </button>
        <span className="booking-header-title">Admin</span>
      </div>
      <div className="booking-content">
        <p className="help-text">Signed in as {user.name || user.contact}.</p>
        <div className="host-choice-row">
          {SECTIONS.map((s) => (
            <button key={s.path} className="host-choice-btn" onClick={() => navigate(s.path)}>
              <span className="host-choice-btn-title">{s.title}</span>
              <span className="host-choice-btn-sub">{s.sub}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// /admin — deliberately not linked from anywhere in the main site nav;
// only reached by typing the URL directly. Gated on the same sign-in
// used everywhere else on the site, plus role.includes("admin").
export default function AdminLanding() {
  return (
    <AdminGate>
      <AdminLandingContent />
    </AdminGate>
  );
}
