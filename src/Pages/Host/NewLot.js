import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { uploadImages, createLot, bulkSetAvailability, updateSpotInfo } from "../../api/client";
import AddressFields, { isAddressComplete } from "../../components/host/AddressFields";
import AvailabilityForm, { isAvailabilityComplete, availabilityToSlots } from "../../components/host/AvailabilityForm";
import "../Booking/booking.css";
import "./host.css";

// Host portal — create a Lot: address + image + how many spots, then one
// default availability applied to all of them, then per-spot number +
// description. Each created spot copies the lot's own address/coordinates
// (handled server-side in createLot) — that's what keeps the existing
// address-based search/QR-code flow working for lot spots with zero
// changes needed there.
export default function NewLot() {
  const navigate = useNavigate();
  const { isSignedIn, user } = useAuth();
  const fileInputRef = useRef(null);

  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Step 1
  const [address, setAddress] = useState({ line1: "", line2: "", city: "", state: "", zip: "", country: "", lat: null, lng: null });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [lotDescription, setLotDescription] = useState("");
  const [spotCount, setSpotCount] = useState("");

  // After step 1
  const [spotIds, setSpotIds] = useState([]);

  // Step 2
  const [availability, setAvailability] = useState({ startDate: "", endDate: "", startTime: "", endTime: "", price: "", priceType: "Hourly" });

  // Step 3
  const [spotIndex, setSpotIndex] = useState(0);
  const [spotNumber, setSpotNumber] = useState("");
  const [spotDescription, setSpotDescription] = useState("");
  const [spotInfo, setSpotInfo] = useState("");

  if (!isSignedIn) {
    navigate("/signin?next=/host/new-lot");
    return null;
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleCreateLot = async (e) => {
    e.preventDefault();
    setError("");
    if (!isAddressComplete(address)) return setError("Enter a complete address (pick a suggestion as you type).");
    const count = parseInt(spotCount, 10);
    if (!count || count < 1) return setError("Enter how many spots this lot has.");

    setSubmitting(true);
    try {
      let imagePath = null;
      if (photoFile) {
        const uploaded = await uploadImages([photoFile], user.token);
        imagePath = uploaded[0] || null;
      }
      const result = await createLot({ address, image: imagePath, description: lotDescription, spotCount: count }, user.token);
      setSpotIds(result.spotIds);
      setStep(2);
    } catch (err) {
      setError(err.message || "Couldn't create the lot.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetAvailability = async (e) => {
    e.preventDefault();
    setError("");
    if (!isAvailabilityComplete(availability)) return setError("Fill out the start/end date, time, and price these spots are available for (end date can't be before the start date).");
    setSubmitting(true);
    try {
      await bulkSetAvailability({ spotIds, slots: availabilityToSlots(availability) }, user.token);
      setStep(3);
    } catch (err) {
      setError(err.message || "Couldn't set availability.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveSpotDetails = async (e) => {
    e.preventDefault();
    setError("");
    if (!spotNumber.trim()) return setError("Enter a number or label for this spot.");
    setSubmitting(true);
    try {
      await updateSpotInfo({
        spotId: spotIds[spotIndex],
        spotNumber: spotNumber.trim(),
        description: spotDescription,
        additionalInfo: spotInfo,
      }, user.token);
      if (spotIndex + 1 < spotIds.length) {
        setSpotIndex(spotIndex + 1);
        setSpotNumber("");
        setSpotDescription("");
        setSpotInfo("");
      } else {
        navigate("/host/manage");
      }
    } catch (err) {
      setError(err.message || "Couldn't save this spot's details.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="booking-page">
      <div className="booking-header">
        <button className="booking-back" aria-label="Back" onClick={() => navigate("/host")}>
          ←
        </button>
        <span className="booking-header-title">New Lot</span>
      </div>
      <div className="booking-content">
        <p className="host-step-indicator">Step {step} of 3</p>

        {step === 1 && (
          <form className="booking-form" onSubmit={handleCreateLot}>
            <AddressFields value={address} onChange={setAddress} />
            <div className="booking-field">
              <label htmlFor="lot-photo">Lot photo</label>
              {photoPreview && <img className="host-photo-preview" src={photoPreview} alt="Lot preview" />}
              <input id="lot-photo" type="file" accept="image/*" ref={fileInputRef} onChange={handlePhotoChange} />
            </div>
            <div className="booking-field">
              <label htmlFor="lot-description">Lot description (optional)</label>
              <textarea
                id="lot-description"
                className="booking-input"
                rows={3}
                value={lotDescription}
                onChange={(e) => setLotDescription(e.target.value)}
              />
            </div>
            <div className="booking-field">
              <label htmlFor="lot-count">Number of spots</label>
              <input
                id="lot-count"
                className="booking-input"
                type="number"
                min="1"
                max="200"
                value={spotCount}
                onChange={(e) => setSpotCount(e.target.value)}
              />
            </div>
            {error && <p className="error-text">{error}</p>}
            <button className="btn-accent" type="submit" disabled={submitting}>
              {submitting ? "Creating..." : "Create Lot"}
            </button>
          </form>
        )}

        {step === 2 && (
          <form className="booking-form" onSubmit={handleSetAvailability}>
            <p className="help-text">
              This availability and price apply to all {spotIds.length} spots in this lot. You can change individual
              spots later from Manage Spots.
            </p>
            <AvailabilityForm value={availability} onChange={setAvailability} />
            {error && <p className="error-text">{error}</p>}
            <button className="btn-accent" type="submit" disabled={submitting}>
              {submitting ? "Saving..." : "Continue"}
            </button>
          </form>
        )}

        {step === 3 && (
          <form className="booking-form" onSubmit={handleSaveSpotDetails}>
            <p className="help-text">
              Spot {spotIndex + 1} of {spotIds.length} — give it a number and description.
            </p>
            <div className="booking-field">
              <label htmlFor="lot-spot-number">Spot number / label</label>
              <input
                id="lot-spot-number"
                className="booking-input"
                value={spotNumber}
                onChange={(e) => setSpotNumber(e.target.value)}
                placeholder="e.g. 1, A12"
              />
            </div>
            <div className="booking-field">
              <label htmlFor="lot-spot-description">Description</label>
              <textarea
                id="lot-spot-description"
                className="booking-input"
                rows={3}
                value={spotDescription}
                onChange={(e) => setSpotDescription(e.target.value)}
              />
            </div>
            <div className="booking-field">
              <label htmlFor="lot-spot-info">Additional info (optional)</label>
              <input
                id="lot-spot-info"
                className="booking-input"
                value={spotInfo}
                onChange={(e) => setSpotInfo(e.target.value)}
              />
            </div>
            {error && <p className="error-text">{error}</p>}
            <button className="btn-accent" type="submit" disabled={submitting}>
              {submitting ? "Saving..." : spotIndex + 1 < spotIds.length ? "Next Spot" : "Finish"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
