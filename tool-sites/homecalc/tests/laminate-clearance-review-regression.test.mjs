import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { calculateLaminateClearance, clearanceCsv } from "../public/assets/laminate-clearance-math.mjs";

test("high RH follows the width-dependent guide line, not a fixed 10 mm", async () => {
  for (const [widthM, expected] of [[3.6, 10], [8, 10], [10.5, 12.5], [12, 14], [13, 15]]) {
    const result = calculateLaminateClearance({ lengthM: 12, widthM, humidity: "high" });
    assert.equal(result.clearanceMm, expected);
    assert.match(clearanceCsv(result), new RegExp(`clearance,${String(expected).replace(".", "\\.")},mm`));
  }
  assert.equal(calculateLaminateClearance({ lengthM: 12, widthM: 12, humidity: "standard" }).clearanceMm, 12);
  assert.equal(calculateLaminateClearance({ lengthM: 12, widthM: 12, humidity: "very-low" }).clearanceMm, 5);
  const article = await readFile(new URL("../public/records/laminate-expansion-clearance/index.html", import.meta.url), "utf8");
  const csv = await readFile(new URL("../public/assets/laminate-clearance-example.csv", import.meta.url), "utf8");
  assert.match(article, /12 m it shows 14 mm/);
  assert.match(csv, /high-humidity-wide,12,12,high,.*?,14,0\.551,/);
});
