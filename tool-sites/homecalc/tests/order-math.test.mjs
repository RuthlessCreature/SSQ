import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { calculateOrder, examples, orderCsv } from "../public/assets/order-math.mjs";
import { calculateGrout } from "../public/assets/grout-math.mjs";
import { comparePrimerScopes } from "../public/assets/primer-scope-math.mjs";
import { calculateSeparatedTileLines } from "../public/assets/tile-lines-math.mjs";
import { auditOrderHandoff } from "../public/assets/takeoff-handoff-math.mjs";
import { calculateSlopedPaint } from "../public/assets/sloped-ceiling-math.mjs";
import { comparePaintPackageLines } from "../public/assets/paint-package-lines-math.mjs";
import { comparePhaseOrders } from "../public/assets/phased-floor-order-math.mjs";
import { compareCartonQuotes } from "../public/assets/carton-quote-check.mjs";
import { calculatePlankOrientation, comparePlankDirections } from "../public/assets/plank-direction-math.mjs";
import { checkPlankJointSequence, plankJointSequenceCsv } from "../public/assets/plank-joint-sequence-math.mjs";
import { compareTileEdgeLayouts } from "../public/assets/tile-edge-layout-math.mjs";
import { estimateMortarBagRange } from "../public/assets/mortar-bag-range-math.mjs";
import { calculateLaminateClearance, clearanceCsv } from "../public/assets/laminate-clearance-math.mjs";
import { estimateJointCompound, jointCompoundCsv } from "../public/assets/joint-compound-math.mjs";
import { drywallTapeCsv, estimateDrywallTape } from "../public/assets/drywall-tape-math.mjs";
import { caulkCoverageCsv, estimateCaulkPackages } from "../public/assets/caulk-coverage-math.mjs";
import { drywallFastenerCsv, estimateDrywallFasteners } from "../public/assets/drywall-fastener-math.mjs";
import { deckFaceFastenerCsv, estimateDeckFaceFasteners } from "../public/assets/deck-face-fastener-math.mjs";
import { estimateRoofingComponents, roofingComponentsCsv } from "../public/assets/roofing-component-math.mjs";
import { atticInsulationCsv, compareAttiCatBagCounts } from "../public/assets/attic-insulation-math.mjs";
import { compareConcreteQuotes, concreteQuoteCsv } from "../public/assets/concrete-quote-math.mjs";
import { abWallpaperOrderCsv, estimateABWallpaperOrder } from "../public/assets/ab-wallpaper-order-math.mjs";
import { calculateFencePicketBays, fencePicketCsv } from "../public/assets/fence-picket-math.mjs";
import { compareDeckBoardOptions, deckBoardCompareCsv } from "../public/assets/deck-board-compare.mjs";
import { estimateUnderlaymentRolls, underlaymentRollCsv } from "../public/assets/roof-underlayment-math.mjs";
import { compareMulchPurchases, mulchPurchaseCsv } from "../public/assets/mulch-purchase-math.mjs";
import { flooringOffcutCsv, matchFlooringOffcuts } from "../public/assets/flooring-offcut-reuse-math.mjs";
import { calculatePaintTrial, paintTrialCsv } from "../public/assets/paint-trial-coverage-math.mjs";
import { calculateWallpaperRollOrder, wallpaperRollOrderCsv } from "../public/assets/wallpaper-drop-order-math.mjs";
import { estimatePostHoleConcrete, postHoleCsv } from "../public/assets/post-hole-concrete-math.mjs";
import { estimateLevelerVolume, levelerVolumeCsv } from "../public/assets/leveler-volume-math.mjs";
import { auditSidingCarton, sidingCartonCsv } from "../public/assets/siding-carton-math.mjs";
import { calculateRoofPlaneArea, roofPlaneCsv } from "../public/assets/roof-plane-area-math.mjs";
import { battPackCsv, calculateBattPacks } from "../public/assets/batt-pack-math.mjs";
import { estimateSealantVolume, sealantVolumeCsv } from "../public/assets/sealant-volume-math.mjs";
import { calculateDripEdgeSticks, dripEdgeCsv } from "../public/assets/drip-edge-math.mjs";
import { calculateSidingAccessories, sidingAccessoryCsv } from "../public/assets/siding-accessory-math.mjs";
import { calculateCurtainRepeatYardage, curtainRepeatCsv } from "../public/assets/curtain-repeat-math.mjs";
import { calculateWaterproofBandOrder, waterproofBandOrderCsv, WATERPROOF_BAND_ROLLS } from "../public/assets/waterproof-band-math.mjs";
import { estimateSolidStairConcrete, solidStairConcreteCsv } from "../public/assets/solid-stair-concrete-math.mjs";
import { calculateDeckTapeAudit, deckTapeAuditCsv, nextDeckTapeRunLabel } from "../public/assets/deck-tape-math.mjs";

function csvColumnCount(line) {
  let quoted = false;
  let columns = 1;
  for (let index = 0; index < line.length; index++) {
    if (line[index] === '"' && quoted && line[index + 1] === '"') index++;
    else if (line[index] === '"') quoted = !quoted;
    else if (line[index] === "," && !quoted) columns++;
  }
  return columns;
}

function parseCsvLine(line) {
  const cells = [];
  let quoted = false;
  let value = "";
  for (let index = 0; index < line.length; index++) {
    if (line[index] === '"' && quoted && line[index + 1] === '"') {
      value += '"';
      index++;
    } else if (line[index] === '"') quoted = !quoted;
    else if (line[index] === "," && !quoted) {
      cells.push(value);
      value = "";
    } else value += line[index];
  }
  cells.push(value);
  return cells;
}

test("siding accessory takeoff keeps inside-corner alternatives mutually exclusive", async () => {
  const base = { starterBaseFt: 160, outsideCornersFt: 40, insideCornersFt: 18, otherJChannelFt: 96 };
  const twoJ = calculateSidingAccessories({ ...base, insideCornerMethod: "two-j" });
  assert.deepEqual([
    twoJ.starterStripFt, twoJ.outsideCornerPostFt, twoJ.insideCornerPostFt,
    twoJ.insideCornerJChannelFt, twoJ.totalJChannelFt
  ], [160, 40, 0, 36, 132]);
  const singleJ = calculateSidingAccessories({ ...base, insideCornerMethod: "single-j" });
  assert.deepEqual([singleJ.insideCornerPostFt, singleJ.insideCornerJChannelFt, singleJ.totalJChannelFt], [0, 18, 114]);
  const cornerPost = calculateSidingAccessories({ ...base, insideCornerMethod: "inside-post" });
  assert.deepEqual([cornerPost.insideCornerPostFt, cornerPost.insideCornerJChannelFt, cornerPost.totalJChannelFt], [18, 0, 96]);
  assert.throws(() => calculateSidingAccessories({ ...base, insideCornerMethod: "both" }), /Choose one inside-corner/);
  assert.throws(() => calculateSidingAccessories({ ...base, insideCornersFt: -1, insideCornerMethod: "two-j" }), /between 0 and 1,000,000/);
  assert.throws(() => calculateSidingAccessories({ ...base, otherJChannelFt: "Infinity", insideCornerMethod: "two-j" }), /between 0 and 1,000,000/);

  const [article, example, records, sitemap] = await Promise.all([
    readFile(new URL("../public/records/siding-accessory-linear-takeoff/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/siding-accessory-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.match(article, /double the inside-corner measurement/);
  assert.match(article, /does not convert footage into stock-piece counts/);
  assert.match(article, /data-siding-accessory-form/);
  assert.match(example, /J-channel total,132,96 \+ 36/);
  assert.match(records, /Separate siding accessory runs/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/siding-accessory-linear-takeoff\/<\/loc>/);
  const rows = sidingAccessoryCsv(twoJ).trim().split(/\r?\n/);
  assert.equal(rows.every(line => csvColumnCount(line) === 3), true);
});

test("curtain repeat yardage preserves exact boundaries and rounds seller increments upward", async () => {
  const example = calculateCurtainRepeatYardage({
    finishedDropIn: 82, topAllowanceIn: 6, hemAllowanceIn: 8,
    verticalRepeatIn: 25, cutDrops: 4, extraRepeatsTotal: 0, orderIncrementYd: 0.125
  });
  assert.deepEqual([example.baseCutLengthIn, example.fullRepeatsPerDrop, example.adjustedCutLengthIn, example.orderYdText], [96, 4, 100, "11.125"]);
  assert.equal(example.plainTotalYd.toFixed(6), "10.666667");
  assert.equal(example.matchedTotalYd.toFixed(6), "11.111111");
  assert.equal(example.extraYardageYd.toFixed(6), "0.444444");
  const oneOrderRepeat = calculateCurtainRepeatYardage({
    finishedDropIn: 82, topAllowanceIn: 6, hemAllowanceIn: 8,
    verticalRepeatIn: 25, cutDrops: 4, extraRepeatsTotal: 1, orderIncrementYd: 0.125
  });
  assert.deepEqual([oneOrderRepeat.fullRepeatsPerDrop, oneOrderRepeat.adjustedCutLengthIn, oneOrderRepeat.matchedTotalYd.toFixed(6), oneOrderRepeat.orderYdText], [4, 100, "11.805556", "11.875"]);
  assert.equal(calculateCurtainRepeatYardage({ finishedDropIn: 84, topAllowanceIn: 6, hemAllowanceIn: 10, verticalRepeatIn: 25, cutDrops: 2, orderIncrementYd: 0.25 }).fullRepeatsPerDrop, 4);
  const solid = calculateCurtainRepeatYardage({ finishedDropIn: 82, topAllowanceIn: 6, hemAllowanceIn: 8, verticalRepeatIn: 0, cutDrops: 4, orderIncrementYd: 0.125 });
  assert.deepEqual([solid.fullRepeatsPerDrop, solid.adjustedCutLengthIn, solid.extraYardageYd], [0, 96, 0]);
  assert.equal(calculateCurtainRepeatYardage({ finishedDropIn: 100, topAllowanceIn: 0, hemAllowanceIn: 0, verticalRepeatIn: 25, cutDrops: 1, orderIncrementYd: 0.125 }).fullRepeatsPerDrop, 4);
  assert.equal(calculateCurtainRepeatYardage({ finishedDropIn: "100.000000001", topAllowanceIn: 0, hemAllowanceIn: 0, verticalRepeatIn: 25, cutDrops: 1, orderIncrementYd: 0.125 }).fullRepeatsPerDrop, 5);
  const decimalIncrement = calculateCurtainRepeatYardage({ finishedDropIn: 10, topAllowanceIn: 0, hemAllowanceIn: 0, verticalRepeatIn: 0, cutDrops: 1, orderIncrementYd: "0.3333333" });
  assert.equal(decimalIncrement.orderYdText, "0.3333333");
  const exactOrderBoundary = calculateCurtainRepeatYardage({ finishedDropIn: 9, topAllowanceIn: 0, hemAllowanceIn: 0, verticalRepeatIn: 0, cutDrops: 1, orderIncrementYd: 0.25 });
  assert.equal(exactOrderBoundary.orderYdText, "0.25");
  const justOverIncrement = calculateCurtainRepeatYardage({ finishedDropIn: "9.000000001", topAllowanceIn: 0, hemAllowanceIn: 0, verticalRepeatIn: 0, cutDrops: 1, orderIncrementYd: 0.25 });
  assert.equal(justOverIncrement.orderYdText, "0.5");
  assert.throws(() => calculateCurtainRepeatYardage({ finishedDropIn: 82, topAllowanceIn: 6, hemAllowanceIn: 8, verticalRepeatIn: 25, cutDrops: 0, orderIncrementYd: 0.125 }), /whole number from 1 to 500/);
  assert.throws(() => calculateCurtainRepeatYardage({ finishedDropIn: 82, topAllowanceIn: 6, hemAllowanceIn: 8, verticalRepeatIn: 0, cutDrops: 4, extraRepeatsTotal: 1, orderIncrementYd: 0.125 }), /Extra repeats require/);
  assert.throws(() => calculateCurtainRepeatYardage({ finishedDropIn: 82, topAllowanceIn: 6, hemAllowanceIn: 8, verticalRepeatIn: 25, cutDrops: 4, extraRepeatsTotal: 1.5, orderIncrementYd: 0.125 }), /whole number from 0 to 100/);
  assert.throws(() => calculateCurtainRepeatYardage({ finishedDropIn: 82, topAllowanceIn: 6, hemAllowanceIn: 8, verticalRepeatIn: 25, cutDrops: 4, orderIncrementYd: 0 }), /Order increment/);

  const [article, exampleCsv, records, sitemap, diagram] = await Promise.all([
    readFile(new URL("../public/records/curtain-pattern-repeat-yardage/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/curtain-repeat-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/curtain-repeat-alignment.svg", import.meta.url), "utf8")
  ]);
  assert.match(article, /straight vertical repeat calculation/);
  assert.match(article, /does not calculate those inputs/);
  assert.match(article, /archived by ERIC/);
  assert.match(article, /Extra full repeats for the entire order/);
  assert.match(exampleCsv, /repeat_matched_total,11\.111111/);
  assert.match(records, /Include pattern repeat in curtain cuts/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/curtain-pattern-repeat-yardage\/<\/loc>/);
  assert.match(diagram, /Straight-match example/);
  assert.equal(curtainRepeatCsv(example).trim().split(/\r?\n/).every(line => csvColumnCount(line) === 3), true);
});

test("waterproof band takeoff packs continuous runs without joining offcuts", async () => {
  const runs = [
    { id: "Wall A", seamType: "Wall joint", lengthIn: 96 },
    { id: "Wall B", seamType: "Wall joint", lengthIn: 96 },
    { id: "Wall C", seamType: "Wall joint", lengthIn: 96 },
    { id: "Pan A", seamType: "Shower-pan joint", lengthIn: 60 },
    { id: "Transition A", seamType: "Floor-to-wall transition", lengthIn: 36 }
  ];
  const order = calculateWaterproofBandOrder({ runs, quotes: { "5m": "12.50", "10m": "22.00", "30m": "30.00" } });
  assert.deepEqual([order.totalLengthIn, order.longestRunIn], [384, 96]);
  assert.deepEqual(order.options.map(option => [option.id, option.eligible, option.rollCount, option.purchasedIn, option.leftoverIn, option.optimal]), [
    ["5m", true, 2, 394, 10, true],
    ["10m", true, 1, 396, 12, true],
    ["30m", true, 1, 1181, 797, true]
  ]);
  assert.deepEqual(order.options[0].bins.map(bin => [bin.loadInMilli / 1000, bin.runs.map(run => run.id)]), [
    [192, ["Wall A", "Wall B"]],
    [192, ["Wall C", "Pan A", "Transition A"]]
  ]);
  assert.deepEqual([order.lowestQuoteCents, order.cheapestRollIds], [2200, ["10m"]]);
  const pricedCsv = waterproofBandOrderCsv(order);
  const pricedRows = pricedCsv.trim().split(/\r?\n/).slice(1).map(parseCsvLine);
  assert.deepEqual(pricedRows.filter(row => row[10] !== "").map(row => row[10]), ["25.00", "22.00", "30.00"]);

  const nonGreedy = calculateWaterproofBandOrder({ runs: [
    { id: "A", seamType: "Wall joint", lengthIn: 118.2 },
    { id: "B", seamType: "Wall joint", lengthIn: 98.5 },
    { id: "C", seamType: "Wall joint", lengthIn: 59.1 },
    { id: "D", seamType: "Wall joint", lengthIn: 39.4 },
    { id: "E", seamType: "Wall joint", lengthIn: 39.4 },
    { id: "F", seamType: "Wall joint", lengthIn: 39.4 }
  ] });
  assert.deepEqual([nonGreedy.options[0].rollCount, nonGreedy.options[0].optimal], [2, true]);
  assert.ok(nonGreedy.options[0].searchNodes > 0, "fixture must exercise exact-search backtracking, not only the lower-bound shortcut");

  for (const option of order.options.filter(entry => entry.eligible)) {
    const assigned = option.bins.flatMap(bin => bin.runs.map(run => run.id)).sort();
    assert.deepEqual(assigned, runs.map(run => run.id).sort());
    assert.equal(option.bins.every(bin => bin.loadInMilli <= option.lengthInMilli), true);
  }

  const tooShort = calculateWaterproofBandOrder({ runs: [{ id: "Long wall", seamType: "Wall joint", lengthIn: 200 }] });
  assert.deepEqual(tooShort.options.map(option => option.eligible), [false, true, true]);
  assert.match(tooShort.options[0].reason, /no splice is assumed/);
  assert.throws(() => calculateWaterproofBandOrder({ runs: [{ id: "Too long", seamType: "Wall joint", lengthIn: 1181.001 }] }), /does not plan a splice/);
  assert.throws(() => calculateWaterproofBandOrder({ runs: [{ id: "A", seamType: "Wall joint", lengthIn: 10 }, { id: "a", seamType: "Pan", lengthIn: 12 }] }), /unique/);
  assert.throws(() => calculateWaterproofBandOrder({ runs: [{ id: "A", seamType: "Wall joint", lengthIn: 10.0001 }] }), /three decimal places/);
  assert.throws(() => calculateWaterproofBandOrder({ runs: Array.from({ length: 21 }, (_, index) => ({ id: `Run ${index}`, seamType: "Wall joint", lengthIn: 1 })) }), /1 to 20/);
  assert.throws(() => calculateWaterproofBandOrder({ runs, quotes: { "5m": "12.345" } }), /two decimal places/);

  const [article, exampleCsv, records, sitemap, diagram, styles] = await Promise.all([
    readFile(new URL("../public/records/kerdi-band-roll-takeoff/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/waterproof-band-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/waterproof-band-cut-plan.svg", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/styles.css", import.meta.url), "utf8")
  ]);
  assert.match(article, /does not establish substrate readiness/);
  assert.match(article, /No seam is split across rolls/);
  assert.match(article, /preformed corner pieces/i);
  assert.match(article, /Schluter's Shower Checklist/);
  assert.match(article, /Shower%20Checklist\.pdf#page=1/);
  assert.match(article, /Shower%20System%20Installation%20Handbook\.pdf#page=41/);
  assert.match(article, /order total appears once/);
  assert.match(exampleCsv, /Wall A/);
  assert.match(exampleCsv, /Minimum roll count proven/);
  const constructedCsv = waterproofBandOrderCsv(calculateWaterproofBandOrder({ runs }));
  assert.equal(exampleCsv.replaceAll("\r\n", "\n"), constructedCsv.replaceAll("\r\n", "\n"));
  assert.match(records, /Pack waterproofing-band runs into rolls/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/kerdi-band-roll-takeoff\/<\/loc>/);
  assert.match(diagram, /Constructed 197-inch roll packing/);
  assert.match(styles, /\.button\[hidden\]\s*\{\s*display:\s*none;/);
  assert.equal(waterproofBandOrderCsv(order).trim().split(/\r?\n/).every(line => csvColumnCount(line) === 12), true);
  const formulaLabel = calculateWaterproofBandOrder({ runs: [{ id: '=HYPERLINK("https://bad")', seamType: "Wall joint", lengthIn: 10 }] });
  assert.match(waterproofBandOrderCsv(formulaLabel), /"'=HYPERLINK/);
  assert.equal(WATERPROOF_BAND_ROLLS.length, 3);
});

test("drywall fastener estimate counts positions on measured rows and respects spacing boundaries", async () => {
  const wall = estimateDrywallFasteners({ panelLengthIn: 96, fasteningRows: 4, maxSpacingIn: 16, edgeOffsetIn: 0.375 });
  const ceiling = estimateDrywallFasteners({ panelLengthIn: 96, fasteningRows: 4, maxSpacingIn: 12, edgeOffsetIn: 0.375 });
  assert.deepEqual([wall.usableSpanIn, wall.fastenersPerRow, wall.totalFasteners], [95.25, 7, 28]);
  assert.deepEqual([ceiling.fastenersPerRow, ceiling.totalFasteners], [9, 36]);
  assert.equal(estimateDrywallFasteners({ panelLengthIn: 96.75, fasteningRows: 4, maxSpacingIn: 16, edgeOffsetIn: 0.375 }).fastenersPerRow, 7);
  assert.equal(estimateDrywallFasteners({ panelLengthIn: 96.7501, fasteningRows: 4, maxSpacingIn: 16, edgeOffsetIn: 0.375 }).fastenersPerRow, 8);
  assert.throws(() => estimateDrywallFasteners({ panelLengthIn: 96, fasteningRows: 0, maxSpacingIn: 16 }), /1 to 100/);
  assert.throws(() => estimateDrywallFasteners({ panelLengthIn: 96, fasteningRows: 1.5, maxSpacingIn: 16 }), /1 to 100/);
  assert.throws(() => estimateDrywallFasteners({ panelLengthIn: 96, fasteningRows: 4, maxSpacingIn: 0 }), /maximum fastener spacing/);
  assert.throws(() => estimateDrywallFasteners({ panelLengthIn: 96, fasteningRows: 4, maxSpacingIn: 16, edgeOffsetIn: 48 }), /positive fastening span/);

  const [article, examples, records, sitemap] = await Promise.all([
    readFile(new URL("../public/records/drywall-fastener-count/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/drywall-fastener-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.match(article, /non-fire-rated applications/);
  assert.match(article, /relevant fire test/);
  assert.match(article, /data-drywall-fastener-form/);
  assert.match(examples, /constructed-ceiling-example,96,4,12,0\.375,9,36/);
  assert.match(records, /Estimate fasteners from framing rows/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/drywall-fastener-count\/<\/loc>/);
  assert.equal(csvColumnCount(drywallFastenerCsv(wall, "wall, example").trim().split(/\r?\n/).at(-1)), 3);
  assert.match(drywallFastenerCsv(wall, "wall, example"), /"wall, example"/);
});

test("deck face-screw estimate counts physical intersections and rounds the labeled package size", async () => {
  const example = estimateDeckFaceFasteners({ boardJoistIntersections: 180, screwsPerPackage: 100 });
  assert.deepEqual([example.screwCount, example.packages, example.purchasedScrews], [360, 4, 400]);
  assert.equal(estimateDeckFaceFasteners({ boardJoistIntersections: 50, screwsPerPackage: 100 }).packages, 1);
  assert.equal(estimateDeckFaceFasteners({ boardJoistIntersections: 51, screwsPerPackage: 100 }).packages, 2);
  assert.throws(() => estimateDeckFaceFasteners({ boardJoistIntersections: 0, screwsPerPackage: 100 }), /1 to 1,000,000 counted/);
  assert.throws(() => estimateDeckFaceFasteners({ boardJoistIntersections: 1.5, screwsPerPackage: 100 }), /1 to 1,000,000 counted/);
  assert.throws(() => estimateDeckFaceFasteners({ boardJoistIntersections: 10, screwsPerIntersection: 1, screwsPerPackage: 100 }), /two screws per/);
  assert.throws(() => estimateDeckFaceFasteners({ boardJoistIntersections: 10, screwsPerPackage: 0 }), /package count greater than 0/);

  const [article, examples, records, sitemap] = await Promise.all([
    readFile(new URL("../public/records/deck-face-fastener-count/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/deck-face-fastener-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.match(article, /two screws per joist/);
  assert.match(article, /not a count for Trex Hideaway hidden clips/);
  assert.match(article, /data-deck-fastener-form/);
  assert.match(examples, /constructed-face-screw-example,180,2,360,100,4,400/);
  assert.match(records, /Estimate face screws from board crossings/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/deck-face-fastener-count\/<\/loc>/);
  assert.equal(deckFaceFastenerCsv(example).trim().split(/\r?\n/).every(line => csvColumnCount(line) === 3), true);
});

test("roofing takeoff keeps field, starter, and hip-ridge bundles on separate coverage lines", async () => {
  const input = {
    roofAreaSqFt: 1850,
    fieldCoveragePerBundleSqFt: 32.8,
    fieldAllowancePct: 10,
    starterEdgeLengthFt: 200,
    starterCoveragePerBundleFt: 105,
    hipRidgeLengthFt: 70,
    hipRidgeCoveragePerBundleFt: 33.3
  };
  const result = estimateRoofingComponents(input);
  assert.deepEqual([result.fieldAreaWithAllowance, result.fieldBundles, result.fieldPurchasedCoverageSqFt], [2035, 63, 2066.4]);
  assert.deepEqual([result.starterBundles, result.starterPurchasedCoverageFt], [2, 210]);
  assert.deepEqual([result.hipRidgeBundles, result.hipRidgePurchasedCoverageFt], [3, 99.9]);
  assert.equal(estimateRoofingComponents({ ...input, roofAreaSqFt: 984, fieldAllowancePct: 0 }).fieldBundles, 30);
  assert.equal(estimateRoofingComponents({ ...input, roofAreaSqFt: 984.01, fieldAllowancePct: 0 }).fieldBundles, 31);
  assert.equal(estimateRoofingComponents({ ...input, starterEdgeLengthFt: 210 }).starterBundles, 2);
  assert.equal(estimateRoofingComponents({ ...input, starterEdgeLengthFt: 210.01 }).starterBundles, 3);
  assert.equal(estimateRoofingComponents({ ...input, hipRidgeLengthFt: 66.6 }).hipRidgeBundles, 2);
  assert.equal(estimateRoofingComponents({ ...input, hipRidgeLengthFt: 66.61 }).hipRidgeBundles, 3);
  assert.throws(() => estimateRoofingComponents({ ...input, roofAreaSqFt: 0 }), /Measured sloped roof area/);
  assert.throws(() => estimateRoofingComponents({ ...input, fieldAllowancePct: 101 }), /Field-shingle allowance/);
  assert.throws(() => estimateRoofingComponents({ ...input, starterCoveragePerBundleFt: 0 }), /Starter coverage/);
  assert.throws(() => estimateRoofingComponents({ ...input, hipRidgeLengthFt: -1 }), /Measured hip-and-ridge length/);

  const [article, examples, records, sitemap] = await Promise.all([
    readFile(new URL("../public/records/separate-roofing-component-orders/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/roofing-components-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.match(article, /98\.4 sq ft per square and 3 bundles per square/);
  assert.match(article, /approximately 105 linear ft per bundle/);
  assert.match(article, /approximately 33\.3 linear ft per bundle/);
  assert.match(article, /not a roof layout or installation plan/);
  assert.match(article, /data-roofing-components-form/);
  assert.match(await readFile(new URL("../public/assets/roofing-components-calculator.mjs", import.meta.url), "utf8"), /maximumFractionDigits: 3/);
  assert.match(examples, /field shingles,2035,sq ft,32\.8,sq ft per bundle,63,2066\.4/);
  assert.match(records, /Separate field, starter, and hip-ridge orders/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/separate-roofing-component-orders\/<\/loc>/);
  assert.equal(roofingComponentsCsv(result).trim().split(/\r?\n/).every(line => csvColumnCount(line) === 8), true);
  assert.equal(examples.trim().split(/\r?\n/).every(line => csvColumnCount(line) === 9), true);
});

test("AttiCat bag comparison exposes rounded chart differences across R-values", async () => {
  const comparison = compareAttiCatBagCounts(1200);
  assert.deepEqual(comparison.options.map(row => [row.rValue, row.byBagsPer1000, row.byMaxCoverage, row.bagsToBuy]), [
    ["R-30", 18, 18, 18],
    ["R-38", 23, 23, 23],
    ["R-49", 30, 31, 31],
    ["R-60", 38, 38, 38]
  ]);
  assert.equal(compareAttiCatBagCounts(68.49).options[0].bagsToBuy, 1);
  assert.equal(compareAttiCatBagCounts(68.5).options[0].bagsToBuy, 2);
  assert.equal(compareAttiCatBagCounts(68.5001).options[0].bagsToBuy, 2);
  assert.throws(() => compareAttiCatBagCounts(0), /measured attic area/);
  assert.throws(() => compareAttiCatBagCounts(1000001), /1,000,000 sq ft/);

  const [article, examples, records, sitemap] = await Promise.all([
    readFile(new URL("../public/records/compare-atticat-insulation-bags/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/attic-insulation-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.match(article, /does not decide which R-value is required/);
  assert.match(article, /a top-up calculator for existing insulation/);
  assert.match(article, /displays the higher count/);
  assert.match(article, /Minnesota-specific additional-inch and additional-bag columns/);
  assert.match(article, /AttiCat product page/);
  assert.match(article, /data-attic-insulation-form/);
  assert.match(examples, /constructed-example,1200,R-49,25,39\.9,30,31,31/);
  assert.equal(examples.trim().split(/\r?\n/).every(line => csvColumnCount(line) === 9), true);
  assert.equal(atticInsulationCsv(comparison).trim().split(/\r?\n/).every(line => csvColumnCount(line) === 7), true);
  assert.match(records, /Compare attic insulation bags by R-value/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/compare-atticat-insulation-bags\/<\/loc>/);
});

test("concrete quote comparison checks package yield, bag weight, and ready-mix adequacy", async () => {
  const example = compareConcreteQuotes({
    projectVolumeCuFt: 81,
    allowancePercent: 5,
    bagSizeLb: 80,
    bagPriceEach: 6.5,
    bagFlatCharges: 155,
    readyMixQuoteYards: 3.5,
    readyMixLandedTotal: 900
  });
  assert.deepEqual([
    example.requiredCuFt, example.bagYieldCuFt, example.bags, example.baggedSupplyCuFt,
    example.baggedSurplusCuFt, example.bagWeightLb, example.bagLandedTotal,
    example.readyMixSupplyCuFt, example.readyMixSurplusCuFt, example.readyAdequate,
    example.lowerLandedQuote
  ], [85.05, 0.6, 142, 85.2, 0.15, 11360, 1078, 94.5, 9.45, true, "Ready-mix delivery"]);

  assert.deepEqual([40, 50, 60, 80, 90].map(size => compareConcreteQuotes({
    projectVolumeCuFt: 1,
    allowancePercent: 0,
    bagSizeLb: size,
    bagPriceEach: 5,
    bagFlatCharges: 0,
    readyMixQuoteYards: 1,
    readyMixLandedTotal: 100
  }).bags), [4, 3, 3, 2, 2]);
  assert.equal(compareConcreteQuotes({
    projectVolumeCuFt: 48.0001,
    allowancePercent: 0,
    bagSizeLb: 80,
    bagPriceEach: 5,
    bagFlatCharges: 0,
    readyMixQuoteYards: 48 / 27,
    readyMixLandedTotal: 1
  }).readyAdequate, false);
  assert.equal(compareConcreteQuotes({
    projectVolumeCuFt: 48,
    allowancePercent: 0,
    bagSizeLb: 80,
    bagPriceEach: 5,
    bagFlatCharges: 0,
    readyMixQuoteYards: 48 / 27,
    readyMixLandedTotal: 100
  }).readyAdequate, true);
  assert.throws(() => compareConcreteQuotes({ projectVolumeCuFt: 1, allowancePercent: 0, bagSizeLb: 70, bagPriceEach: 1, bagFlatCharges: 0, readyMixQuoteYards: 1, readyMixLandedTotal: 1 }), /listed QUIKRETE/);
  assert.throws(() => compareConcreteQuotes({ projectVolumeCuFt: 0, allowancePercent: 0, bagSizeLb: 80, bagPriceEach: 1, bagFlatCharges: 0, readyMixQuoteYards: 1, readyMixLandedTotal: 1 }), /greater than 0/);
  assert.throws(() => compareConcreteQuotes({ projectVolumeCuFt: 1, allowancePercent: 101, bagSizeLb: 80, bagPriceEach: 1, bagFlatCharges: 0, readyMixQuoteYards: 1, readyMixLandedTotal: 1 }), /Allowance percent/);

  const [article, sample, records, sitemap, existingGuide] = await Promise.all([
    readFile(new URL("../public/records/compare-bagged-concrete-ready-mix/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/concrete-quote-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8"),
    readFile(new URL("../public/guides/concrete-bag-vs-ready-mix/index.html", import.meta.url), "utf8")
  ]);
  assert.match(article, /checked December 14, 2026/);
  assert.match(article, /141\.75, so the order rounds up to 142 bags/);
  assert.match(article, /not a claim that truck delivery is generally cheaper/);
  assert.match(article, /does not choose concrete strength, mix type, reinforcement/);
  assert.match(article, /data-concrete-quote-form/);
  const calculator = await readFile(new URL("../public/assets/concrete-quote-calculator.mjs", import.meta.url), "utf8");
  assert.match(calculator, /output\.readyAdequate \? `\$\{format\(output\.readyMixSurplusCuFt\)\} cu ft` : "Not enough quoted volume"/);
  assert.match(article, /QUIKRETE Concrete Mix technical data sheet/);
  assert.match(article, /after the required volume and specified mix are known/);
  assert.match(existingGuide, /Compare current bag and delivery quotes/);
  assert.match(sample, /81,5,85\.05,80,0\.6,142,85\.2,0\.150,11360,1078\.00,3\.5,94\.5,9\.450,900\.00,true,Ready-mix delivery,6\.50,155\.00/);
  assert.match(records, /Compare bagged concrete and ready-mix quotes/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/compare-bagged-concrete-ready-mix\/<\/loc><lastmod>2026-12-14<\/lastmod>/);
  const csv = concreteQuoteCsv(example);
  assert.ok(csv.trim().split(/\r?\n/).every(line => csvColumnCount(line) === 18));
});

test("A/B wallpaper order balances alternating drops into equal roll quantities", async () => {
  const eleven = estimateABWallpaperOrder({
    requiredDrops: 11,
    usableDropsPerRoll: 3,
    rollPriceA: 55,
    rollPriceB: 60,
    fixedLandedCharges: 18
  });
  assert.deepEqual([
    eleven.dropsA, eleven.dropsB, eleven.aRollsNeeded, eleven.bRollsNeeded,
    eleven.equalRollsEach, eleven.rollsTotal, eleven.purchasedDropCapacity,
    eleven.extraDropCapacity, eleven.landedTotal
  ], [6, 5, 2, 2, 2, 4, 12, 1, 248]);
  assert.equal(eleven.extraDropCapacity, 1);

  const thirteen = estimateABWallpaperOrder({
    requiredDrops: 13,
    usableDropsPerRoll: 3,
    rollPriceA: 55,
    rollPriceB: 60,
    fixedLandedCharges: 18
  });
  assert.deepEqual([
    thirteen.dropsA, thirteen.dropsB, thirteen.aRollsNeeded, thirteen.bRollsNeeded,
    thirteen.equalRollsEach, thirteen.rollsTotal, thirteen.purchasedDropCapacity,
    thirteen.extraDropCapacity
  ], [7, 6, 3, 2, 3, 6, 18, 5]);
  assert.deepEqual([
    estimateABWallpaperOrder({ requiredDrops: 12, usableDropsPerRoll: 3, rollPriceA: 10, rollPriceB: 10, fixedLandedCharges: 0 }).rollsTotal,
    estimateABWallpaperOrder({ requiredDrops: 1, usableDropsPerRoll: 3, rollPriceA: 10, rollPriceB: 10, fixedLandedCharges: 0 }).rollsTotal
  ], [4, 2]);
  assert.throws(() => estimateABWallpaperOrder({ requiredDrops: 1.5, usableDropsPerRoll: 3, rollPriceA: 1, rollPriceB: 1, fixedLandedCharges: 0 }), /whole number of required wallpaper drops/);
  assert.throws(() => estimateABWallpaperOrder({ requiredDrops: 2, usableDropsPerRoll: 0, rollPriceA: 1, rollPriceB: 1, fixedLandedCharges: 0 }), /usable drops per roll/);
  assert.throws(() => estimateABWallpaperOrder({ requiredDrops: 2, usableDropsPerRoll: 1, rollPriceA: -1, rollPriceB: 1, fixedLandedCharges: 0 }), /A-roll all-in price/);

  const [article, sample, records, sitemap, existingGuide, calculator] = await Promise.all([
    readFile(new URL("../public/records/estimate-ab-wallpaper-paired-rolls/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/ab-wallpaper-order-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8"),
    readFile(new URL("../public/guides/wallpaper-rolls-guide/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/ab-wallpaper-order-calculator.mjs", import.meta.url), "utf8")
  ]);
  assert.match(article, /Graham &amp; Brown's A\/B wallpaper guidance/);
  assert.match(article, /checked December 14, 2026/);
  assert.match(article, /6 A drops and 5 B drops/);
  assert.match(article, /2 A rolls plus 2 B rolls, 4 rolls total/);
  assert.match(article, /not a general wallpaper roll calculator/);
  assert.match(article, /data-ab-wallpaper-form/);
  assert.match(article, /formula: A drops = ceiling\(required drops ÷ 2\)/i);
  assert.match(sample, /11,6,5,3,2,2,2,4,12,1,55\.00,60\.00,18\.00,248\.00/);
  assert.match(records, /Balance A\/B wallpaper rolls for an alternating design/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/estimate-ab-wallpaper-paired-rolls\/<\/loc><lastmod>2026-12-14<\/lastmod>/);
  assert.match(existingGuide, /Balance A\/B roll quantities/);
  assert.match(calculator, /equalRollsEach/);
  assert.match(calculator, /drop\$\{value === 1 \? "" : "s"\}/);
  assert.ok(abWallpaperOrderCsv(eleven).trim().split(/\r?\n/).every(line => csvColumnCount(line) === 14));
});

test("fence picket counts are checked independently for every measured bay", async () => {
  const result = calculateFencePicketBays({
    bays: [
      { label: "Gate side", clearWidthIn: 96, picketCount: 12 },
      { label: "Garden return", clearWidthIn: 74, picketCount: 9 },
      { label: "Short return", clearWidthIn: 62, picketCount: 8 }
    ],
    picketFaceWidthIn: 5.5,
    minGapIn: 2,
    maxGapIn: 3.5
  });
  assert.deepEqual(result.bays.map(({ gapIn, feasibleCounts, withinGapRange }) => [Number(gapIn.toFixed(4)), feasibleCounts, withinGapRange]), [
    [2.7273, [12, 13], true],
    [3.0625, [9, 10], true],
    [2.5714, [8], true]
  ]);
  assert.equal(result.totalPickets, 29);
  const boundary = calculateFencePicketBays({
    bays: [{ label: "Exact gap", clearWidthIn: 93, picketCount: 12 }],
    picketFaceWidthIn: 5,
    minGapIn: 2,
    maxGapIn: 3.5
  });
  assert.equal(boundary.bays[0].gapIn, 3);
  assert.equal(boundary.allBaysWithinRange, true);
  assert.throws(() => calculateFencePicketBays({ bays: [], picketFaceWidthIn: 5.5, minGapIn: 2, maxGapIn: 3.5 }), /between 1 and 100/);
  assert.throws(() => calculateFencePicketBays({ bays: [{ label: "Bay", clearWidthIn: 74, picketCount: 9 }], picketFaceWidthIn: 5.5, minGapIn: 4, maxGapIn: 3.5 }), /cannot exceed/);
  const outOfRange = calculateFencePicketBays({
    bays: [{ label: "Too many boards", clearWidthIn: 74, picketCount: 11 }],
    picketFaceWidthIn: 5.5,
    minGapIn: 2,
    maxGapIn: 3.5
  });
  assert.equal(outOfRange.allBaysWithinRange, false);
  assert.equal(outOfRange.bays[0].withinGapRange, false);
  assert.throws(() => calculateFencePicketBays({ bays: [{ label: "Bay", clearWidthIn: 74, picketCount: 1 }], picketFaceWidthIn: 5.5, minGapIn: 2, maxGapIn: 3.5 }), /whole number from 2/);

  const [article, sample, records, sitemap, calculator, diagram, styles] = await Promise.all([
    readFile(new URL("../public/records/fence-picket-bay-count/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/fence-picket-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/fence-picket-calculator.mjs", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/fence-picket-layout.svg", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/styles.css", import.meta.url), "utf8")
  ]);
  assert.match(article, /Lowe's garden-gate project guide/);
  assert.match(article, /not a universal code/);
  assert.match(article, /\(L - n × w\) ÷ \(n - 1\)/);
  assert.match(article, /fence-picket-layout\.svg/);
  assert.match(calculator, /calculateFencePicketBays/);
  assert.match(calculator, /data-add-fence-bay/);
  assert.match(diagram, /first and last pickets align/i);
  assert.match(styles, /\[data-fence-bays\] \{\s+display: grid;\s+grid-template-columns: minmax\(0, 1fr\);\s+gap: 12px;/);
  assert.match(styles, /\[data-fence-bays\] \.order-fields \{\s+grid-template-columns: repeat\(3, minmax\(0, 1fr\)\);/);
  assert.match(records, /Count pickets by measured fence bay/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/fence-picket-bay-count\/<\/loc><lastmod>2026-12-14<\/lastmod>/);
  assert.match(sample, /"Gate side",96,5\.5,12,2\.7273,2,3\.5,true,"12 \| 13"/);
  assert.ok(fencePicketCsv(result).trim().split(/\r?\n/).every(line => csvColumnCount(line) === 9));
});

test("wallpaper roll takeoff counts each wall and applies repeat before package rounding", async () => {
  const input = {
    walls: [
      { label: "North", widthIn: 120 },
      { label: "East", widthIn: 144 },
      { label: "South", widthIn: 120 },
      { label: "West", widthIn: 144 }
    ],
    wallHeightIn: 90,
    trimAllowanceIn: 6,
    matchType: "straight",
    patternRepeatIn: 25,
    rollWidthIn: 20.5,
    rollLengthIn: 393.7,
    extraRolls: 1,
    rollsPerPackage: 2
  };
  const straight = calculateWallpaperRollOrder(input);
  assert.deepEqual(straight.walls.map(wall => wall.drops), [6, 8, 6, 8]);
  assert.deepEqual([
    straight.totalDrops, straight.cutLengthIn, straight.dropsPerRoll, straight.baseRolls,
    straight.requestedRolls, straight.packages, straight.packagedRolls, straight.surplusDropCapacity
  ], [28, 121, 3, 10, 11, 6, 12, 8]);
  const free = calculateWallpaperRollOrder({ ...input, matchType: "free", patternRepeatIn: 25 });
  assert.deepEqual([free.patternRepeatIn, free.cutLengthIn, free.dropsPerRoll, free.baseRolls, free.packages], [0, 96, 4, 7, 4]);
  assert.throws(() => calculateWallpaperRollOrder({ ...input, matchType: "half-drop" }), /Select straight match/);
  assert.throws(() => calculateWallpaperRollOrder({ ...input, rollLengthIn: 120 }), /cannot produce one full drop/);
  assert.throws(() => calculateWallpaperRollOrder({ ...input, rollsPerPackage: 0 }), /whole number from 1/);
  assert.throws(() => calculateWallpaperRollOrder({ ...input, walls: [] }), /between 1 and 30/);
  const injection = calculateWallpaperRollOrder({ ...input, walls: [{ label: '=HYPERLINK("x")', widthIn: 120 }] });
  const csvOutput = wallpaperRollOrderCsv(injection);
  assert.match(csvOutput, /"'=HYPERLINK\(""x""\)"/);
  assert.ok(csvOutput.trim().split(/\r?\n/).every(line => csvColumnCount(line) === 20));

  const [article, sample, records, sitemap, diagram, calculator] = await Promise.all([
    readFile(new URL("../public/records/estimate-wallpaper-rolls-by-drops/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/wallpaper-drop-order-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/wallpaper-drop-layout.svg", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/wallpaper-drop-order-calculator.mjs", import.meta.url), "utf8")
  ]);
  assert.match(article, /A roll must produce full-height strips/);
  assert.match(article, /random\/free match does not need the repeat/);
  assert.match(article, /estimate-wallpaper-rolls-by-drops\//);
  assert.match(article, /estimate-ab-wallpaper-paired-rolls/);
  assert.match(calculator, /calculateWallpaperRollOrder/);
  assert.match(calculator, /rememberedPatternRepeat/);
  assert.match(diagram, /Count full drops only/);
  assert.match(records, /Estimate wallpaper rolls from matched drops/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/estimate-wallpaper-rolls-by-drops\/<\/loc><lastmod>2026-12-14<\/lastmod>/);
  assert.match(sample, /summary,,,,90,6,straight,25,20\.5,393\.7,121,3,28,10,1,11,2,6,12,8/);
  assert.ok(sample.trim().split(/\r?\n/).every(line => csvColumnCount(line) === 20));
});

test("laminate clearance screen applies the cited guide cases and rejects unsupported dimensions", async () => {
  assert.equal(calculateLaminateClearance({ lengthM: 4.1, widthM: 3.6, humidity: "standard" }).clearanceMm, 8);
  assert.equal(calculateLaminateClearance({ lengthM: 7.2, widthM: 10.5, humidity: "standard" }).clearanceMm, 10.5);
  assert.equal(calculateLaminateClearance({ lengthM: 4.1, widthM: 3.6, humidity: "very-low" }).clearanceMm, 5);
  const highRh = calculateLaminateClearance({ lengthM: 4.1, widthM: 3.6, humidity: "high" });
  assert.equal(highRh.clearanceMm, null);
  assert.equal(highRh.minimumClearanceMm, 10);
  assert.throws(() => calculateLaminateClearance({ lengthM: 13.01, widthM: 3, humidity: "standard" }), /13 m by 13 m/);
  assert.throws(() => calculateLaminateClearance({ lengthM: 4, widthM: 3, humidity: "unknown" }), /Select a humidity/);
  assert.throws(() => calculateLaminateClearance({ lengthM: 0, widthM: 3, humidity: "standard" }), /positive installation dimensions/);

  const [article, exampleCsv, recordsIndex, sitemap] = await Promise.all([
    readFile(new URL("../public/records/laminate-expansion-clearance/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/laminate-clearance-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.match(article, /version 07\.2026/);
  assert.match(article, /does not identify the product's required floor-width axis/);
  assert.match(article, /does not test those conditions/);
  assert.match(article, /data-laminate-clearance-form/);
  assert.match(article, /laminate-clearance-calculator\.mjs/);
  assert.match(article, /laminate-clearance-example\.csv/);
  assert.match(exampleCsv, /standard-above-minimum,7\.2,10\.5,standard/);
  assert.match(recordsIndex, /Check a laminate expansion-clearance example before ordering trim/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/laminate-expansion-clearance\/<\//);
  assert.match(clearanceCsv(calculateLaminateClearance({ lengthM: 4.1, widthM: 3.6, humidity: "standard" })), /clearance,8,mm/);
});

test("joint compound estimate rounds an approximate USG rate to 4.5-gallon pails", async () => {
  assert.deepEqual(
    [estimateJointCompound(480).estimatedGallons, estimateJointCompound(480).pails],
    [4.32, 1]
  );
  assert.deepEqual(
    [estimateJointCompound(520).estimatedGallons, estimateJointCompound(520).pails],
    [4.68, 2]
  );
  assert.equal(estimateJointCompound(1000).purchasedGallons, 9);
  assert.equal(estimateJointCompound(500).pails, 1);
  assert.equal(estimateJointCompound(500.001).pails, 2);
  assert.throws(() => estimateJointCompound(0), /board area greater than 0/);
  assert.throws(() => estimateJointCompound(100001), /100,000 sq ft/);

  const [article, examples, records, sitemap] = await Promise.all([
    readFile(new URL("../public/records/joint-compound-pail-estimate/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/joint-compound-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.match(article, /approximately two 4\.5-gallon pails/);
  assert.match(article, /does not add waste, texture, repair/);
  assert.match(article, /data-joint-compound-form/);
  assert.match(examples, /above-rounding-boundary,520,4\.68,2,9/);
  assert.match(records, /Estimate drywall joint-compound pails from board area/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/joint-compound-pail-estimate\//);
  assert.equal(csvColumnCount(jointCompoundCsv(estimateJointCompound(520)).trim().split(/\r?\n/).at(-1)), 3);
});

test("drywall tape takeoff sums measured seam classes and rounds exact package thresholds", async () => {
  const seams = [
    { label: "Flat A", type: "flat", lengthFt: 60 },
    { label: "Flat B", type: "flat", lengthFt: 48 },
    { label: "Butt A", type: "butt", lengthFt: 28 },
    { label: "Inside A", type: "inside-corner", lengthFt: 8 },
    { label: "Inside B", type: "inside-corner", lengthFt: 8 }
  ];
  const estimate = estimateDrywallTape({ seams, rollLengthFt: 250 });
  assert.equal(estimate.totalLengthFt, 152);
  assert.equal(estimate.totalsByType.flat, 108);
  assert.equal(estimate.totalsByType.butt, 28);
  assert.equal(estimate.totalsByType["inside-corner"], 16);
  assert.equal(estimate.rolls, 1);
  assert.equal(estimate.nominalRemainderFt, 98);
  assert.equal(estimateDrywallTape({ seams: [{ label: "At boundary", type: "flat", lengthFt: 249.99 }, { label: "Last inch", type: "flat", lengthFt: 0.01 }], rollLengthFt: 250 }).rolls, 1);
  assert.equal(estimateDrywallTape({ seams: [{ label: "Over", type: "flat", lengthFt: 250.01 }], rollLengthFt: 250 }).rolls, 2);
  assert.throws(() => estimateDrywallTape({ seams: [{ label: "A", type: "flat", lengthFt: 1 }, { label: "a", type: "flat", lengthFt: 1 }], rollLengthFt: 250 }), RangeError);
  assert.throws(() => estimateDrywallTape({ seams: [{ label: "A", type: "outside-corner", lengthFt: 1 }], rollLengthFt: 250 }), RangeError);
  assert.throws(() => estimateDrywallTape({ seams: [{ label: "A", type: "flat", lengthFt: 0.001 }], rollLengthFt: 250 }), RangeError);
  assert.throws(() => estimateDrywallTape({ seams: Array(41).fill({ label: "joint", type: "flat", lengthFt: 1 }), rollLengthFt: 250 }), RangeError);
  const injected = estimateDrywallTape({ seams: [{ label: "=SUM(1,2)", type: "flat", lengthFt: 1 }], rollLengthFt: 250 });
  const csv = drywallTapeCsv(estimate);
  const safeCsv = drywallTapeCsv(injected);
  assert.equal(csv.trim().split("\r\n").length, 7);
  assert.match(csv, /"summary","TOTAL","","","250","1","152","250","98"/);
  assert.match(safeCsv, /"'=SUM\(1,2\)"/);
  const [article, index, sitemap, styles] = await Promise.all([
    readFile(new URL("../public/records/estimate-drywall-tape-rolls/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/styles.css", import.meta.url), "utf8")
  ]);
  assert.match(article, /layout affects linear footage of joints/);
  assert.match(article, /152 ft/);
  assert.match(article, /does not calculate/);
  assert.match(article, /data-drywall-tape-form/);
  assert.match(article, /name="rollLengthFt"[^>]*step="0\.01"/);
  assert.match(index, /estimate-drywall-tape-rolls/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/estimate-drywall-tape-rolls\/<\/loc><lastmod>2026-12-15<\/lastmod>/);
  assert.match(styles, /\.drywall-tape-layout[\s\S]*?min-width: 0;/);
});

test("DAP caulk package comparison uses the cited bead-specific coverage and whole packages", async () => {
  const example = estimateCaulkPackages(126);
  assert.deepEqual(example.options.map(option => [option.packages, option.nominalCoveredFt]), [[3, 165], [5, 150]]);
  assert.equal(estimateCaulkPackages(165).options[0].packages, 3);
  assert.equal(estimateCaulkPackages(166).options[0].packages, 4);
  assert.throws(() => estimateCaulkPackages(0), /measured joint length greater than 0/);
  assert.throws(() => estimateCaulkPackages(100001), /100,000 linear ft/);

  const [article, examples, records, sitemap] = await Promise.all([
    readFile(new URL("../public/records/caulk-cartridge-coverage/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/caulk-coverage-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.match(article, /55 linear ft per 10\.1 fl oz cartridge and 30 linear ft per 5\.5 fl oz squeeze tube at a 3\/16 in bead diameter/);
  assert.match(article, /not for expansion joints/);
  assert.match(article, /data-caulk-coverage-form/);
  assert.match(examples, /constructed-example,126,10\.1 fl oz cartridge,0\.1875,55,3,165/);
  assert.match(records, /Estimate caulk packages from measured joint length/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/caulk-cartridge-coverage\//);
  assert.ok(caulkCoverageCsv(example).trim().split(/\r?\n/).every(row => csvColumnCount(row) === 3));
});

test("phased flooring order carries usable cartons forward and compares expected purchase costs", async () => {
  const input = {
    phase1Area: 88, phase2Area: 74, allowancePct: 10, coveragePerCarton: 20,
    todayPrice: 60, futurePrice: 66, deliveryNow: 35, deliveryLater: 35,
    storageMonthly: 2, storageMonths: 4, completionPct: 75, returnRecovery: 45
  };
  const result = comparePhaseOrders(input);
  assert.deepEqual(
    [result.totalCartons, result.phase1Cartons, result.laterCartons],
    [9, 5, 4]
  );
  assert.equal(result.allNowBaseCost, 583);
  assert.equal(result.cancellationCredit, 45);
  assert.equal(result.allNowExpectedCost, 538);
  assert.equal(result.phase1Cost, 335);
  assert.equal(result.phase2CostIfCompleted, 299);
  assert.equal(result.stagedExpectedCost, 559.25);
  assert.equal(result.lowerExpectedCost, "all-now");
  assert.equal(comparePhaseOrders({ ...input, completionPct: 100 }).stagedExpectedCost, 634);
  assert.equal(comparePhaseOrders({ ...input, completionPct: 0 }).stagedExpectedCost, 335);
  assert.equal(comparePhaseOrders({ ...input, completionPct: 0, returnRecovery: 0 }).allNowExpectedCost, 583);
  assert.throws(() => comparePhaseOrders({ ...input, coveragePerCarton: 0 }), RangeError);
  assert.throws(() => comparePhaseOrders({ ...input, completionPct: 101 }), RangeError);

  const [article, csv, records, sitemap] = await Promise.all([
    readFile(new URL("../public/records/combine-phased-carton-orders/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/phased-floor-order-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.match(article, /four cartons allocated to phase 2 before counting any sealed, compatible cartons/);
  assert.match(article, /Expected purchasing cost/);
  assert.match(article, /return recovery/);
  assert.match(article, /constructed arithmetic comparison/);
  assert.match(article, /phased-floor-order-calculator\.mjs/);
  assert.match(article, /N2 = max\(0, N - N1\)/);
  assert.match(article, /does not predict actual leftover stock or determine the final reorder/);
  assert.match(csv, /result,all_now_expected_after_cancellation_credit,538,USD/);
  assert.match(csv, /result,staged_expected_cost,559\.25,USD/);
  assert.match(csv, /subtract sealed compatible stock found at phase boundary before reordering/);
  assert.match(records, /Compare one-time and staged flooring orders with inventory carryover/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/combine-phased-carton-orders\/<\/loc><lastmod>2026-12-14<\/lastmod>/);
});

test("paint package comparison keeps product lines separate and minimizes entered quote cost", async () => {
  const input = [
    { id: "base", label: "Base-color finish", areaSqFt: 260, coats: 2, coverageSqFtPerGal: 350, reserveGal: 0, largeSizeGal: 1, largePrice: 42, smallSizeGal: 0.25, smallPrice: 16 },
    { id: "accent", label: "Accent-color finish", areaSqFt: 84, coats: 2, coverageSqFtPerGal: 350, reserveGal: 0, largeSizeGal: 1, largePrice: 42, smallSizeGal: 0.25, smallPrice: 16 },
    { id: "primer", label: "Primer", areaSqFt: 42, coats: 1, coverageSqFtPerGal: 250, reserveGal: 0, largeSizeGal: 1, largePrice: 42, smallSizeGal: 0.25, smallPrice: 16 }
  ];
  const lines = comparePaintPackageLines(input);
  assert.deepEqual(lines.map(line => [line.id, line.theoreticalGal.toFixed(3), line.largeCount, line.smallCount, line.cost]), [
    ["base", "1.486", 1, 2, 74],
    ["accent", "0.480", 0, 2, 32],
    ["primer", "0.168", 0, 1, 16]
  ]);
  assert.equal(lines[0].largeOnlyCost, 84);
  assert.equal(lines[0].savingsVsLargeOnly, 10);
  const withReserve = comparePaintPackageLines([{ ...input[0], reserveGal: 0.25 }])[0];
  assert.deepEqual([withReserve.largeCount, withReserve.smallCount, withReserve.cost], [2, 0, 84]);
  assert.equal(comparePaintPackageLines([{ ...input[0], smallPrice: 25 }])[0].largeCount, 2);
  assert.throws(() => comparePaintPackageLines([{ ...input[0], reserveGal: -0.1 }]), RangeError);
  assert.throws(() => comparePaintPackageLines([{ ...input[0], smallSizeGal: 1 }]), RangeError);
  assert.throws(() => comparePaintPackageLines([{ ...input[0], largeSizeGal: 0.25 }]), RangeError);
  assert.throws(() => comparePaintPackageLines([{ ...input[0], coats: 1.5 }]), RangeError);

  const [article, calculator, csv, records, sitemap] = await Promise.all([
    readFile(new URL("../public/records/paint-package-and-color-lines/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/paint-package-lines-calculator.mjs", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/paint-package-color-lines-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.match(article, /data-paint-lines-form/);
  assert.match(article, /data-paint-lines-result/);
  assert.match(article, /one gallon plus two quarts totals 1\.5 gallons for \$74/);
  assert.match(article, /different colors, products, bases, sheens/);
  assert.match(article, /paint-package-color-lines-example\.csv/);
  assert.match(calculator, /comparePaintPackageLines/);
  assert.match(csv, /Base-color finish,260,2,350,0,1\.485714,1\.485714,1,42,0\.25,16,1,2,1\.5,74,2,84/);
  assert.match(records, /href="\/records\/paint-package-and-color-lines\/"/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/paint-package-and-color-lines\/<\//);
});

test("sloped ceiling and gable takeoff reproduces separate surfaces and rejects impossible deductions", async () => {
  const input = {
    ridgeLengthFt: 14,
    spanFt: 10,
    riseFt: 3,
    ceilingOpeningSqFt: 0,
    gableOpeningSqFt: 12,
    ceilingCoverage: 350,
    ceilingCoats: 2,
    ceilingPackageGal: 1,
    gableCoverage: 350,
    gableCoats: 2,
    gablePackageGal: 1
  };
  const result = calculateSlopedPaint(input);
  assert.equal(result.slopeLengthFt.toFixed(5), "5.83095");
  assert.equal(result.ceiling.grossAreaSqFt.toFixed(2), "163.27");
  assert.equal(result.ceiling.netAreaSqFt.toFixed(2), "163.27");
  assert.equal(result.gables.grossAreaSqFt.toFixed(2), "30.00");
  assert.equal(result.gables.netAreaSqFt.toFixed(2), "18.00");
  assert.equal(result.ceiling.gallons.toFixed(3), "0.933");
  assert.equal(result.gables.gallons.toFixed(3), "0.103");
  assert.deepEqual([result.ceiling.packages, result.gables.packages], [1, 1]);
  assert.throws(() => calculateSlopedPaint({ ...input, gableOpeningSqFt: 30.01 }), RangeError);
  assert.throws(() => calculateSlopedPaint({ ...input, ceilingCoats: 1.5 }), RangeError);

  const [article, calculator, csv, diagram, records, sitemap] = await Promise.all([
    readFile(new URL("../public/records/measure-sloped-ceiling-for-paint/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/sloped-ceiling-calculator.mjs", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/sloped-ceiling-paint-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/sloped-ceiling-measurement.svg", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.match(article, /data-slope-form/);
  assert.match(article, /163\.27 sq ft/);
  assert.match(article, /18\.00 sq ft/);
  assert.match(article, /sloped-ceiling-paint-example\.csv/);
  assert.match(article, /sloped-ceiling-measurement\.svg/);
  assert.match(calculator, /ceiling\.gallons/);
  assert.match(csv, /Gross ceiling faces,163\.266653/);
  assert.match(csv, /Net gable triangles,18/);
  assert.match(diagram, /10 ft horizontal span/);
  assert.match(records, /href="\/records\/measure-sloped-ceiling-for-paint\/"/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/measure-sloped-ceiling-for-paint\/<\//);
});

test("order handoff audit catches a valid calculation for the wrong carton SKU", async () => {
  const reference = { netArea: 192.5, allowance: 10, sku: "Illustrative plank SKU", coverage: 22.4 };
  const matching = auditOrderHandoff({ reference, worksheet: { ...reference, displayedCartons: 10 } });
  assert.deepEqual(matching.checks, { scopeMatches: true, productMatches: true, worksheetMathMatches: true, sameOrder: true });
  assert.equal(matching.approved.adjustedArea.toFixed(2), "211.75");
  assert.equal(matching.approved.purchasedArea, 224);

  const mismatch = auditOrderHandoff({ reference, worksheet: { netArea: 192.5, allowance: 10, sku: "Alternate flooring SKU", coverage: 23.64, displayedCartons: 9 } });
  assert.equal(mismatch.loaded.cartons, 9);
  assert.equal(mismatch.loaded.purchasedArea.toFixed(2), "212.76");
  assert.deepEqual(mismatch.checks, { scopeMatches: true, productMatches: false, worksheetMathMatches: true, sameOrder: false });
  assert.equal(auditOrderHandoff({ reference, worksheet: { ...reference, displayedCartons: 9 } }).checks.worksheetMathMatches, false);
  assert.throws(() => auditOrderHandoff({ reference, worksheet: { ...reference, displayedCartons: "ten" } }), RangeError);

  const [article, tool, csv] = await Promise.all([
    readFile(new URL("../public/records/validate-room-takeoff/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/takeoff-handoff-calculator.mjs", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/takeoff-handoff-audit-example.csv", import.meta.url), "utf8")
  ]);
  assert.match(article, /data-handoff-form/);
  assert.match(article, /192\.5/);
  assert.match(article, /23\.64/);
  assert.match(article, /Load mismatch demonstration/);
  assert.match(tool, /worksheetMathMatches/);
  assert.match(csv, /Each line rounds correctly for its own coverage but they do not describe the same product order/);
});

test("separate tile surface order keeps carton SKUs distinct and rejects an unspliced short profile", async () => {
  const order = calculateSeparatedTileLines({ floorArea: 46, floorAllowance: 10, floorCarton: 12, wallArea: 41, wallAllowance: 15, wallCarton: 9.8, profileRun: 11, profileStock: 8, jointsAllowed: true });
  assert.equal(order.floor.adjustedArea.toFixed(2), "50.60");
  assert.deepEqual([order.floor.cartons, order.floor.purchasedArea.toFixed(2), order.floor.leftoverArea.toFixed(2)], [5, "60.00", "9.40"]);
  assert.equal(order.wall.adjustedArea.toFixed(2), "47.15");
  assert.deepEqual([order.wall.cartons, order.wall.purchasedArea.toFixed(2), order.wall.leftoverArea.toFixed(2)], [5, "49.00", "1.85"]);
  assert.deepEqual([order.profile.pieces, order.profile.purchasedFt, order.profile.nominalRemainderFt], [2, 16, 5]);
  assert.equal(calculateSeparatedTileLines({ floorArea: 46, floorAllowance: 10, floorCarton: 12, wallArea: 41, wallAllowance: 15, wallCarton: 9.8, profileRun: 11, profileStock: 8, jointsAllowed: false }).profile.pieces, null);
  assert.equal(calculateSeparatedTileLines({ floorArea: 46, floorAllowance: 10, floorCarton: 12, wallArea: 41, wallAllowance: 15, wallCarton: 9.8, profileRun: 16, profileStock: 8, jointsAllowed: true }).profile.pieces, 2);
  assert.equal(calculateSeparatedTileLines({ floorArea: 46, floorAllowance: 10, floorCarton: 12, wallArea: 41, wallAllowance: 15, wallCarton: 9.8, profileRun: 0.00000000001, profileStock: 8, jointsAllowed: true }).profile.pieces, 1);
  assert.throws(() => calculateSeparatedTileLines({ floorArea: 46, floorAllowance: 10, floorCarton: 12, wallArea: 41, wallAllowance: 15, wallCarton: 9.8, profileRun: 11, profileStock: 8, jointsAllowed: "false" }), RangeError);

  const [article, csv, calculator] = await Promise.all([
    readFile(new URL("../public/records/separate-wall-and-floor-tile-orders/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/separate-tile-surface-order-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/tile-lines-calculator.mjs", import.meta.url), "utf8")
  ]);
  assert.match(article, /data-tile-lines-form/);
  assert.match(article, /floorArea: 46|46 sq ft/);
  assert.match(calculator, /No feasible stick count/);
  assert.match(article, /separate-tile-surface-order-example\.csv/);
  assert.match(csv, /Wall tile,41 sq ft,15%,47\.15 sq ft,9\.80 sq ft\/carton,5 cartons/);
});

test("primer scope comparison exposes coverage-driven package uncertainty", async () => {
  const result = comparePrimerScopes({ patchAreaSqFt: 48, fullAreaSqFt: 286, coverageLow: 250, coverageHigh: 400, patchPackageGal: 0.25, fullPackageGal: 1 });
  assert.equal(result.patch.gallonsAtHighCoverage.toFixed(3), "0.120");
  assert.equal(result.patch.gallonsAtLowCoverage.toFixed(3), "0.192");
  assert.deepEqual([result.patch.packagesAtHighCoverage, result.patch.packagesAtLowCoverage], [1, 1]);
  assert.equal(result.full.gallonsAtHighCoverage.toFixed(3), "0.715");
  assert.equal(result.full.gallonsAtLowCoverage.toFixed(3), "1.144");
  assert.deepEqual([result.full.packagesAtHighCoverage, result.full.packagesAtLowCoverage], [1, 2]);
  assert.throws(() => comparePrimerScopes({ patchAreaSqFt: 49, fullAreaSqFt: 48, coverageLow: 250, coverageHigh: 400, patchPackageGal: 0.25, fullPackageGal: 1 }), RangeError);

  const [article, csv] = await Promise.all([
    readFile(new URL("../public/records/compare-patch-and-full-primer-quantities/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/primer-scope-example.csv", import.meta.url), "utf8")
  ]);
  assert.match(article, /data-primer-form/);
  assert.match(article, /250–400 sq ft\/gal/);
  assert.match(article, /1 to 2 one-gallon packages/);
  assert.match(article, /Sherwin-Williams/);
  assert.match(article, /primer-scope-example\.csv/);
  assert.match(csv, /Full-surface package count across coverage range,1 to 2/);
});

test("grout threshold example reproduces the manufacturer formula and package boundary", async () => {
  const result = calculateGrout({ areaSqFt: 215, tileLengthIn: 24, tileWidthIn: 24, tileThicknessIn: 0.375, jointWidthIn: 0.1875, factor: 1.6, allowancePct: 10, packageKg: 5 });
  assert.equal(result.kgPerSqM.toFixed(6), "0.238125");
  assert.equal(result.netKg.toFixed(3), "4.756");
  assert.equal(result.plannedKg.toFixed(3), "5.232");
  assert.equal(result.packageCount, 2);
  assert.equal(calculateGrout({ areaSqFt: 215, tileLengthIn: 24, tileWidthIn: 24, tileThicknessIn: 0.375, jointWidthIn: 0.1875, factor: 1.6, allowancePct: 0, packageKg: 5 }).packageCount, 1);
  assert.throws(() => calculateGrout({ areaSqFt: 0, tileLengthIn: 24, tileWidthIn: 24, tileThicknessIn: 0.375, jointWidthIn: 0.125, factor: 1.6, allowancePct: 10, packageKg: 5 }), RangeError);

  const [article, csv, records, sitemap] = await Promise.all([
    readFile(new URL("../public/records/grout-package-threshold/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/grout-package-threshold-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.match(article, /data-grout-form/);
  assert.match(article, /0\.238125 kg\/m/);
  assert.match(article, /4\.756345326 kg/);
  assert.match(article, /5\.2319798586 kg/);
  assert.match(article, /MAPEI/);
  assert.match(article, /grout-package-threshold-example\.csv/);
  assert.match(csv, /Packages to buy,2/);
  assert.match(records, /href="\/records\/grout-package-threshold\/"/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/grout-package-threshold\/<\//);
});

test("mortar coverage endpoints expose a real whole-bag boundary without implying certainty", async () => {
  const result = estimateMortarBagRange({ areaSqFt: 270, coverageLowSqFtPerBag: 63, coverageHighSqFtPerBag: 70 });
  assert.deepEqual(result, { bagsAtHighCoverage: 4, bagsAtLowCoverage: 5, crossesWholeBagBoundary: true });
  assert.deepEqual(estimateMortarBagRange({ areaSqFt: 252, coverageLowSqFtPerBag: 63, coverageHighSqFtPerBag: 70 }), {
    bagsAtHighCoverage: 4, bagsAtLowCoverage: 4, crossesWholeBagBoundary: false
  });
  assert.throws(() => estimateMortarBagRange({ areaSqFt: 0, coverageLowSqFtPerBag: 63, coverageHighSqFtPerBag: 70 }), RangeError);
  assert.throws(() => estimateMortarBagRange({ areaSqFt: 270, coverageLowSqFtPerBag: 70, coverageHighSqFtPerBag: 63 }), RangeError);

  const [article, calculator, csv, records, sitemap] = await Promise.all([
    readFile(new URL("../public/records/thinset-mortar-bag-range/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/mortar-bag-range-calculator.mjs", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/mortar-bag-range-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.match(article, /270 sq ft/);
  assert.match(article, /270 \/ 70 = 3\.86, round up/);
  assert.match(article, /270 \/ 63 = 4\.29, round up/);
  assert.match(article, /does not choose a trowel/);
  assert.match(article, /prolite-premium-large-format-tile-mortar/);
  assert.match(article, /product-pdf\?id=1383/);
  assert.match(article, /data-mortar-range-form/);
  assert.match(calculator, /estimateMortarBagRange/);
  assert.match(article, /aria-live="polite"/);
  assert.match(csv, /,270,30,63,70,4,5,yes,/);
  assert.match(records, /href="\/records\/thinset-mortar-bag-range\/"/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/thinset-mortar-bag-range\/<\/loc><lastmod>2026-12-14<\/lastmod>/);
});

test("bathroom record preserves a fractional deduction and compares two quotes", () => {
  const result = calculateOrder(examples["tile-bath"]);
  assert.equal(result.net, 55.625);
  assert.equal(result.adjusted.toFixed(2), "62.30");
  assert.deepEqual(result.options.map(({ cartons, cost }) => [cartons, cost]), [[5, 290], [6, 300]]);
  assert.equal(calculateOrder({ ...examples["tile-bath"], allowance: 11 }).options[0].cartons, 4);
});

test("flooring price ranking changes across a carton boundary", () => {
  const project = examples["flooring-rooms"];
  assert.deepEqual(calculateOrder(project).options.map(({ cartons, cost }) => [cartons, cost]), [[9, 576], [9, 603]]);
  assert.deepEqual(calculateOrder({ ...project, allowance: 10.6 }).options.map(({ cartons, cost }) => [cartons, cost]), [[10, 640], [9, 603]]);
});

test("flooring record link reproduces the published 22.4 sq ft carton calculation", () => {
  const result = calculateOrder(examples["flooring-order-record"]);
  assert.equal(result.net, 192.5);
  assert.equal(result.adjusted.toFixed(2), "211.75");
  assert.deepEqual(result.options.map(({ cartons, purchased }) => [cartons, purchased]), [[10, 224]]);
});

test("flooring record CTA resolves to its matching worksheet fixture", async () => {
  const [record, worksheet] = await Promise.all([
    readFile(new URL("../public/records/flooring-order-record/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/tools/material-order/index.html", import.meta.url), "utf8")
  ]);
  const href = record.match(/href="\/tools\/material-order\/#([a-z-]+)">Recalculate this example<\/a>/)?.[1];
  assert.ok(href, "record must expose the labeled recalculation CTA");
  assert.match(worksheet, new RegExp(`data-example="${href}"`));
  const fixture = examples[href];
  assert.ok(fixture, `worksheet must define ${href}`);
  const result = calculateOrder(fixture);
  assert.equal(result.net, 192.5);
  assert.equal(result.adjusted.toFixed(2), "211.75");
  assert.equal(result.options[0].cartons, 10);
  assert.equal(Number((result.options[0].purchased - result.adjusted).toFixed(2)), 12.25);
  const csv = orderCsv(result);
  assert.match(csv, /"Illustrative flooring carton",22\.4,0,10,224,12\.25,0/);
});

test("purchase worksheet discloses that area arithmetic is not geometric layout validation", async () => {
  const impossibleFootprint = calculateOrder({
    zones: [
      { label: "Room", sign: 1, length: 10, width: 10 },
      { label: "Oversized deduction", sign: -1, length: 12, width: 5 }
    ],
    allowance: 0,
    products: [{ label: "Illustrative carton", coverage: 10, price: 0, reference: "Constructed boundary case" }]
  });
  assert.deepEqual([impossibleFootprint.net, impossibleFootprint.options[0].cartons], [40, 4]);

  const worksheet = await readFile(new URL("../public/tools/material-order/index.html", import.meta.url), "utf8");
  assert.match(worksheet, /does not check whether a deduction fits inside an included room/);
  assert.match(worksheet, /whether areas overlap/);
  assert.match(worksheet, /how material can be laid out or cut/);
});

test("tile record inputs reproduce the carton counts shown in its comparison", async () => {
  const record = await readFile(new URL("../public/records/tile-order-record/index.html", import.meta.url), "utf8");
  const result = calculateOrder(examples["tile-bath"]);
  assert.match(record, /55\.625 sq ft/);
  assert.match(record, /62\.30 sq ft/);
  assert.match(record, /marked ©2012 \(2\/12\)/);
  assert.match(record, /historical references for the arithmetic example/);
  assert.match(record, /href="\/tools\/material-order\/#tile-bath">Recalculate this order<\/a>/);
  assert.deepEqual(result.options.map(({ cartons, purchased, cost }) => [cartons, purchased, cost]), [
    [5, 77.45, 290],
    [6, 69.72, 300]
  ]);
});

test("paint and drywall sample CTAs load the same area assumptions as their records", async () => {
  const [paintRecord, paintTool, drywallRecord, drywallTool, app] = await Promise.all([
    readFile(new URL("../public/records/paint-room-takeoff/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/tools/paint-calculator/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/records/drywall-sheet-record/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/tools/drywall-calculator/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/app.js", import.meta.url), "utf8")
  ]);
  assert.match(paintRecord, /286 sq ft/);
  assert.match(paintRecord, /#bedroom-finish/);
  assert.match(paintTool, /name="coats"[^>]*value="2"/);
  assert.match(paintTool, /name="coverage"[^>]*value="350"/);
  assert.match(app, /paint: \["#bedroom-finish", 286\]/);
  assert.equal(Math.ceil(286 * 2 / 350), 2);

  assert.match(drywallRecord, /214 sq ft/);
  assert.match(drywallRecord, /#partition-faces/);
  assert.match(drywallTool, /name="waste"[^>]*value="10"/);
  assert.match(drywallTool, /name="sheetWidth"[^>]*value="4"/);
  assert.match(drywallTool, /name="sheetHeight"[^>]*value="8"/);
  assert.match(app, /drywall: \["#partition-faces", 214\]/);
  assert.equal(Math.ceil(214 * 1.1 / (4 * 8)), 8);
});

test("drywall guide consolidates area, stock geometry, and wall-ceiling takeoffs without counting duplicate pages", async () => {
  const [article, diagram48, diagram410, css, csv, records, sitemap, redirects, legacyStock, legacySchedule] = await Promise.all([
    readFile(new URL("../public/records/drywall-sheet-record/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/drywall-layout-4x8.svg", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/drywall-layout-4x10.svg", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/styles.css", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/drywall-stock-size-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8"),
    readFile(new URL("../public/_redirects", import.meta.url), "utf8"),
    readFile(new URL("../public/records/drywall-stock-sheet-check/index.html", import.meta.url), "utf8").catch(() => ""),
    readFile(new URL("../public/records/schedule-wall-and-ceiling-panels/index.html", import.meta.url), "utf8").catch(() => "")
  ]);
  const stockAreaSqFt = 2 * 10 * 8;
  const wallAreaSqFt = 2 * 12 * 8 + 2 * 9 * 8 - 3 * 7 - 3 * 4;
  const ceilingAreaSqFt = 12 * 9;
  assert.equal(stockAreaSqFt, 160);
  assert.equal(Math.ceil(stockAreaSqFt / 32), 5);
  assert.equal(Math.ceil(stockAreaSqFt / 40), 4);
  assert.equal(wallAreaSqFt, 303);
  assert.equal(Math.ceil(wallAreaSqFt * 1.1 / 32), 11);
  assert.equal(Math.ceil(ceilingAreaSqFt * 1.1 / 32), 4);
  assert.equal(Math.ceil(ceilingAreaSqFt * 1.1 / 48), 3);
  assert.match(article, /area-packed illustration/);
  assert.match(article, /staggering end joints in adjacent courses/);
  assert.match(article, /drywall-stock-size-example\.csv/);
  assert.match(article, /stock-size-grid/);
  assert.match(article, /Keep walls and ceilings on separate schedule lines/);
  assert.match(article, /does not determine panel placement, edge support, joint staggering, or material reuse/);
  assert.match(diagram48, /4 x 8 stock \| 5 sheets for two faces/);
  assert.match(diagram410, /4 x 10 stock \| 4 sheets for two faces/);
  assert.match(article, /drywall-layout-4x8\.svg/);
  assert.match(article, /drywall-layout-4x10\.svg/);
  assert.match(css, /\.stock-size-grid img\s*\{[^}]*width: 100%;[^}]*height: auto;/s);
  assert.match(css, /@media \(max-width: 700px\)\s*\{\s*\.stock-size-grid\s*\{\s*grid-template-columns: minmax\(0, 1fr\);/s);
  assert.match(csv, /stock-size,Both faces,10,8,160,4,8,32,5/);
  assert.match(csv, /room-schedule,Walls,NA,NA,303/);
  assert.match(csv, /room-schedule,Ceiling,12,9,108/);
  assert.match(records, /Plan drywall sheets by face and stock size/);
  assert.doesNotMatch(records, /drywall-stock-sheet-check/);
  assert.doesNotMatch(records, /schedule-wall-and-ceiling-panels/);
  assert.doesNotMatch(sitemap, /drywall-stock-sheet-check|schedule-wall-and-ceiling-panels/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/drywall-sheet-record\/<\/loc><lastmod>2026-12-14<\/lastmod>/);
  assert.match(redirects, /\/records\/drywall-stock-sheet-check\/ \/records\/drywall-sheet-record\/ 301/);
  assert.match(redirects, /\/records\/schedule-wall-and-ceiling-panels\/ \/records\/drywall-sheet-record\/ 301/);
  assert.equal(legacyStock, "");
  assert.equal(legacySchedule, "");
});

test("tile cut-layout record keeps its constructed edge-count comparison auditable", async () => {
  const [article, register, diagram, mobileDiagram, calculator, style] = await Promise.all([
    readFile(new URL("../public/records/tile-layout-cut-register/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/tile-edge-layout-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/tile-edge-layout-comparison.svg", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/tile-edge-layout-comparison-mobile.svg", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/tile-edge-layout-calculator.mjs", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/styles.css", import.meta.url), "utf8")
  ]);
  const areaSqFt = 118 * 96 / 144;
  const moduleSqFt = 24 * 24 / 144;
  const areaOnlyTilesWithTenPercent = Math.ceil(areaSqFt * 1.1 / moduleSqFt);
  const rows = Math.ceil(96 / 24);
  const fullTilesPerRow = Math.floor(118 / 24);
  const alignedCutTiles = rows * Math.ceil((118 - fullTilesPerRow * 24) / 24);
  const centeredCutTiles = rows * Math.ceil((2 * ((118 - fullTilesPerRow * 24) / 2)) / 24);
  const layoutTiles = rows * fullTilesPerRow + alignedCutTiles;

  assert.equal(areaSqFt.toFixed(2), "78.67");
  assert.equal(areaOnlyTilesWithTenPercent, 22);
  assert.equal(alignedCutTiles, 4);
  assert.equal(centeredCutTiles, 4);
  assert.equal(layoutTiles, 20);
  const defaultScreen = compareTileEdgeLayouts({ fieldWidthIn: 118, tileWidthIn: 24, repeatedRows: 4, sawKerfIn: 0.125 });
  assert.deepEqual([
    defaultScreen.fullTilesPerRow,
    defaultScreen.remainderIn,
    defaultScreen.centeredEdgeWidthIn,
    defaultScreen.centeredPairFitsOneBlank,
    defaultScreen.alignedTotalBlanks,
    defaultScreen.centeredTotalBlanks
  ], [4, 22, 11, true, 20, 20]);
  const kerfBoundary = compareTileEdgeLayouts({ fieldWidthIn: 119.9, tileWidthIn: 24, repeatedRows: 4, sawKerfIn: 0.125 });
  assert.deepEqual([kerfBoundary.centeredPairFitsOneBlank, kerfBoundary.alignedTotalBlanks, kerfBoundary.centeredTotalBlanks], [false, 20, 24]);
  const justOutsideKerfBoundary = compareTileEdgeLayouts({ fieldWidthIn: 119.8, tileWidthIn: 24, repeatedRows: 4, sawKerfIn: 0.125 });
  assert.deepEqual([justOutsideKerfBoundary.centeredPairFitsOneBlank, justOutsideKerfBoundary.centeredTotalBlanks], [false, 24]);
  const exactKerfBoundary = compareTileEdgeLayouts({ fieldWidthIn: 119.75, tileWidthIn: 24, repeatedRows: 4, sawKerfIn: 0.125 });
  assert.deepEqual([exactKerfBoundary.centeredPairFitsOneBlank, exactKerfBoundary.sourceRemainderIn, exactKerfBoundary.centeredTotalBlanks], [true, 0, 20]);
  assert.equal(defaultScreen.sourceRemainderIn, 1.75);
  const exactModule = compareTileEdgeLayouts({ fieldWidthIn: 120, tileWidthIn: 24, repeatedRows: 4, sawKerfIn: 0.125 });
  assert.deepEqual([exactModule.remainderIn, exactModule.alignedCutBlanks, exactModule.centeredCutBlanks, exactModule.alignedTotalBlanks], [0, 0, 0, 20]);
  assert.throws(() => compareTileEdgeLayouts({ fieldWidthIn: 118, tileWidthIn: 24, repeatedRows: 1.5, sawKerfIn: 0.125 }), /whole number/);
  assert.throws(() => compareTileEdgeLayouts({ fieldWidthIn: 118, tileWidthIn: 24, repeatedRows: 4, sawKerfIn: 24 }), /less than one tile width/);
  assert.throws(() => compareTileEdgeLayouts({ fieldWidthIn: 12, tileWidthIn: 24, repeatedRows: 4, sawKerfIn: 0.125 }), /at least one full tile module/);
  assert.match(article, /118 x 96 \/ 144 = 78\.67 sq ft/);
  assert.match(article, /16 full \+ 4 cut-source = 20/);
  assert.match(article, /pair of 11 in strips comes from one 24 in tile/);
  assert.match(article, /21\.64 tiles and therefore 22 whole tiles/);
  assert.match(article, /24\.05 in, so they do not fit one source tile/);
  assert.match(article, /twice the entered saw kerf fits within T/);
  assert.match(article, /Daltile floor tile instructions/);
  assert.match(article, /1\.75 x 24 in after two 0\.125 in kerfs/);
  assert.match(article, /href="\/assets\/tile-edge-layout-example\.csv" download/);
  assert.match(article, /src="\/assets\/tile-edge-layout-comparison\.svg"/);
  assert.match(article, /source media="\(max-width: 700px\)" srcset="\/assets\/tile-edge-layout-comparison-mobile\.svg"/);
  assert.match(article, /The choice turns on edge appearance, cut quality, layout constraints/);
  assert.match(article, /data-tile-edge-form/);
  assert.match(article, /one-axis source-blank estimate/);
  assert.match(article, /saw kerf/);
  assert.match(calculator, /compareTileEdgeLayouts/);
  assert.match(calculator, /replaceChildren\(\.\.\.groups\)/);
  assert.match(calculator, /Corner pieces, joints, pattern direction, breakage, reserve and cartons are not included/);
  assert.match(style, /\.tile-edge-results/);
  assert.match(style, /\.tile-edge-form \.order-fields/);
  assert.equal((article.match(/<div class="table-scroll">/g) || []).length, 3);
  assert.match(register, /Centered,Left edge cut,11,24,4,4 source tiles shared with right edge/);
  assert.match(register, /Centered,Right edge cut,11,24,4,Same 4 source tiles as left edge/);
  assert.match(register, /Saw kerf assumption \(in\)/);
  assert.match(register, /Unassigned remainder,1\.75,24,4,One remainder from each cut source tile after two 0\.125 in cuts,0\.125/);
  assert.ok(register.trim().split(/\r?\n/).every(line => line.split(",").length === 8));
  assert.match(article, /not a job-site measurement, product test, or installation instruction/);
  assert.match(diagram, /viewBox="0 0 900 410"/);
  assert.match(diagram, /118 in/);
  assert.match(diagram, /11 in/);
  assert.match(mobileDiagram, /viewBox="0 0 400 820"/);
  assert.match(mobileDiagram, /Both 11 in edge strips cut from 1 source tile per row/);
});

test("flooring transition schedule separates profile groups and matches its example CSV", async () => {
  const [article, register, recordsIndex, sitemap] = await Promise.all([
    readFile(new URL("../public/records/flooring-transition-schedule/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/flooring-transition-schedule-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  const profileACuts = 32 + 32;
  const profileBCuts = 38;
  assert.equal(profileACuts, 64);
  assert.equal(96 - profileACuts, 32);
  assert.equal(96 - profileBCuts, 58);
  assert.match(article, /102 in across unlike profiles/);
  assert.match(article, /One A-96 and one B-96/);
  assert.match(article, /href="\/assets\/flooring-transition-schedule-example\.csv" download/);
  assert.match(article, /constructed example, not a site survey/);
  assert.match(register, /T-01;T-02,Bedroom to hall; Closet opening,A,A-96,32;32,64,96,1,32,no/);
  assert.match(register, /T-03,Hall to tile,B,B-96,38,38,96,1,58,no/);
  assert.match(recordsIndex, /Schedule flooring transitions by profile and opening/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/flooring-transition-schedule\/<\/loc><lastmod>2026-12-14<\/lastmod>/);
});

test("tile closeout reserve preserves full matching pieces when considering whole-carton returns", async () => {
  const [article, register, recordsIndex, sitemap, calculatorSource] = await Promise.all([
    readFile(new URL("../public/records/tile-batch-spares/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/tile-batch-spares-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8"),
    import("../public/assets/tile-batch-spares.mjs")
  ]);
  const example = calculatorSource.planTileSpareReturns({ unopenedCartons: 2, tilesPerCarton: 10, looseFullTiles: 3, minimumReserveTiles: 4, returnAllowed: true });
  assert.equal(example.totalMatchingFullTiles, 23);
  assert.equal(example.maxReturnableCartons, 1);
  assert.equal(example.retainedFullTiles, 13);
  assert.equal(example.bufferAboveReserve, 9);
  const largerReserve = calculatorSource.planTileSpareReturns({ unopenedCartons: 2, tilesPerCarton: 10, looseFullTiles: 3, minimumReserveTiles: 14, returnAllowed: true });
  assert.equal(largerReserve.maxReturnableCartons, 0);
  const termsDoNotAllowReturn = calculatorSource.planTileSpareReturns({ unopenedCartons: 2, tilesPerCarton: 10, looseFullTiles: 3, minimumReserveTiles: 4, returnAllowed: false });
  assert.equal(termsDoNotAllowReturn.maxReturnableCartons, 0);
  const belowReserve = calculatorSource.planTileSpareReturns({ unopenedCartons: 0, tilesPerCarton: 10, looseFullTiles: 2, minimumReserveTiles: 3, returnAllowed: true });
  assert.equal(belowReserve.reserveShortfall, 1);
  const economics = calculatorSource.compareTileReturnEconomics({ cartonCredit: 100, restockingPercent: 15, fixedFees: 10, returnFreight: 0, replacementCost: 145 });
  assert.deepEqual(economics, { restockingFee: 15, netReturnAmount: 75, replacementPremium: 70 });
  assert.deepEqual(calculatorSource.compareTileReturnEconomics({ cartonCredit: 100, restockingPercent: 0, fixedFees: 0, returnFreight: 110, replacementCost: 0 }), { restockingFee: 0, netReturnAmount: -10, replacementPremium: 10 });
  assert.throws(() => calculatorSource.compareTileReturnEconomics({ cartonCredit: 100, restockingPercent: 101, fixedFees: 0, returnFreight: 0, replacementCost: 100 }), RangeError);
  assert.throws(() => calculatorSource.compareTileReturnEconomics({ cartonCredit: 100, restockingPercent: 10, fixedFees: -1, returnFreight: 0, replacementCost: 100 }), RangeError);
  assert.throws(() => calculatorSource.planTileSpareReturns({ unopenedCartons: -1, tilesPerCarton: 10, looseFullTiles: 3, minimumReserveTiles: 4, returnAllowed: true }), /whole-piece counts/);
  assert.match(article, /square-foot surplus is not the same as a repair reserve/i);
  assert.match(article, /Offcuts are excluded/);
  assert.match(article, /data-tile-spare-form/);
  assert.match(article, /data-tile-economics-form/);
  assert.match(article, /Net credit is \$75; the later quote is \$70 higher/);
  assert.match(article, /RAKO technical catalogue/);
  assert.match(article, /The Tile Shop's published policy/);
  assert.match(article, /This count calculation does not evaluate refund deductions/);
  assert.match(article, /Photograph and file the full carton label/);
  assert.match(article, /href="\/assets\/tile-batch-spares-example\.csv" download/);
  assert.match(register, /constructed_example,2,10,3,4,true,23,1,13,9,100,15,10,0,145,75,70/);
  assert.match(recordsIndex, /Choose a tile repair reserve before returning cartons/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/tile-batch-spares\/<\/loc><lastmod>2026-12-14<\/lastmod>/);
});

test("carton quote comparison rounds each supplier to whole boxes and excludes unavailable quotes", async () => {
  const input = {
    requiredArea: 124,
    quoteA: { coveragePerCarton: 19.5, cartonPrice: 48.5, availableCartons: 7, transportCost: 0, checkoutFees: 0 },
    quoteB: { coveragePerCarton: 21, cartonPrice: 55, availableCartons: 6, transportCost: 29, checkoutFees: 0 }
  };
  const result = compareCartonQuotes(input);
  assert.equal(result.status, "SUPPLIER A HAS THE LOWER ENTERED TOTAL");
  assert.deepEqual(result.quotes.map(({ cartonCount, purchasedArea, excessArea, materialSubtotal, total, feasible }) => [cartonCount, purchasedArea, excessArea, materialSubtotal, total, feasible]), [
    [7, 136.5, 12.5, 339.5, 339.5, true],
    [6, 126, 2, 330, 359, true]
  ]);
  const supplierBOnly = compareCartonQuotes({ ...input, quoteA: { ...input.quoteA, availableCartons: 6 } });
  assert.equal(supplierBOnly.status, "ONLY SUPPLIER B MEETS THE ENTERED STOCK LIMIT");
  assert.equal(supplierBOnly.quotes[0].shortageArea, 7);
  const noneAvailable = compareCartonQuotes({ ...input, quoteA: { ...input.quoteA, availableCartons: 6 }, quoteB: { ...input.quoteB, availableCartons: 5 } });
  assert.equal(noneAvailable.status, "NO FEASIBLE QUOTE AT CONFIRMED STOCK");
  const tie = compareCartonQuotes({ ...input, quoteB: { ...input.quoteB, transportCost: 9.5 } });
  assert.equal(tie.status, "FEASIBLE QUOTES TIE ON ENTERED COSTS");
  assert.throws(() => compareCartonQuotes({ ...input, requiredArea: 0 }), RangeError);
  assert.throws(() => compareCartonQuotes({ ...input, quoteA: { ...input.quoteA, coveragePerCarton: 0 } }), RangeError);
  assert.throws(() => compareCartonQuotes({ ...input, quoteB: { ...input.quoteB, availableCartons: 5.5 } }), RangeError);

  const [article, csv, records, sitemap, styles] = await Promise.all([
    readFile(new URL("../public/records/carton-quote-check/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/carton-quote-check-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/styles.css", import.meta.url), "utf8")
  ]);
  assert.match(article, /approved net coverage/);
  assert.match(article, /data-carton-quote-form/);
  assert.match(article, /Do not subtract a possible future refund/);
  assert.match(article, /carton-quote-check-example\.csv/);
  assert.match(article, /tile-batch-spares/);
  assert.match(csv, /constructed_example,124,A,19\.5,48\.50,7,0,0,7,136\.5,12\.5,339\.50,339\.50,feasible,SUPPLIER_A_LOWER/);
  assert.match(csv, /constructed_example,124,B,21,55\.00,6,29,0,6,126,2,330\.00,359\.00,feasible,SUPPLIER_A_LOWER/);
  assert.equal(new Set(csv.trim().split("\n").map((row) => row.split(",").length)).size, 1);
  assert.match(records, /href="\/records\/carton-quote-check\/"/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/carton-quote-check\/<\/loc><lastmod>2026-12-14<\/lastmod>/);
  assert.match(styles, /\.quote-options\s*\{[\s\S]*grid-template-columns: 1fr/);
});

test("delivery reconciliation separates shipment count from matching usable coverage", async () => {
  const [article, register, recordsIndex, sitemap, calculatorSource, styles] = await Promise.all([
    readFile(new URL("../public/records/reconcile-material-delivery/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/material-delivery-reconciliation-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8"),
    import("../public/assets/delivery-reconciliation.mjs"),
    readFile(new URL("../public/assets/styles.css", import.meta.url), "utf8")
  ]);
  const orderedCoverage = 5 * 15.49;
  const confirmedCoverage = 4 * 15.49;
  const target = 62.30;
  assert.equal(orderedCoverage.toFixed(2), "77.45");
  assert.equal(confirmedCoverage.toFixed(2), "61.96");
  assert.equal((target - confirmedCoverage).toFixed(2), "0.34");
  assert.equal((orderedCoverage - target).toFixed(2), "15.15");
  assert.match(article, /Delivery record/);
  assert.match(article, /Physical count/);
  assert.match(article, /Matching and usable confirmed/);
  assert.match(article, /not yet a missing-delivery finding/);
  assert.match(article, /confirmed coverage = matching, condition-checked cartons x verified label coverage/);
  assert.match(article, /href="\/assets\/material-delivery-reconciliation-example\.csv" download/);
  assert.match(article, /data-delivery-check-form/);
  assert.match(article, /src="\/assets\/delivery-reconciliation\.mjs"/);
  assert.match(styles, /\.calculator\[data-delivery-check-form\]\s*\{\s*grid-template-columns:\s*minmax\(0,\s*1fr\)/);
  assert.equal(calculatorSource.reconcileDelivery({ orderedCartons: 5, reportedCartons: 5, physicalCartons: 5, matchingUsableCartons: 4, coveragePerCarton: 15.49, planningTarget: 62.3 }).status, "HOLD EXCEPTION");
  const resolved = calculatorSource.reconcileDelivery({ orderedCartons: 5, reportedCartons: 5, physicalCartons: 5, matchingUsableCartons: 5, coveragePerCarton: 15.49, planningTarget: 62.3 });
  assert.equal(resolved.status, "COUNTS MATCH; AREA CHECK COVERED");
  assert.equal(resolved.confirmedCoverage.toFixed(2), "77.45");
  const countMismatch = calculatorSource.reconcileDelivery({ orderedCartons: 6, reportedCartons: 5, physicalCartons: 5, matchingUsableCartons: 5, coveragePerCarton: 15.49, planningTarget: 62.3 });
  assert.equal(countMismatch.status, "RECONCILE COUNTS");
  assert.throws(() => calculatorSource.reconcileDelivery({ orderedCartons: 5, reportedCartons: 5, physicalCartons: 4, matchingUsableCartons: 5, coveragePerCarton: 15.49, planningTarget: 62.3 }), /matching usable cartons cannot exceed/);
  assert.throws(() => calculatorSource.reconcileDelivery({ orderedCartons: 5.5, reportedCartons: 5, physicalCartons: 5, matchingUsableCartons: 5, coveragePerCarton: 15.49, planningTarget: 62.3 }), /whole-carton counts/);
  assert.match(register, /EXAMPLE-01,Constructed tile line,5,5,5,4,15\.49,77\.45,61\.96,62\.30,0\.34,Open/);
  assert.match(recordsIndex, /Reconcile a material delivery before using the takeoff/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/reconcile-material-delivery\/<\/loc><lastmod>2026-12-14<\/lastmod>/);
});

test("flooring scope revisions preserve baseline and recalculate carton boundaries", async () => {
  const [article, register, recordsIndex, sitemap] = await Promise.all([
    readFile(new URL("../public/records/flooring-scope-change-check/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/flooring-scope-change-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  const coverage = 22.4;
  const baselineAdjusted = 192.5 * 1.1;
  const addedAdjusted = (192.5 + 16) * 1.1;
  const removedAdjusted = (192.5 - 6) * 1.1;
  assert.equal(baselineAdjusted.toFixed(2), "211.75");
  assert.equal(Math.ceil(baselineAdjusted / coverage), 10);
  assert.equal(addedAdjusted.toFixed(2), "229.35");
  assert.equal(Math.ceil(addedAdjusted / coverage), 11);
  assert.equal(removedAdjusted.toFixed(2), "205.15");
  assert.equal(Math.ceil(removedAdjusted / coverage), 10);
  assert.match(article, /Keep the original estimate and order quantity as a separate version/);
  assert.match(article, /ceiling\(229\.35 \/ 22\.40\) = 11 cartons/);
  assert.match(article, /area changed, but the carton count did not/);
  assert.match(article, /href="\/assets\/flooring-scope-change-example\.csv" download/);
  assert.match(register, /V2,add,16,208\.50,10,229\.35,22\.40,11,246\.40,1/);
  assert.match(register, /V3,remove,-6,186\.50,10,205\.15,22\.40,10,224\.00,0/);
  assert.match(recordsIndex, /Recalculate a flooring order after the scope changes/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/flooring-scope-change-check\/<\/loc><lastmod>2026-12-14<\/lastmod>/);
});

test("baseboard record reconciles measured wall runs with stock cut maps", async () => {
  const [article, register, recordsIndex, sitemap] = await Promise.all([
    readFile(new URL("../public/records/baseboard-run-cut-plan/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/baseboard-run-cut-plan-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  const perimeter = 2 * (12 + 10);
  const finishedRuns = 12 + (12 - 5) + 10 + ((10 - 3) / 2) * 2;
  assert.equal(perimeter, 44);
  assert.equal(finishedRuns, 36);
  assert.equal(Math.ceil(finishedRuns * 1.1 / 12), 4);
  assert.equal(Math.ceil(finishedRuns * 1.1 / 16), 3);
  assert.match(article, /2 x \(12 \+ 10\) = 44 linear ft/);
  assert.match(article, /12 ft, 7 ft, 10 ft, 3\.5 ft, and 3\.5 ft: 36 linear ft/);
  assert.match(article, /leaves 2 ft, 1\.5 ft, and 8\.5 ft unassigned/);
  assert.match(article, /12 \+ 3\.5 \| 10 \+ 3\.5 \| 7/);
  assert.match(article, /href="\/assets\/baseboard-run-cut-plan-example\.csv" download/);
  assert.match(register, /stock-plan,12 ft sticks,"12 \| 10 \| 7 \+ 3\.5 \| 3\.5",,12,4,48/);
  assert.match(register, /stock-plan,16 ft sticks,"12 \+ 3\.5 \| 10 \+ 3\.5 \| 7",,16,3,48/);
  assert.match(recordsIndex, /Plan baseboard stock from measured wall runs/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/baseboard-run-cut-plan\/<\/loc><lastmod>2026-12-14<\/lastmod>/);
});

test("plank direction screen compares balanced boundaries without claiming a seam plan", async () => {
  const [article, calculator, register, recordsIndex, sitemap] = await Promise.all([
    readFile(new URL("../public/records/check-plank-direction-before-quoting/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/plank-direction-calculator.mjs", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/plank-direction-screen-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  const example = comparePlankDirections({ roomLongIn: 204.7, roomShortIn: 161.4, plankLengthIn: 54.3, plankWidthIn: 7.5 });
  assert.deepEqual([
    example.longDirection.rowCount,
    example.longDirection.piecesPerRow,
    example.longDirection.balancedEdgeRowWidthIn,
    example.longDirection.balancedEndPieceLengthIn,
    example.longDirection.roughBlankCount,
    example.longDirection.areaLowerBoundPlanks
  ], [22, 4, 5.7, 48.05, 88, 82]);
  assert.deepEqual([
    example.shortDirection.rowCount,
    example.shortDirection.piecesPerRow,
    example.shortDirection.balancedEdgeRowWidthIn,
    example.shortDirection.balancedEndPieceLengthIn,
    example.shortDirection.roughBlankCount,
    example.shortDirection.areaLowerBoundPlanks
  ], [28, 3, 4.85, 53.55, 84, 82]);
  assert.equal(example.longDirection.adjacentRowJointOffsetChecked, false);
  assert.equal(example.shortDirection.adjacentRowJointOffsetChecked, false);
  assert.equal(calculatePlankOrientation({ runLengthIn: 6, crossWidthIn: 100, plankLengthIn: 54.3, plankWidthIn: 7.5, minEndLengthIn: 7.87 }).endPiecesPass, false);
  assert.equal(calculatePlankOrientation({ runLengthIn: 120, crossWidthIn: 3, plankLengthIn: 54.3, plankWidthIn: 7.5, minEdgeWidthIn: 3.5 }).edgeRowsPass, false);
  assert.throws(() => comparePlankDirections({ roomLongIn: 0, roomShortIn: 100, plankLengthIn: 54.3, plankWidthIn: 7.5 }), /positive/);
  assert.throws(() => comparePlankDirections({ roomLongIn: 100, roomShortIn: 80, plankLengthIn: 5, plankWidthIn: 7.5 }), /at least as large/);
  assert.match(article, /version 07\.2026/);
  assert.match(article, /end joints in adjacent rows should be at least 300 mm apart/);
  assert.match(article, /does not check the 11\.81 in joint offset/);
  assert.match(article, /does not reuse offcuts across rows/);
  assert.match(article, /data-plank-direction-form/);
  assert.match(calculator, /comparePlankDirections/);
  assert.match(calculator, /plank-direction-results/);
  assert.match(calculator, /plank-direction-result__metrics/);
  assert.match(calculator, /Adjacent-row joint offset is not checked/);
  assert.match(calculator, /Rough blanks, no offcut reuse/);
  assert.match(calculator, /replaceChildren\(container\)/);
  assert.match(register, /planks_along_short_room_dimension,161\.4,204\.7,54\.3,7\.5,28,3,4\.85,53\.55,84,82,2,pass,not_checked/);
  const csvColumnCount = line => {
    let quoted = false;
    let columns = 1;
    for (let index = 0; index < line.length; index++) {
      if (line[index] === '"' && quoted && line[index + 1] === '"') index++;
      else if (line[index] === '"') quoted = !quoted;
      else if (line[index] === "," && !quoted) columns++;
    }
    return columns;
  };
  assert.ok(register.trim().split(/\r?\n/).every(line => csvColumnCount(line) === 16));
  assert.match(recordsIndex, /Compare plank directions with product-specific boundary checks/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/check-plank-direction-before-quoting\/<\/loc><lastmod>2026-12-14<\/lastmod>/);
});

test("plank joint sequence checks adjacent-row offsets, cut limits, and auditable rough blanks", async () => {
  const example = checkPlankJointSequence({ runLengthIn: 192, plankLengthIn: 48, minimumCutIn: 8, minimumStaggerIn: 11.81, startLengthsIn: [24, 36, 24, 36] });
  assert.equal(example.pass, true);
  assert.equal(example.totalRoughBlanks, 20);
  assert.equal(example.rows[0].endLengthIn, 24);
  assert.equal(example.rows[1].endLengthIn, 12);
  assert.equal(example.comparisons[0].nearestJointDistanceIn, 12);
  assert.equal(checkPlankJointSequence({ runLengthIn: 192, plankLengthIn: 48, minimumCutIn: 8, minimumStaggerIn: 11.81, startLengthsIn: [24, 30] }).staggerPass, false);
  assert.equal(checkPlankJointSequence({ runLengthIn: 192, plankLengthIn: 48, minimumCutIn: 8, minimumStaggerIn: 11.82, startLengthsIn: [24, 35.82] }).staggerPass, true);
  assert.equal(checkPlankJointSequence({ runLengthIn: 192, plankLengthIn: 48, minimumCutIn: 8, minimumStaggerIn: 11.82, startLengthsIn: [24, 35.819] }).staggerPass, false);
  assert.equal(checkPlankJointSequence({ runLengthIn: 192, plankLengthIn: 48, minimumCutIn: 8, minimumStaggerIn: 11.81, startLengthsIn: [24, 36] }).rows[1].cutPiecesPass, true);
  assert.throws(() => checkPlankJointSequence({ runLengthIn: 192, plankLengthIn: 48, minimumCutIn: 8, minimumStaggerIn: 11.81, startLengthsIn: [24, 0] }), RangeError);
  assert.throws(() => checkPlankJointSequence({ runLengthIn: 192, plankLengthIn: 48, minimumCutIn: 8, minimumStaggerIn: 11.81, startLengthsIn: Array(41).fill(24) }), RangeError);
  const csv = plankJointSequenceCsv(example);
  assert.equal(csv.trim().split("\r\n").length, 5);
  assert.match(csv, /"2","192","48","36","3","12","12","pass","pass","5"/);
  const article = await readFile(new URL("../public/records/check-plank-joint-sequence/index.html", import.meta.url), "utf8");
  const recordsIndex = await readFile(new URL("../public/records/index.html", import.meta.url), "utf8");
  const sitemap = await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8");
  const styles = await readFile(new URL("../public/assets/styles.css", import.meta.url), "utf8");
  assert.match(article, /version 07\.2026/);
  assert.match(article, /11\.82 inches/);
  assert.match(article, /does not generate an installation-ready plan/);
  assert.match(article, /data-joint-sequence-form/);
  assert.match(recordsIndex, /check-plank-joint-sequence/);
  assert.match(styles, /\.joint-sequence-layout[\s\S]*?min-width: 0;/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/check-plank-joint-sequence\/<\/loc><lastmod>2026-12-15<\/lastmod>/);
});

test("exact boundaries do not add a carton because of floating-point error", () => {
  const zones = [{ label: "Room", sign: 1, length: 16, width: 11 }];
  const project = { zones, allowance: 10, products: [{ label: "Sample", coverage: 24.2, price: 1, reference: "" }] };
  assert.equal(calculateOrder(project).options[0].cartons, 8);
  project.products[0].coverage = 24.18;
  assert.equal(calculateOrder(project).options[0].cartons, 9);
});

test("the worksheet rejects a zero net area, a missing dimension and invalid coverage", () => {
  const project = structuredClone(examples["tile-bath"]);
  assert.throws(() => calculateOrder({ ...project, zones: project.zones.slice(1) }), /greater than zero/);
  assert.throws(() => calculateOrder({ ...project, zones: [{ ...project.zones[0], length: undefined }] }), /area 1/);
  project.products[0].coverage = 0;
  assert.throws(() => calculateOrder(project), /product 1/);
});

test("CSV carries the source, original dimensions and sanitized user-entered text", () => {
  const project = structuredClone(examples["tile-bath"]);
  project.zones[0].label = '=HYPERLINK("example")';
  const csv = orderCsv(calculateOrder(project));
  assert.match(csv, /"'=HYPERLINK\(""example""\)","Include",7\.5,8,60/);
  assert.match(csv, /"Fixed vanity","Deduct",2\.5,1\.75,-4\.375/);
  assert.match(csv, /"Area including layout allowance \(sq ft\)",62\.3\r\n/);
  assert.match(csv, /digitalassets\.daltile\.com/);
});

test("post-hole bag estimate subtracts post displacement before whole-bag rounding", async () => {
  const result = estimatePostHoleConcrete({
    holeCount: 6, holeDiameterIn: 12, fillDepthIn: 30,
    postShape: "square", postSizeIn: 4, bagYieldFt3: 0.6
  });
  assert.equal(result.holeVolumePerFt3.toFixed(6), "1.963495");
  assert.equal(result.postVolumePerFt3.toFixed(6), "0.277778");
  assert.equal(result.netVolumeFt3.toFixed(6), "10.114306");
  assert.equal(result.bags, 17);
  assert.equal(result.nominalSurplusFt3.toFixed(6), "0.085694");

  const exactTwoBagYield = estimatePostHoleConcrete({ holeCount: 1, holeDiameterIn: 12, fillDepthIn: 24, postShape: "none", postSizeIn: 0, bagYieldFt3: (Math.PI * 0.5 ** 2 * 2) / 2 });
  assert.equal(exactTwoBagYield.bags, 2);
  const barelyOverTwoBagYield = estimatePostHoleConcrete({ holeCount: 1, holeDiameterIn: 12, fillDepthIn: 24, postShape: "none", postSizeIn: 0, bagYieldFt3: (Math.PI * 0.5 ** 2 * 2) / (2 + 5e-13) });
  assert.equal(barelyOverTwoBagYield.bags, 3);
  const tinyPositivePostHole = estimatePostHoleConcrete({ holeCount: 1, holeDiameterIn: 0.01, fillDepthIn: 0.01, postShape: "none", postSizeIn: 0, bagYieldFt3: 1e308 });
  assert.equal(tinyPositivePostHole.bags, 1);
  assert.throws(() => estimatePostHoleConcrete({ holeCount: 1, holeDiameterIn: 1e-200, fillDepthIn: 1e-200, postShape: "none", postSizeIn: 0, bagYieldFt3: 0.6 }), /Hole diameter must be at least 0.01/);
  assert.throws(() => estimatePostHoleConcrete({ holeCount: 1, holeDiameterIn: 12, fillDepthIn: 30, postShape: "square", postSizeIn: 1e-200, bagYieldFt3: 0.6 }), /Post size must be at least 0.001/);
  assert.throws(() => estimatePostHoleConcrete({ holeCount: 1, holeDiameterIn: 12, fillDepthIn: 30, postShape: "none", postSizeIn: 0, bagYieldFt3: 1e-200 }), /Bag yield must be at least 0.001/);

  const roundPost = estimatePostHoleConcrete({ holeCount: 1, holeDiameterIn: 12, fillDepthIn: 30, postShape: "round", postSizeIn: 4, bagYieldFt3: 0.6 });
  const noPost = estimatePostHoleConcrete({ holeCount: 1, holeDiameterIn: 12, fillDepthIn: 30, postShape: "none", postSizeIn: 0, bagYieldFt3: 0.6 });
  assert.ok(roundPost.netVolumeFt3 > result.netVolumePerFt3);
  assert.equal(noPost.postVolumePerFt3, 0);
  assert.equal(estimatePostHoleConcrete({ holeCount: 1, holeDiameterIn: 12, fillDepthIn: 24, postShape: "none", postSizeIn: 0, bagYieldFt3: 0.6 }).bags, 3);
});

test("post-hole estimator rejects impossible geometry and CSV reproduces the example", async () => {
  const [article, calculator, example, index, sitemap] = await Promise.all([
    readFile(new URL("../public/records/estimate-post-hole-concrete-bags/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/post-hole-concrete-calculator.mjs", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/post-hole-concrete-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.throws(() => estimatePostHoleConcrete({ holeCount: 0, holeDiameterIn: 12, fillDepthIn: 30, postShape: "square", postSizeIn: 4, bagYieldFt3: 0.6 }), /greater than zero/);
  assert.throws(() => estimatePostHoleConcrete({ holeCount: 1, holeDiameterIn: 5, fillDepthIn: 30, postShape: "round", postSizeIn: 5, bagYieldFt3: 0.6 }), /smaller than hole/);
  assert.throws(() => estimatePostHoleConcrete({ holeCount: 1, holeDiameterIn: 5, fillDepthIn: 30, postShape: "square", postSizeIn: 4, bagYieldFt3: 0.6 }), /corners must fit/);
  assert.throws(() => estimatePostHoleConcrete({ holeCount: 1, holeDiameterIn: 12, fillDepthIn: 30, postShape: "none", postSizeIn: 4, bagYieldFt3: 0.6 }), /must be zero/);
  assert.throws(() => estimatePostHoleConcrete({ holeCount: Number.MAX_SAFE_INTEGER + 1, holeDiameterIn: 12, fillDepthIn: 30, postShape: "none", postSizeIn: 0, bagYieldFt3: 0.6 }), /safe whole number/);
  assert.match(article, /not a footing design/);
  assert.match(article, /data-post-hole-form/);
  assert.match(article, /0\.60 cu ft/);
  assert.match(article, /fixed post\/hole pairs: 2\/6, 3\/9, 4\/12 and 6\/18 inches/);
  assert.match(article, /not a benchmark against it/);
  assert.match(article, /different product from the Fast-Setting Concrete/);
  assert.match(calculator, /estimatePostHoleConcrete/);
  assert.match(calculator, /if \(values\.postShape === "none"\) values\.postSizeIn = "0"/);
  assert.match(calculator, /form\.checkValidity\(\)/);
  assert.match(calculator, /URL\.revokeObjectURL\(csvObjectUrl\)/);
  assert.match(example, /"net_concrete_total","10\.114306","cu ft"/);
  assert.match(example, /"whole_bags","17","bags"/);
  assert.match(example, /"gross_volume_formula"/);
  assert.match(example, /"post_displacement_formula"/);
  assert.match(example, /"bag_count_rule"/);
  assert.match(article, /Totals use unrounded per-hole values/);
  const csv = postHoleCsv(estimatePostHoleConcrete({ holeCount: 6, holeDiameterIn: 12, fillDepthIn: 30, postShape: "square", postSizeIn: 4, bagYieldFt3: 0.6 }));
  assert.equal(csv.replaceAll("\r\n", "\n"), example.replaceAll("\r\n", "\n"));
  assert.match(index, /estimate-post-hole-concrete-bags/);
  assert.match(sitemap, /estimate-post-hole-concrete-bags\/<\/loc>/);
});

test("solid stair concrete volume sums each stepped layer and rounds package quantity", async () => {
  const result = estimateSolidStairConcrete({ stepCount: 5, riseIn: 7.25, treadRunIn: 10, widthIn: 48, bagYieldFt3: 0.45 });
  assert.equal(result.accumulatedStepHeights, 15);
  assert.equal(result.volumeIn3, 52200);
  assert.equal(result.crossSectionAreaIn2, 1087.5);
  assert.equal(result.volumeFt3.toFixed(6), "30.208333");
  assert.equal(result.bags, 68);
  assert.equal(result.nominalSurplusFt3.toFixed(6), "0.391667");

  const exactBagBoundary = estimateSolidStairConcrete({ stepCount: 5, riseIn: 7.25, treadRunIn: 10, widthIn: 48, bagYieldFt3: result.volumeFt3 / 3 });
  const overBagBoundary = estimateSolidStairConcrete({ stepCount: 5, riseIn: 7.25, treadRunIn: 10, widthIn: 48, bagYieldFt3: result.volumeFt3 / (3 + 5e-13) });
  assert.equal(exactBagBoundary.bags, 3);
  assert.equal(overBagBoundary.bags, 4);
  const tinyPositiveStepRun = estimateSolidStairConcrete({ stepCount: 1, riseIn: 0.001, treadRunIn: 0.001, widthIn: 0.001, bagYieldFt3: 1e9 });
  assert.equal(tinyPositiveStepRun.bags, 1);
});

test("solid stair calculator rejects unsafe dimensions and publishes a self-contained example", async () => {
  const result = estimateSolidStairConcrete({ stepCount: 5, riseIn: 7.25, treadRunIn: 10, widthIn: 48, bagYieldFt3: 0.45 });
  const [article, calculator, example, index, sitemap] = await Promise.all([
    readFile(new URL("../public/records/estimate-solid-stair-concrete/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/solid-stair-concrete-calculator.mjs", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/solid-stair-concrete-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.throws(() => estimateSolidStairConcrete({ stepCount: 1.5, riseIn: 7.25, treadRunIn: 10, widthIn: 48, bagYieldFt3: 0.45 }), /safe whole number/);
  assert.throws(() => estimateSolidStairConcrete({ stepCount: 5, riseIn: 0, treadRunIn: 10, widthIn: 48, bagYieldFt3: 0.45 }), /Rise/);
  assert.throws(() => estimateSolidStairConcrete({ stepCount: 1, riseIn: 1e-200, treadRunIn: 1e-200, widthIn: 1e-200, bagYieldFt3: 0.45 }), /Rise must be at least 0.001/);
  assert.match(article, /not a stair design/);
  assert.match(article, /60 lb QUIKRETE Concrete Mix No\. 1101-60 bag/);
  assert.match(article, /does not represent a thin stair slab/);
  assert.match(calculator, /estimateSolidStairConcrete/);
  assert.match(calculator, /form\.checkValidity\(\)/);
  assert.match(example, /"cross_section_formula"/);
  assert.match(example, /"volume_formula"/);
  assert.match(example, /"cross_section_area","1087\.500","sq in"/);
  assert.match(example, /"total_volume_cu_in","52200\.000","cu in"/);
  assert.match(example, /"total_concrete_volume","30\.208333","cu ft"/);
  assert.match(example, /"whole_bags","68","bags"/);
  assert.equal(solidStairConcreteCsv(result).replaceAll("\r\n", "\n"), example.replaceAll("\r\n", "\n"));
  assert.match(index, /estimate-solid-stair-concrete/);
  assert.match(sitemap, /estimate-solid-stair-concrete\/<\/loc>/);
});

test("self-leveler zones add separate area-depth volumes before rounding bags", async () => {
  const result = estimateLevelerVolume({ zones: [{ label: "Zone 1", areaFt2: 120, thicknessIn: 0.25 }, { label: "Zone 2", areaFt2: 80, thicknessIn: 0.375 }], coverageBasis: { areaSqFt: 25, thicknessIn: 0.25 } });
  assert.equal(result.zones[0].volumeFt3, 2.5);
  assert.equal(result.zones[1].volumeFt3, 2.5);
  assert.equal(result.volumeFt3, 5);
  assert.equal(result.bags, 10);
  assert.equal(result.nominalSurplusFt3.toFixed(6), "0.208333");
  assert.throws(() => estimateLevelerVolume({ zones: [{ areaFt2: 0, thicknessIn: 0.25 }], bagYieldFt3: 0.5 }), /Zone 1/);
  assert.throws(() => estimateLevelerVolume({ zones: [], bagYieldFt3: 0.5 }), /at least one zone/);
  const [article, csv, index, sitemap] = await Promise.all([
    readFile(new URL("../public/records/estimate-self-leveler-by-zone/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/leveler-zone-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.equal(levelerVolumeCsv(result).replaceAll("\r\n", "\n"), csv.replaceAll("\r\n", "\n"));
  assert.match(article, /surface texture/);
  assert.match(article, /does not determine floor flatness/);
  assert.match(index, /estimate-self-leveler-by-zone/);
  assert.match(sitemap, /estimate-self-leveler-by-zone\/<\/loc>/);
});

test("siding carton audit subtracts profile overlap before comparing whole-carton thresholds", async () => {
  const result = auditSidingCarton({ wallAreaFt2: 347.8, panelLengthIn: 150, exposureIn: 7, overlapIn: 1.25, piecesPerCarton: 24, statedCoverageFt2: 174 });
  assert.equal(result.effectiveRunIn, 3571.25);
  assert.ok(Math.abs(result.geometryCoverageFt2 - 173.6024305556) < 1e-9);
  assert.equal(result.statedCartons, 2);
  assert.equal(result.geometryCartons, 3);
  assert.equal(result.cartonsDiffer, true);
  assert.throws(() => auditSidingCarton({ wallAreaFt2: 100, panelLengthIn: 150, exposureIn: 7, overlapIn: 150, piecesPerCarton: 24, statedCoverageFt2: 174 }), /less than panel length/);
  assert.throws(() => auditSidingCarton({ wallAreaFt2: 100, panelLengthIn: 150, exposureIn: 7, overlapIn: 1, piecesPerCarton: 2.5, statedCoverageFt2: 174 }), /whole number/);
  const [article, csv, index, sitemap] = await Promise.all([
    readFile(new URL("../public/records/check-vinyl-siding-carton-coverage/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/siding-carton-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.equal(sidingCartonCsv(result).replaceAll("\r\n", "\n"), csv.replaceAll("\r\n", "\n"));
  assert.match(article, /not a universal overlap rule/);
  assert.match(article, /threshold sensitivity/);
  assert.match(index, /check-vinyl-siding-carton-coverage/);
  assert.match(sitemap, /check-vinyl-siding-carton-coverage\/<\/loc>/);
});

test("roof plane takeoff converts projected rectangles with pitch and preserves the example CSV", async () => {
  const result = calculateRoofPlaneArea([{ label: "Plane 1", ridgeLengthFt: 50, horizontalRunFt: 18, pitchRiseIn: 6 }, { label: "Plane 2", ridgeLengthFt: 50, horizontalRunFt: 18, pitchRiseIn: 6 }]);
  assert.equal(result.projectedTotalFt2, 1800);
  assert.equal(result.planes[0].slopeFactor, Math.sqrt(1.25));
  assert.ok(Math.abs(result.slopedTotalFt2 - 2012.4611797498) < 1e-8);
  assert.throws(() => calculateRoofPlaneArea([{ ridgeLengthFt: 50, horizontalRunFt: 18, pitchRiseIn: -1 }]), /nonnegative pitch/);
  const [article, csv, index, sitemap] = await Promise.all([
    readFile(new URL("../public/records/convert-roof-projection-to-surface-area/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/roof-plane-area-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.equal(roofPlaneCsv(result).replaceAll("\r\n", "\n"), csv.replaceAll("\r\n", "\n"));
  assert.match(article, /include relevant eave overhang/);
  assert.match(article, /For dormers, hips, valleys/);
  assert.match(index, /convert-roof-projection-to-surface-area/);
  assert.match(sitemap, /convert-roof-projection-to-surface-area\/<\/loc>/);
});

test("batt package counts round independently by product line and retain line-specific leftovers", async () => {
  const result = calculateBattPacks([
    { sku: "R-13 / nominal 15 in cavity group", piecesNeeded: 29, piecesPerPack: 12 },
    { sku: "R-19 / nominal 23 in cavity group", piecesNeeded: 18, piecesPerPack: 8 },
    { sku: "R-30 / nominal 16 in cavity group", piecesNeeded: 6, piecesPerPack: 5 }
  ]);
  assert.deepEqual(result.lines.map(({ packs, piecesPurchased, leftover }) => ({ packs, piecesPurchased, leftover })), [
    { packs: 3, piecesPurchased: 36, leftover: 7 },
    { packs: 3, piecesPurchased: 24, leftover: 6 },
    { packs: 2, piecesPurchased: 10, leftover: 4 }
  ]);
  assert.deepEqual(result.totals, { piecesNeeded: 53, packs: 8, piecesPurchased: 70, leftover: 17 });
  const fourthLine = calculateBattPacks([...result.lines.map(({ sku, piecesNeeded, piecesPerPack }) => ({ sku, piecesNeeded, piecesPerPack })), { sku: "Window return", piecesNeeded: 5, piecesPerPack: 4 }]);
  assert.equal(fourthLine.lines.length, 4);
  assert.equal(fourthLine.totals.packs, 10);
  assert.throws(() => calculateBattPacks([{ sku: "A", piecesNeeded: 1, piecesPerPack: 0 }]), /positive whole number/);
  assert.throws(() => calculateBattPacks([{ sku: "A", piecesNeeded: 1.5, piecesPerPack: 2 }]), /nonnegative whole number/);
  assert.throws(() => calculateBattPacks([{ sku: "A", piecesNeeded: 1, piecesPerPack: 2 }, { sku: "a", piecesNeeded: 1, piecesPerPack: 2 }]), /labels must be unique/);
  assert.match(battPackCsv(calculateBattPacks([{ sku: "=SUM(1,2)", piecesNeeded: 1, piecesPerPack: 2 }])), /"'=SUM\(1,2\)"/);
  const [article, csv, index, sitemap, calculator, styles] = await Promise.all([
    readFile(new URL("../public/records/count-batt-packs-by-product-line/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/batt-pack-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/batt-pack-calculator.mjs", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/styles.css", import.meta.url), "utf8")
  ]);
  assert.equal(battPackCsv(result).replaceAll("\r\n", "\n"), csv.replaceAll("\r\n", "\n"));
  assert.match(article, /does not choose a thermal target/);
  assert.match(article, /different lines are never pooled/i);
  assert.match(article, /data-add-batt-line/);
  assert.match(calculator, /lines\.append\(createLine/);
  assert.match(calculator, /data-remove-batt-line/);
  assert.match(styles, /\[data-batt-lines\]\s*\{\s*grid-template-columns:\s*minmax\(0,\s*1fr\)/);
  assert.match(index, /count-batt-packs-by-product-line/);
  assert.match(sitemap, /count-batt-packs-by-product-line\/<\/loc><lastmod>2026-12-15/);
});

test("sealant volume adds runs by approved cross-section and rounds only after summing", async () => {
  const result = estimateSealantVolume({
    joints: [
      { label: "First run", widthMm: 20, depthMm: 10, lengthM: 10 },
      { label: "Second run", widthMm: 26, depthMm: 13, lengthM: 10 }
    ],
    packageVolumeMl: 800
  });
  assert.deepEqual(result.lines.map(line => line.volumeMl), [2000, 3380]);
  assert.equal(result.totalVolumeMl, 5380);
  assert.equal(result.packages, 7);
  assert.equal(result.nominalSurplusMl, 220);
  assert.equal(estimateSealantVolume({ joints: [{ label: "One", widthMm: 10, depthMm: 5, lengthM: 1 }], packageVolumeMl: 50 }).packages, 1);
  assert.equal(estimateSealantVolume({ joints: [{ label: "One", widthMm: 10, depthMm: 5, lengthM: 1.01 }], packageVolumeMl: 50 }).packages, 2);
  assert.equal(estimateSealantVolume({ joints: [{ label: "A", widthMm: 0.1, depthMm: 1, lengthM: 1 }, { label: "B", widthMm: 0.2, depthMm: 1, lengthM: 1 }], packageVolumeMl: 0.3 }).packages, 1);
  const tiny = estimateSealantVolume({ joints: [{ label: "Tiny", widthMm: 0.1, depthMm: 0.1, lengthM: 0.01 }], packageVolumeMl: 0.1 });
  assert.equal(tiny.totalVolumeMl, 0.0001);
  assert.match(sealantVolumeCsv(tiny), /"0\.0001"/);
  assert.throws(() => estimateSealantVolume({ joints: [{ label: "A", widthMm: 10, depthMm: 5, lengthM: 1 }, { label: "a", widthMm: 5, depthMm: 5, lengthM: 1 }], packageVolumeMl: 100 }), /unique/);
  assert.throws(() => estimateSealantVolume({ joints: [{ label: "A", widthMm: 10, depthMm: 0, lengthM: 1 }], packageVolumeMl: 100 }), /greater than zero/);
  assert.match(sealantVolumeCsv(result), /"TOTAL","","","","5380\.0000"/);
  assert.match(sealantVolumeCsv(estimateSealantVolume({ joints: [{ label: "=SUM(A1)", widthMm: 10, depthMm: 5, lengthM: 1 }], packageVolumeMl: 1000 })), /"'=SUM\(A1\)"/);
  assert.match(sealantVolumeCsv(estimateSealantVolume({ joints: [{ label: " \t=SUM(A1)", widthMm: 10, depthMm: 5, lengthM: 1 }], packageVolumeMl: 1000 })), /"'=SUM\(A1\)"/);
  const [article, example, index, sitemap] = await Promise.all([
    readFile(new URL("../public/records/estimate-sealant-volume-by-joint-size/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/sealant-volume-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.equal(sealantVolumeCsv(result).replaceAll("\r\n", "\n"), example.replaceAll("\r\n", "\n"));
  assert.match(article, /does not decide.*design movement capacity/);
  assert.match(article, /rectangular cross-section/);
  assert.match(article, /different/i);
  assert.match(index, /estimate-sealant-volume-by-joint-size/);
  assert.match(sitemap, /estimate-sealant-volume-by-joint-size\/<\/loc><lastmod>2026-12-15/);
});

test("drip-edge stock counts apply splice allowance within each measured run", async () => {
  const result = calculateDripEdgeSticks({
    runs: [
      { label: "North eave", lengthFt: 32 },
      { label: "South eave", lengthFt: 28 },
      { label: "West rake", lengthFt: 24 },
      { label: "East rake", lengthFt: 24 }
    ],
    stockLengthFt: 10,
    lapIn: 2
  });
  assert.deepEqual(result.runs.map(run => ({ pieces: run.pieces, laps: run.laps })), [
    { pieces: 4, laps: 3 }, { pieces: 3, laps: 2 }, { pieces: 3, laps: 2 }, { pieces: 3, laps: 2 }
  ]);
  assert.equal(result.totals.measuredFt, 108);
  assert.equal(result.totals.pieces, 13);
  assert.equal(result.totals.laps, 9);
  assert.equal(result.totals.purchasedFt, 130);
  assert.equal(result.totals.lapAllowanceFt, 1.5);
  assert.equal(result.totals.nominalRemainderFt, 20.5);
  assert.equal(calculateDripEdgeSticks({ runs: [{ label: "Edge", lengthFt: 10 }], stockLengthFt: 10, lapIn: 2 }).runs[0].pieces, 1);
  assert.equal(calculateDripEdgeSticks({ runs: [{ label: "Edge", lengthFt: 10.01 }], stockLengthFt: 10, lapIn: 2 }).runs[0].pieces, 2);
  assert.equal(calculateDripEdgeSticks({ runs: [{ label: "Edge", lengthFt: 19.83 }], stockLengthFt: 10, lapIn: 2 }).runs[0].pieces, 2);
  assert.equal(calculateDripEdgeSticks({ runs: [{ label: "Edge", lengthFt: 19.84 }], stockLengthFt: 10, lapIn: 2 }).runs[0].pieces, 3);
  assert.equal(calculateDripEdgeSticks({ runs: [{ label: "Edge", lengthFt: 19.84 }], stockLengthFt: 10, lapIn: 1.92 }).runs[0].pieces, 2);
  assert.equal(calculateDripEdgeSticks({ runs: [{ label: "Edge", lengthFt: 19.85 }], stockLengthFt: 10, lapIn: 1.92 }).runs[0].pieces, 3);
  assert.throws(() => calculateDripEdgeSticks({ runs: [{ label: "Edge", lengthFt: 10 }], stockLengthFt: 10, lapIn: 120 }), /shorter than one stock/);
  assert.throws(() => calculateDripEdgeSticks({ runs: [{ label: "Edge", lengthFt: 1000000.01 }], stockLengthFt: 10, lapIn: 2 }), /1,000,000 ft/);
  assert.throws(() => calculateDripEdgeSticks({ runs: [{ label: "Edge", lengthFt: 10 }], stockLengthFt: 1000000.01, lapIn: 2 }), /supported range/);
  assert.throws(() => calculateDripEdgeSticks({ runs: [{ label: "Edge", lengthFt: 1 }], stockLengthFt: 1000000, lapIn: 1000000.01 }), /supported range/);
  assert.throws(() => calculateDripEdgeSticks({ runs: [{ label: "Edge", lengthFt: 1.001 }], stockLengthFt: 10, lapIn: 2 }), /precision/);
  assert.match(dripEdgeCsv(calculateDripEdgeSticks({ runs: [{ label: " \t=SUM(A1)", lengthFt: 1 }], stockLengthFt: 10, lapIn: 2 })), /"'=SUM\(A1\)"/);
  const [article, example, index, sitemap, styles] = await Promise.all([
    readFile(new URL("../public/records/count-drip-edge-stock-by-run/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/drip-edge-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/styles.css", import.meta.url), "utf8")
  ]);
  assert.equal(dripEdgeCsv(result).replaceAll("\r\n", "\n"), example.replaceAll("\r\n", "\n"));
  assert.match(article, /each continuous eave or rake length/);
  assert.match(article, /not a universal rule/);
  assert.match(article, /does not optimize piece allocation/);
  assert.match(index, /count-drip-edge-stock-by-run/);
  assert.match(sitemap, /count-drip-edge-stock-by-run\/<\/loc><lastmod>2026-12-15/);
  assert.match(styles, /\[data-drip-runs\]\s*\{\s*display:\s*grid/);
});

test("deck board quote comparison assigns the lowest fitting price independently by row", async () => {
  const result = compareDeckBoardOptions({
    rows: [
      { label: "North run A", lengthFt: 11.5 }, { label: "North run B", lengthFt: 11.5 },
      { label: "South run A", lengthFt: 15.5 }, { label: "South run B", lengthFt: 15.5 },
      { label: "West return", lengthFt: 9.25 }
    ],
    options: [
      { label: "10-ft board", lengthFt: 10, price: 15 },
      { label: "12-ft board", lengthFt: 12, price: 18 },
      { label: "16-ft board", lengthFt: 16, price: 24 }
    ]
  });
  assert.deepEqual(result.rows.map(row => row.selected.label), ["12-ft board", "12-ft board", "16-ft board", "16-ft board", "10-ft board"]);
  assert.equal(result.totals.coveredRows, 5);
  assert.equal(result.totals.boardCount, 5);
  assert.equal(result.totals.totalCost, 99);
  assert.equal(result.totals.nominalRemainderFt, 2.75);
  assert.equal(result.options.find(option => option.label === "10-ft board").rowCount, 1);
  assert.equal(compareDeckBoardOptions({ rows: [{ label: "Long", lengthFt: 20 }], options: [{ label: "Short", lengthFt: 16, price: 20 }] }).totals.uncoveredRows[0], "Long");
  assert.equal(compareDeckBoardOptions({ rows: [{ label: "A", lengthFt: 10 }], options: [{ label: "B", lengthFt: 12, price: 19 }, { label: "C", lengthFt: 16, price: 19 }] }).rows[0].selected.lengthFt, 12);
  assert.throws(() => compareDeckBoardOptions({ rows: [{ label: "A", lengthFt: 10 }, { label: "a", lengthFt: 9 }], options: [{ label: "B", lengthFt: 12, price: 19 }] }), /unique/);
  assert.throws(() => compareDeckBoardOptions({ rows: [{ label: "A", lengthFt: 10 }], options: [{ label: "B", lengthFt: 12, price: -1 }] }), /price/);
  assert.throws(() => compareDeckBoardOptions({ rows: [{ label: "A", lengthFt: 10 }], options: [{ label: "B", lengthFt: 12, price: 19.999 }] }), /cent/);
  const csvResult = compareDeckBoardOptions({ rows: [{ label: "North run A", lengthFt: 11.5 }, { label: "North run B", lengthFt: 11.5 }, { label: "South run A", lengthFt: 15.5 }, { label: "South run B", lengthFt: 15.5 }, { label: "West return", lengthFt: 9.25 }], options: [{ label: "10-ft board", lengthFt: 10, price: 15 }, { label: "12-ft board", lengthFt: 12, price: 18 }, { label: "16-ft board", lengthFt: 16, price: 24 }] });
  const [article, example, index, sitemap] = await Promise.all([
    readFile(new URL("../public/records/compare-deck-board-stock-options/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/deck-board-compare-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.equal(deckBoardCompareCsv(csvResult).replaceAll("\r\n", "\n"), example.replaceAll("\r\n", "\n"));
  assert.equal(deckBoardCompareCsv(csvResult).trim().split("\r\n").at(-1),
    '"TOTAL","","","","99.00","2.75","5 boards; 5/5 rows covered"');
  assert.match(article, /does not reuse offcuts across rows/);
  assert.match(article, /lowest entered price/);
  assert.match(index, /compare-deck-board-stock-options/);
  assert.match(sitemap, /compare-deck-board-stock-options\/<\/loc><lastmod>2026-12-15/);
  assert.match(deckBoardCompareCsv(compareDeckBoardOptions({ rows: [{ label: "=SUM(A1)", lengthFt: 1 }], options: [{ label: "12 ft", lengthFt: 12, price: 4 }] })), /'\=SUM\(A1\)/);
});

test("roof underlayment rounds combined sloped area using published coverage per roll", async () => {
  const result = estimateUnderlaymentRolls({ planes: [{ label: "North plane", areaSqFt: 1100 }, { label: "South plane", areaSqFt: 774 }], coveragePerRollSqFt: 937 });
  assert.equal(result.totalAreaSqFt, 1874);
  assert.equal(result.rolls, 2);
  assert.equal(result.nominalRemainingSqFt, 0);
  assert.equal(estimateUnderlaymentRolls({ planes: [{ label: "Plane", areaSqFt: 1874.01 }], coveragePerRollSqFt: 937 }).rolls, 3);
  assert.equal(estimateUnderlaymentRolls({ planes: [{ label: "Plane", areaSqFt: 936.99 }], coveragePerRollSqFt: 937 }).rolls, 1);
  assert.equal(estimateUnderlaymentRolls({ planes: [{ label: "A", areaSqFt: 300 }, { label: "B", areaSqFt: 637 }], coveragePerRollSqFt: 937 }).rolls, 1);
  assert.throws(() => estimateUnderlaymentRolls({ planes: [{ label: "Plane", areaSqFt: 0 }], coveragePerRollSqFt: 937 }), /greater than zero/);
  assert.throws(() => estimateUnderlaymentRolls({ planes: [{ label: "Plane", areaSqFt: 1.001 }], coveragePerRollSqFt: 937 }), /0.01 sq ft/);
  assert.throws(() => estimateUnderlaymentRolls({ planes: [{ label: "Plane", areaSqFt: 1 }, { label: "plane", areaSqFt: 2 }], coveragePerRollSqFt: 937 }), /unique/);
  const [article, example, index, sitemap] = await Promise.all([
    readFile(new URL("../public/records/estimate-roof-underlayment-rolls/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/roof-underlayment-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.equal(underlaymentRollCsv(result).replaceAll("\r\n", "\n"), example.replaceAll("\r\n", "\n"));
  assert.match(article, /937 sq ft[\s\S]*3-in\. overlap/);
  assert.match(article, /does not add separate eave\/valley membranes/);
  assert.match(index, /estimate-roof-underlayment-rolls/);
  assert.match(sitemap, /estimate-roof-underlayment-rolls\/<\/loc><lastmod>2026-12-15/);
  assert.match(underlaymentRollCsv(estimateUnderlaymentRolls({ planes: [{ label: "=SUM(A1)", areaSqFt: 1 }], coveragePerRollSqFt: 2 })), /'\=SUM\(A1\)/);
});

test("mulch purchase comparison keeps zone depths separate and compares seller order constraints", async () => {
  const inputs = { zones: [{ label: "New bed", areaSqFt: 240, addedDepthIn: 2 }, { label: "Refresh bed", areaSqFt: 160, addedDepthIn: 1 }], bagVolumeCuFt: 2, bagPrice: 5.5, bulkPricePerYd: 54, bulkIncrementYd: 0.5, bulkMinimumYd: 1, deliveryFee: 41 };
  const result = compareMulchPurchases(inputs);
  assert.equal(result.totalVolumeCuFt, 53.333333333333336);
  assert.equal(result.totalVolumeYd, 1.9753086419753085);
  assert.deepEqual(result.zones.map(zone => Number(zone.volumeCuFt.toFixed(4))), [40, 13.3333]);
  assert.equal(result.bag.count, 27);
  assert.equal(result.bag.totalCost, 148.5);
  assert.equal(result.bulk.orderYd, 2);
  assert.equal(result.bulk.materialCost, 108);
  assert.equal(result.bulk.totalCost, 149);
  assert.equal(result.deliveryBreakEven, 40.5);
  assert.equal(result.lowerEnteredTotal, "bagged");
  assert.equal(compareMulchPurchases({ ...inputs, deliveryFee: 40 }).lowerEnteredTotal, "bulk");
  assert.equal(compareMulchPurchases({ ...inputs, deliveryFee: 40.5 }).lowerEnteredTotal, "tie");
  assert.equal(compareMulchPurchases({ ...inputs, zones: [{ label: "Bed", areaSqFt: 24, addedDepthIn: 2 }] }).bag.count, 2);
  assert.equal(compareMulchPurchases({ ...inputs, zones: [{ label: "Bed", areaSqFt: 24.06, addedDepthIn: 2 }] }).bag.count, 3);
  assert.throws(() => compareMulchPurchases({ ...inputs, zones: [{ label: "Bed", areaSqFt: 1.001, addedDepthIn: 2 }] }), /0.01/);
  assert.throws(() => compareMulchPurchases({ ...inputs, zones: [{ label: "Bed", areaSqFt: 100001, addedDepthIn: 2 }] }), /100000/);
  assert.throws(() => compareMulchPurchases({ ...inputs, bulkIncrementYd: 0 }), /greater than zero/);
  const csvResult = compareMulchPurchases(inputs);
  const [article, example, index, sitemap] = await Promise.all([
    readFile(new URL("../public/records/compare-bagged-bulk-mulch-purchases/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/mulch-purchase-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.equal(mulchPurchaseCsv(csvResult).replaceAll("\r\n", "\n"), example.replaceAll("\r\n", "\n"));
  assert.match(article, /delivery fee changes the winner/);
  assert.match(article, /Penn State Extension describes 2/);
  assert.match(index, /compare-bagged-bulk-mulch-purchases/);
  assert.match(sitemap, /compare-bagged-bulk-mulch-purchases\/<\/loc><lastmod>2026-12-15/);
  assert.match(mulchPurchaseCsv(compareMulchPurchases({ ...inputs, zones: [{ label: "=SUM(A1)", areaSqFt: 1, addedDepthIn: 1 }] })), /'\=SUM\(A1\)/);
});

test("flooring offcut matching reserves kerf and assigns each remnant once", async () => {
  const input = {
    offcuts: [{ label: "Offcut A", lengthIn: 8.12 }, { label: "Offcut B", lengthIn: 15 }, { label: "Offcut C", lengthIn: 20 }],
    requiredPieces: [{ label: "Row 1 start", lengthIn: 8 }, { label: "Row 2 start", lengthIn: 11 }, { label: "Row 3 start", lengthIn: 18 }],
    kerfIn: 0.125, minimumPieceIn: 7.88, stockLengthIn: 48
  };
  const result = matchFlooringOffcuts(input);
  assert.deepEqual(result.matched.map(item => [item.label, item.offcutLabel]), [["Row 1 start", "Offcut B"], ["Row 2 start", "Offcut C"], ["Row 3 start", null]]);
  assert.equal(result.totals.reusedCuts, 2);
  assert.equal(result.totals.unmatchedCuts, 1);
  assert.equal(result.totals.remainderFromMatchedCutsIn, 15.75);
  assert.equal(matchFlooringOffcuts({ ...input, offcuts: [{ label: "Exact", lengthIn: 8.125 }] }).totals.reusedCuts, 1);
  assert.equal(matchFlooringOffcuts({ ...input, offcuts: [] }).totals.unmatchedCuts, 3);
  assert.throws(() => matchFlooringOffcuts({ ...input, requiredPieces: [{ label: "Short", lengthIn: 7.87 }] }), /minimum permitted/);
  assert.throws(() => matchFlooringOffcuts({ ...input, requiredPieces: [{ label: "Invalid precision", lengthIn: 48.0001 }] }), /0.001/);
  assert.throws(() => matchFlooringOffcuts({ ...input, minimumPieceIn: 49 }), /cannot exceed/);
  assert.throws(() => matchFlooringOffcuts({ ...input, offcuts: [{ label: "A", lengthIn: 8 }, { label: "a", lengthIn: 12 }] }), /unique/);
  const fixtureResult = matchFlooringOffcuts(input);
  const [article, example, index, sitemap, diagram] = await Promise.all([
    readFile(new URL("../public/records/match-flooring-offcuts-to-row-starts/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/flooring-offcut-reuse-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/flooring-offcut-match.svg", import.meta.url), "utf8")
  ]);
  assert.equal(flooringOffcutCsv(fixtureResult).replaceAll("\r\n", "\n"), example.replaceAll("\r\n", "\n"));
  assert.match(flooringOffcutCsv(fixtureResult), /"Offcut input","Offcut A","8\.120","","","","Unused"/);
  assert.match(flooringOffcutCsv(fixtureResult), /"Parameters","","","0\.125","7\.880","48\.000"/);
  assert.match(flooringOffcutCsv(fixtureResult), /"Planned cut","Row 1 start","8\.000","0\.125","7\.880","48\.000","Matched","","Offcut B","6\.875"/);
  assert.match(article, /at least 30 cm/);
  assert.match(article, /unmatched-cut count as a cut-list gap/);
  assert.match(index, /match-flooring-offcuts-to-row-starts/);
  assert.match(sitemap, /match-flooring-offcuts-to-row-starts\/<\/loc><lastmod>2026-12-15/);
  assert.match(diagram, /aria-labelledby/);
  assert.match(flooringOffcutCsv(matchFlooringOffcuts({ ...input, offcuts: [{ label: "=SUM(A1)", lengthIn: 9 }] })), /'\=SUM\(A1\)/);
});

test("flooring offcut greedy matching reaches the maximum one-use match count for small inventories", () => {
  function sequences(maxItems, maxValue) {
    const result = [[]];
    function append(prefix, remaining) {
      if (remaining === 0) return;
      for (let value = 1; value <= maxValue; value++) {
        const next = [...prefix, value];
        result.push(next);
        append(next, remaining - 1);
      }
    }
    append([], maxItems);
    return result;
  }

  const inventories = sequences(3, 5);
  const cutLists = inventories.filter(items => items.length > 0);
  for (const offcutLengths of inventories) {
    for (const cutLengths of cutLists) {
      function bruteForce(index, usedMask) {
        if (index === cutLengths.length) return 0;
        let best = bruteForce(index + 1, usedMask);
        for (let i = 0; i < offcutLengths.length; i++) {
          if ((usedMask & (1 << i)) === 0 && offcutLengths[i] >= cutLengths[index] + 1) {
            best = Math.max(best, 1 + bruteForce(index + 1, usedMask | (1 << i)));
          }
        }
        return best;
      }

      const result = matchFlooringOffcuts({
        offcuts: offcutLengths.map((length, index) => ({ label: `Offcut ${index}`, lengthIn: length / 1000 })),
        requiredPieces: cutLengths.map((length, index) => ({ label: `Cut ${index}`, lengthIn: length / 1000 })),
        kerfIn: 0.001,
        minimumPieceIn: 0.001,
        stockLengthIn: 0.01
      });
      assert.equal(result.totals.reusedCuts, bruteForce(0, 0), `offcuts=${offcutLengths}; cuts=${cutLengths}`);
    }
  }
});

test("paint trial withdrawal projects additional packages after compatible stock and matches its CSV", async () => {
  const input = { trialAreaSqFt: 120, trialCoats: 2, paintUsedGal: 0.7, targetAreaSqFt: 480, targetCoats: 2, packageGallons: 1, usableStockGal: 0 };
  const result = calculatePaintTrial(input);
  assert.ok(Math.abs(result.observedWithdrawalPerCoat - 342.857142857) < 1e-8);
  assert.ok(Math.abs(result.requiredGallons - 2.8) < 1e-10);
  assert.equal(result.packages, 3);
  assert.ok(Math.abs(result.remainingUsableGallons - 0.2) < 1e-10);
  assert.equal(result.breakEvenCoverageForOneFewerPackage, 480);
  assert.equal(calculatePaintTrial({ ...input, paintUsedGal: 0.25 }).packages, 1);
  assert.equal(calculatePaintTrial({ ...input, paintUsedGal: 0.251 }).packages, 2);
  assert.deepEqual([calculatePaintTrial({ ...input, usableStockGal: 0.8 }).additionalGallons, calculatePaintTrial({ ...input, usableStockGal: 0.8 }).packages], [2, 2]);
  assert.deepEqual([calculatePaintTrial({ ...input, usableStockGal: 2.8 }).additionalGallons, calculatePaintTrial({ ...input, usableStockGal: 2.8 }).packages], [0, 0]);
  assert.equal(calculatePaintTrial({ ...input, usableStockGal: 2.799 }).packages, 1);
  assert.equal(calculatePaintTrial({ ...input, usableStockGal: 2.8 }).remainingUsableGallons, 0);
  assert.throws(() => calculatePaintTrial({ ...input, paintUsedGal: 0 }), /greater than zero/);
  assert.throws(() => calculatePaintTrial({ ...input, trialAreaSqFt: 120.001 }), /increments of 0.01/);
  assert.throws(() => calculatePaintTrial({ ...input, targetCoats: 1.5 }), /whole number/);
  assert.throws(() => calculatePaintTrial({ ...input, usableStockGal: -0.001 }), /zero or more/);
  const [article, fixture, index, sitemap, diagram] = await Promise.all([
    readFile(new URL("../public/records/record-observed-paint-coverage/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/paint-trial-coverage-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/paint-trial-coverage.svg", import.meta.url), "utf8")
  ]);
  assert.equal(paintTrialCsv(result).replaceAll("\r\n", "\n"), fixture.replaceAll("\r\n", "\n"));
  assert.match(article, /constructed inputs/);
  assert.match(article, /not directly comparable to this calculator's container-withdrawal rate/);
  assert.match(article, /paint-coverage-threshold/);
  assert.match(article, /paint-trial-coverage\.svg/);
  assert.match(article, /name="usableStockGal"/);
  assert.match(article, /Use the difference between those two container readings as net withdrawal; do not subtract returned paint a second time/);
  assert.match(article, /sensitivity cases, not confidence intervals/);
  assert.doesNotMatch(article, /paint-label-(low|high)/);
  assert.match(diagram, /342\.86 sq ft\/gal\/coat/);
  assert.match(index, /record-observed-paint-coverage/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/record-observed-paint-coverage\/<\/loc><lastmod>2026-12-15<\/lastmod>/);
  assert.match(paintTrialCsv(calculatePaintTrial({ ...input, targetAreaSqFt: 1, targetCoats: 1 })), /"Target area","1\.00","sq ft"/);
});

test("deck tape audit keeps measured framing demand and roll stock separate by width", async () => {
  const runs = [
    { id: "Single Joist A", type: "singleJoist", lengthFt: 12 }, { id: "Single Joist B", type: "singleJoist", lengthFt: 12 },
    { id: "Double Beam A", type: "doubleBeam", lengthFt: 16 }, { id: "Rim A", type: "rim", lengthFt: 16 },
    { id: "Blocking A", type: "rim", lengthFt: 1.5 }, { id: "Blocking B", type: "rim", lengthFt: 1.5 },
    { id: "Blocking C", type: "rim", lengthFt: 1.5 }, { id: "Blocking D", type: "rim", lengthFt: 1.5 }
  ];
  const input = { runs, inventory: { singleJoist: 3, doubleBeam: 1, rim: 1 } };
  const audit = calculateDeckTapeAudit(input);
  assert.deepEqual(audit.groups.map(group => [group.id, group.widthIn, group.demandFt, group.rollsOnHand, group.minimumRollsByLength, group.lengthShortFt, group.lengthSurplusFt]), [
    ["singleJoist", 1.625, 24, 3, 1, 0, 126], ["doubleBeam", 3.125, 16, 1, 1, 0, 34], ["rim", 11, 22, 1, 1, 0, 28]
  ]);
  assert.equal(calculateDeckTapeAudit({ ...input, inventory: { singleJoist: 0, doubleBeam: 0, rim: 0 } }).groups[0].lengthShortFt, 24);
  assert.throws(() => calculateDeckTapeAudit({ runs: [...runs, runs[0]], inventory: {} }), /unique/);
  assert.throws(() => calculateDeckTapeAudit({ runs: [{ id: "Unknown", type: "ledger", lengthFt: 1 }], inventory: {} }), /framing-surface/);
  assert.throws(() => calculateDeckTapeAudit({ runs: [{ id: "Zero", type: "singleJoist", lengthFt: 0 }], inventory: {} }), /greater than zero/);
  assert.throws(() => calculateDeckTapeAudit({ runs: [{ id: "Double joist", type: "doubleJoist", lengthFt: 12 }], inventory: {} }), /framing-surface/);
  assert.throws(() => calculateDeckTapeAudit({ runs, inventory: { singleJoist: 1.5, doubleBeam: 0, rim: 0 } }), /whole-number/);
  assert.deepEqual(nextDeckTapeRunLabel(["Joist A", "Run 5", "RIM"], 5), { label: "Run 6", nextNumber: 7 });
  assert.deepEqual(nextDeckTapeRunLabel(["Run 6"], 6), { label: "Run 7", nextNumber: 8 });
  assert.throws(() => nextDeckTapeRunLabel([], 0), /positive safe starting number/);
  const exampleRuns = [
    ...Array.from({ length: 10 }, (_, index) => ({ id: `Single Joist ${index + 1}`, type: "singleJoist", lengthFt: 12 })),
    { id: "Double Beam A", type: "doubleBeam", lengthFt: 16 }, { id: "Double Beam B", type: "doubleBeam", lengthFt: 16 },
    { id: "Rim A", type: "rim", lengthFt: 16 }, { id: "Rim B", type: "rim", lengthFt: 16 },
    ...Array.from({ length: 4 }, (_, index) => ({ id: `Blocking ${index + 1}`, type: "rim", lengthFt: 1.5 }))
  ];
  const example = calculateDeckTapeAudit({ runs: exampleRuns, inventory: { singleJoist: 3, doubleBeam: 1, rim: 1 } });
  assert.deepEqual(example.groups.map(group => [group.demandFt, group.minimumRollsByLength, group.lengthSurplusFt]), [[120, 3, 30], [32, 1, 18], [38, 1, 12]]);
  const articleExample = calculateDeckTapeAudit({ runs: runs.slice(0, 4), inventory: { singleJoist: 3, doubleBeam: 1, rim: 1 } });
  const [article, fixture, index, sitemap, diagram, calculator, inventoryDoc] = await Promise.all([
    readFile(new URL("../public/records/audit-deck-joist-tape-widths/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/deck-tape-width-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/deck-tape-width-map.svg", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/deck-tape-calculator.mjs", import.meta.url), "utf8"),
    readFile(new URL("../../../docs/HOMECALC_CONTENT_INVENTORY_2026-12-14.md", import.meta.url), "utf8")
  ]);
  assert.equal(deckTapeAuditCsv(articleExample).replaceAll("\r\n", "\n"), fixture.replaceAll("\r\n", "\n"));
  assert.match(article, /A correct footage total can still be assigned to the wrong product width/);
  assert.match(article, /does not prove that cuts fit into rolls/);
  assert.match(article, /cannot be used with Trex RainEscape/);
  assert.match(article, /beam tape for all double beams/);
  assert.match(article, /double joists are excluded here/);
  assert.match(article, /Single joists only/);
  assert.match(article, /alt="Single joists use the narrow tape example/);
  assert.match(article, /Trex-Protect-Installation-Sheet-US-May-2022-English-A\.pdf/);
  assert.match(article, /current width families and 50-foot roll example\), the <a href="https:\/\/trexprotect\.com\/wp-content\/uploads\/2022\/05\/Trex-Protect-Installation-Sheet-US-May-2022-English-A\.pdf"[^>]*>May 2022 Trex Protect U\.S\. installation sheet<\/a> \(3-1\/8-inch Beam Tape on all double beams and incompatibility with Trex RainEscape\)/);
  assert.match(article, /joist-tape-widths/);
  assert.match(diagram, /3-1\/8 in/);
  assert.match(diagram, /all double beams to 3 and 1 eighth inch tape/);
  assert.match(diagram, /single joists to 1 and 5 eighth inch tape/);
  assert.match(diagram, /Double joists are excluded/);
  assert.doesNotMatch(diagram, /, beams to 3 and 1 eighth inch tape/);
  assert.match(index, /audit-deck-joist-tape-widths/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/audit-deck-joist-tape-widths\/<\/loc><lastmod>2026-12-15<\/lastmod>/);
  assert.doesNotMatch(article, /Double beam or beam/);
  assert.match(inventoryDoc, /2×12 ft single joists/);
  assert.match(calculator, /form\.checkValidity\(\)/);
  assert.match(calculator, /csv\.removeAttribute\("href"\)/);
  assert.match(calculator, /className = "table-scroll"/);
  assert.match(calculator, /nextDeckTapeRunLabel\(/);
  assert.match(calculator, /let nextRunNumber = host\.children\.length \+ 1/);
  assert.match(calculator, /type = "singleJoist"/);
  assert.doesNotMatch(article, /value="joist"/);
});
