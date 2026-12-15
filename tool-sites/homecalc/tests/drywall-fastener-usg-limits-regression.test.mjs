import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { estimateDrywallFasteners } from "../public/assets/drywall-fastener-math.mjs";

const input = { panelLengthIn: 96, fasteningRows: 4, edgeOffsetIn: 0.375 };

test("USG examples enforce their spacing and end-offset limits", () => {
  for (const [scope, maxSpacingIn] of [["USG wall screw-spacing example", 16], ["USG ceiling screw-spacing example", 12]]) {
    assert.doesNotThrow(() => estimateDrywallFasteners({ ...input, scope, maxSpacingIn }));
    assert.doesNotThrow(() => estimateDrywallFasteners({ ...input, scope, maxSpacingIn: 8 }));
    assert.throws(() => estimateDrywallFasteners({ ...input, scope, maxSpacingIn: maxSpacingIn + 0.01 }), /spacing must not exceed/);
    assert.throws(() => estimateDrywallFasteners({ ...input, scope, maxSpacingIn, edgeOffsetIn: 0.374 }), /end offset/);
  }
  assert.throws(() => estimateDrywallFasteners({ ...input, scope: "unknown", maxSpacingIn: 16 }), /supported USG/);
});

test("USG form and calculator expose matching limits", async () => {
  const page = await readFile(new URL("../public/records/drywall-fastener-count/index.html", import.meta.url), "utf8");
  const script = await readFile(new URL("../public/assets/drywall-fastener-calculator.mjs", import.meta.url), "utf8");
  assert.match(page, /name="maxSpacingIn"[^>]*max="16"/);
  assert.match(page, /name="edgeOffsetIn"[^>]*min="0\.375"/);
  assert.match(script, /spacingInput\.max = String\(usgSpacingLimits\[scopeInput\.value\]\)/);
  assert.match(script, /scope: values\.get\("scope"\)/);
  assert.match(script, /csv\.removeAttribute\("href"\)/);
});
