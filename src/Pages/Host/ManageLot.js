import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getLotSpots, updateLotInfo, uploadImages } from "../../api/client";
import { sortByLeadingNumber } from "../../utils/sortByLeadingNumber";
import BulkAvailabilityEditor from "../../components/host/BulkAvailabilityEditor";
import "../Booking/booking.css";
import "./host.css";

export default function ManageLot() {
  const { lotId } = useParams();
  const navigate = useNavigate();
  const { isSignedIn, user } = useAuth();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lot, setLot] = useState(null);
  const [spots, setSpots] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [bulkEditing, setBulkEditing] = useState(false);
  const [editingLot, setEditingLot] = useState(false);
  const [lotDescription, setLotDescription] = useState("");
  const [savingLot, setSavingLot] = useState(false);

  const load = () => {
    setLoading(true);
    getLotSpots(lotId, user.token)
      .then(({ lot, spots }) => {
        setLot(lot);
        setLotDescription(lot?.description || "");
        setSpots(sortByLeadingNumber(spots));
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Couldn't load this lot.");
        setLoading(false);
      });
  };

  useEffect(() => {
    if (!isSignedIn) return;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSignedIn, lotId]);

  if (!isSignedIn) {
    navigate(`/signin?next=/host/manage/lot/${lotId}`);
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

  const handleSaveLot = async (e) => {
    e.preventDefault();
    setSavingLot(true);
    try {
      let imagePath;
      const file = fileInputRef.current?.files?.[0];
      if (file) {
        const uploaded = await uploadImages([file], user.token);
        imagePath = uploaded[0];
      }
      await updateLotInfo({ lotId, description: lotDescription, image: imagePath }, user.token);
      setEditingLot(false);
      load();
    } catch (err) {
      setError(err.message || "Couldn't save the lot.");
    } finally {
      setSavingLot(false);
    }
  };

  const selectedIds = Array.from(selected);

  return (
    <div className="booking-page">
      <div className="booking-header">
        <button className="booking-back" aria-label="Back" onClick={() => navigate("/host/manage")}>
          ←
        </button>
        <span className="booking-header-title">{lot?.line1 || "Lot"}</span>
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
        ) : editingLot ? (
          <form className="booking-form" onSubmit={handleSaveLot}>
            {lot?.image && <img className="host-photo-preview" src={lot.image} alt={lot.line1} />}
            <div className="booking-field">
              <label htmlFor="lot-edit-photo">Replace photo (optional)</label>
              <input id="lot-edit-photo" type="file" accept="image/*" ref={fileInputRef} />
            </div>
            <div className="booking-field">
              <label htmlFor="lot-edit-description">Lot description</label>
              <textarea
                id="lot-edit-description"
                className="booking-input"
                rows={3}
                value={lotDescription}
                onChange={(e) => setLotDescription(e.target.value)}
              />
            </div>
            <div className="host-field-row">
              <button type="button" className="resend-link" onClick={() => setEditingLot(false)}>Cancel</button>
              <button className="btn-accent" type="submit" disabled={savingLot}>
                {savingLot ? "Saving..." : "Save Lot"}
              </button>
            </div>
          </form>
        ) : (
          <>
            {lot?.image && <img className="host-photo-preview" src={lot.image} alt={lot.line1} />}
            {lot?.description && <p className="help-text">{lot.description}</p>}
            <button type="button" className="resend-link" onClick={() => setEditingLot(true)}>
              Edit lot description / image
            </button>

            <p className="host-section-title">Spots</p>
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
                  <div className="host-list-item-title">{spot.description || `Spot ${spot.spotNumber || ""}`}</div>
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
