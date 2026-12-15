import assert from "node:assert/strict";
import test from "node:test";
import { checkPlankJointSequence } from "../public/assets/plank-joint-sequence-math.mjs";

test("plank sequence rejects impossible minimums and oversized runs", () => {
  const input = { runLengthIn: 192, plankLengthIn: 48, minimumCutIn: 8, minimumStaggerIn: 11.82, startLengthsIn: [24, 36, 24, 36] };
  assert.equal(checkPlankJointSequence(input).pass, true);
  assert.throws(() => checkPlankJointSequence({ ...input, runLengthIn: 10, plankLengthIn: 5, startLengthsIn: [5] }), /longer than the strict minimum/);
  assert.throws(() => checkPlankJointSequence({ ...input, minimumCutIn: 48 }), /longer than the strict minimum/);
  assert.throws(() => checkPlankJointSequence({ ...input, runLengthIn: 48001 }), /1,000 planks/);
  assert.throws(() => checkPlankJointSequence({ ...input, runLengthIn: 1000001 }), /1,000,000 in/);
});

test("nearest adjacent joints agree with an independent pairwise check", () => {
  const result = checkPlankJointSequence({ runLengthIn: 211, plankLengthIn: 48, minimumCutIn: 8, minimumStaggerIn: 12, startLengthsIn: [20, 34, 47] });
  for (let i = 1; i < result.rows.length; i++) {
    const distances = result.rows[i - 1].joints.flatMap(a => result.rows[i].joints.map(b => Math.abs(a - b)));
    assert.equal(result.comparisons[i - 1].nearestJointDistanceIn, Math.min(...distances));
  }
});
