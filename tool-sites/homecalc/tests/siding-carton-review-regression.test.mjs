import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { auditSidingCarton, sidingCartonCsv } from "../public/assets/siding-carton-math.mjs";

test("continuous siding counts overlaps across carton boundaries", async () => {
  const input = { wallAreaFt2: 347.18, panelLengthIn: 150, exposureIn: 7, overlapIn: 1.25, piecesPerCarton: 24, statedCoverageFt2: 174 };
  const result = auditSidingCarton(input);
  const twoCartonCoverage = (48 * 150 - 47 * 1.25) * 7 / 144;
  assert.ok(twoCartonCoverage < input.wallAreaFt2);
  assert.equal(result.geometryCartons, 3);
  assert.equal(result.statedCartons, 2);
  assert.ok(Math.abs(result.oneFewerGeometryCoverageFt2 - twoCartonCoverage) < 1e-9);
  assert.ok(result.orderedGeometryCoverageFt2 >= input.wallAreaFt2);
  assert.match(sidingCartonCsv(result), /continuous_coverage_one_fewer_carton","347\.1441/);
  assert.equal(auditSidingCarton({ ...input, wallAreaFt2: 347.14 }).geometryCartons, 2);
  assert.equal(auditSidingCarton({ ...input, overlapIn: 0 }).geometryCartons, 2);
  assert.equal(auditSidingCarton({ ...input, wallAreaFt2: 0.07, statedCoverageFt2: 0.01 }).statedCartons, 7);
  const fixture = await readFile(new URL("../public/assets/siding-carton-example.csv", import.meta.url), "utf8");
  assert.equal(sidingCartonCsv(auditSidingCarton({ ...input, wallAreaFt2: 347.8 })).replaceAll("\r\n", "\n"), fixture.replaceAll("\r\n", "\n"));
});
