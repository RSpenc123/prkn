// Hosts often describe spots like "Spot #1", "Spot #2 - near the
// entrance", etc. (and the host portal now requires a number/label on
// every spot it creates — see updateSpotInfo's doc comment on the backend
// for how that gets prefixed onto the description). Sorting by that
// leading number makes any list of spots read in the order the host
// intended rather than whatever order the database returns, including
// "1, 2, 10" instead of a plain string sort's "1, 10, 2".
//
// Shared by the renter-facing SpotsList.js (lot "Select a Spot" and the
// plain per-address list) and the host portal's Manage Spots/Manage Lot
// pages, so a host sees their own spots in the exact order a renter will.
//
// Checks description before title — for real spots, title is
// mapSpot()'s address_line_1, the same street address shared by every
// spot at one location, so matching it first would pick up the house
// number instead of the host's own per-spot numbering.
// Spots with no leading number sort after the numbered ones, in whatever
// order they arrived in.
export function sortByLeadingNumber(spots) {
  const withIndex = spots.map((spot, index) => {
    const match = /(\d+)/.exec(spot.description || spot.title || "");
    return { spot, index, num: match ? parseInt(match[1], 10) : null };
  });
  withIndex.sort((a, b) => {
    if (a.num !== null && b.num !== null) return a.num - b.num;
    if (a.num !== null) return -1;
    if (b.num !== null) return 1;
    return a.index - b.index;
  });
  return withIndex.map((item) => item.spot);
}
