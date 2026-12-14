import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getAdminVehicleTypes, createAdminVehicleType, enableDisableAdminVehicleType, deleteAdminVehicleType } from "../../api/client";
import AdminGate from "./AdminGate";
import "../Booking/booking.css";
import "../Host/host.css";

function Content() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [items, setItems] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    getAdminVehicleTypes(user.token)
      .then((data) => {
        setItems(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Couldn't load vehicle types.");
        setLoading(false);
      });
  };

  useEffect(load, [user.token]);

  const submit = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setSubmitting(true);
    createAdminVehicleType({ title: newTitle.trim() }, user.token)
      .then(() => {
        setNewTitle("");
        setSubmitting(false);
        load();
      })
      .catch((err) => {
        setError(err.message || "Couldn't create that vehicle type.");
        setSubmitting(false);
      });
  };

  const toggle = (item) => {
    const next = item.status === "disabled" ? "enabled" : "disabled";
    enableDisableAdminVehicleType(item._id, next, user.token)
      .then(() => load())
      .catch((err) => setError(err.message || "Couldn't update that vehicle type."));
  };

  const remove = (id) => {
    if (!window.confirm("Delete this vehicle type?")) return;
    deleteAdminVehicleType(id, user.token)
      .then(() => load())
      .catch((err) => setError(err.message || "Couldn't delete that vehicle type."));
  };

  return (
    <div className="booking-page">
      <div className="booking-header">
        <button className="booking-back" aria-label="Back" onClick={() => navigate("/admin")}>
          ←
        </button>
        <span className="booking-header-title">Vehicle Types</span>
      </div>
      <div className="booking-content">
        {error && <p className="error-text">{error}</p>}
        <form onSubmit={submit} className="host-field-row">
          <input placeholder="New vehicle type" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
          <button className="btn-accent" type="submit" disabled={submitting}>
            Add
          </button>
        </form>
        {loading && <p className="help-text">Loading...</p>}
        {!loading && items.length === 0 && <p className="help-text">No vehicle types yet.</p>}
        {items.map((v) => (
          <div key={v._id} className="host-list-item" style={{ cursor: "default", marginTop: 10 }}>
            <div className="host-list-item-body">
              <div className="host-list-item-title">{v.title}</div>
              <div className="host-list-item-sub">{v.status || "enabled"}</div>
            </div>
            <div className="host-field-row">
              <button className="btn-secondary" onClick={() => toggle(v)}>
                {v.status === "disabled" ? "Enable" : "Disable"}
              </button>
              <button className="btn-secondary" onClick={() => remove(v._id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminVehicleTypes() {
  return (
    <AdminGate>
      <Content />
    </AdminGate>
  );
}
