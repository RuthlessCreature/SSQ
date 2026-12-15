import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { estimateLevelerVolume } from "../public/assets/leveler-volume-math.mjs";

const coverageBasis = { areaSqFt: 25, thicknessIn: 0.25 };

test("original coverage ratio preserves the one-bag boundary", () => {
  const at = estimateLevelerVolume({ zones: [{ areaFt2: 25, thicknessIn: 0.25 }], coverageBasis });
  assert.equal(at.bags, 1);
  assert.equal(at.nominalSurplusFt3, 0);
  assert.equal(estimateLevelerVolume({ zones: [{ areaFt2: 25.01, thicknessIn: 0.25 }], coverageBasis }).bags, 2);
  const example = estimateLevelerVolume({ zones: [{ areaFt2: 120, thicknessIn: 0.125 }, { areaFt2: 80, thicknessIn: 0.375 }], coverageBasis });
  assert.equal(example.volumeFt3, 3.75);
  assert.equal(example.bags, 8);
  assert.ok(Math.abs(example.nominalSurplusFt3 - 5 / 12) < 1e-12);
});

test("leveler exposes zone controls and correct weighted thickness", async () => {
  const article = await readFile(new URL("../public/records/estimate-self-leveler-by-zone/index.html", import.meta.url), "utf8");
  const script = await readFile(new URL("../public/assets/leveler-volume-calculator.mjs", import.meta.url), "utf8");
  assert.match(article, /Area-weighted average 0\.225 in/);
  assert.match(article, /data-add-zone/);
  assert.match(article, /data-remove-zone/);
  assert.match(script, /coverageBasis: \{ areaSqFt: 25, thicknessIn: 0\.25 \}/);
});
