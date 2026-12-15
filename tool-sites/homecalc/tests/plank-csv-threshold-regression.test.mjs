import assert from "node:assert/strict";
import test from "node:test";
import { checkPlankJointSequence, plankJointSequenceCsv } from "../public/assets/plank-joint-sequence-math.mjs";

test("plank CSV records the strict cut and inclusive stagger thresholds used", () => {
  const plan = checkPlankJointSequence({ runLengthIn: 48.3, plankLengthIn: 48, minimumCutIn: 8,
    minimumStaggerIn: 11.82, startLengthsIn: [40.3] });
  const [header, row] = plankJointSequenceCsv(plan).trim().split("\r\n");
  assert.match(header, /strict_minimum_cut_in,minimum_stagger_in$/);
  assert.match(row, /"fail","not_applicable","2","8","11\.82"$/);
});
