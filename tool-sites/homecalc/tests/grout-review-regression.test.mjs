import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { calculateGrout } from "../public/assets/grout-math.mjs";

test("grout example CSV agrees with the tile dimensions and purchase calculation", async () => {
  const csv = await readFile(new URL("../public/assets/grout-package-threshold-example.csv", import.meta.url), "utf8");
  const values = new Map(csv.trim().split(/\r?\n/).slice(1).map(line => {
    const [field, value] = line.split(",");
    return [field, Number(value)];
  }));
  const result = calculateGrout({ areaSqFt: values.get("Net tiled area"), tileLengthIn: values.get("Tile length"), tileWidthIn: values.get("Tile width"), tileThicknessIn: values.get("Tile thickness"), jointWidthIn: values.get("Joint width"), factor: values.get("Product factor"), allowancePct: values.get("Allowance"), packageKg: values.get("Package size") });
  for (const [field, actual] of [["Formula consumption", result.kgPerSqM], ["Area", result.areaSqM], ["Net grout", result.netKg], ["Planned grout", result.plannedKg], ["Packages to buy", result.packageCount]]) {
    assert.ok(Math.abs(values.get(field) - actual) < 1e-9, `${field}: CSV ${values.get(field)}, calculated ${actual}`);
  }
  assert.ok(result.plannedKg > 5 && result.packageCount === 2);
});
