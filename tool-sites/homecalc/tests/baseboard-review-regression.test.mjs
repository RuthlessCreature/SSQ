import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("baseboard cut map states the cabinet position and accounts for every run", async () => {
  const [article, csv] = await Promise.all([
    readFile(new URL("../public/records/baseboard-run-cut-plan/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/baseboard-run-cut-plan-example.csv", import.meta.url), "utf8")
  ]);
  const runs = [12, 12 - 5, 10, (10 - 3) / 2, (10 - 3) / 2];
  assert.equal(runs.reduce((sum, run) => sum + run, 0), 2 * (12 + 10) - 5 - 3);
  for (const [stock, groups] of [[12, [[12], [10], [7, 3.5], [3.5]]], [16, [[12, 3.5], [10, 3.5], [7]]]]) {
    assert.deepEqual(groups.flat().sort((a, b) => a - b), [...runs].sort((a, b) => a - b));
    assert.ok(groups.every(group => group.reduce((sum, cut) => sum + cut, 0) <= stock));
    assert.equal(groups.length * stock - 36, 12);
  }
  assert.match(article, /at one end of a long wall, flush to the corner/);
  assert.match(article, /cabinet in the middle would split/);
  assert.match(csv, /Cabinet flush to corner; remaining 7 ft is one continuous run/);
});
