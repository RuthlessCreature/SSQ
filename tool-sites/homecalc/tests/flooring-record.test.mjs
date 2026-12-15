import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { calculateOrder, examples, orderCsv } from "../public/assets/order-math.mjs";

test("flooring record links to the matching worksheet and CSV", async () => {
  const html = await readFile(new URL("../public/records/flooring-order-record/index.html", import.meta.url), "utf8");
  const project = examples["flooring-order-record"];
  const result = calculateOrder(project);
  assert.match(html, /\/tools\/material-order\/#flooring-order-record/);
  assert.equal(result.net, 192.5);
  assert.ok(Math.abs(result.adjusted - 211.75) < 1e-9);
  assert.equal(result.options[0].cartons, 10);
  assert.equal(result.options[0].cost, null);
  assert.match(orderCsv(result), /"Illustrative flooring carton",22.4,,10,224,12.25,,/);
});
