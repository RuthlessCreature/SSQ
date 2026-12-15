import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { calculateOpeningMasking, parseMaskingOpenings, openingMaskingCsv } from "../public/assets/wall-opening-masking-math.mjs";

const input = { rollWidthIn: 72, rollLengthIn: 1080, marginIn: 2, overlapIn: 2,
  openings: parseMaskingOpenings("Door,8,36,80\nWindow,8,48,48") };

test("whole opening cuts are allocated to rolls, not just area", async () => {
  const r = calculateOpeningMasking(input);
  assert.deepEqual(r.groups.map(g => [g.stripsPerOpening, g.cutLengthIn]), [[1, 84], [1, 52]]);
  assert.deepEqual([r.usedLengthIn, r.lowerBoundRolls, r.rollsToBuy, r.unusedLengthIn], [1088, 2, 2, 1072]);
  assert.deepEqual(r.rolls.map(roll => roll.remainingIn), [44, 1028]);
  const fixture = await readFile(new URL("../public/assets/wall-opening-masking-example.csv", import.meta.url), "utf8");
  assert.equal(openingMaskingCsv(r).replaceAll("\r\n", "\n"), fixture.replaceAll("\r\n", "\n"));
});

test("narrower film needs two window strips but fits the longer roll", () => {
  const r = calculateOpeningMasking({ ...input, rollWidthIn: 48, rollLengthIn: 2160 });
  assert.deepEqual(r.groups.map(g => g.stripsPerOpening), [1, 2]);
  assert.deepEqual([r.usedLengthIn, r.rollsToBuy], [1504, 1]);
  assert.throws(() => calculateOpeningMasking({ ...input, rollLengthIn: 83 }));
  assert.throws(() => calculateOpeningMasking({ ...input, overlapIn: 72 }));
  assert.throws(() => calculateOpeningMasking({ ...input, openings: [...input.openings, input.openings[0]] }), /unique/);
});

test("the page's initial opening ledger is parseable", async () => {
  const page = await readFile(new URL("../public/records/allocate-wall-opening-masking/index.html", import.meta.url), "utf8");
  const text = page.match(/<textarea[^>]*>([\s\S]*?)<\/textarea>/)?.[1];
  assert.ok(text);
  assert.equal(calculateOpeningMasking({ ...input, openings: parseMaskingOpenings(text) }).rollsToBuy, 2);
});
