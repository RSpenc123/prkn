import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { uploadImages, getSizeList, createSpot } from "../../api/client";
import AddressFields, { isAddressComplete } from "../../components/host/AddressFields";
import AvailabilityForm, { isAvailabilityComplete, availabilityToSlots } from "../../components/host/AvailabilityForm";
import "../Booking/booking.css";
import "./host.css";

// Host portal — create one individual spot at its own address. The
// website's first spot-creation UI; existing spot creation (mobile app /
// however spots were created before) is untouched — this is additive.
export default function NewSpot() {
  const navigate = useNavigate();
  const { isSignedIn, user } = useAuth();
  const fileInputRef = useRef(null);

  const [address, setAddress] = useState({ line1: "", line2: "", city: "", state: "", zip: "", country: "", lat: null, lng: null });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [spotNumber, setSpotNumber] = useState("");
  const [description, setDescription] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [nearbyText, setNearbyText] = useState("");
  const [sizes, setSizes] = useState([]);
  const [size, setSize] = useState("");
  const [availability, setAvailability] = useState({ startDate: "", endDate: "", startTime: "", endTime: "", price: "", priceType: "Hourly" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isSignedIn) return;
    getSizeList(user.token)
      .then((list) => {
        setSizes(list);
        if (list.length) setSize(list[0].id);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSignedIn]);

  if (!isSignedIn) {
    navigate("/signin?next=/host/new-spot");
    return null;
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!isAddressComplete(address)) return setError("Enter a complete address (pick a suggestion as you type).");
    if (!spotNumber.trim()) return setError("Enter a number or label for this spot.");
    if (!size) return setError("Choose a vehicle size.");
    if (!isAvailabilityComplete(availability)) return setError("Fill out the start/end date, time, and price this spot is available for (end date can't be before the start date).");

    setSubmitting(true);
    try {
      let imagePath = null;
      if (photoFile) {
        const uploaded = await uploadImages([photoFile], user.token);
        imagePath = uploaded[0] || null;
      }
      await createSpot({
        address,
        image: imagePath,
        spotNumber: spotNumber.trim(),
        description,
        additionalInfo,
        nearbyLocations: nearbyText.split(",").map((s) => s.trim()).filter(Boolean),
        size,
        slots: availabilityToSlots(availability),
      }, user.token);
      navigate("/host/manage");
    } catch (err) {
      setError(err.message || "Couldn't create the spot.");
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
        <span className="booking-header-title">New Spot</span>
      </div>
      <div className="booking-content">
        <form className="booking-form" onSubmit={handleSubmit}>
          <AddressFields value={address} onChange={setAddress} />

          <div className="booking-field">
            <label htmlFor="spot-photo">Photo</label>
            {photoPreview && <img className="host-photo-preview" src={photoPreview} alt="Spot preview" />}
            <input id="spot-photo" type="file" accept="image/*" ref={fileInputRef} onChange={handlePhotoChange} />
          </div>

          <div className="booking-field">
            <label htmlFor="spot-number">Spot number / label</label>
            <input
              id="spot-number"
              className="booking-input"
              value={spotNumber}
              onChange={(e) => setSpotNumber(e.target.value)}
              placeholder="e.g. 1, A12"
            />
          </div>

          <div className="booking-field">
            <label htmlFor="spot-description">Description</label>
            <textarea
              id="spot-description"
              className="booking-input"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="booking-field">
            <label htmlFor="spot-size">Vehicle size</label>
            <select id="spot-size" className="booking-input" value={size} onChange={(e) => setSize(e.target.value)}>
              {sizes.map((s) => (
                <option key={s.id} value={s.id}>{s.title}</option>
              ))}
            </select>
          </div>

          <div className="booking-field">
            <label htmlFor="spot-nearby">Nearby locations (comma-separated, optional)</label>
            <input
              id="spot-nearby"
              className="booking-input"
              value={nearbyText}
              onChange={(e) => setNearbyText(e.target.value)}
              placeholder="e.g. Downtown, The Pier"
            />
          </div>

          <div className="booking-field">
            <label htmlFor="spot-info">Additional info (optional)</label>
            <input
              id="spot-info"
              className="booking-input"
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
            />
          </div>

          <p className="host-section-title">Availability</p>
          <AvailabilityForm value={availability} onChange={setAvailability} />

          {error && <p className="error-text">{error}</p>}

          <button className="btn-accent" type="submit" disabled={submitting}>
            {submitting ? "Creating..." : "Create Spot"}
          </button>
        </form>
      </div>
    </div>
  );
}
