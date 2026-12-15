function integer(value, name, min, max) {
  if (value == null || String(value).trim() === "") throw new RangeError(name + " is required.");
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < min || n > max) throw new RangeError(name + " must be a whole number from " + min + " to " + max + ".");
  return n;
}

export function parseMaskingOpenings(text) {
  return String(text).trim().split(/\r?\n/).filter(line => line.trim()).map(line => {
    const parts = line.split(",").map(part => part.trim());
    if (parts.length !== 4) throw new RangeError("Use label,quantity,width in,height in on each line.");
    return { label: parts[0], quantity: parts[1], widthIn: parts[2], heightIn: parts[3] };
  });
}

export function calculateOpeningMasking(input) {
  const rollWidthIn = integer(input.rollWidthIn, "Film width", 1, 10000);
  const rollLengthIn = integer(input.rollLengthIn, "Film roll length", 1, 1000000);
  const marginIn = integer(input.marginIn, "Margin", 0, 1000);
  const overlapIn = integer(input.overlapIn, "Strip overlap", 0, 1000);
  if (overlapIn >= rollWidthIn) throw new RangeError("Overlap must be less than film width.");
  if (!Array.isArray(input.openings) || input.openings.length < 1 || input.openings.length > 100) throw new RangeError("Enter 1 to 100 opening groups.");
  let totalCuts = 0;
  const labels = new Set();
  const groups = input.openings.map((opening, index) => {
    const label = String(opening.label ?? "").trim();
    if (!/^[A-Za-z0-9][A-Za-z0-9 _-]{0,39}$/.test(label)) throw new RangeError("Use a short alphanumeric label for each opening group.");
    if (labels.has(label.toLowerCase())) throw new RangeError("Opening group labels must be unique.");
    labels.add(label.toLowerCase());
    const quantity = integer(opening.quantity, "Opening quantity", 1, 1000);
    const widthIn = integer(opening.widthIn, "Opening width", 1, 10000);
    const heightIn = integer(opening.heightIn, "Opening height", 1, 10000);
    const coveredWidthIn = widthIn + 2 * marginIn;
    const cutLengthIn = heightIn + 2 * marginIn;
    if (cutLengthIn > rollLengthIn) throw new RangeError(label + " needs a cut longer than one roll.");
    const stripsPerOpening = Math.max(1, Math.ceil((coveredWidthIn - overlapIn) / (rollWidthIn - overlapIn)));
    const cuts = quantity * stripsPerOpening;
    totalCuts += cuts;
    if (totalCuts > 5000) throw new RangeError("This worksheet supports at most 5,000 strips.");
    return { index, label, quantity, widthIn, heightIn, coveredWidthIn, cutLengthIn, stripsPerOpening, cuts };
  });
  const cuts = groups.flatMap(g => Array.from({ length: g.cuts }, (_, i) => ({
    group: g.index, label: g.label, strip: i + 1, lengthIn: g.cutLengthIn
  }))).sort((a, b) => b.lengthIn - a.lengthIn || a.group - b.group || a.strip - b.strip);
  const rolls = [];
  for (const cut of cuts) {
    let roll = rolls.find(r => r.remainingIn >= cut.lengthIn);
    if (!roll) { roll = { number: rolls.length + 1, remainingIn: rollLengthIn, cuts: [] }; rolls.push(roll); }
    roll.remainingIn -= cut.lengthIn;
    roll.cuts.push(cut);
  }
  const usedLengthIn = cuts.reduce((sum, cut) => sum + cut.lengthIn, 0);
  return { rollWidthIn, rollLengthIn, marginIn, overlapIn, groups, rolls, totalCuts, usedLengthIn,
    lowerBoundRolls: Math.ceil(usedLengthIn / rollLengthIn), rollsToBuy: rolls.length,
    unusedLengthIn: rolls.length * rollLengthIn - usedLengthIn };
}

export function openingMaskingRows(r) {
  const rows = [["film_width", r.rollWidthIn, "in"], ["roll_length", r.rollLengthIn, "in"],
    ["margin_each_side", r.marginIn, "in"], ["strip_overlap", r.overlapIn, "in"]];
  for (const g of r.groups) {
    for (const [key, value, unit] of [["quantity", g.quantity, "openings"], ["width", g.widthIn, "in"],
      ["height", g.heightIn, "in"], ["covered_width", g.coveredWidthIn, "in"],
      ["cut_length", g.cutLengthIn, "in"], ["strips_per_opening", g.stripsPerOpening, "strips"], ["cuts", g.cuts, "strips"]]) {
      rows.push([g.label + "_" + key, value, unit]);
    }
  }
  for (const roll of r.rolls) {
    rows.push(["roll_" + roll.number + "_remaining", roll.remainingIn, "in"]);
    for (const cut of roll.cuts) rows.push(["roll_" + roll.number + "_" + cut.label + "_strip_" + cut.strip, cut.lengthIn, "in"]);
  }
  rows.push(["total_cuts", r.totalCuts, "strips"], ["used_length", r.usedLengthIn, "in"],
    ["length_lower_bound", r.lowerBoundRolls, "rolls"], ["allocated_rolls", r.rollsToBuy, "rolls"],
    ["unused_length", r.unusedLengthIn, "in"]);
  return rows;
}

export function openingMaskingCsv(r) {
  return [["metric", "value", "unit"], ...openingMaskingRows(r)].map(row => row.join(",")).join("\r\n") + "\r\n";
}
