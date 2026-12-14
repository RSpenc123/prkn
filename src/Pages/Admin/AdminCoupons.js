import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getAdminCoupons, createAdminCoupon, changeAdminCouponStatus, deleteAdminCoupon } from "../../api/client";
import AdminGate from "./AdminGate";
import "../Booking/booking.css";
import "../Host/host.css";

const emptyForm = { couponCode: "", disType: 2, amount: "", startDate: "", endDate: "", isMultiple: 1, description: "" };

function Content() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [coupons, setCoupons] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    getAdminCoupons(user.token)
      .then((data) => {
        setCoupons(data.coupons || []);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Couldn't load coupons.");
        setLoading(false);
      });
  };

  useEffect(load, [user.token]);

  const submit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    createAdminCoupon(
      {
        couponCode: form.couponCode,
        disType: Number(form.disType),
        amount: Number(form.amount),
        startDate: form.startDate,
        endDate: form.endDate,
        isMultiple: Number(form.isMultiple),
        description: form.description,
      },
      user.token
    )
      .then(() => {
        setForm(emptyForm);
        setShowForm(false);
        setSubmitting(false);
        load();
      })
      .catch((err) => {
        setError(err.message || "Couldn't create that coupon.");
        setSubmitting(false);
      });
  };

  const toggleStatus = (coupon) => {
    changeAdminCouponStatus(coupon._id, coupon.status === 1 ? 0 : 1, user.token)
      .then(() => load())
      .catch((err) => setError(err.message || "Couldn't update that coupon."));
  };

  const remove = (coupon) => {
    if (!window.confirm("Delete this coupon?")) return;
    deleteAdminCoupon(coupon._id, user.token)
      .then(() => load())
      .catch((err) => setError(err.message || "Couldn't delete that coupon."));
  };

  return (
    <div className="booking-page">
      <div className="booking-header">
        <button className="booking-back" aria-label="Back" onClick={() => navigate("/admin")}>
          ←
        </button>
        <span className="booking-header-title">Coupons</span>
      </div>
      <div className="booking-content">
        {error && <p className="error-text">{error}</p>}
        <button className="btn-secondary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Cancel" : "New coupon"}
        </button>

        {showForm && (
          <form onSubmit={submit} style={{ marginTop: 12 }}>
            <div className="booking-field">
              <label>Coupon code</label>
              <input value={form.couponCode} onChange={(e) => setForm({ ...form, couponCode: e.target.value })} required />
            </div>
            <div className="host-field-row">
              <div className="booking-field">
                <label>Discount type</label>
                <select value={form.disType} onChange={(e) => setForm({ ...form, disType: e.target.value })}>
                  <option value={2}>Percentage</option>
                  <option value={1}>Fixed amount</option>
                </select>
              </div>
              <div className="booking-field">
                <label>Amount</label>
                <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
              </div>
            </div>
            <div className="host-field-row">
              <div className="booking-field">
                <label>Start date</label>
                <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
              </div>
              <div className="booking-field">
                <label>End date</label>
                <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required />
              </div>
            </div>
            <div className="booking-field">
              <label>Description</label>
              <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <button className="btn-accent" type="submit" disabled={submitting}>
              {submitting ? "Creating..." : "Create coupon"}
            </button>
          </form>
        )}

        {loading && <p className="help-text">Loading...</p>}
        {!loading && coupons.length === 0 && <p className="help-text">No coupons yet.</p>}
        {coupons.map((c) => (
          <div key={c._id} className="host-list-item" style={{ cursor: "default", marginTop: 12 }}>
            <div className="host-list-item-body">
              <div className="host-list-item-title">
                {c.couponCode} — {c.disType === 2 ? `${c.amount}%` : `$${c.amount}`} off
              </div>
              <div className="host-list-item-sub">{c.status === 1 ? "Active" : "Inactive"}{c.description ? ` · ${c.description}` : ""}</div>
            </div>
            <div className="host-field-row">
              <button className="btn-secondary" onClick={() => toggleStatus(c)}>
                {c.status === 1 ? "Deactivate" : "Activate"}
              </button>
              <button className="btn-secondary" onClick={() => remove(c)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminCoupons() {
  return (
    <AdminGate>
      <Content />
    </AdminGate>
  );
}
