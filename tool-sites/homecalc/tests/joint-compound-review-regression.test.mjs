import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { estimateJointCompound, jointCompoundCsv } from "../public/assets/joint-compound-math.mjs";

test("USG rate endpoints round independently at both pail thresholds", () => {
  for (const [area, low, high] of [[450, 1, 1], [450.1, 1, 2], [480, 1, 2], [500, 1, 2], [500.1, 2, 2], [520, 2, 2], [1000, 2, 3]]) {
    const result = estimateJointCompound(area);
    assert.equal(result.pails, low);
    assert.equal(result.pailsHigh, high);
    assert.ok(Math.abs(result.estimatedGallonsHigh - area / 100) < 1e-10);
  }
  assert.match(jointCompoundCsv(estimateJointCompound(480)), /whole_pails_high,2,pails/);
});

test("invalid compound form input clears the result and download", async () => {
  const script = await readFile(new URL("../public/assets/joint-compound-calculator.mjs", import.meta.url), "utf8");
  assert.ok(script.indexOf("form.checkValidity()") < script.indexOf("const output ="));
  assert.match(script, /csv\.hidden = true;\s*csv\.removeAttribute\("href"\)/);
  assert.match(script, /result\.replaceChildren\(\)/);
});

test("published example includes the high endpoint", async () => {
  const csv = await readFile(new URL("../public/assets/joint-compound-example.csv", import.meta.url), "utf8");
  assert.match(csv, /below-rounding-boundary,480,4\.32,1,4\.5,"[^"]+",4\.8,2,9/);
  const page = await readFile(new URL("../public/records/joint-compound-pail-estimate/index.html", import.meta.url), "utf8");
  assert.match(page, /J2051/);
  assert.match(page, /9 to 10 US gallons/);
});
