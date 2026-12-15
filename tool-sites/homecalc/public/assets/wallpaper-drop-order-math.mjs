const SCALE = 1_000_000_000_000n;

function decimalUnits(value, label, max, allowZero = false) {
  const raw = String(value ?? "").trim();
  const number = Number(raw);
  const match = raw.match(/^\+?(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i);
  if (!match || (!match[1] && !match[2]) || !Number.isFinite(number) || number > max || number < 0 || (!allowZero && number === 0) || raw.length > 128) {
    throw new RangeError(`${label} must be ${allowZero ? "0 or greater" : "greater than 0"} and no more than ${max}.`);
  }
  const fraction = (match[2] || "").replace(/0+$/, "");
  const exponent = Number(match[3] || 0);
  const power = 12 + exponent - fraction.length;
  if (Math.abs(exponent) > 100 || power < 0) throw new RangeError(`${label} supports up to 12 decimal places.`);
  const units = BigInt((match[1] || "0") + fraction) * (10n ** BigInt(power));
  if (!allowZero && units === 0n) throw new RangeError(`${label} must be greater than 0.`);
  return units;
}

function asNumber(units) { return Number(units) / Number(SCALE); }
function decimalText(units) {
  const fraction = (units % SCALE).toString().padStart(12, "0").replace(/0+$/, "");
  return fraction ? `${units / SCALE}.${fraction}` : String(units / SCALE);
}
function safeCount(units) {
  const count = Number(units);
  if (!Number.isSafeInteger(count)) throw new RangeError("The calculated drop count is too large.");
  return count;
}

function whole(value, label, min, max) {
  if (value == null || String(value).trim() === "") throw new RangeError(`${label} is required.`);
  const number = Number(value);
  if (!Number.isInteger(number) || number < min || number > max) {
    throw new RangeError(`${label} must be a whole number from ${min} to ${max}.`);
  }
  return number;
}

export function calculateWallpaperRollOrder({
  walls,
  wallHeightIn,
  trimAllowanceIn,
  matchType,
  patternRepeatIn,
  rollWidthIn,
  rollLengthIn,
  extraRolls,
  rollsPerPackage
}) {
  if (!Array.isArray(walls) || walls.length < 1 || walls.length > 30) {
    throw new RangeError("Enter between 1 and 30 separate wall runs.");
  }
  const heightUnits = decimalUnits(wallHeightIn, "Wall height", 2_000);
  const trimUnits = decimalUnits(trimAllowanceIn, "Total trim allowance", 120, true);
  if (!["straight", "free"].includes(matchType)) {
    throw new RangeError("Select straight match or free/random match.");
  }
  const repeatUnits = decimalUnits(patternRepeatIn, "Pattern repeat", 500, true);
  const appliedRepeatUnits = matchType === "straight" ? repeatUnits : 0n;
  const rollWidthUnits = decimalUnits(rollWidthIn, "Wallpaper roll width", 300);
  const rollLengthUnits = decimalUnits(rollLengthIn, "Wallpaper roll length", 5_000);
  const spare = whole(extraRolls, "Additional whole rolls", 0, 100);
  const packSize = whole(rollsPerPackage, "Roll equivalents per package", 1, 100);
  const wallRows = walls.map((wall, index) => {
    const label = String(wall.label ?? `Wall ${index + 1}`).trim().slice(0, 80) || `Wall ${index + 1}`;
    const width = decimalUnits(wall.widthIn, `Wall ${index + 1} width`, 20_000);
    return { label, widthIn: asNumber(width), widthInText: decimalText(width), drops: safeCount((width + rollWidthUnits - 1n) / rollWidthUnits) };
  });
  const cutUnits = heightUnits + trimUnits + appliedRepeatUnits;
  const cutLengthIn = asNumber(cutUnits);
  const dropsPerRoll = safeCount(rollLengthUnits / cutUnits);
  if (dropsPerRoll < 1) {
    throw new RangeError("The entered roll length cannot produce one full drop at this cut length.");
  }
  const totalDrops = wallRows.reduce((sum, wall) => sum + wall.drops, 0);
  if (!Number.isSafeInteger(totalDrops)) throw new RangeError("The calculated drop count is too large.");
  const baseRolls = Math.ceil(totalDrops / dropsPerRoll);
  const requestedRolls = baseRolls + spare;
  const packages = Math.ceil(requestedRolls / packSize);
  const packagedRolls = packages * packSize;
  return {
    walls: wallRows,
    wallHeightIn: asNumber(heightUnits),
    trimAllowanceIn: asNumber(trimUnits),
    matchType,
    patternRepeatIn: asNumber(appliedRepeatUnits),
    rollWidthIn: asNumber(rollWidthUnits),
    rollLengthIn: asNumber(rollLengthUnits),
    cutLengthIn,
    cutLengthInText: decimalText(cutUnits),
    dropsPerRoll,
    totalDrops,
    baseRolls,
    extraRolls: spare,
    requestedRolls,
    rollsPerPackage: packSize,
    packages,
    packagedRolls,
    surplusDropCapacity: packagedRolls * dropsPerRoll - totalDrops
  };
}

function csvCell(value) {
  let text = String(value ?? "").replace(/[\r\n]+/g, " ");
  if (/^[=+@\-]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function wallpaperRollOrderCsv(result) {
  const header = [
    "row_type", "wall_label", "wall_width_in", "wall_drops", "wall_height_in",
    "total_trim_allowance_in", "match_type", "pattern_repeat_applied_in", "roll_width_in",
    "roll_length_in", "drop_cut_length_in", "full_drops_per_roll", "total_drops",
    "base_rolls", "extra_whole_rolls", "requested_rolls", "rolls_per_package",
    "packages_to_buy", "roll_equivalents_in_packages", "surplus_drop_capacity"
  ];
  const rows = result.walls.map(wall => [
    "wall", wall.label, wall.widthInText ?? wall.widthIn, wall.drops, result.wallHeightIn,
    result.trimAllowanceIn, result.matchType, result.patternRepeatIn, result.rollWidthIn,
    result.rollLengthIn, result.cutLengthInText ?? result.cutLengthIn, result.dropsPerRoll, result.totalDrops,
    result.baseRolls, result.extraRolls, result.requestedRolls, result.rollsPerPackage,
    result.packages, result.packagedRolls, result.surplusDropCapacity
  ]);
  rows.push([
    "summary", "", "", "", result.wallHeightIn, result.trimAllowanceIn, result.matchType,
    result.patternRepeatIn, result.rollWidthIn, result.rollLengthIn, result.cutLengthInText ?? result.cutLengthIn,
    result.dropsPerRoll, result.totalDrops, result.baseRolls, result.extraRolls,
    result.requestedRolls, result.rollsPerPackage, result.packages,
    result.packagedRolls, result.surplusDropCapacity
  ]);
  return [header, ...rows].map(row => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
