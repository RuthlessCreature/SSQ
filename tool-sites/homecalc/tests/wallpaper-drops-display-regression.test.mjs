import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { calculateWallpaperRollOrder, wallpaperRollOrderCsv } from "../public/assets/wallpaper-drop-order-math.mjs";

test("wall and cut lengths retain their exact decimal text in the UI and CSV", async () => {
  const input = { walls: [{ label: "Wall", widthIn: "20.500000000001" }], wallHeightIn: "90.000000000001",
    trimAllowanceIn: 6, matchType: "straight", patternRepeatIn: 25, rollWidthIn: 20.5,
    rollLengthIn: 393.7, extraRolls: 0, rollsPerPackage: 1 };
  const result = calculateWallpaperRollOrder(input);
  assert.equal(result.walls[0].drops, 2);
  assert.equal(result.walls[0].widthInText, "20.500000000001");
  assert.equal(result.cutLengthInText, "121.000000000001");
  const csv = wallpaperRollOrderCsv(result);
  assert.match(csv, /"20\.500000000001"/);
  assert.match(csv, /"121\.000000000001"/);
  const ui = await readFile(new URL("../public/assets/wallpaper-drop-order-calculator.mjs", import.meta.url), "utf8");
  assert.match(ui, /wall\.widthInText/);
  assert.match(ui, /output\.cutLengthInText/);
  const exact = calculateWallpaperRollOrder({ ...input, walls: [{ widthIn: "20.5" }] });
  assert.equal(exact.walls[0].drops, 1);
  assert.equal(exact.walls[0].widthInText, "20.5");
});
