import test from "node:test";
import assert from "node:assert/strict";
import { calculateWallpaperRollOrder } from "../public/assets/wallpaper-drop-order-math.mjs";

const input = {
  walls: [{ label: "A", widthIn: "580.58" }, { label: "B", widthIn: "20.02" }],
  wallHeightIn: 90, trimAllowanceIn: 6, matchType: "straight", patternRepeatIn: 25,
  rollWidthIn: "20.02", rollLengthIn: "393.7", extraRolls: 0, rollsPerPackage: 1
};

test("wall widths use exact decimal boundaries", () => {
  const result = calculateWallpaperRollOrder(input);
  assert.deepEqual(result.walls.map(wall => wall.drops), [29, 1]);
  assert.deepEqual([result.totalDrops, result.baseRolls], [30, 10]);
  const over = calculateWallpaperRollOrder({ ...input, walls: [{ label: "A", widthIn: "580.580000000001" }] });
  assert.equal(over.totalDrops, 30);
});

test("a roll just short of a full cut does not yield that cut", () => {
  assert.equal(calculateWallpaperRollOrder({ ...input, rollLengthIn: "121" }).dropsPerRoll, 1);
  assert.throws(() => calculateWallpaperRollOrder({ ...input, rollLengthIn: "120.999999999" }), /cannot produce one full drop/);
  assert.throws(() => calculateWallpaperRollOrder({ ...input, trimAllowanceIn: "" }));
  assert.throws(() => calculateWallpaperRollOrder({ ...input, extraRolls: "" }));
});
