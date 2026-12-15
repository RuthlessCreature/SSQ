import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { calculateTileSpacerGrid, tileSpacerGridCsv } from "../public/assets/tile-spacer-grid-math.mjs";

const input = { columns: 6, rows: 4, boundary: "include", spareCross: 2, spareT: 2, crossPack: 20, tPack: 20 };

test("grid nodes and boundary nodes are counted once and packed separately", async () => {
  const r = calculateTileSpacerGrid(input);
  assert.deepEqual([r.crosses, r.tees, r.crossDemand, r.tDemand, r.crossBags, r.tBags], [15, 16, 17, 18, 1, 1]);
  const fixture = await readFile(new URL("../public/assets/tile-spacer-grid-example.csv", import.meta.url), "utf8");
  assert.equal(tileSpacerGridCsv(r).replaceAll("\r\n", "\n"), fixture.replaceAll("\r\n", "\n"));
});

test("one row and excluded boundaries do not create interior crosses or T demand", () => {
  const r = calculateTileSpacerGrid({ ...input, rows: 1, boundary: "exclude", spareCross: 0, spareT: 0 });
  assert.deepEqual([r.crosses, r.tees, r.crossBags, r.tBags], [0, 0, 0, 0]);
  assert.throws(() => calculateTileSpacerGrid({ ...input, crossPack: 0 }));
  assert.throws(() => calculateTileSpacerGrid({ ...input, columns: 1.5 }));
});
