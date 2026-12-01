import React, { useState } from "react";
import { bulkSetAvailability } from "../../api/client";
import AvailabilityForm, { isAvailabilityComplete, availabilityToSlots } from "./AvailabilityForm";

// Shared by Manage Spots (standalone spots) and a lot's own Manage view —
// applies one date/time/price slot to every spot_id in `spotIds`. Only
// ever touches availability/price, by construction: there's no
// description field here at all.
export default function BulkAvailabilityEditor({ spotIds, token, onDone, onCancel }) {
  const [availability, setAvailability] = useState({ startDate: "", endDate: "", startTime: "", endTime: "", price: "", priceType: "Hourly" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!isAvailabilityComplete(availability)) return setError("Fill out the start/end date, time, and price (end date can't be before the start date).");
    setSubmitting(true);
    try {
      await bulkSetAvailability({ spotIds, slots: availabilityToSlots(availability) }, token);
      onDone();
    } catch (err) {
      setError(err.message || "Couldn't update availability.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="booking-form" onSubmit={handleSubmit}>
      <p className="help-text">Applies this availability and price to all {spotIds.length} selected spots.</p>
      <AvailabilityForm value={availability} onChange={setAvailability} />
      {error && <p className="error-text">{error}</p>}
      <div className="host-field-row">
        <button type="button" className="resend-link" onClick={onCancel}>Cancel</button>
        <button className="btn-accent" type="submit" disabled={submitting}>
          {submitting ? "Saving..." : `Update ${spotIds.length} Spot${spotIds.length === 1 ? "" : "s"}`}
        </button>
      </div>
    </form>
  );
}
