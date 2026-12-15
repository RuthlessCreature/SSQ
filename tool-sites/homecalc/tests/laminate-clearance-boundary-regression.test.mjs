import assert from "node:assert/strict";
import test from "node:test";
import { calculateLaminateClearance, clearanceCsv } from "../public/assets/laminate-clearance-math.mjs";

test("standard calculation uses width and preserves fractional millimetres", () => {
  const result = calculateLaminateClearance({ lengthM: 12, widthM: 8.01, humidity: "standard" });
  assert.equal(result.clearanceMm, 8.01);
  assert.match(clearanceCsv(result), /clearance,8\.01,mm/);
  assert.equal(calculateLaminateClearance({ lengthM: 12, widthM: 3.6, humidity: "standard" }).clearanceMm, 8);
  assert.throws(() => calculateLaminateClearance({ lengthM: 13.01, widthM: 3.6, humidity: "high" }), /13 m by 13 m/);
});
