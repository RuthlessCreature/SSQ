import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("cement mesh and gypsum paper remain separate purchase lines", async () => {
  const csv = await readFile(new URL("../public/assets/check-backer-and-drywall-tapes-example.csv", import.meta.url), "utf8");
  const html = await readFile(new URL("../public/records/check-backer-and-drywall-tapes/index.html", import.meta.url), "utf8");
  const rows = new Map(csv.trim().split(/\r?\n/).slice(1).map(line => {
    const [key, value] = line.split(",");
    return [key, Number(value)];
  }));
  const mesh = rows.get("mesh_run_count_6ft") * 6 + rows.get("mesh_run_count_4ft") * 4;
  const paper = (rows.get("paper_flat_count_8ft") + rows.get("paper_corner_count_8ft")) * 8;
  for (const [key, length] of [["mesh", mesh], ["paper", paper]]) {
    const planned = length * (1 + rows.get("reserve") / 100);
    assert.equal(rows.get(`${key}_total`), length);
    assert.ok(Math.abs(rows.get(`${key}_planned`) - planned) < 1e-9);
    assert.equal(rows.get(`${key}_rolls`), Math.ceil(planned / rows.get(`${key}_roll_length`)));
  }
  for (const text of ["alkali-resistant", "dry, untiled", "2 in interior", "check-backer-and-drywall-tapes-example.csv"]) assert.ok(html.includes(text));
});
