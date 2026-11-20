import React from "react";

function combineDateTime(dateStr, timeStr) {
  return new Date(`${dateStr}T${timeStr}:00`).getTime();
}

// Shared by Individual Spot creation, the Lot flow's default-availability
// step, and Manage Spots' bulk availability/price edit — one date range +
// price, applied to however many spots the caller passes along. `value`/
// `onChange`: { date, startTime, endTime, price, priceType }.
export default function AvailabilityForm({ value, onChange }) {
  return (
    <>
      <div className="booking-field">
        <label htmlFor="avail-date">Available starting</label>
        <input
          id="avail-date"
          className="booking-input"
          type="date"
          value={value.date || ""}
          onChange={(e) => onChange({ ...value, date: e.target.value })}
        />
      </div>
      <div className="host-field-row">
        <div className="booking-field">
          <label htmlFor="avail-start">Start time</label>
          <input
            id="avail-start"
            className="booking-input"
            type="time"
            value={value.startTime || ""}
            onChange={(e) => onChange({ ...value, startTime: e.target.value })}
          />
        </div>
        <div className="booking-field">
          <label htmlFor="avail-end">End time</label>
          <input
            id="avail-end"
            className="booking-input"
            type="time"
            value={value.endTime || ""}
            onChange={(e) => onChange({ ...value, endTime: e.target.value })}
          />
        </div>
      </div>
      <div className="method-toggle">
        <div
          className={`method-option ${value.priceType === "Hourly" ? "selected" : ""}`}
          onClick={() => onChange({ ...value, priceType: "Hourly" })}
        >
          Hourly
        </div>
        <div
          className={`method-option ${value.priceType === "Daily" ? "selected" : ""}`}
          onClick={() => onChange({ ...value, priceType: "Daily" })}
        >
          Daily
        </div>
      </div>
      <div className="booking-field">
        <label htmlFor="avail-price">Price ({value.priceType === "Daily" ? "per day" : "per hour"})</label>
        <input
          id="avail-price"
          className="booking-input"
          type="number"
          min="0"
          step="0.01"
          value={value.price || ""}
          onChange={(e) => onChange({ ...value, price: e.target.value })}
        />
      </div>
    </>
  );
}

export function isAvailabilityComplete(value) {
  return !!(value.date && value.startTime && value.endTime && value.price > 0 && value.priceType);
}

export function availabilityToSlot(value) {
  return {
    start_date_time: combineDateTime(value.date, value.startTime),
    end_date_time: combineDateTime(value.date, value.endTime),
    price: Number(value.price),
    price_type: value.priceType,
    type: value.priceType,
  };
}
