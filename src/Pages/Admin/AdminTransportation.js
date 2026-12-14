import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getAdminTransportation, createAdminTransportation, enableDisableAdminTransportation, deleteAdminTransportation } from "../../api/client";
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
    getAdminTransportation(user.token)
      .then((data) => {
        setItems(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Couldn't load transportation options.");
        setLoading(false);
      });
  };

  useEffect(load, [user.token]);

  const submit = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setSubmitting(true);
    createAdminTransportation({ title: newTitle.trim() }, user.token)
      .then(() => {
        setNewTitle("");
        setSubmitting(false);
        load();
      })
      .catch((err) => {
        setError(err.message || "Couldn't create that transportation option.");
        setSubmitting(false);
      });
  };

  const toggle = (item) => {
    const next = item.status === "disabled" ? "enabled" : "disabled";
    enableDisableAdminTransportation(item._id, next, user.token)
      .then(() => load())
      .catch((err) => setError(err.message || "Couldn't update that option."));
  };

  const remove = (id) => {
    if (!window.confirm("Delete this transportation option?")) return;
    deleteAdminTransportation(id, user.token)
      .then(() => load())
      .catch((err) => setError(err.message || "Couldn't delete that option."));
  };

  return (
    <div className="booking-page">
      <div className="booking-header">
        <button className="booking-back" aria-label="Back" onClick={() => navigate("/admin")}>
          ←
        </button>
        <span className="booking-header-title">Transportation</span>
      </div>
      <div className="booking-content">
        {error && <p className="error-text">{error}</p>}
        <form onSubmit={submit} className="host-field-row">
          <input placeholder="New transportation option" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
          <button className="btn-accent" type="submit" disabled={submitting}>
            Add
          </button>
        </form>
        {loading && <p className="help-text">Loading...</p>}
        {!loading && items.length === 0 && <p className="help-text">No transportation options yet.</p>}
        {items.map((t) => (
          <div key={t._id} className="host-list-item" style={{ cursor: "default", marginTop: 10 }}>
            <div className="host-list-item-body">
              <div className="host-list-item-title">{t.title}</div>
              <div className="host-list-item-sub">{t.status || "enabled"}</div>
            </div>
            <div className="host-field-row">
              <button className="btn-secondary" onClick={() => toggle(t)}>
                {t.status === "disabled" ? "Enable" : "Disable"}
              </button>
              <button className="btn-secondary" onClick={() => remove(t._id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminTransportation() {
  return (
    <AdminGate>
      <Content />
    </AdminGate>
  );
}
