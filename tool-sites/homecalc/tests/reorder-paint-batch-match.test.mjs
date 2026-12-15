import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("paint reorder excludes unapproved stock and rounds each scenario", async () => {
  const csv = await readFile(new URL("../public/assets/reorder-paint-batch-match-example.csv", import.meta.url), "utf8");
  const html = await readFile(new URL("../public/records/reorder-paint-batch-match/index.html", import.meta.url), "utf8");
  const rows = new Map(csv.trim().split(/\r?\n/).slice(1).map(line => {
    const [key, value] = line.split(",");
    return [key, Number(value)];
  }));
  const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9);
  const demand = (rows.get("zone_a") + rows.get("zone_b")) * rows.get("coats") / rows.get("coverage");
  close(rows.get("remaining_demand"), demand);
  const target = demand + rows.get("reserve");
  const excluded = target - rows.get("confirmed_stock");
  const approved = excluded - rows.get("pending_stock");
  close(rows.get("target"), target);
  close(rows.get("excluded_shortfall"), excluded);
  close(rows.get("approved_shortfall"), approved);
  assert.equal(rows.get("excluded_order"), Math.ceil(excluded / rows.get("can_size")));
  assert.equal(rows.get("approved_order"), Math.ceil(approved / rows.get("can_size")));
  for (const text of ["5 cans", "4 cans", "not a measured trial", "No price or supplier quote", "reorder-paint-batch-match-example.csv"]) assert.ok(html.includes(text));
});
