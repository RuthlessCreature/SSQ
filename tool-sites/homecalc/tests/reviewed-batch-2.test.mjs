import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { estimateMortarBagRange } from "../public/assets/mortar-bag-range-math.mjs";

const read = relative => readFile(new URL(relative, import.meta.url), "utf8");

test("reviewed batches match their blobs and are discoverable", async () => {
  const index = await read("../public/records/index.html");
  const sitemap = await read("../public/sitemap.xml");
  for (const file of ["2026-12-15-batch-2.json", "2026-12-15-batch-3.json"]) {
    const manifest = JSON.parse(await read(`../reviews/${file}`));
    for (const record of manifest.records) {
      const html = (await read(`../public/records/${record.slug}/index.html`)).replaceAll("\r\n", "\n");
      const bytes = Buffer.from(html.replace('\n  <meta name="google-adsense-account" content="ca-pub-8433474721209734">', ""));
      const blob = createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");
      assert.equal(blob, record.blob, record.slug);
      assert.ok(index.includes(`/records/${record.slug}/`), record.slug);
      assert.ok(sitemap.includes(`https://homecalc.xyz/records/${record.slug}/`), record.slug);
    }
  }
});

test("mortar coverage range does not turn a possible shortfall into a guaranteed order", () => {
  const result = estimateMortarBagRange({ areaSqFt: 270, coverageLowSqFtPerBag: 63, coverageHighSqFtPerBag: 70 });
  assert.deepEqual(result, { bagsAtHighCoverage: 4, bagsAtLowCoverage: 5, crossesWholeBagBoundary: true });
});
