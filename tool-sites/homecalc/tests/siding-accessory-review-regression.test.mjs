import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { calculateSidingAccessories } from "../public/assets/siding-accessory-math.mjs";

test("only explicit inside-corner methods are accepted", () => {
  const input = { starterBaseFt: 160, outsideCornersFt: 40, insideCornersFt: 18, otherJChannelFt: 96 };
  for (const insideCornerMethod of ["toString", "constructor", "__proto__", "both", null]) {
    assert.throws(() => calculateSidingAccessories({ ...input, insideCornerMethod }), /Choose one inside-corner/);
  }
  for (const [insideCornerMethod, expected] of [["inside-post", 96], ["single-j", 114], ["two-j", 132]]) {
    assert.equal(calculateSidingAccessories({ ...input, insideCornerMethod }).totalJChannelFt, expected);
  }
});

test("siding cites the accessible manufacturer installation page", async () => {
  const page = await readFile(new URL("../public/records/siding-accessory-linear-takeoff/index.html", import.meta.url), "utf8");
  assert.match(page, /https:\/\/www\.certainteed\.com\/how-install-vinyl-siding-accessories/);
  assert.doesNotMatch(page, /docs\.certainteed\.com\/print\/189481/);
});
