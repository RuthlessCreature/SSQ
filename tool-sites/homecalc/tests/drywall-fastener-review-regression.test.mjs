import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { estimateDrywallFasteners } from "../public/assets/drywall-fastener-math.mjs";

test("default three-eighths-inch offset is a valid input step", async () => {
  const page = await readFile(new URL("../public/records/drywall-fastener-count/index.html", import.meta.url), "utf8");
  const input = page.match(/<input\b[^>]*\bid="drywall-edge"[^>]*>/)?.[0];
  assert.ok(input);
  const attr = name => Number(input.match(new RegExp(`\\b${name}="([^"]+)"`))?.[1]);
  const units = (attr("value") - attr("min")) / attr("step");
  assert.ok(Number.isFinite(units) && Math.abs(units - Math.round(units)) < 1e-9);
  assert.equal(attr("value"), 0.375);
  assert.equal(estimateDrywallFasteners({ panelLengthIn: 48, fasteningRows: 4, maxSpacingIn: 8, edgeOffsetIn: 0.375 }).totalFasteners, 28);
});

test("invalid drywall form input clears the result and download", async () => {
  const script = await readFile(new URL("../public/assets/drywall-fastener-calculator.mjs", import.meta.url), "utf8");
  assert.ok(script.indexOf("form.checkValidity()") < script.indexOf("const output ="));
  assert.match(script, /csv\.hidden = true;\s*csv\.removeAttribute\("href"\)/);
  assert.match(script, /result\.replaceChildren\(\)/);
  const boundary = { panelLengthIn: 96.76, fasteningRows: 4, maxSpacingIn: 16, edgeOffsetIn: 0.375 };
  assert.equal(estimateDrywallFasteners(boundary).totalFasteners, 32);
});
