import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import BulkAvailabilityEditor from "../../components/host/BulkAvailabilityEditor";
import "../Booking/booking.css";
import "./host.css";

// Adding new availability for one spot — reuses the exact same bulk
// editor as Manage Spots' multi-select, just with one spot_id.
export default function ManageSpotAvailability() {
  const { spotId } = useParams();
  const navigate = useNavigate();
  const { isSignedIn, user } = useAuth();

  if (!isSignedIn) {
    navigate(`/signin?next=/host/manage/spot/${spotId}/availability`);
    return null;
  }

  return (
    <div className="booking-page">
      <div className="booking-header">
        <button className="booking-back" aria-label="Back" onClick={() => navigate(-1)}>
          ←
        </button>
        <span className="booking-header-title">Availability &amp; Price</span>
      </div>
      <div className="booking-content">
        <BulkAvailabilityEditor
          spotIds={[spotId]}
          token={user.token}
          onDone={() => navigate(-1)}
          onCancel={() => navigate(-1)}
        />
      </div>
    </div>
  );
}
