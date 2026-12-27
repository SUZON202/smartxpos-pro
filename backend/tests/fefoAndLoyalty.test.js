import test from "node:test";
import assert from "node:assert/strict";

function selectFefoBatches(batches, qtyNeeded) {
  const sorted = [...batches]
    .filter((b) => (b.quantity ?? 0) > 0)
    .sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));

  let remaining = qtyNeeded;
  const allocations = [];

  for (const batch of sorted) {
    if (remaining <= 0) break;
    const take = Math.min(batch.quantity, remaining);
    allocations.push({
      batchNumber: batch.batchNumber,
      deducted: take,
      remainingQty: batch.quantity - take,
    });
    remaining -= take;
  }

  return { allocations, fulfilled: remaining === 0, shortfall: remaining };
}

function calculateLoyaltyPoints(subtotal, ratePer100 = 1) {
  if (subtotal <= 0) return 0;
  return Math.floor((subtotal / 100) * ratePer100);
}

test("FEFO selects earliest expiry batch first", () => {
  const batches = [
    { batchNumber: "B-LATE", expiryDate: "2027-12-31", quantity: 50 },
    { batchNumber: "B-SOON", expiryDate: "2027-02-15", quantity: 10 },
    { batchNumber: "B-MID", expiryDate: "2027-07-01", quantity: 30 },
  ];

  const result = selectFefoBatches(batches, 25);
  assert.equal(result.fulfilled, true);
  assert.equal(result.allocations[0].batchNumber, "B-SOON");
  assert.equal(result.allocations[0].deducted, 10);
  assert.equal(result.allocations[1].batchNumber, "B-MID");
  assert.equal(result.allocations[1].deducted, 15);
});

test("Loyalty points calculation floors cleanly and ignores non-positive totals", () => {
  assert.equal(calculateLoyaltyPoints(240), 2);
  assert.equal(calculateLoyaltyPoints(99), 0);
  assert.equal(calculateLoyaltyPoints(0), 0);
  assert.equal(calculateLoyaltyPoints(-50), 0);
});