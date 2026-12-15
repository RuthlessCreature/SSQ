import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("doorway register distinguishes a planar fit from an area impossibility", async () => {
  const csv = await readFile(new URL("../public/assets/screen-drywall-doorway-transport-example.csv", import.meta.url), "utf8");
  const html = await readFile(new URL("../public/records/screen-drywall-doorway-transport/index.html", import.meta.url), "utf8");
  const rows = new Map(csv.trim().split(/\r?\n/).slice(1).map(line => {
    const [key, value] = line.split(",");
    return [key, Number(value)];
  }));
  const width = rows.get("clear_width") - 2 * rows.get("edge_margin");
  const height = rows.get("clear_height") - 2 * rows.get("edge_margin");
  assert.equal(rows.get("usable_width"), width);
  assert.equal(rows.get("usable_height"), height);
  assert.equal(rows.get("usable_area"), width * height);
  assert.ok(rows.get("panel_width") <= width && rows.get("short_length") <= height);
  assert.equal(rows.get("short_area"), rows.get("panel_width") * rows.get("short_length"));
  assert.equal(rows.get("long_area"), rows.get("panel_width") * rows.get("long_length"));
  assert.ok(rows.get("long_area") > width * height);
  assert.equal(rows.get("long_excess_area"), rows.get("long_area") - width * height);
  for (const text of ["4753 sq in", "1007 sq in", "tilting", "not a handling or safety guarantee", "screen-drywall-doorway-transport-example.csv"]) assert.ok(html.includes(text));
});
