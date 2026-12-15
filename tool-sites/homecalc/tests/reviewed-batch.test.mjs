import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { calculateBattPacks } from "../public/assets/batt-pack-math.mjs";
import { estimateDeckFaceFasteners } from "../public/assets/deck-face-fastener-math.mjs";

const read = relative => readFile(new URL(relative, import.meta.url), "utf8");

test("reviewed record blobs are the versions listed in the release manifest", async () => {
  const manifest = JSON.parse(await read("../reviews/2026-12-15-batch.json"));
  const index = await read("../public/records/index.html");
  const sitemap = await read("../public/sitemap.xml");
  for (const record of manifest.records) {
    assert.equal(record.status, "ACCEPT");
    const html = await read(`../public/records/${record.slug}/index.html`);
    const bytes = Buffer.from(html.replaceAll("\r\n", "\n").replace('\n  <meta name="google-adsense-account" content="ca-pub-8433474721209734">', ""));
    const blob = createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");
    assert.equal(blob, record.blob, record.slug);
    assert.ok(index.includes(`/records/${record.slug}/`), record.slug);
    assert.ok(sitemap.includes(`https://homecalc.xyz/records/${record.slug}/`), record.slug);
  }
});

test("batt packs stay separate by product line", () => {
  const result = calculateBattPacks([
    { sku: "A", piecesNeeded: 29, piecesPerPack: 12 },
    { sku: "B", piecesNeeded: 18, piecesPerPack: 8 },
    { sku: "C", piecesNeeded: 6, piecesPerPack: 5 }
  ]);
  assert.deepEqual(result.lines.map(line => line.packs), [3, 3, 2]);
  assert.deepEqual(result.totals, { piecesNeeded: 53, packs: 8, piecesPurchased: 70, leftover: 17 });
});

test("deck face screw packages change at a counted intersection boundary", () => {
  const calculate = count => estimateDeckFaceFasteners({ boardJoistIntersections: count, screwsPerPackage: 100 });
  assert.equal(calculate(180).screwCount, 360);
  assert.equal(calculate(180).packages, 4);
  assert.equal(calculate(50).packages, 1);
  assert.equal(calculate(51).packages, 2);
});
