import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { compareMulchPurchases } from "../public/assets/mulch-purchase-math.mjs";

const inputs = {
  zones: [{ label: "New bed", areaSqFt: 240, addedDepthIn: 2 }, { label: "Refresh bed", areaSqFt: 160, addedDepthIn: 1 }],
  bagVolumeCuFt: 2, bagPrice: 5.5, bulkPricePerYd: 54, bulkIncrementYd: 0.5, bulkMinimumYd: 1, deliveryFee: 40.5
};

test("mulch quote equality is not ranked as a saving", () => {
  const result = compareMulchPurchases(inputs);
  assert.equal(result.bag.totalCost, 148.5);
  assert.equal(result.bulk.totalCost, 148.5);
  assert.equal(result.lowerEnteredTotal, "tie");
  assert.equal(compareMulchPurchases({ ...inputs, deliveryFee: 40.49 }).lowerEnteredTotal, "bulk");
  assert.equal(compareMulchPurchases({ ...inputs, deliveryFee: 40.51 }).lowerEnteredTotal, "bagged");
});

test("dynamic mulch fields associate labels and render ties", async () => {
  const script = await readFile(new URL("../public/assets/mulch-purchase-calculator.mjs", import.meta.url), "utf8");
  assert.match(script, /labelEl\.htmlFor = input\.id/);
  assert.match(script, /input\.id =/);
  assert.match(script, /lowerEnteredTotal === "tie"/);
});
