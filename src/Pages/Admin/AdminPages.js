import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getAdminPages, createAdminPage, deleteAdminPage } from "../../api/client";
import AdminGate from "./AdminGate";
import "../Booking/booking.css";
import "../Host/host.css";

const emptyForm = { title: "", slug: "", description: "" };

function Content() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pages, setPages] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    getAdminPages({}, user.token)
      .then(({ pages }) => {
        setPages(pages);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Couldn't load pages.");
        setLoading(false);
      });
  };

  useEffect(load, [user.token]);

  const submit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    createAdminPage(form, user.token)
      .then(() => {
        setForm(emptyForm);
        setShowForm(false);
        setSubmitting(false);
        load();
      })
      .catch((err) => {
        setError(err.message || "Couldn't create that page.");
        setSubmitting(false);
      });
  };

  const remove = (id) => {
    if (!window.confirm("Delete this page?")) return;
    deleteAdminPage(id, user.token)
      .then(() => load())
      .catch((err) => setError(err.message || "Couldn't delete that page."));
  };

  return (
    <div className="booking-page">
      <div className="booking-header">
        <button className="booking-back" aria-label="Back" onClick={() => navigate("/admin")}>
          ←
        </button>
        <span className="booking-header-title">Pages</span>
      </div>
      <div className="booking-content">
        {error && <p className="error-text">{error}</p>}
        <button className="btn-secondary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Cancel" : "New page"}
        </button>
        {showForm && (
          <form onSubmit={submit} style={{ marginTop: 12 }}>
            <div className="booking-field">
              <label>Title</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="booking-field">
              <label>Slug</label>
              <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} required />
            </div>
            <div className="booking-field">
              <label>Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
            </div>
            <button className="btn-accent" type="submit" disabled={submitting}>
              {submitting ? "Creating..." : "Create page"}
            </button>
          </form>
        )}
        {loading && <p className="help-text">Loading...</p>}
        {!loading && pages.length === 0 && <p className="help-text">No pages yet.</p>}
        {pages.map((p) => (
          <div key={p._id} className="host-list-item" style={{ cursor: "default", marginTop: 12 }}>
            <div className="host-list-item-body">
              <div className="host-list-item-title">{p.title}</div>
              <div className="host-list-item-sub">/{p.slug}</div>
            </div>
            <button className="btn-secondary" onClick={() => remove(p._id)}>
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminPages() {
  return (
    <AdminGate>
      <Content />
    </AdminGate>
  );
}
