import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { calculateDeckTapeAudit, deckTapeAuditCsv, nextDeckTapeRunLabel } from "../public/assets/deck-tape-math.mjs";

test("deck tape width audit reproduces the published example and rejects excluded surfaces", async () => {
  const runs = [
    { id: "Single Joist A", type: "singleJoist", lengthFt: 12 },
    { id: "Single Joist B", type: "singleJoist", lengthFt: 12 },
    { id: "Double Beam A", type: "doubleBeam", lengthFt: 16 },
    { id: "Rim A", type: "rim", lengthFt: 16 }
  ];
  const audit = calculateDeckTapeAudit({ runs, inventory: { singleJoist: 3, doubleBeam: 1, rim: 1 } });
  assert.deepEqual(audit.groups.map(({ id, demandFt, rollsOnHand, capacityFt, lengthSurplusFt, minimumRollsByLength }) => [id, demandFt, rollsOnHand, capacityFt, lengthSurplusFt, minimumRollsByLength]), [
    ["singleJoist", 24, 3, 150, 126, 1], ["doubleBeam", 16, 1, 50, 34, 1], ["rim", 16, 1, 50, 34, 1]
  ]);
  assert.throws(() => calculateDeckTapeAudit({ runs: [{ id: "Double joist", type: "doubleJoist", lengthFt: 12 }] }), /framing-surface/);
  assert.throws(() => calculateDeckTapeAudit({ runs: [runs[0], { ...runs[1], id: "single joist a" }] }), /unique/);
  assert.deepEqual(nextDeckTapeRunLabel(["Run 5"], 5), { label: "Run 6", nextNumber: 7 });

  const [fixture, page, index, sitemap] = await Promise.all([
    readFile(new URL("../public/assets/deck-tape-width-example.csv", import.meta.url), "utf8"),
    readFile(new URL("../public/records/audit-deck-joist-tape-widths/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/records/index.html", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  ]);
  assert.equal(deckTapeAuditCsv(audit), fixture);
  assert.match(page, /double joists are excluded here/);
  assert.match(page, /incompatibility with Trex RainEscape/);
  assert.match(index, /audit-deck-joist-tape-widths/);
  assert.match(page, /href="\/records\/validate-room-takeoff\/"/);
  assert.match(page, /href="\/records\/reconcile-material-delivery\/"/);
  assert.doesNotMatch(page, /compare-deck-board-stock-options|deck-face-fastener-count/);
  assert.match(sitemap, /<loc>https:\/\/homecalc\.xyz\/records\/audit-deck-joist-tape-widths\/<\/loc><lastmod>2026-12-15<\/lastmod>/);
});
