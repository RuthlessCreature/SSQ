import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { calculateRoofPlaneArea, roofPlaneCsv } from "../public/assets/roof-plane-area-math.mjs";

test("roof planes support one or many planes and require an explicit pitch", () => {
  const plane = { ridgeLengthFt: 50, horizontalRunFt: 18, pitchRiseIn: 6 };
  assert.ok(Math.abs(calculateRoofPlaneArea([plane]).slopedTotalFt2 - 1006.2305898749) < 1e-8);
  assert.ok(Math.abs(calculateRoofPlaneArea([plane, plane, plane]).slopedTotalFt2 - 3018.6917696247) < 1e-8);
  assert.equal(calculateRoofPlaneArea([{ ...plane, pitchRiseIn: "0" }]).slopedTotalFt2, 900);
  for (const pitchRiseIn of ["", " ", null, undefined]) {
    assert.throws(() => calculateRoofPlaneArea([{ ...plane, pitchRiseIn }]), /explicit pitch/);
  }
  assert.throws(() => calculateRoofPlaneArea([]), /between 1 and 30/);
  assert.match(roofPlaneCsv(calculateRoofPlaneArea([plane])), /1006\.2306/);
});

test("roof plane UI allows row changes and clears invalid downloads", async () => {
  const script = await readFile(new URL("../public/assets/roof-plane-area-calculator.mjs", import.meta.url), "utf8");
  assert.match(script, /form\.checkValidity\(\)/);
  assert.match(script, /URL\.revokeObjectURL/);
  assert.match(script, /attachRemove/);
  assert.match(script, /rows\.length >= 30/);
});
