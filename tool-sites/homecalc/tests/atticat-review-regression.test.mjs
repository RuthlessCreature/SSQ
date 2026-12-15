import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { compareAttiCatBagCounts } from "../public/assets/attic-insulation-math.mjs";

test("AttiCat describes selected rows, not the entire manufacturer chart", async () => {
  const article = await readFile(new URL("../public/records/compare-atticat-insulation-bags/index.html", import.meta.url), "utf8");
  assert.match(article, /four selected chart rows/);
  assert.doesNotMatch(article, /all four published chart rows/);
  assert.deepEqual(compareAttiCatBagCounts(1200).options.map(row => row.bagsToBuy), [18, 23, 31, 38]);
});
