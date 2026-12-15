import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("JOLLY cut register needs three bars despite a two-bar footage bound", async () => {
  const csv = await readFile(new URL("../public/assets/select-tile-edge-profile-example.csv", import.meta.url), "utf8");
  const html = await readFile(new URL("../public/records/select-tile-edge-profile/index.html", import.meta.url), "utf8");
  const rows = new Map(csv.trim().split(/\r?\n/).slice(1).map(line => {
    const [key, value] = line.split(",");
    return [key, Number(value)];
  }));
  const stock = rows.get("stock_length");
  const loss = rows.get("cut_loss_per_run");
  const runs = [1, 2, 3].map(i => rows.get(`run_${i}`));
  assert.equal(rows.get("candidate_height"), 10);
  assert.equal(Math.ceil((runs.reduce((a, b) => a + b, 0) + runs.length * loss) / stock), 2);
  for (let i = 0; i < runs.length; i++) {
    assert.equal(rows.get(`bar_${i + 1}_remainder`), stock - runs[i] - loss);
    assert.ok(runs[i] + loss <= stock);
    for (let j = i + 1; j < runs.length; j++) assert.ok(runs[i] + runs[j] + 2 * loss > stock);
  }
  assert.equal(rows.get("bars_required"), runs.length);
  for (const text of ["J 100 AE", "2506 mm", "Buy three bars", "jolly.pdf", "select-tile-edge-profile-example.csv"]) assert.ok(html.includes(text));
});
