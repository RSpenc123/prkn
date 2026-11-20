import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getMyListings } from "../../api/client";
import { sortByLeadingNumber } from "../../utils/sortByLeadingNumber";
import BulkAvailabilityEditor from "../../components/host/BulkAvailabilityEditor";
import "../Booking/booking.css";
import "./host.css";

export default function ManageSpots() {
  const navigate = useNavigate();
  const { isSignedIn, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lots, setLots] = useState([]);
  const [spots, setSpots] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [bulkEditing, setBulkEditing] = useState(false);

  const load = () => {
    setLoading(true);
    getMyListings(user.token)
      .then(({ lots, spots }) => {
        setLots(lots);
        setSpots(sortByLeadingNumber(spots));
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Couldn't load your spots.");
        setLoading(false);
      });
  };

  useEffect(() => {
    if (!isSignedIn) return;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSignedIn]);

  if (!isSignedIn) {
    navigate("/signin?next=/host/manage");
    return null;
  }

  const toggleSelected = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectedIds = Array.from(selected);

  return (
    <div className="booking-page">
      <div className="booking-header">
        <button className="booking-back" aria-label="Back" onClick={() => navigate("/host")}>
          ←
        </button>
        <span className="booking-header-title">Manage Spots</span>
      </div>
      <div className="booking-content">
        {loading ? (
          <p className="loading-text">Loading...</p>
        ) : error ? (
          <p className="error-text">{error}</p>
        ) : bulkEditing ? (
          <BulkAvailabilityEditor
            spotIds={selectedIds}
            token={user.token}
            onDone={() => {
              setBulkEditing(false);
              setSelected(new Set());
              load();
            }}
            onCancel={() => setBulkEditing(false)}
          />
        ) : (
          <>
            <p className="host-section-title">Lots</p>
            {lots.length === 0 && <p className="help-text">No lots yet.</p>}
            {lots.map((lot) => (
              <button key={lot.id} type="button" className="host-list-item" onClick={() => navigate(`/host/manage/lot/${lot.id}`)}>
                {lot.image ? (
                  <img className="host-list-item-photo" src={lot.image} alt={lot.line1} />
                ) : (
                  <div className="host-list-item-photo" />
                )}
                <div className="host-list-item-body">
                  <div className="host-list-item-title">{lot.line1}</div>
                  <div className="host-list-item-sub">
                    {lot.spotCount} spot{lot.spotCount === 1 ? "" : "s"}
                    {lot.minPrice != null ? ` · from $${lot.minPrice}/hr` : ""}
                  </div>
                </div>
              </button>
            ))}

            <p className="host-section-title">Individual Spots</p>
            {spots.length === 0 && <p className="help-text">No individual spots yet.</p>}
            {spots.map((spot) => (
              <div key={spot.id} className="host-list-item">
                <input
                  type="checkbox"
                  className="host-checkbox"
                  checked={selected.has(spot.id)}
                  onChange={() => toggleSelected(spot.id)}
                />
                {spot.photos?.[0] ? (
                  <img className="host-list-item-photo" src={spot.photos[0]} alt={spot.title} />
                ) : (
                  <div className="host-list-item-photo" />
                )}
                <div className="host-list-item-body" onClick={() => navigate(`/host/manage/spot/${spot.id}`)} style={{ cursor: "pointer" }}>
                  <div className="host-list-item-title">{spot.description || spot.title}</div>
                  <div className="host-list-item-sub">
                    {spot.pricePerHour > 0 ? `$${spot.pricePerHour}/hr` : "No price set"}
                  </div>
                </div>
              </div>
            ))}

            {selectedIds.length > 0 && (
              <div className="host-bulk-bar">
                <button className="btn-accent" onClick={() => setBulkEditing(true)}>
                  Update Availability &amp; Price for {selectedIds.length} Spot{selectedIds.length === 1 ? "" : "s"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
