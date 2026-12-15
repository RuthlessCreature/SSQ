import assert from "node:assert/strict";
import test from "node:test";
import { checkPlankJointSequence } from "../public/assets/plank-joint-sequence-math.mjs";

test("strict cut and inclusive stagger boundaries use decimal dimensions", () => {
  const input = { runLengthIn: 48.3, plankLengthIn: 48, minimumCutIn: 8, minimumStaggerIn: 11.82, startLengthsIn: [40.3] };
  const at = checkPlankJointSequence(input);
  assert.equal(at.rows[0].endLengthIn, 8);
  assert.equal(at.rows[0].cutPiecesPass, false);
  assert.equal(checkPlankJointSequence({ ...input, runLengthIn: 48.300001 }).rows[0].cutPiecesPass, true);
  const stagger = { ...input, runLengthIn: 192, startLengthsIn: [24, 35.82] };
  assert.equal(checkPlankJointSequence(stagger).comparisons[0].nearestJointDistanceIn, 11.82);
  assert.equal(checkPlankJointSequence(stagger).staggerPass, true);
  assert.equal(checkPlankJointSequence({ ...stagger, startLengthsIn: [24, 35.819999] }).staggerPass, false);
  assert.throws(() => checkPlankJointSequence({ ...input, runLengthIn: 48.3000001 }), /six decimal/);
});
