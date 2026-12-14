import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getAdminUsers } from "../../api/client";
import AdminGate from "./AdminGate";
import "../Booking/booking.css";
import "../Host/host.css";

function Content() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [type, setType] = useState("renter");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [users, setUsers] = useState([]);

  useEffect(() => {
    setLoading(true);
    getAdminUsers({ type }, user.token)
      .then(({ users }) => {
        setUsers(users);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Couldn't load users.");
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.token, type]);

  return (
    <div className="booking-page">
      <div className="booking-header">
        <button className="booking-back" aria-label="Back" onClick={() => navigate("/admin")}>
          ←
        </button>
        <span className="booking-header-title">Users</span>
      </div>
      <div className="booking-content">
        <div className="host-field-row">
          <button className={type === "renter" ? "btn-accent" : "btn-secondary"} onClick={() => setType("renter")}>
            Renters
          </button>
          <button className={type === "host" ? "btn-accent" : "btn-secondary"} onClick={() => setType("host")}>
            Hosts
          </button>
        </div>
        {loading && <p className="help-text">Loading...</p>}
        {error && <p className="error-text">{error}</p>}
        {!loading && users.length === 0 && <p className="help-text">No {type}s found.</p>}
        {users.map((u) => (
          <button key={u._id} type="button" className="host-list-item" onClick={() => navigate(`/admin/users/${u._id}`)}>
            <div className="host-list-item-body">
              <div className="host-list-item-title">{u.name || u.email || u.phone_no}</div>
              <div className="host-list-item-sub">
                {u.email || u.phone_no} · {u.status || "active"}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function AdminUsers() {
  return (
    <AdminGate>
      <Content />
    </AdminGate>
  );
}
