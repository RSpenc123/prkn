import React, { useEffect, useRef } from "react";
import { loadGoogleMapsScript } from "../../utils/googleMaps";

function get(components, type, useShort = false) {
  const comp = (components || []).find((c) => c.types.includes(type));
  if (!comp) return "";
  return useShort ? comp.short_name : comp.long_name;
}

function parsePlace(place) {
  const components = place.address_components;
  const streetNumber = get(components, "street_number");
  const route = get(components, "route");
  return {
    line1: [streetNumber, route].filter(Boolean).join(" ") || place.name || "",
    city: get(components, "locality") || get(components, "sublocality") || get(components, "postal_town"),
    state: get(components, "administrative_area_level_1", true),
    zip: get(components, "postal_code"),
    country: get(components, "country"),
    lat: place.geometry.location.lat(),
    lng: place.geometry.location.lng(),
  };
}

// Shared by the host portal's Individual Spot and Lot creation flows.
// Typing into the first field autocompletes via Google Places and fills
// in city/state/zip/country below it — all of which stay directly
// editable afterward in case autocomplete got something wrong. `value`/
// `onChange` work like a controlled field: { line1, line2, city, state,
// zip, country, lat, lng }.
export default function AddressFields({ value, onChange }) {
  const inputRef = useRef(null);
  const autocompleteRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    loadGoogleMapsScript()
      .then((google) => {
        if (cancelled || !inputRef.current) return;
        autocompleteRef.current = new google.maps.places.Autocomplete(inputRef.current, { types: ["address"] });
        autocompleteRef.current.addListener("place_changed", () => {
          const place = autocompleteRef.current.getPlace();
          if (!place?.geometry) return;
          onChange({ ...value, ...parsePlace(place) });
        });
      })
      .catch(() => {
        // Autocomplete just won't appear; the fields below still work as
        // plain manually-typed inputs.
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (field) => (e) => onChange({ ...value, [field]: e.target.value, lat: value.lat, lng: value.lng });

  return (
    <>
      <div className="booking-field">
        <label htmlFor="host-address-line1">Street address</label>
        <input
          id="host-address-line1"
          ref={inputRef}
          className="booking-input"
          value={value.line1 || ""}
          onChange={(e) => onChange({ ...value, line1: e.target.value, lat: null, lng: null })}
          placeholder="Start typing an address..."
          autoComplete="off"
        />
      </div>
      <div className="booking-field">
        <label htmlFor="host-address-line2">Address line 2 (optional)</label>
        <input
          id="host-address-line2"
          className="booking-input"
          value={value.line2 || ""}
          onChange={set("line2")}
        />
      </div>
      <div className="host-field-row">
        <div className="booking-field">
          <label htmlFor="host-city">City</label>
          <input id="host-city" className="booking-input" value={value.city || ""} onChange={set("city")} />
        </div>
        <div className="booking-field">
          <label htmlFor="host-state">State</label>
          <input id="host-state" className="booking-input" value={value.state || ""} onChange={set("state")} />
        </div>
      </div>
      <div className="host-field-row">
        <div className="booking-field">
          <label htmlFor="host-zip">Zip code</label>
          <input id="host-zip" className="booking-input" value={value.zip || ""} onChange={set("zip")} />
        </div>
        <div className="booking-field">
          <label htmlFor="host-country">Country</label>
          <input id="host-country" className="booking-input" value={value.country || ""} onChange={set("country")} />
        </div>
      </div>
      {!value.lat && (
        <p className="help-text">Pick a suggestion from the dropdown as you type so the location is exact.</p>
      )}
    </>
  );
}

export function isAddressComplete(value) {
  return !!(value.line1 && value.city && value.state && value.zip && value.country && value.lat && value.lng);
}
