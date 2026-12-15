import assert from "node:assert/strict";
import test from "node:test";
import { auditSidingCarton } from "../public/assets/siding-carton-math.mjs";

test("siding positive dimensions respect the form minimum while zero overlap is valid", () => {
  const input = { wallAreaFt2: 1, panelLengthIn: 150, exposureIn: 7, overlapIn: 0, piecesPerCarton: 24, statedCoverageFt2: 174 };
  for (const field of ["wallAreaFt2", "panelLengthIn", "exposureIn", "statedCoverageFt2"]) {
    assert.throws(() => auditSidingCarton({ ...input, [field]: 0.009999 }), /at least 0.01/);
    assert.doesNotThrow(() => auditSidingCarton({ ...input, [field]: 0.01 }));
  }
  assert.throws(() => auditSidingCarton({ ...input, overlapIn: "" }), /required/);
  assert.equal(auditSidingCarton(input).overlapIn, 0);
});
