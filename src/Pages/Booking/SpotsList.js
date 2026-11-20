import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import BookingLayout from "./BookingLayout";
import { useBooking } from "../../context/BookingContext";
import { getSpotsByAddress, getBookedRangesBatch, getSpot, getLotDetail } from "../../api/client";
import { sortByLeadingNumber } from "../../utils/sortByLeadingNumber";

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// The backend's own per-spot "Fully Booked" style status doesn't reliably
// reflect real bookings (see SpotDetail.js's note on the same issue), so
// this checks actual booked ranges directly instead: booked right now ->
// red "Currently Unavailable", booked at some other time -> yellow
// "Partially Available", nothing booked at all -> green "Available".
//
// Takes the already-fetched rangesByAvailabilityId map (one batch request
// for every spot's every slot, see the main effect below) instead of
// fetching per spot — a list of spots each with 30+ listed slots was
// otherwise making one HTTP request per slot, which is what made this page
// slow to load.
function computeBookingStatus(spot, rangesByAvailabilityId) {
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const today = todayStr();
  let anyBooking = false;
  let currentlyUnavailable = false;
  for (const a of spot.availability || []) {
    const ranges = rangesByAvailabilityId.get(a.availabilityId) || [];
    if (ranges.length) anyBooking = true;
    if (a.date === today && ranges.some((r) => nowMin >= r.startMin && nowMin < r.endMin)) {
      currentlyUnavailable = true;
    }
  }
  if (currentlyUnavailable) return "unavailable";
  if (anyBooking) return "partial";
  return "available";
}

// The search endpoint backing this list doesn't reliably return per-slot
// pricing (its availability projection is missing price/price_type — see
// the note in realClient.js), so a real spot's pricePerHour here is often
// 0 even though it does have a real price. getParkingDetail (what the
// detail page uses) doesn't have that gap, so for any spot missing a
// price here, re-fetch its real detail just for the price rather than
// showing a "see pricing" placeholder.
async function resolveListPrice(spot) {
  if (spot.pricePerHour > 0) return spot.pricePerHour;
  try {
    const { spot: detail } = await getSpot(spot.id);
    return detail?.pricePerHour || 0;
  } catch {
    return spot.pricePerHour || 0;
  }
}

// Entry point for the QR code: /r/:addressId
// Shows every spot listed at this address so the guest can pick one.
export default function SpotsList() {
  const { addressId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { update } = useBooking();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [address, setAddress] = useState(null);
  const [spots, setSpots] = useState([]);
  // Set only when every spot here came from the host portal's Lot flow
  // (see lotId on mapSpot()) — same spots, same address, just a different
  // picker UI instead of the plain card list below.
  const [lot, setLot] = useState(null);
  const [selectedSpotId, setSelectedSpotId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    // The address search on the landing page already ran this same search
    // and hands its result forward via navigation state — reuse it instead
    // of hitting the (slow) search endpoint again. A direct link (QR code,
    // refresh, bookmark) won't have that state, so it falls back to
    // fetching normally.
    const preloaded = location.state?.spots;
    const fetchSpots = preloaded
      ? Promise.resolve({ address: location.state.address, spots: preloaded })
      : getSpotsByAddress(addressId);
    fetchSpots
      .then(async ({ address, spots }) => {
        if (cancelled) return;
        const sorted = sortByLeadingNumber(spots);
        const allAvailabilityIds = sorted.flatMap((spot) => (spot.availability || []).map((a) => a.availabilityId));
        const rangesByAvailabilityId = await getBookedRangesBatch(allAvailabilityIds).catch(() => new Map());
        if (cancelled) return;
        const withBookingStatus = await Promise.all(
          sorted.map(async (spot) => {
            const pricePerHour = await resolveListPrice(spot);
            return { ...spot, bookingStatus: computeBookingStatus(spot, rangesByAvailabilityId), pricePerHour };
          })
        );
        if (cancelled) return;
        const lotId = withBookingStatus[0]?.lotId;
        const lotDetail = lotId ? await getLotDetail(lotId).catch(() => null) : null;
        if (cancelled) return;
        setAddress(address);
        setSpots(withBookingStatus);
        setLot(lotDetail);
        setLoading(false);
        update({ addressId, address });
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || "Couldn't load spots for this address.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addressId]);

  const selectSpot = (spot) => {
    if (spot.status !== "available") return;
    navigate(`/r/${addressId}/${spot.id}`);
  };

  const continueToSelectedSpot = () => {
    const spot = spots.find((s) => s.id === selectedSpotId);
    if (spot) selectSpot(spot);
  };

  return (
    <BookingLayout title={lot ? "Select a Spot" : "Spots"} step={1} onBack={() => navigate("/")}>
      {loading ? (
        <p className="loading-text">Loading spots...</p>
      ) : error ? (
        <p className="error-text">{error}</p>
      ) : lot ? (
        <>
          {lot.image && (
            <div className="spot-photo-carousel">
              <img className="spot-photo-main" src={lot.image} alt={lot.line1} />
            </div>
          )}
          <h2 className="spot-detail-title">{lot.line1}</h2>
          <h3 className="booking-section-title">Description</h3>
          <p className="spot-detail-description">{lot.description || "No description provided."}</p>

          <h3 className="booking-section-title">Choose a spot</h3>
          <div className="spot-card-list">
            {spots.map((spot) => (
              <button
                key={spot.id}
                type="button"
                className={`spot-card ${spot.status !== "available" ? "unavailable" : ""} ${selectedSpotId === spot.id ? "selected" : ""}`}
                onClick={() => spot.status === "available" && setSelectedSpotId(spot.id)}
                disabled={spot.status !== "available"}
              >
                <div className="spot-card-body">
                  <p className="spot-card-title">{spot.description || spot.title}</p>
                  <div className="spot-card-meta-row">
                    <span className="spot-card-meta">
                      <span className="spot-card-meta-icon">$</span>
                      {spot.pricePerHour > 0 ? `${spot.pricePerHour}/hr` : "See pricing"}
                    </span>
                  </div>
                  <div className="spot-card-status-row">
                    <span className={`spot-status ${spot.bookingStatus || "available"}`}>
                      {spot.bookingStatus === "unavailable"
                        ? "Currently Unavailable"
                        : spot.bookingStatus === "partial"
                        ? "Partially Available"
                        : "Available"}
                    </span>
                  </div>
                </div>
              </button>
            ))}
            {spots.length === 0 && <p className="loading-text">No spots found at this lot.</p>}
          </div>

          <button className="btn-primary" disabled={!selectedSpotId} onClick={continueToSelectedSpot}>
            Continue
          </button>
        </>
      ) : (
        <>
          <p className="booking-address">
            {address
              ? `${address.line1}, ${address.city}, ${address.state} ${address.zip}`
              : "Address"}
          </p>
          <div className="spot-card-list">
            {spots.map((spot) => (
              <button
                key={spot.id}
                type="button"
                className={`spot-card ${spot.status !== "available" ? "unavailable" : ""}`}
                onClick={() => selectSpot(spot)}
                disabled={spot.status !== "available"}
              >
                <img className="spot-card-photo" src={spot.photos[0]} alt={spot.title} />
                <div className="spot-card-body">
                  <p className="spot-card-title">{spot.title}</p>
                  <div className="spot-card-meta-row">
                    <span className="spot-card-meta">
                      <span className="spot-card-meta-icon">📍</span>
                      {address?.city || "—"}
                    </span>
                    <span className="spot-card-meta">
                      <span className="spot-card-meta-icon">$</span>
                      {spot.pricePerHour > 0 ? `${spot.pricePerHour}/hr` : "See pricing"}
                    </span>
                  </div>
                  <div className="spot-card-status-row">
                    <span className={`spot-status ${spot.bookingStatus || "available"}`}>
                      {spot.bookingStatus === "unavailable"
                        ? "Currently Unavailable"
                        : spot.bookingStatus === "partial"
                        ? "Partially Available"
                        : "Available"}
                    </span>
                  </div>
                </div>
              </button>
            ))}
            {spots.length === 0 && <p className="loading-text">No spots found at this address.</p>}
          </div>
        </>
      )}
    </BookingLayout>
  );
}
