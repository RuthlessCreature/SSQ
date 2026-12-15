import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { estimateLevelerVolume, levelerVolumeCsv } from "../public/assets/leveler-volume-math.mjs";

const coverageBasis = { areaSqFt: 25, thicknessIn: 0.25 };

test("original coverage ratio preserves the one-bag boundary", () => {
  const at = estimateLevelerVolume({ zones: [{ areaFt2: 25, thicknessIn: 0.25 }], coverageBasis });
  assert.equal(at.bags, 1);
  assert.equal(at.nominalSurplusFt3, 0);
  assert.equal(estimateLevelerVolume({ zones: [{ areaFt2: 25.01, thicknessIn: 0.25 }], coverageBasis }).bags, 2);
  const example = estimateLevelerVolume({ zones: [{ areaFt2: 120, thicknessIn: 0.25 }, { areaFt2: 80, thicknessIn: 0.375 }], coverageBasis });
  assert.equal(example.volumeFt3, 5);
  assert.equal(example.bags, 10);
  assert.ok(Math.abs(example.nominalSurplusFt3 - 5 / 24) < 1e-12);
});

test("leveler exposes zone controls and correct weighted thickness", async () => {
  const article = await readFile(new URL("../public/records/estimate-self-leveler-by-zone/index.html", import.meta.url), "utf8");
  const script = await readFile(new URL("../public/assets/leveler-volume-calculator.mjs", import.meta.url), "utf8");
  assert.match(article, /Area-weighted average 0\.300 in/);
  assert.match(article, /data-add-zone/);
  assert.match(article, /data-remove-zone/);
  assert.match(script, /coverageBasis: \{ areaSqFt: 25, thicknessIn: 0\.25 \}/);
  assert.match(script, /No purchase count/);
  assert.match(article, /data-ardex-primer/);
  assert.match(article, /data-custom-max/);
});

test("leveler example CSV uses the original coverage basis", async () => {
  const result = estimateLevelerVolume({ zones: [{ label: "Zone 1", areaFt2: 120, thicknessIn: 0.25 }, { label: "Zone 2", areaFt2: 80, thicknessIn: 0.375 }], coverageBasis, ardexPrimer: "other-approved" });
  const csv = await readFile(new URL("../public/assets/leveler-zone-example.csv", import.meta.url), "utf8");
  assert.equal(csv.replaceAll("\r\n", "\n").trim(), levelerVolumeCsv(result).replaceAll("\r\n", "\n").trim());
});

test("ARDEX thickness limits block purchase quantities and remain visible in CSV", () => {
  const calculate = (thicknessIn, ardexPrimer) => estimateLevelerVolume({ zones: [{ label: "Test", areaFt2: 100, thicknessIn }], coverageBasis, ardexPrimer });
  for (const [primer, max] of [["vb100", 0.25], ["p82-p4", 0.5], ["other-approved", 2]]) {
    assert.equal(calculate(max, primer).thicknessRisk.blocked, false);
    const over = calculate(max + 0.001, primer);
    assert.equal(over.bags, null);
    assert.equal(over.nominalSurplusFt3, null);
    const csv = levelerVolumeCsv(over);
    assert.match(csv, /BLOCKED - no purchase count/);
    assert.match(csv, /average exceeds the maximum thickness/);
    assert.match(csv, /"Whole bags","","",""/);
  }
  assert.equal(calculate(0.2, "other-approved").bags, null);
  assert.throws(() => calculate(0.25, ""), /Select the approved ARDEX/);
});

test("custom maximum blocks excess without claiming other product limits", () => {
  const result = estimateLevelerVolume({ zones: [{ areaFt2: 100, thicknessIn: 0.75 }], bagYieldFt3: 0.5, customMaxThicknessIn: 0.5 });
  assert.equal(result.bags, null);
  assert.match(levelerVolumeCsv(result), /other limits unverified/);
  assert.throws(() => estimateLevelerVolume({ zones: [{ areaFt2: 100, thicknessIn: 0.5 }], bagYieldFt3: 0.5, customMaxThicknessIn: "" }), /verified maximum/);
});
