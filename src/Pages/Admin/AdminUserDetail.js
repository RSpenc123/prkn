import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getAdminUserDetail, updateAdminUserStatus, deleteAdminUser } from "../../api/client";
import AdminGate from "./AdminGate";
import "../Booking/booking.css";
import "../Host/host.css";

function Content() {
  const navigate = useNavigate();
  const { userId } = useParams();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detail, setDetail] = useState(null);

  const load = () => {
    setLoading(true);
    getAdminUserDetail(userId, user.token)
      .then((data) => {
        setDetail(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Couldn't load this user.");
        setLoading(false);
      });
  };

  useEffect(load, [userId, user.token]);

  const info = detail?.user_info;

  const toggleStatus = () => {
    const nextStatus = info?.status === "active" ? "inactive" : "active";
    updateAdminUserStatus({ userId, status: nextStatus }, user.token)
      .then(() => load())
      .catch((err) => setError(err.message || "Couldn't update this user."));
  };

  const removeUser = () => {
    if (!window.confirm("Delete this user? This can't be undone.")) return;
    deleteAdminUser(userId, user.token)
      .then(() => navigate("/admin/users"))
      .catch((err) => setError(err.message || "Couldn't delete this user."));
  };

  return (
    <div className="booking-page">
      <div className="booking-header">
        <button className="booking-back" aria-label="Back" onClick={() => navigate("/admin/users")}>
          ←
        </button>
        <span className="booking-header-title">User Detail</span>
      </div>
      <div className="booking-content">
        {loading && <p className="help-text">Loading...</p>}
        {error && <p className="error-text">{error}</p>}
        {info && (
          <>
            <div className="host-section-title">{info.name}</div>
            <p className="help-text">{info.email || info.phone_no}</p>
            <p className="help-text">Status: {info.status || "active"}</p>
            {detail.totalPaid !== undefined && <p className="help-text">Total paid: ${detail.totalPaid}</p>}
            {detail.totalDue !== undefined && <p className="help-text">Total due: ${detail.totalDue}</p>}
            <div className="host-field-row" style={{ marginTop: 16 }}>
              <button className="btn-secondary" onClick={toggleStatus}>
                {info.status === "active" ? "Disable account" : "Enable account"}
              </button>
              <button className="btn-secondary" onClick={removeUser}>
                Delete account
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function AdminUserDetail() {
  return (
    <AdminGate>
      <Content />
    </AdminGate>
  );
}
