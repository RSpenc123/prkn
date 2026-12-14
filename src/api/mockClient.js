// Mock implementations — used when REACT_APP_API_BASE_URL is not set, so
// the whole flow stays clickable with fake data and no backend. See
// client.js for the dispatcher that picks between this and realClient.js.

import { mockAddresses, mockSpots } from "./mockData";

const SIMULATED_DELAY_MS = 350;

function delay(value) {
  return new Promise((resolve) => setTimeout(() => resolve(value), SIMULATED_DELAY_MS));
}

function randomId(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

// Host-portal-created lots/spots, kept separate from the fixed demo data
// above — an in-memory "database" for this one dev session so the host
// portal has something real to create/list/search without a backend.
let mockHostLots = [];
let mockHostSpots = [];

function allMockSpots() {
  return [...mockSpots, ...mockHostSpots];
}

export function getSpotsByAddress(addressId) {
  const address = mockAddresses[addressId] || {
    id: addressId,
    line1: "Unknown address",
    city: "",
    state: "",
    zip: "",
  };
  const spots = allMockSpots().filter((s) => s.addressId === addressId);
  return delay({ address, spots });
}

// Mock mode's two demo addresses have no real coordinates, so there's no
// real distance to compute — just return both, each spot tagged with a
// fabricated distance, so the "nearby spots" list has something real to
// render while developing without a backend. Overrides title to the
// shared street address (mockSpots' own title is each spot's distinct
// description, used as-is by getSpotsByAddress above) — matching what the
// real mapSpot() returns, since NearbySpots groups listings by that field.
export function searchNearbySpots() {
  const demoSpots = Object.values(mockAddresses).flatMap((address, i) =>
    mockSpots
      .filter((s) => s.addressId === address.id)
      .map((s) => ({ ...s, title: address.line1, distanceMeters: (i + 1) * 500 }))
  );
  // Host-portal-created lots/spots show up in the same nearby search a
  // renter would use, exactly like any other address — already tagged
  // with title = the lot's street address (set at creation below), which
  // is what NearbySpots groups listings by.
  const hostSpots = mockHostSpots.map((s) => ({ ...s, distanceMeters: 300 }));
  return delay({ searchId: "near_demo", destination: null, spots: [...demoSpots, ...hostSpots] });
}

export function getNearbySpotsById() {
  return searchNearbySpots();
}

export function getSpot(spotId) {
  const spot = mockSpots.find((s) => s.id === spotId) || null;
  const address = spot ? mockAddresses[spot.addressId] : null;
  return delay({ spot, address });
}

export function signUp({ contact, method, password, name }) {
  return delay({ userId: randomId("user"), contact, method, name, verified: false, token: null });
}

export function guestCheckout({ name, phone }) {
  return delay({ userId: randomId("guest"), contact: phone, method: "phone", name, verified: true, token: randomId("token") });
}

// Mock mode has no real admin account — signing in with an email
// containing "admin" (e.g. admin@test.com) is how to reach /admin while
// testing in this sandbox, mirroring how a real admin role is granted by
// setting role to include "admin" on the user's document.
export function signIn({ contact, method, password }) {
  const role = method === "email" && /admin/i.test(contact) ? ["renter", "admin"] : ["renter"];
  return delay({ userId: randomId("user"), contact, method, verified: true, token: randomId("token"), role });
}

export function verifyCode({ userId, code }) {
  const ok = /^\d{4}$/.test(code);
  return delay({ verified: ok, token: ok ? randomId("token") : null, name: "Demo User" });
}

export function resendCode({ userId }) {
  return delay({ sent: true });
}

export function forgotPassword({ contact, method }) {
  return delay({ userId: randomId("user") });
}

export function resetPassword({ userId, password, token }) {
  return delay({ success: true });
}

export function createPaymentIntent({ amount }) {
  return delay({
    paymentIntentId: randomId("pi"),
    clientSecret: randomId("secret"),
    publishableKey: "pk_test_mock",
  });
}

export function createBooking({ spotId, date, startTime, endTime }) {
  return delay({
    bookingId: randomId("booking"),
    confirmationCode: randomId("conf").slice(-6).toUpperCase(),
    spotId,
    date,
    startTime,
    endTime,
    status: "confirmed",
  });
}

const mockAccounts = {};

export function getProfile({ token }) {
  return delay(mockAccounts[token] || { name: "Demo User", email: "demo@example.com", phone: "5555550123" });
}

export function updateAccountProfile({ token, name, email, phone }) {
  mockAccounts[token] = { name, email, phone };
  return delay({ ok: true });
}

export function changeAccountPassword() {
  return delay({ ok: true });
}

export function getMyBookings() {
  return delay(
    mockSpots.slice(0, 2).map((spot, i) => ({
      id: randomId("booking"),
      spotId: spot.id,
      spotTitle: spot.title,
      startTime: Date.now() - (i + 1) * 86400000,
      endTime: Date.now() - (i + 1) * 86400000 + 3600000,
      amount: spot.pricePerHour,
      status: "Booked",
      createdAt: Date.now() - (i + 1) * 86400000,
    }))
  );
}

export function logoutUser() {
  return delay({ ok: true });
}

export function deleteAccount() {
  return delay({ ok: true });
}

// --- Host portal (mock) -------------------------------------------------
// An in-memory stand-in so the whole host-portal flow (create a lot,
// bulk-set its availability, fill in per-spot details, see it in Manage
// Spots and in a real renter search) is clickable without a backend —
// mirrors realClient.js's shapes closely enough that the UI code doesn't
// need to know which one it's talking to.

const MOCK_SIZES = [
  { id: "size_compact", title: "Compact" },
  { id: "size_midsize", title: "Mid Size" },
  { id: "size_fullsize", title: "Full Size" },
];

export function uploadImages(files) {
  return delay((files || []).map(() => `/mock/uploads/${randomId("img")}.jpg`));
}

export function getSizeList() {
  return delay(MOCK_SIZES);
}

function slotsToAvailability(slots) {
  return (slots || []).map((slot) => ({
    date: new Date(slot.start_date_time).toISOString().slice(0, 10),
    slots: [{
      start: new Date(slot.start_date_time).toTimeString().slice(0, 5),
      end: new Date(slot.end_date_time).toTimeString().slice(0, 5),
    }],
    availabilityId: randomId("avail"),
    priceRaw: slot.price,
    priceType: slot.price_type,
    availabilityStatus: "Fully Available",
  }));
}

export function createSpot({ address, image, spotNumber, description, additionalInfo, nearbyLocations, size, slots }) {
  const spot = {
    id: randomId("spot"),
    addressId: randomId("addr"),
    title: address.line1,
    description: spotNumber ? `${spotNumber} ${description || ""}`.trim() : description || "",
    photos: image ? [image] : [],
    pricePerHour: slots?.[0]?.price || 0,
    status: "available",
    availability: slotsToAvailability(slots),
    size,
    sizeTitle: MOCK_SIZES.find((s) => s.id === size)?.title || null,
    nearbyLocations: nearbyLocations || [],
    specialInstructions: additionalInfo || "",
    host: null,
    lotId: null,
    spotNumber: spotNumber || null,
  };
  mockHostSpots.push(spot);
  return delay({ ok: true });
}

export function createLot({ address, image, description, spotCount }) {
  const lotId = randomId("lot");
  const addressId = randomId("addr");
  mockHostLots.push({
    _id: lotId,
    address_line_1: address.line1,
    city: address.city,
    latitude: address.lat,
    longitude: address.lng,
    image,
    description: description || "",
  });
  const spotIds = [];
  for (let i = 0; i < spotCount; i++) {
    const spot = {
      id: randomId("spot"),
      addressId,
      title: address.line1,
      description: "",
      photos: image ? [image] : [],
      pricePerHour: 0,
      status: "available",
      availability: [],
      size: null,
      sizeTitle: null,
      nearbyLocations: [],
      specialInstructions: "",
      host: null,
      lotId,
      spotNumber: null,
    };
    mockHostSpots.push(spot);
    spotIds.push(spot.id);
  }
  return delay({ lotId, spotIds });
}

export function bulkSetAvailability({ spotIds, slots }) {
  const newAvailability = slotsToAvailability(slots);
  for (const spot of mockHostSpots) {
    if (spotIds.includes(spot.id)) {
      spot.availability = [...spot.availability, ...newAvailability];
      if (!spot.pricePerHour && slots?.[0]?.price) spot.pricePerHour = slots[0].price;
    }
  }
  return delay({ updated_spot_ids: spotIds, skipped_spot_ids: [], availability_created: spotIds.length * (slots?.length || 0) });
}

export function updateSpotInfo({ spotId, spotNumber, description, additionalInfo, nearbyLocations, images, size }) {
  const spot = mockHostSpots.find((s) => s.id === spotId);
  if (spot) {
    if (spotNumber !== undefined) spot.spotNumber = spotNumber;
    const finalDescription = spotNumber ? `${spotNumber} ${description || ""}`.trim() : description;
    if (finalDescription !== undefined) spot.description = finalDescription;
    if (additionalInfo !== undefined) spot.specialInstructions = additionalInfo;
    if (nearbyLocations !== undefined) spot.nearbyLocations = nearbyLocations;
    if (images !== undefined) spot.photos = images;
    if (size !== undefined) {
      spot.size = size;
      spot.sizeTitle = MOCK_SIZES.find((s) => s.id === size)?.title || null;
    }
  }
  return delay(spot || {});
}

function mockLotSummary(lot) {
  const spots = mockHostSpots.filter((s) => s.lotId === lot._id);
  const prices = spots.map((s) => s.pricePerHour).filter((p) => p > 0);
  return {
    id: lot._id,
    addressId: randomId("addr"),
    line1: lot.address_line_1,
    city: lot.city,
    image: lot.image || null,
    description: lot.description || "",
    spotCount: spots.length,
    minPrice: prices.length ? Math.min(...prices) : null,
  };
}

export function getMyListings() {
  return delay({
    lots: mockHostLots.map(mockLotSummary),
    spots: mockHostSpots.filter((s) => !s.lotId),
  });
}

export function getLotSpots(lotId) {
  const lot = mockHostLots.find((l) => l._id === lotId);
  return delay({ lot: lot ? mockLotSummary(lot) : null, spots: mockHostSpots.filter((s) => s.lotId === lotId) });
}

export function getLotDetail(lotId) {
  const lot = mockHostLots.find((l) => l._id === lotId);
  return delay(lot ? mockLotSummary(lot) : null);
}

export function updateLotInfo({ lotId, description, image }) {
  const lot = mockHostLots.find((l) => l._id === lotId);
  if (lot) {
    if (description !== undefined) lot.description = description;
    if (image !== undefined) lot.image = image;
  }
  return delay(lot ? mockLotSummary(lot) : {});
}
