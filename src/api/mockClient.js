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

// ───────────────────────────────────────────────────────────────
// Admin panel — see src/Pages/Admin/. Small in-memory "database" per
// section, same pattern as mockHostLots/mockHostSpots above, so every
// section has something real to list/create/edit/delete within one dev
// session, with no backend.
// ───────────────────────────────────────────────────────────────

let mockValidationSubmissions = [
  { id: "vs_1", name: "Jordan Smith", receiptUrl: "https://example.com/receipt1.jpg", status: "pending", createdAt: Date.now() - 3600_000 },
  { id: "vs_2", name: "Alex Rivera", receiptUrl: "https://example.com/receipt2.jpg", status: "reviewed", createdAt: Date.now() - 86_400_000 },
];

export function getValidationSubmissions() {
  return delay({ submissions: mockValidationSubmissions, totalRecords: mockValidationSubmissions.length });
}

export function markValidationSubmissionReviewed(id) {
  const s = mockValidationSubmissions.find((x) => x.id === id);
  if (s) s.status = "reviewed";
  return delay(s || {});
}

const mockAdminTransactions = [
  { _id: "txn_1", status: "Completed", amount: 45, spot_detail: { address_line_1: "123 Main St" }, meta: { created_at: Date.now() - 86_400_000 } },
  { _id: "txn_2", status: "On-going", amount: 20, spot_detail: { address_line_1: "456 Oak Ave" }, meta: { created_at: Date.now() - 3600_000 } },
];

export function getAdminTransactions() {
  return delay({ transactions: mockAdminTransactions, totalRecords: mockAdminTransactions.length });
}

export function getAdminTransactionDetail(id) {
  return delay(mockAdminTransactions.find((t) => t._id === id) || null);
}

let mockAdminUsers = [
  { _id: "user_1", name: "Jamie Chen", email: "jamie@example.com", role: ["renter"], status: "active" },
  { _id: "user_2", name: "Taylor Reed", email: "taylor@example.com", role: ["host"], status: "active" },
];

export function getAdminUsers({ type = "renter" } = {}) {
  const users = mockAdminUsers.filter((u) => u.role.includes(type));
  return delay({ users, totalRecords: users.length });
}

export function getAdminUserDetail(id) {
  return delay({ user_info: mockAdminUsers.find((u) => u._id === id) || null });
}

export function updateAdminUserStatus({ userId, status }) {
  const u = mockAdminUsers.find((x) => x._id === userId);
  if (u) u.status = status;
  return delay(u || {});
}

export function deleteAdminUser(id) {
  mockAdminUsers = mockAdminUsers.filter((u) => u._id !== id);
  return delay({ ok: true });
}

export function getAdminSpots() {
  const spots = [...mockSpots, ...mockHostSpots];
  return delay({ spots, totalRecords: spots.length });
}

export function getAdminSpotDetail(id) {
  return delay(mockSpots.find((s) => s.id === id) || mockHostSpots.find((s) => s._id === id) || null);
}

export function updateAdminSpotStatus() {
  return delay({ ok: true });
}

export function deleteAdminSpot() {
  return delay({ ok: true });
}

const mockAdminContactUs = [
  { _id: "cu_1", name: "Sam Lee", email: "sam@example.com", subject: "Question", message: "How do I list a spot?", meta: { created_at: Date.now() - 7200_000 } },
];

export function getAdminContactUs() {
  return delay({ messages: mockAdminContactUs, totalRecords: mockAdminContactUs.length });
}

let mockAdminCoupons = [
  { _id: "cp_1", couponCode: "WELCOME10", disType: 2, amount: 10, status: 1, description: "10% off first booking" },
];

export function getAdminCoupons() {
  return delay({ coupons: mockAdminCoupons });
}

export function createAdminCoupon(model) {
  const coupon = { _id: randomId("cp"), status: 1, ...model };
  mockAdminCoupons.push(coupon);
  return delay(coupon);
}

export function updateAdminCoupon(id, model) {
  const i = mockAdminCoupons.findIndex((c) => c._id === id);
  if (i >= 0) mockAdminCoupons[i] = { ...mockAdminCoupons[i], ...model };
  return delay(mockAdminCoupons[i] || {});
}

export function changeAdminCouponStatus(id, status) {
  const c = mockAdminCoupons.find((x) => x._id === id);
  if (c) c.status = status;
  return delay(c || {});
}

export function deleteAdminCoupon(id) {
  mockAdminCoupons = mockAdminCoupons.filter((c) => c._id !== id);
  return delay({ ok: true });
}

let mockAdminPages = [
  { _id: "pg_1", title: "Terms of Service", slug: "terms", description: "Terms go here." },
];

export function getAdminPages() {
  return delay({ pages: mockAdminPages, totalRecords: mockAdminPages.length });
}

export function createAdminPage({ title, slug, description }) {
  const page = { _id: randomId("pg"), title, slug, description };
  mockAdminPages.push(page);
  return delay(page);
}

export function updateAdminPage({ pageId, title, description }) {
  const p = mockAdminPages.find((x) => x._id === pageId);
  if (p) {
    p.title = title;
    p.description = description;
  }
  return delay(p || {});
}

export function deleteAdminPage(id) {
  mockAdminPages = mockAdminPages.filter((p) => p._id !== id);
  return delay({ ok: true });
}

let mockVehicleTypes = [{ _id: "vt_1", title: "Sedan", status: "enabled" }, { _id: "vt_2", title: "SUV", status: "enabled" }];

export function getAdminVehicleTypes() {
  return delay(mockVehicleTypes);
}

export function createAdminVehicleType({ title, icon = "" }) {
  const vt = { _id: randomId("vt"), title, icon, status: "enabled" };
  mockVehicleTypes.push(vt);
  return delay(vt);
}

export function updateAdminVehicleType(id, { title, icon = "" }) {
  const vt = mockVehicleTypes.find((x) => x._id === id);
  if (vt) {
    vt.title = title;
    vt.icon = icon;
  }
  return delay(vt || {});
}

export function enableDisableAdminVehicleType(id, status) {
  const vt = mockVehicleTypes.find((x) => x._id === id);
  if (vt) vt.status = status;
  return delay(vt || {});
}

export function deleteAdminVehicleType(id) {
  mockVehicleTypes = mockVehicleTypes.filter((v) => v._id !== id);
  return delay({ ok: true });
}

let mockAdminSizes = [{ _id: "sz_1", title: "Compact", vehicle_types: ["Sedan"], status: "enabled" }];

export function getAdminSizes() {
  return delay(mockAdminSizes);
}

export function createAdminSize({ vehicleTypes }) {
  const sz = { _id: randomId("sz"), title: "New size", vehicle_types: vehicleTypes, status: "enabled" };
  mockAdminSizes.push(sz);
  return delay(sz);
}

export function updateAdminSize(id, { title, vehicleTypes }) {
  const sz = mockAdminSizes.find((x) => x._id === id);
  if (sz) {
    sz.title = title;
    sz.vehicle_types = vehicleTypes;
  }
  return delay(sz || {});
}

export function enableDisableAdminSize(id, status) {
  const sz = mockAdminSizes.find((x) => x._id === id);
  if (sz) sz.status = status;
  return delay(sz || {});
}

export function deleteAdminSize(id) {
  mockAdminSizes = mockAdminSizes.filter((s) => s._id !== id);
  return delay({ ok: true });
}

let mockTransportation = [{ _id: "tr_1", title: "Self-park", status: "enabled" }];

export function getAdminTransportation() {
  return delay(mockTransportation);
}

export function createAdminTransportation({ title }) {
  const tr = { _id: randomId("tr"), title, status: "enabled" };
  mockTransportation.push(tr);
  return delay(tr);
}

export function updateAdminTransportation(id, { title }) {
  const tr = mockTransportation.find((x) => x._id === id);
  if (tr) tr.title = title;
  return delay(tr || {});
}

export function enableDisableAdminTransportation(id, status) {
  const tr = mockTransportation.find((x) => x._id === id);
  if (tr) tr.status = status;
  return delay(tr || {});
}

export function deleteAdminTransportation(id) {
  mockTransportation = mockTransportation.filter((t) => t._id !== id);
  return delay({ ok: true });
}
