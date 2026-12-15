import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { estimateCaulkPackages } from "../public/assets/caulk-coverage-math.mjs";

test("caulk cites the replacement DAP sheet and retains its package coverage", async () => {
  const page = await readFile(new URL("../public/records/caulk-cartridge-coverage/index.html", import.meta.url), "utf8");
  assert.match(page, /alex-plus-acrylic-latex-caulk-white_tds_11-7-22\.pdf/);
  assert.doesNotMatch(page, /white_tds_2919\.pdf/);
  assert.deepEqual(estimateCaulkPackages(56).options.map(({ coverageFt, packages }) => [coverageFt, packages]), [[55, 2], [30, 2]]);
});
