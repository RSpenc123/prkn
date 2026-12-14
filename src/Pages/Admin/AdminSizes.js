import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getAdminSizes, getAdminVehicleTypes, createAdminSize, enableDisableAdminSize, deleteAdminSize } from "../../api/client";
import AdminGate from "./AdminGate";
import "../Booking/booking.css";
import "../Host/host.css";

function Content() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [items, setItems] = useState([]);
  const [vehicleTypes, setVehicleTypes] = useState([]);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([getAdminSizes(user.token), getAdminVehicleTypes(user.token)])
      .then(([sizes, types]) => {
        setItems(Array.isArray(sizes) ? sizes : []);
        setVehicleTypes(Array.isArray(types) ? types : []);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Couldn't load sizes.");
        setLoading(false);
      });
  };

  useEffect(load, [user.token]);

  const toggleType = (id) => {
    setSelectedTypes((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const submit = (e) => {
    e.preventDefault();
    if (selectedTypes.length === 0) return;
    setSubmitting(true);
    createAdminSize({ vehicleTypes: selectedTypes }, user.token)
      .then(() => {
        setSelectedTypes([]);
        setSubmitting(false);
        load();
      })
      .catch((err) => {
        setError(err.message || "Couldn't create that size.");
        setSubmitting(false);
      });
  };

  const toggle = (item) => {
    const next = item.status === "disabled" ? "enabled" : "disabled";
    enableDisableAdminSize(item._id, next, user.token)
      .then(() => load())
      .catch((err) => setError(err.message || "Couldn't update that size."));
  };

  const remove = (id) => {
    if (!window.confirm("Delete this size?")) return;
    deleteAdminSize(id, user.token)
      .then(() => load())
      .catch((err) => setError(err.message || "Couldn't delete that size."));
  };

  return (
    <div className="booking-page">
      <div className="booking-header">
        <button className="booking-back" aria-label="Back" onClick={() => navigate("/admin")}>
          ←
        </button>
        <span className="booking-header-title">Sizes</span>
      </div>
      <div className="booking-content">
        {error && <p className="error-text">{error}</p>}
        <form onSubmit={submit}>
          <p className="help-text">Select vehicle types for a new size:</p>
          <div className="host-field-row" style={{ flexWrap: "wrap" }}>
            {vehicleTypes.map((v) => (
              <label key={v._id} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <input type="checkbox" checked={selectedTypes.includes(v._id)} onChange={() => toggleType(v._id)} />
                {v.title}
              </label>
            ))}
          </div>
          <button className="btn-accent" type="submit" disabled={submitting || selectedTypes.length === 0}>
            Add size
          </button>
        </form>
        {loading && <p className="help-text">Loading...</p>}
        {!loading && items.length === 0 && <p className="help-text">No sizes yet.</p>}
        {items.map((s) => (
          <div key={s._id} className="host-list-item" style={{ cursor: "default", marginTop: 10 }}>
            <div className="host-list-item-body">
              <div className="host-list-item-title">{s.title || (s.vehicle_types || []).join(", ")}</div>
              <div className="host-list-item-sub">{s.status || "enabled"}</div>
            </div>
            <div className="host-field-row">
              <button className="btn-secondary" onClick={() => toggle(s)}>
                {s.status === "disabled" ? "Enable" : "Disable"}
              </button>
              <button className="btn-secondary" onClick={() => remove(s._id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminSizes() {
  return (
    <AdminGate>
      <Content />
    </AdminGate>
  );
}
