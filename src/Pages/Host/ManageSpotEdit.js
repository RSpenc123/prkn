import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getSpot, updateSpotInfo } from "../../api/client";
import "../Booking/booking.css";
import "./host.css";

// Strips a spot's own number back off its stored description ("5 Near the
// entrance" -> "Near the entrance") so editing doesn't double up the
// prefix updateSpotInfo always re-applies server-side.
function stripLeadingNumber(description, spotNumber) {
  if (!spotNumber || !description) return description || "";
  const prefix = `${spotNumber} `;
  return description.startsWith(prefix) ? description.slice(prefix.length) : description;
}

// A single spot's own edit page — unlike bulk editing, this allows
// changing description/number here too (bulk editing deliberately never
// touches description, this isn't bulk).
export default function ManageSpotEdit() {
  const { spotId } = useParams();
  const navigate = useNavigate();
  const { isSignedIn, user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [spotNumber, setSpotNumber] = useState("");
  const [description, setDescription] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isSignedIn) return;
    let cancelled = false;
    getSpot(spotId)
      .then(({ spot }) => {
        if (cancelled || !spot) return;
        setSpotNumber(spot.spotNumber || "");
        setDescription(stripLeadingNumber(spot.description, spot.spotNumber));
        setAdditionalInfo(spot.specialInstructions || "");
        setLoading(false);
      })
      .catch(() => setLoading(false));
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spotId, isSignedIn]);

  if (!isSignedIn) {
    navigate(`/signin?next=/host/manage/spot/${spotId}`);
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!spotNumber.trim()) return setError("Enter a number or label for this spot.");
    setSubmitting(true);
    try {
      await updateSpotInfo({
        spotId,
        spotNumber: spotNumber.trim(),
        description,
        additionalInfo,
      }, user.token);
      navigate(-1);
    } catch (err) {
      setError(err.message || "Couldn't save this spot's details.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="booking-page">
      <div className="booking-header">
        <button className="booking-back" aria-label="Back" onClick={() => navigate(-1)}>
          ←
        </button>
        <span className="booking-header-title">Edit Spot</span>
      </div>
      <div className="booking-content">
        {loading ? (
          <p className="loading-text">Loading...</p>
        ) : (
          <form className="booking-form" onSubmit={handleSubmit}>
            <div className="booking-field">
              <label htmlFor="edit-spot-number">Spot number / label</label>
              <input
                id="edit-spot-number"
                className="booking-input"
                value={spotNumber}
                onChange={(e) => setSpotNumber(e.target.value)}
              />
            </div>
            <div className="booking-field">
              <label htmlFor="edit-spot-description">Description</label>
              <textarea
                id="edit-spot-description"
                className="booking-input"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="booking-field">
              <label htmlFor="edit-spot-info">Additional info</label>
              <input
                id="edit-spot-info"
                className="booking-input"
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
              />
            </div>
            {error && <p className="error-text">{error}</p>}
            <button className="btn-accent" type="submit" disabled={submitting}>
              {submitting ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              className="resend-link"
              style={{ marginTop: 10 }}
              onClick={() => navigate(`/host/manage/spot/${spotId}/availability`)}
            >
              Edit availability &amp; price
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
