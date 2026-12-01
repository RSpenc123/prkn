import React from "react";

function combineDateTime(dateStr, timeStr) {
  return new Date(`${dateStr}T${timeStr}:00`).getTime();
}

function addDays(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function daysBetween(startDateStr, endDateStr) {
  const start = new Date(`${startDateStr}T00:00:00`);
  const end = new Date(`${endDateStr}T00:00:00`);
  return Math.round((end - start) / 86400000);
}

// A date range longer than this would create one Availability document
// per day, per spot — a typo'd year (e.g. end date a year off) could
// otherwise quietly try to create tens of thousands of documents in one
// request. Comfortably covers any real use (a lot's whole season, a
// year-round spot) while catching that mistake.
const MAX_RANGE_DAYS = 730;

// Shared by Individual Spot creation, the Lot flow's default-availability
// step, and Manage Spots' bulk availability/price edit — a date range +
// daily hours + price, applied to however many spots the caller passes
// along. `value`/`onChange`: { startDate, endDate, startTime, endTime,
// price, priceType }.
export default function AvailabilityForm({ value, onChange }) {
  return (
    <>
      <div className="host-field-row">
        <div className="booking-field">
          <label htmlFor="avail-start-date">Start date</label>
          <input
            id="avail-start-date"
            className="booking-input"
            type="date"
            value={value.startDate || ""}
            onChange={(e) => onChange({ ...value, startDate: e.target.value })}
          />
        </div>
        <div className="booking-field">
          <label htmlFor="avail-end-date">End date</label>
          <input
            id="avail-end-date"
            className="booking-input"
            type="date"
            value={value.endDate || ""}
            onChange={(e) => onChange({ ...value, endDate: e.target.value })}
          />
        </div>
      </div>
      <p className="help-text">Available every day in this range, during the hours below.</p>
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
  if (!(value.startDate && value.endDate && value.startTime && value.endTime && value.price > 0 && value.priceType)) {
    return false;
  }
  const span = daysBetween(value.startDate, value.endDate);
  return span >= 0 && span <= MAX_RANGE_DAYS;
}

// One slot per day in [startDate, endDate] (inclusive), each covering the
// same startTime-endTime window at the same price — "list all of those
// days during the specific hours, for the specified price."
export function availabilityToSlots(value) {
  const span = daysBetween(value.startDate, value.endDate);
  const slots = [];
  for (let i = 0; i <= span; i++) {
    const day = addDays(value.startDate, i);
    slots.push({
      start_date_time: combineDateTime(day, value.startTime),
      end_date_time: combineDateTime(day, value.endTime),
      price: Number(value.price),
      price_type: value.priceType,
      type: value.priceType,
    });
  }
  return slots;
}
