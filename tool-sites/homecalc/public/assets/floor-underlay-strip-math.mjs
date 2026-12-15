function integer(value, name, min, max) {
  if (value == null || String(value).trim() === "") throw new RangeError(name + " is required.");
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < min || n > max) throw new RangeError(name + " must be a whole number from " + min + " to " + max + ".");
  return n;
}

export function calculateUnderlayStrips(input) {
  const runIn = integer(input.runIn, "Clear strip length", 1, 100000);
  const spanIn = integer(input.spanIn, "Clear cross-span", 1, 100000);
  const rollWidthIn = integer(input.rollWidthIn, "Roll body width", 1, 100000);
  const rollLengthIn = integer(input.rollLengthIn, "Roll length", 1, 1000000);
  const seam = input.seam;
  if (!["butt-tape", "butt-flap"].includes(seam)) throw new RangeError("Choose a supported seam treatment.");
  const tapeLengthIn = integer(input.tapeLengthIn, "Tape roll length", 1, 1000000);
  const strips = Math.ceil(spanIn / rollWidthIn);
  const stripsPerRoll = Math.floor(rollLengthIn / runIn);
  if (stripsPerRoll < 1) throw new RangeError("A roll cannot supply one uninterrupted strip.");
  const rolls = Math.ceil(strips / stripsPerRoll);
  const seamLengthIn = (strips - 1) * runIn;
  const tapeLengthNeededIn = seam === "butt-tape" ? seamLengthIn : 0;
  return { runIn, spanIn, rollWidthIn, rollLengthIn, seam, tapeLengthIn, strips, stripsPerRoll, rolls,
    lastStripWidthIn: spanIn - (strips - 1) * rollWidthIn, seamLengthIn, tapeLengthNeededIn,
    tapeRolls: Math.ceil(tapeLengthNeededIn / tapeLengthIn), unusedRollLengthIn: rolls * rollLengthIn - strips * runIn };
}

export function underlayStripRows(r) {
  return [
    ["clear_strip_length", r.runIn, "in"], ["clear_cross_span", r.spanIn, "in"],
    ["roll_body_width", r.rollWidthIn, "in"], ["roll_length", r.rollLengthIn, "in"],
    ["seam_treatment", r.seam, ""], ["tape_roll_length", r.tapeLengthIn, "in"],
    ["strips", r.strips, "strips"], ["full_strips_per_roll", r.stripsPerRoll, "strips"],
    ["underlay_rolls", r.rolls, "rolls"], ["last_strip_width", r.lastStripWidthIn, "in"],
    ["longitudinal_seams", r.strips - 1, "seams"], ["seam_length", r.seamLengthIn, "in"],
    ["external_tape_length", r.tapeLengthNeededIn, "in"], ["external_tape_rolls", r.tapeRolls, "rolls"],
    ["unused_roll_length", r.unusedRollLengthIn, "in"]
  ];
}

export function underlayStripCsv(r) {
  return [["metric", "value", "unit"], ...underlayStripRows(r)].map(row => row.join(",")).join("\r\n") + "\r\n";
}
