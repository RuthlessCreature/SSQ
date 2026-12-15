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

test("grout rejects invalid form input and rounds every positive demand to at least one package", async () => {
  const script = await readFile(new URL("../public/assets/grout-calculator.mjs", import.meta.url), "utf8");
  assert.ok(script.indexOf("form.checkValidity()") < script.indexOf("const estimate ="));
  const input = { areaSqFt: 1e-12, tileLengthIn: 24, tileWidthIn: 24, tileThicknessIn: 0.375, jointWidthIn: 0.1875, factor: 1.6, allowancePct: 10, packageKg: 5 };
  assert.equal(calculateGrout(input).packageCount, 1);
  assert.throws(() => calculateGrout({ ...input, areaSqFt: 0 }));
  const page = await readFile(new URL("../public/records/grout-package-threshold/index.html", import.meta.url), "utf8");
  assert.match(page, /4 to 15 mm/);
  assert.match(page, /4\.7625 mm/);
});
