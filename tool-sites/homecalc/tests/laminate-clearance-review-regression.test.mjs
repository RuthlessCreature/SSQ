import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { calculateLaminateClearance, clearanceCsv } from "../public/assets/laminate-clearance-math.mjs";

test("high RH reports the published lower bound without extrapolating", async () => {
  for (const widthM of [3.6, 8, 10.5, 12, 13]) {
    const result = calculateLaminateClearance({ lengthM: 12, widthM, humidity: "high" });
    assert.equal(result.clearanceMm, null);
    assert.equal(result.clearanceIn, null);
    assert.equal(result.minimumClearanceMm, 10);
    assert.match(clearanceCsv(result), /clearance,,mm/);
    assert.match(clearanceCsv(result), /high_rh_published_minimum,10,mm/);
  }
  assert.equal(calculateLaminateClearance({ lengthM: 12, widthM: 12, humidity: "standard" }).clearanceMm, 12);
  assert.equal(calculateLaminateClearance({ lengthM: 12, widthM: 12, humidity: "very-low" }).clearanceMm, 5);
  const article = await readFile(new URL("../public/records/laminate-expansion-clearance/index.html", import.meta.url), "utf8");
  const csv = await readFile(new URL("../public/assets/laminate-clearance-example.csv", import.meta.url), "utf8");
  assert.match(article, /does not specify a numerical interpolation formula/);
  assert.match(csv, /high-humidity-wide,12,12,high,.*?,,,10,/);
});
