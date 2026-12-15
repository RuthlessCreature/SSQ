import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { compareConcreteQuotes, concreteQuoteCsv } from "../public/assets/concrete-quote-math.mjs";

const inputs = {
  projectVolumeCuFt: 81, allowancePercent: 5, bagSizeLb: 80, bagPriceEach: 6.5,
  bagFlatCharges: 155, readyMixQuoteYards: 3.5, readyMixLandedTotal: 900
};

test("missing quote fields are not treated as zero prices or quantities", () => {
  for (const key of Object.keys(inputs)) {
    for (const missing of ["", "  ", null, undefined]) {
      assert.throws(() => compareConcreteQuotes({ ...inputs, [key]: missing }), /required/);
    }
  }
  assert.equal(compareConcreteQuotes({ ...inputs, readyMixLandedTotal: 0 }).lowerLandedQuote, "Ready-mix delivery");
});

test("unrounded demand controls bag and ready-mix boundaries", () => {
  const base = { ...inputs, allowancePercent: 0, readyMixQuoteYards: 0.6 / 27 };
  assert.equal(compareConcreteQuotes({ ...base, projectVolumeCuFt: 0.6 }).bags, 1);
  assert.equal(compareConcreteQuotes({ ...base, projectVolumeCuFt: 0.6 }).readyAdequate, true);
  const above = compareConcreteQuotes({ ...base, projectVolumeCuFt: 0.6000004 });
  assert.equal(above.bags, 2);
  assert.equal(above.readyAdequate, false);
});

test("concrete CSV retains the original bag quote and matches the example", async () => {
  const result = compareConcreteQuotes(inputs);
  assert.equal(result.bagPriceEach, 6.5);
  assert.equal(result.bagFlatCharges, 155);
  const csv = await readFile(new URL("../public/assets/concrete-quote-example.csv", import.meta.url), "utf8");
  assert.equal(csv.replaceAll("\r\n", "\n").trim(), concreteQuoteCsv(result).replaceAll("\r\n", "\n").trim());
});
