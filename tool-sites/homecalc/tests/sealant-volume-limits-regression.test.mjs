import assert from "node:assert/strict";
import test from "node:test";
import { estimateSealantVolume, sealantVolumeCsv } from "../public/assets/sealant-volume-math.mjs";

const run = (widthMm, depthMm, lengthM) => ({ label: "Run", widthMm, depthMm, lengthM });

test("sealant rejects unsupported dimensions and unsafe total volume", () => {
  const estimate = joints => estimateSealantVolume({ joints, packageVolumeMl: 0.1 });
  assert.throws(() => estimate([run(1000000.1, 1000000.1, 10000.01)]), /cannot exceed/);
  assert.throws(() => estimate([run(10000.1, 1, 1)]), /cannot exceed/);
  assert.throws(() => estimate([run(1, 10000.1, 1)]), /cannot exceed/);
  assert.throws(() => estimate([run(1, 1, 1000000.01)]), /cannot exceed/);
  const boundary = run(10000, 10000, 10);
  const result = estimate([boundary]);
  assert.equal(result.totalVolumeMl, 1000000000);
  assert.equal(result.packages, 10000000000);
  assert.match(sealantVolumeCsv(result), /"Whole packages","","","","10000000000"/);
  assert.throws(() => estimate([boundary, { ...run(0.1, 0.1, 0.01), label: "Extra" }]), /Total volume/);
});

test("sealant retains exact package thresholds and enforces package limits", () => {
  const joints = [run(0.1, 0.1, 0.01)];
  assert.equal(estimateSealantVolume({ joints, packageVolumeMl: 0.1 }).nominalSurplusMl, 0.0999);
  assert.throws(() => estimateSealantVolume({ joints, packageVolumeMl: 0.0999 }), /Package volume/);
  assert.throws(() => estimateSealantVolume({ joints, packageVolumeMl: 1000000.0001 }), /Package volume/);
  const exact = estimateSealantVolume({ joints: [run(10, 5, 1)], packageVolumeMl: 50 });
  assert.equal(exact.packages, 1);
  assert.equal(exact.nominalSurplusMl, 0);
});
