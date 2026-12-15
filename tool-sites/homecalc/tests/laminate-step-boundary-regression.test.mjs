import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { calculateLaminateClearance } from "../public/assets/laminate-clearance-math.mjs";

test("laminate accepts fractional dimensions above the minimum without a step mismatch", async () => {
  const page = await readFile(new URL("../public/records/laminate-expansion-clearance/index.html", import.meta.url), "utf8");
  for (const name of ["lengthM", "widthM"]) {
    const input = page.match(new RegExp(`<input[^>]*name="${name}"[^>]*>`))?.[0];
    assert.ok(input);
    assert.match(input, /min="0.01"/);
    assert.match(input, /step="any"/);
  }
  assert.equal(calculateLaminateClearance({ lengthM: 12, widthM: 8.001, humidity: "standard" }).clearanceMm, 8.001);
  for (const widthM of ["", 0, 0.009]) {
    assert.throws(() => calculateLaminateClearance({ lengthM: 12, widthM, humidity: "standard" }), /at least 0.01/);
  }
});
