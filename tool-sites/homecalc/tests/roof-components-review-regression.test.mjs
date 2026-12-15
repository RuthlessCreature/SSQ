import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { estimateRoofingComponents } from "../public/assets/roofing-component-math.mjs";

const input = { roofAreaSqFt: 984, fieldAllowancePct: 0, fieldCoveragePerBundleSqFt: 32.8,
  starterEdgeLengthFt: 210, starterCoveragePerBundleFt: 105, hipRidgeLengthFt: 66.6, hipRidgeCoveragePerBundleFt: 33.3 };

test("roof bundle boundaries use exact hundredths and unrounded allowance products", () => {
  const exact = estimateRoofingComponents(input);
  assert.deepEqual([exact.fieldBundles, exact.starterBundles, exact.hipRidgeBundles], [30, 2, 2]);
  const over = estimateRoofingComponents({ ...input, roofAreaSqFt: 984.01, starterEdgeLengthFt: 210.01, hipRidgeLengthFt: 66.61 });
  assert.deepEqual([over.fieldBundles, over.starterBundles, over.hipRidgeBundles], [31, 3, 3]);
  const allowance = estimateRoofingComponents({ ...input, roofAreaSqFt: 0.01, fieldCoveragePerBundleSqFt: 0.01, fieldAllowancePct: 0.01 });
  assert.equal(allowance.fieldAreaWithAllowance, 0.010001);
  assert.equal(allowance.fieldBundles, 2);
  assert.equal(estimateRoofingComponents({ ...input, starterEdgeLengthFt: 0, hipRidgeLengthFt: 0 }).starterBundles, 0);
});

test("unsupported input precision is rejected instead of silently rounded", async () => {
  for (const field of Object.keys(input)) {
    assert.throws(() => estimateRoofingComponents({ ...input, [field]: "1.0000001" }), /at most two decimal places/);
  }
  assert.throws(() => estimateRoofingComponents({ ...input, roofAreaSqFt: "984.0000004" }), /two decimal places/);
  const page = await readFile(new URL("../public/records/separate-roofing-component-orders/index.html", import.meta.url), "utf8");
  assert.doesNotMatch(page, /step="any"/);
});
