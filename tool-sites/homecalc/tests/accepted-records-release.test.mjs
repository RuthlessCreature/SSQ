import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { calculateWaterproofBandOrder, waterproofBandOrderCsv } from "../public/assets/waterproof-band-math.mjs";
import { estimatePostHoleConcrete, postHoleCsv } from "../public/assets/post-hole-concrete-math.mjs";
import { estimateSolidStairConcrete, solidStairConcreteCsv } from "../public/assets/solid-stair-concrete-math.mjs";

async function readPublic(path) {
  return readFile(new URL(`../public/${path}`, import.meta.url), "utf8");
}

test("three independently accepted purchase records reproduce their published examples and only use live internal routes", async () => {
  const bandRuns = [
    { id: "Wall A", seamType: "Wall joint", lengthIn: 96 },
    { id: "Wall B", seamType: "Wall joint", lengthIn: 96 },
    { id: "Wall C", seamType: "Wall joint", lengthIn: 96 },
    { id: "Pan A", seamType: "Shower-pan joint", lengthIn: 60 },
    { id: "Transition A", seamType: "Floor-to-wall transition", lengthIn: 36 }
  ];
  const band = calculateWaterproofBandOrder({ runs: bandRuns });
  assert.equal(band.totalLengthIn, 384);
  assert.deepEqual(band.options.map(({ rollCount, leftoverIn }) => [rollCount, leftoverIn]), [[2, 10], [1, 12], [1, 797]]);

  const postHole = estimatePostHoleConcrete({ holeCount: 6, holeDiameterIn: 12, fillDepthIn: 30, postShape: "square", postSizeIn: 4, bagYieldFt3: 0.6 });
  assert.equal(postHole.netVolumeFt3.toFixed(6), "10.114306");
  assert.equal(postHole.bags, 17);
  assert.equal(postHole.nominalSurplusFt3.toFixed(6), "0.085694");

  const stair = estimateSolidStairConcrete({ stepCount: 5, riseIn: 7.25, treadRunIn: 10, widthIn: 48, bagYieldFt3: 0.45 });
  assert.equal(stair.volumeFt3.toFixed(6), "30.208333");
  assert.equal(stair.bags, 68);
  assert.equal(stair.nominalSurplusFt3.toFixed(6), "0.391667");

  const [bandCsv, postCsv, stairCsv, bandPage, postPage, stairPage, index, sitemap] = await Promise.all([
    readPublic("assets/waterproof-band-example.csv"), readPublic("assets/post-hole-concrete-example.csv"), readPublic("assets/solid-stair-concrete-example.csv"),
    readPublic("records/kerdi-band-roll-takeoff/index.html"), readPublic("records/estimate-post-hole-concrete-bags/index.html"), readPublic("records/estimate-solid-stair-concrete/index.html"),
    readPublic("records/index.html"), readPublic("sitemap.xml")
  ]);
  assert.equal(waterproofBandOrderCsv(calculateWaterproofBandOrder({ runs: bandRuns })).replaceAll("\r\n", "\n"), bandCsv.replaceAll("\r\n", "\n"));
  assert.equal(postHoleCsv(postHole).replaceAll("\r\n", "\n"), postCsv.replaceAll("\r\n", "\n"));
  assert.equal(solidStairConcreteCsv(stair).replaceAll("\r\n", "\n"), stairCsv.replaceAll("\r\n", "\n"));
  assert.match(bandPage, /No seam is split across rolls/);
  assert.match(bandPage, /Follow the current instructions for the exact system and project/);
  assert.match(bandPage, /Shower%20System%20Installation%20Handbook\.pdf#page=41/);
  assert.match(postPage, /not a footing design/);
  assert.match(stairPage, /no output is a design, construction detail or approval/);
  for (const slug of ["kerdi-band-roll-takeoff", "estimate-post-hole-concrete-bags", "estimate-solid-stair-concrete"]) {
    assert.match(index, new RegExp(slug));
    assert.match(sitemap, new RegExp(`<loc>https://homecalc\\.xyz/records/${slug}/</loc><lastmod>2026-12-15</lastmod>`));
  }
  for (const page of [bandPage, postPage, stairPage]) {
    for (const [, href] of page.matchAll(/(?:href|src)="(\/(?:records|assets|tools|methodology|about|privacy|contact)\/[^"#?]+\/?)(?:[?#][^"]*)?"/g)) {
      const target = href.endsWith("/") ? `${href}index.html` : href;
      await assert.doesNotReject(readPublic(target.slice(1)), `missing local route ${href}`);
    }
  }
});
