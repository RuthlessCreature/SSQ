import assert from "node:assert/strict";
import test from "node:test";
import { auditSidingCarton } from "../public/assets/siding-carton-math.mjs";

test("exact continuous and stated boundaries do not add cartons; blank overlap is not zero", () => {
  const input = { wallAreaFt2: "3.97", panelLengthIn: "10", exposureIn: "14.4", overlapIn: "0.1", piecesPerCarton: 2, statedCoverageFt2: "1.99" };
  assert.equal(auditSidingCarton(input).geometryCartons, 2);
  assert.equal(auditSidingCarton({ ...input, wallAreaFt2: "3.970001" }).geometryCartons, 3);
  assert.equal(auditSidingCarton({ ...input, wallAreaFt2: "3.969999" }).geometryCartons, 2);
  assert.equal(auditSidingCarton({ ...input, wallAreaFt2: "0.07", statedCoverageFt2: "0.01" }).statedCartons, 7);
  assert.throws(() => auditSidingCarton({ ...input, overlapIn: "" }), /End overlap is required/);
  assert.equal(auditSidingCarton({ ...input, overlapIn: 0 }).overlapIn, 0);
});
