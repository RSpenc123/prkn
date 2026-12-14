import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getAdminContactUs } from "../../api/client";
import AdminGate from "./AdminGate";
import "../Booking/booking.css";
import "../Host/host.css";

function Content() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    getAdminContactUs({}, user.token)
      .then(({ messages }) => {
        setMessages(messages);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Couldn't load messages.");
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.token]);

  return (
    <div className="booking-page">
      <div className="booking-header">
        <button className="booking-back" aria-label="Back" onClick={() => navigate("/admin")}>
          ←
        </button>
        <span className="booking-header-title">Contact-Us Messages</span>
      </div>
      <div className="booking-content">
        {loading && <p className="help-text">Loading...</p>}
        {error && <p className="error-text">{error}</p>}
        {!loading && messages.length === 0 && <p className="help-text">No messages yet.</p>}
        {messages.map((m) => (
          <div key={m._id} className="host-list-item" style={{ cursor: "default" }}>
            <div className="host-list-item-body">
              <div className="host-list-item-title">{m.name} — {m.subject}</div>
              <div className="host-list-item-sub">{m.email}</div>
              <div className="host-list-item-sub">{m.message}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminContactUs() {
  return (
    <AdminGate>
      <Content />
    </AdminGate>
  );
}
