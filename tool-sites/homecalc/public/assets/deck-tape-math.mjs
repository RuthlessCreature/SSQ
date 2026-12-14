export const DECK_TAPE_TYPES = Object.freeze([
  { id: "singleJoist", label: "Single joists", widthIn: 1.625 },
  { id: "doubleBeam", label: "Double beams", widthIn: 3.125 },
  { id: "rim", label: "Rim joist, stair, or flat blocking", widthIn: 11 }
]);

const ROLL_LENGTH_FT = 50;
const MAX_RUNS = 60;

export function nextDeckTapeRunLabel(existingLabels, startAt = 1) {
  if (!Array.isArray(existingLabels) || !Number.isSafeInteger(startAt) || startAt < 1) throw new RangeError("Provide existing labels and a positive safe starting number.");
  const used = new Set(existingLabels.map(label => String(label).trim().toLowerCase()));
  let number = startAt;
  while (used.has(`run ${number}`)) {
    if (!Number.isSafeInteger(number + 1)) throw new RangeError("No safe run label number remains.");
    number++;
  }
  if (!Number.isSafeInteger(number + 1)) throw new RangeError("No safe run label number remains.");
  return { label: `Run ${number}`, nextNumber: number + 1 };
}

function parseLength(value) {
  const text = String(value).trim();
  if (!/^\d+(?:\.\d{1,3})?$/.test(text)) throw new RangeError("Enter each measured run in feet, using up to three decimal places.");
  const number = Number(text);
  if (!Number.isFinite(number) || number <= 0 || number > 1000000) throw new RangeError("Each measured run must be greater than zero and no longer than 1,000,000 feet.");
  return Math.round(number * 1000);
}

function parseRolls(value) {
  const text = String(value).trim();
  if (!/^\d+$/.test(text)) throw new RangeError("Enter a whole-number roll count for each width, including zero.");
  const count = Number(text);
  if (!Number.isSafeInteger(count) || count > 1000000) throw new RangeError("Roll count must be a whole number no greater than 1,000,000.");
  return count;
}

export function calculateDeckTapeAudit({ runs, inventory = {} }) {
  if (!Array.isArray(runs) || runs.length < 1 || runs.length > MAX_RUNS) {
    throw new RangeError(`Enter 1 to ${MAX_RUNS} measured framing runs.`);
  }
  const validTypes = new Set(DECK_TAPE_TYPES.map(type => type.id));
  const seen = new Set();
  const normalizedRuns = runs.map((run, index) => {
    const id = String(run.id ?? `Run ${index + 1}`).trim();
    const type = String(run.type ?? "");
    if (!id || id.length > 50 || /[\r\n]/.test(id) || !validTypes.has(type)) throw new RangeError("Give every run a unique label and one listed framing-surface type.");
    if (seen.has(id.toLowerCase())) throw new RangeError("Each run label must be unique so its source can be checked.");
    seen.add(id.toLowerCase());
    return { id, type, lengthMilliFt: parseLength(run.lengthFt) };
  });

  const groups = DECK_TAPE_TYPES.map(type => {
    const rows = normalizedRuns.filter(run => run.type === type.id);
    const demandMilliFt = rows.reduce((sum, row) => sum + row.lengthMilliFt, 0);
    const rollsOnHand = parseRolls(inventory[type.id] ?? 0);
    const capacityMilliFt = rollsOnHand * ROLL_LENGTH_FT * 1000;
    const minimumRollsByLength = Math.ceil(demandMilliFt / (ROLL_LENGTH_FT * 1000));
    return {
      ...type,
      runCount: rows.length,
      demandFt: demandMilliFt / 1000,
      rollsOnHand,
      capacityFt: capacityMilliFt / 1000,
      lengthShortFt: Math.max(0, demandMilliFt - capacityMilliFt) / 1000,
      lengthSurplusFt: Math.max(0, capacityMilliFt - demandMilliFt) / 1000,
      minimumRollsByLength,
      runs: rows.map(row => ({ ...row, lengthFt: row.lengthMilliFt / 1000 }))
    };
  });

  return { runs: normalizedRuns.map(run => ({ ...run, lengthFt: run.lengthMilliFt / 1000 })), groups, totalRunCount: normalizedRuns.length, totalDemandFt: normalizedRuns.reduce((sum, run) => sum + run.lengthMilliFt, 0) / 1000 };
}

function csvCell(value) {
  const safe = /^[\s]*[=+@\-]/.test(String(value)) ? `'${value}` : String(value);
  return `"${safe.replaceAll('"', '""')}"`;
}

export function deckTapeAuditCsv(audit) {
  const rows = [["record_type", "run_id", "surface_type", "required_width_in", "run_length_ft", "measured_demand_ft", "roll_length_ft", "rolls_on_hand", "length_capacity_ft", "length_short_ft", "length_surplus_ft", "minimum_rolls_by_total_length_only"]];
  for (const run of audit.runs) {
    const group = audit.groups.find(entry => entry.id === run.type);
    rows.push(["measured run", run.id, group.label, group.widthIn, run.lengthFt.toFixed(3), "", ROLL_LENGTH_FT, "", "", "", "", ""]);
  }
  for (const group of audit.groups) {
    rows.push(["width summary", "", group.label, group.widthIn, "", group.demandFt.toFixed(3), ROLL_LENGTH_FT, group.rollsOnHand, group.capacityFt.toFixed(3), group.lengthShortFt.toFixed(3), group.lengthSurplusFt.toFixed(3), group.minimumRollsByLength]);
  }
  return `${rows.map(row => row.map(csvCell).join(",")).join("\r\n")}\r\n`;
}
