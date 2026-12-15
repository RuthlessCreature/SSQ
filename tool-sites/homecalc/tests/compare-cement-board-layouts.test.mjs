import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("cement board pieces close each row and fit their assigned stock", async () => {
  const csv = await readFile(new URL("../public/assets/compare-cement-board-layouts-example.csv", import.meta.url), "utf8");
  const html = await readFile(new URL("../public/records/compare-cement-board-layouts/index.html", import.meta.url), "utf8");
  const pieces = csv.trim().split(/\r?\n/).slice(1).map(line => {
    const [option, row, stock, width, length] = line.split(",");
    return { option, row: Number(row), stock, width: Number(width), length: Number(length) };
  });
  for (const [option, stockWidth, stockLength, count, expectedArea] of [
    ["36x60", 36, 60, 6, 10749.75], ["48x96", 48, 96, 3, 10787.0625]
  ]) {
    const selected = pieces.filter(piece => piece.option === option);
    const stocks = new Map();
    const rows = new Map();
    let area = 0;
    for (const piece of selected) {
      assert.ok(piece.width <= stockWidth && piece.length <= stockLength);
      stocks.set(piece.stock, (stocks.get(piece.stock) ?? 0) + piece.length);
      if (!rows.has(piece.row)) rows.set(piece.row, []);
      rows.get(piece.row).push(piece);
      area += piece.width * piece.length;
    }
    assert.equal(stocks.size, count);
    for (const length of stocks.values()) assert.ok(length <= stockLength);
    assert.equal(area, expectedArea);
    const widths = [];
    let previousSeams = [];
    for (const row of rows.values()) {
      assert.ok(row.every(piece => piece.width === row[0].width));
      widths.push(row[0].width);
      let x = 0;
      const seams = [];
      for (const [index, piece] of row.entries()) {
        x += piece.length;
        if (index < row.length - 1) { seams.push(x + 0.125); x += 0.25; }
      }
      assert.equal(x, 113.5);
      for (const a of seams) for (const b of previousSeams) assert.ok(Math.abs(a - b) >= 16);
      previousSeams = seams;
    }
    assert.equal(widths.reduce((a, b) => a + b, 0) + (widths.length - 1) * 0.25, 95.5);
  }
  for (const text of ["Six boards", "Three boards", "subfloor", "compare-cement-board-layouts-example.csv"]) assert.ok(html.includes(text));
});
