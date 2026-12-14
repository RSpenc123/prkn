import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getAdminTransactions } from "../../api/client";
import AdminGate from "./AdminGate";
import "../Booking/booking.css";
import "../Host/host.css";

function Content() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    getAdminTransactions({}, user.token)
      .then(({ transactions }) => {
        setTransactions(transactions);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Couldn't load transactions.");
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
        <span className="booking-header-title">Transactions</span>
      </div>
      <div className="booking-content">
        {loading && <p className="help-text">Loading...</p>}
        {error && <p className="error-text">{error}</p>}
        {!loading && transactions.length === 0 && <p className="help-text">No transactions yet.</p>}
        {transactions.map((t) => (
          <div key={t._id} className="host-list-item" style={{ cursor: "default" }}>
            <div className="host-list-item-body">
              <div className="host-list-item-title">
                {t.spot_detail?.address_line_1 || t.spot?.address || "Booking"} — ${t.amount ?? "0"}
              </div>
              <div className="host-list-item-sub">
                {t.status}
                {t.meta?.created_at ? ` · ${new Date(t.meta.created_at).toLocaleDateString()}` : ""}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminTransactions() {
  return (
    <AdminGate>
      <Content />
    </AdminGate>
  );
}
