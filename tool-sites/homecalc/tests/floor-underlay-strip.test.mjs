import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { calculateUnderlayStrips, underlayStripCsv } from "../public/assets/floor-underlay-strip-math.mjs";

const input = { runIn: 192, spanIn: 120, rollWidthIn: 36, rollLengthIn: 360, seam: "butt-tape", tapeLengthIn: 600 };

test("full-strip yield controls rolls and external tape", async () => {
  const r = calculateUnderlayStrips(input);
  assert.deepEqual([r.strips, r.stripsPerRoll, r.rolls, r.lastStripWidthIn, r.seamLengthIn, r.tapeRolls], [4, 1, 4, 12, 576, 1]);
  const fixture = await readFile(new URL("../public/assets/floor-underlay-strip-example.csv", import.meta.url), "utf8");
  assert.equal(underlayStripCsv(r).replaceAll("\r\n", "\n"), fixture.replaceAll("\r\n", "\n"));
});

test("flap overlaps film only; exact strip yield and too-short rolls are distinct", () => {
  const r = calculateUnderlayStrips({ ...input, seam: "butt-flap", rollLengthIn: 384 });
  assert.deepEqual([r.stripsPerRoll, r.rolls, r.tapeRolls], [2, 2, 0]);
  assert.throws(() => calculateUnderlayStrips({ ...input, rollLengthIn: 191 }));
  assert.equal(calculateUnderlayStrips({ ...input, spanIn: 36 }).seamLengthIn, 0);
});
