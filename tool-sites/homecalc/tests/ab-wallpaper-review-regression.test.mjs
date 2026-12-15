import test from "node:test";
import assert from "node:assert/strict";
import { estimateABWallpaperOrder, abWallpaperOrderCsv } from "../public/assets/ab-wallpaper-order-math.mjs";

const input = { requiredDrops: 13, usableDropsPerRoll: 3, rollPriceA: "55.00", rollPriceB: "60.00", fixedLandedCharges: "18.00" };

test("A/B prices must be present and expressed in cents", () => {
  for (const field of ["rollPriceA", "rollPriceB", "fixedLandedCharges"]) {
    for (const value of ["", " ", null, undefined, "1.001", "-1"]) {
      assert.throws(() => estimateABWallpaperOrder({ ...input, [field]: value }));
    }
  }
  assert.equal(estimateABWallpaperOrder({ ...input, rollPriceA: "0.01" }).landedTotal, 198.03);
});

test("A/B balancing adds a pair at the uneven boundary", () => {
  const result = estimateABWallpaperOrder(input);
  assert.deepEqual([result.dropsA, result.dropsB, result.aRollsNeeded, result.bRollsNeeded, result.rollsTotal, result.landedTotal], [7, 6, 3, 2, 6, 363]);
  assert.match(abWallpaperOrderCsv(result), /363\.00/);
});
