import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getValidationSubmissions, markValidationSubmissionReviewed } from "../../api/client";
import AdminGate from "./AdminGate";
import "../Booking/booking.css";
import "../Host/host.css";

function Content() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submissions, setSubmissions] = useState([]);

  const load = () => {
    setLoading(true);
    getValidationSubmissions({}, user.token)
      .then(({ submissions }) => {
        setSubmissions(submissions);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Couldn't load submissions.");
        setLoading(false);
      });
  };

  useEffect(load, [user.token]);

  const markReviewed = (id) => {
    markValidationSubmissionReviewed(id, user.token)
      .then(() => load())
      .catch((err) => setError(err.message || "Couldn't update that submission."));
  };

  return (
    <div className="booking-page">
      <div className="booking-header">
        <button className="booking-back" aria-label="Back" onClick={() => navigate("/admin")}>
          ←
        </button>
        <span className="booking-header-title">Validation Submissions</span>
      </div>
      <div className="booking-content">
        {loading && <p className="help-text">Loading...</p>}
        {error && <p className="error-text">{error}</p>}
        {!loading && submissions.length === 0 && <p className="help-text">No submissions yet.</p>}
        {submissions.map((s) => (
          <div key={s.id} className="host-list-item" style={{ cursor: "default" }}>
            <img className="host-list-item-photo" src={s.receiptUrl} alt="Receipt" />
            <div className="host-list-item-body">
              <div className="host-list-item-title">{s.name}</div>
              <div className="host-list-item-sub">
                {s.status === "pending" ? "Pending review" : "Reviewed"}
                {s.createdAt ? ` · ${new Date(s.createdAt).toLocaleString()}` : ""}
              </div>
              <div className="host-list-item-sub">
                <a href={s.receiptUrl} target="_blank" rel="noreferrer">View receipt</a>
              </div>
            </div>
            {s.status === "pending" && (
              <button className="btn-secondary" onClick={() => markReviewed(s.id)}>
                Mark reviewed
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminValidationSubmissions() {
  return (
    <AdminGate>
      <Content />
    </AdminGate>
  );
}
