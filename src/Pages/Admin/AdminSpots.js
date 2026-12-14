import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getAdminSpots, updateAdminSpotStatus, deleteAdminSpot } from "../../api/client";
import AdminGate from "./AdminGate";
import "../Booking/booking.css";
import "../Host/host.css";

function Content() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [spots, setSpots] = useState([]);

  const load = () => {
    setLoading(true);
    getAdminSpots({}, user.token)
      .then(({ spots }) => {
        setSpots(spots);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Couldn't load spots.");
        setLoading(false);
      });
  };

  useEffect(load, [user.token]);

  const toggleStatus = (spot) => {
    const spotId = spot._id || spot.id;
    const nextStatus = spot.status === "disabled" ? "active" : "disabled";
    updateAdminSpotStatus({ spotId, status: nextStatus }, user.token)
      .then(() => load())
      .catch((err) => setError(err.message || "Couldn't update that spot."));
  };

  const removeSpot = (spot) => {
    const spotId = spot._id || spot.id;
    if (!window.confirm("Delete this spot? This can't be undone.")) return;
    deleteAdminSpot(spotId, user.token)
      .then(() => load())
      .catch((err) => setError(err.message || "Couldn't delete that spot."));
  };

  return (
    <div className="booking-page">
      <div className="booking-header">
        <button className="booking-back" aria-label="Back" onClick={() => navigate("/admin")}>
          ←
        </button>
        <span className="booking-header-title">Spots</span>
      </div>
      <div className="booking-content">
        {loading && <p className="help-text">Loading...</p>}
        {error && <p className="error-text">{error}</p>}
        {!loading && spots.length === 0 && <p className="help-text">No spots found.</p>}
        {spots.map((s) => (
          <div key={s._id || s.id} className="host-list-item" style={{ cursor: "default" }}>
            <div className="host-list-item-body">
              <div className="host-list-item-title">{s.description || s.address_line_1 || s.title || "Spot"}</div>
              <div className="host-list-item-sub">{s.user_name ? `Host: ${s.user_name} · ` : ""}{s.status || "active"}</div>
            </div>
            <div className="host-field-row">
              <button className="btn-secondary" onClick={() => toggleStatus(s)}>
                {s.status === "disabled" ? "Enable" : "Disable"}
              </button>
              <button className="btn-secondary" onClick={() => removeSpot(s)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminSpots() {
  return (
    <AdminGate>
      <Content />
    </AdminGate>
  );
}
