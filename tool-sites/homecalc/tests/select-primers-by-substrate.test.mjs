import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("primer volume endpoints and packages are calculated per product", async () => {
  const csv = await readFile(new URL("../public/assets/select-primers-by-substrate-example.csv", import.meta.url), "utf8");
  const html = await readFile(new URL("../public/records/select-primers-by-substrate/index.html", import.meta.url), "utf8");
  for (const line of csv.trim().split(/\r?\n/).slice(1)) {
    const [name, ...raw] = line.split(",");
    const [area, coats, lowRate, highRate, low, high, pack, count] = raw.map(Number);
    assert.ok(name.startsWith("pva_") || name.startsWith("original_"));
    assert.ok(Math.abs(low - area * coats / highRate) < 1e-9);
    assert.ok(Math.abs(high - area * coats / lowRate) < 1e-9);
    assert.equal(count, Math.ceil(high / pack));
  }
  for (const text of ["not glossy finishes or stain blocking", "KILZ Original Oil-Based", "select-primers-by-substrate-example.csv"]) assert.ok(html.includes(text));
});
