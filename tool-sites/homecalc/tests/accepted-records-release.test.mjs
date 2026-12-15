import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { calculateWaterproofBandOrder, waterproofBandOrderCsv } from "../public/assets/waterproof-band-math.mjs";
import { estimatePostHoleConcrete, postHoleCsv } from "../public/assets/post-hole-concrete-math.mjs";
import { estimateSolidStairConcrete, solidStairConcreteCsv } from "../public/assets/solid-stair-concrete-math.mjs";
import { drywallTapeCsv, estimateDrywallTape } from "../public/assets/drywall-tape-math.mjs";
import { compareTileEdgeLayouts } from "../public/assets/tile-edge-layout-math.mjs";
import { calculatePaintTrial, paintTrialCsv } from "../public/assets/paint-trial-coverage-math.mjs";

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

test("drywall tape record rounds a measured seam register and keeps only live production routes", async () => {
  const seams = [
    { label: "Flat joint A", type: "flat", lengthFt: 60 },
    { label: "Flat joint B", type: "flat", lengthFt: 48 },
    { label: "Butt joint A", type: "butt", lengthFt: 28 },
    { label: "Inside corner A", type: "inside-corner", lengthFt: 8 },
    { label: "Inside corner B", type: "inside-corner", lengthFt: 8 }
  ];
  const estimate = estimateDrywallTape({ seams, rollLengthFt: 250 });
  assert.equal(estimate.totalLengthFt, 152);
  assert.equal(estimate.rolls, 1);
  assert.equal(estimate.nominalRemainderFt, 98);
  assert.equal(estimateDrywallTape({ seams, rollLengthFt: 151.99 }).rolls, 2);
  assert.equal(estimateDrywallTape({ seams: [...seams, { label: "Threshold", type: "flat", lengthFt: 98.01 }], rollLengthFt: 250 }).rolls, 2);

  const [page, index, sitemap] = await Promise.all([
    readPublic("records/estimate-drywall-tape-rolls/index.html"),
    readPublic("records/index.html"),
    readPublic("sitemap.xml")
  ]);
  assert.match(page, /Constructed seam-register example/);
  assert.match(page, /does not infer seams from board area/);
  assert.match(page, /does not choose paper versus fiberglass tape/);
  assert.match(drywallTapeCsv(estimate), /"summary","TOTAL","","","250","1","152","250","98"/);
  assert.match(index, /estimate-drywall-tape-rolls/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/estimate-drywall-tape-rolls\/<\/loc>/);
  for (const [, href] of page.matchAll(/(?:href|src)="(\/(?:records|assets|tools|methodology|about|privacy|contact)\/[^"#?]+\/?)(?:[?#][^"]*)?"/g)) {
    const target = href.endsWith("/") ? `${href}index.html` : href;
    await assert.doesNotReject(readPublic(target.slice(1)), `missing local route ${href}`);
  }
});

test("tile edge comparison reproduces the cut register and declared one-axis limits", async () => {
  const result = compareTileEdgeLayouts({ fieldWidthIn: 118, tileWidthIn: 24, repeatedRows: 4, sawKerfIn: 0.125 });
  assert.equal(result.alignedTotalBlanks, 20);
  assert.equal(result.centeredTotalBlanks, 20);
  assert.equal(result.centeredEdgeWidthIn, 11);
  assert.equal(result.sourceRemainderIn, 1.75);
  assert.equal(compareTileEdgeLayouts({ fieldWidthIn: 119.75, tileWidthIn: 24, repeatedRows: 4, sawKerfIn: 0.125 }).centeredCutBlanks, 4);
  const justTooWide = compareTileEdgeLayouts({ fieldWidthIn: 119.8, tileWidthIn: 24, repeatedRows: 4, sawKerfIn: 0.125 });
  assert.equal(justTooWide.alignedTotalBlanks, 20);
  assert.equal(justTooWide.centeredTotalBlanks, 24);

  const [page, desktopSvg, mobileSvg, csv, styles, index, sitemap] = await Promise.all([
    readPublic("records/tile-layout-cut-register/index.html"),
    readPublic("assets/tile-edge-layout-comparison.svg"),
    readPublic("assets/tile-edge-layout-comparison-mobile.svg"),
    readPublic("assets/tile-edge-layout-example.csv"),
    readPublic("assets/styles.css"),
    readPublic("records/index.html"),
    readPublic("sitemap.xml")
  ]);
  assert.match(page, /one-axis|single-axis/i);
  assert.match(page, /not a recommendation to order only 20/i);
  assert.match(desktopSvg, /118/);
  assert.match(mobileSvg, /118/);
  assert.match(csv, /1\.75/);
  assert.match(styles, /\.tile-layout-figure picture\s*\{\s*display:\s*block;\s*width:\s*100%;/);
  assert.match(index, /Compare tile edge cuts/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/tile-layout-cut-register\/<\/loc><lastmod>2026-12-15<\/lastmod>/);
  for (const [, href] of page.matchAll(/(?:href|src)="(\/(?:records|assets|tools|methodology|about|privacy|contact)\/[^"#?]+\/?)(?:[?#][^"]*)?"/g)) {
    const target = href.endsWith("/") ? `${href}index.html` : href;
    await assert.doesNotReject(readPublic(target.slice(1)), `missing local route ${href}`);
  }
});

test("paint trial record projects observed use, matching stock and package rounding", async () => {
  const input = { trialAreaSqFt: 120, trialCoats: 2, paintUsedGal: 0.7, targetAreaSqFt: 480, targetCoats: 2, packageGallons: 1, usableStockGal: 0 };
  const result = calculatePaintTrial(input);
  assert.equal(result.observedWithdrawalPerCoat.toFixed(2), "342.86");
  assert.equal(result.requiredGallons.toFixed(3), "2.800");
  assert.equal(result.packages, 3);
  assert.equal(calculatePaintTrial({ ...input, usableStockGal: 0.8 }).packages, 2);

  const [page, csv, diagram, index, sitemap] = await Promise.all([
    readPublic("records/record-observed-paint-coverage/index.html"),
    readPublic("assets/paint-trial-coverage-example.csv"),
    readPublic("assets/paint-trial-coverage.svg"),
    readPublic("records/index.html"),
    readPublic("sitemap.xml")
  ]);
  assert.equal(paintTrialCsv(result).replaceAll("\r\n", "\n"), csv.replaceAll("\r\n", "\n"));
  assert.match(page, /not a field measurement/i);
  assert.match(page, /revised June 2020/i);
  assert.match(diagram, /Constructed example/i);
  assert.match(index, /measured paint trial/i);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/record-observed-paint-coverage\/<\/loc><lastmod>2026-12-15<\/lastmod>/);
  for (const [, href] of page.matchAll(/(?:href|src)="(\/(?:records|assets|tools|methodology|about|privacy|contact)\/[^"#?]+\/?)(?:[?#][^"]*)?"/g)) {
    const target = href.endsWith("/") ? `${href}index.html` : href;
    await assert.doesNotReject(readPublic(target.slice(1)), `missing local route ${href}`);
  }
});
