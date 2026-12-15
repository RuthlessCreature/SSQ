import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { compareDeckBoardOptions, deckBoardCompareCsv } from "../public/assets/deck-board-compare.mjs";

test("deck comparison exports totals without treating board count as length", () => {
  const result = compareDeckBoardOptions({
    rows: [{ label: "A", lengthFt: 11.5 }, { label: "B", lengthFt: 13 }],
    options: [{ label: "12 ft", lengthFt: 12, price: 18 }]
  });
  assert.equal(result.totals.boardCount, 1);
  assert.deepEqual(result.totals.uncoveredRows, ["B"]);
  assert.equal(deckBoardCompareCsv(result).trim().split("\r\n").at(-1),
    '"TOTAL","","","","18.00","0.50","1 board; 1/2 rows covered"');
});

test("deck form exposes separate add controls and generates the example download", async () => {
  const page = await readFile(new URL("../public/records/compare-deck-board-stock-options/index.html", import.meta.url), "utf8");
  const script = await readFile(new URL("../public/assets/deck-board-compare-calculator.mjs", import.meta.url), "utf8");
  assert.match(page, /data-add-deck-row/);
  assert.match(page, /data-add-deck-option/);
  assert.match(page, /data-deck-board-example/);
  assert.doesNotMatch(page, /href="\/assets\/deck-board-compare-example\.csv"/);
  assert.match(script, /label\.htmlFor = input\.id/);
  assert.match(script, /row\.remove\(\)/);
});
