function positive(value, label, max) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0 || number > max) {
    throw new RangeError(`${label} must be greater than 0 and no more than ${max}.`);
  }
  return number;
}

function whole(value, label, min, max) {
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
  const height = positive(wallHeightIn, "Wall height", 2_000);
  const trim = Number(trimAllowanceIn);
  if (!Number.isFinite(trim) || trim < 0 || trim > 120) {
    throw new RangeError("Total trim allowance must be from 0 to 120 inches.");
  }
  if (!["straight", "free"].includes(matchType)) {
    throw new RangeError("Select straight match or free/random match.");
  }
  const repeat = Number(patternRepeatIn);
  if (!Number.isFinite(repeat) || repeat < 0 || repeat > 500) {
    throw new RangeError("Pattern repeat must be from 0 to 500 inches.");
  }
  const appliedRepeat = matchType === "straight" ? repeat : 0;
  const rollWidth = positive(rollWidthIn, "Wallpaper roll width", 300);
  const rollLength = positive(rollLengthIn, "Wallpaper roll length", 5_000);
  const spare = whole(extraRolls, "Additional whole rolls", 0, 100);
  const packSize = whole(rollsPerPackage, "Roll equivalents per package", 1, 100);
  const wallRows = walls.map((wall, index) => {
    const label = String(wall.label ?? `Wall ${index + 1}`).trim().slice(0, 80) || `Wall ${index + 1}`;
    const width = positive(wall.widthIn, `Wall ${index + 1} width`, 20_000);
    return { label, widthIn: width, drops: Math.ceil(width / rollWidth) };
  });
  const cutLengthIn = height + trim + appliedRepeat;
  const dropsPerRoll = Math.floor(rollLength / cutLengthIn + 1e-10);
  if (dropsPerRoll < 1) {
    throw new RangeError("The entered roll length cannot produce one full drop at this cut length.");
  }
  const totalDrops = wallRows.reduce((sum, wall) => sum + wall.drops, 0);
  const baseRolls = Math.ceil(totalDrops / dropsPerRoll);
  const requestedRolls = baseRolls + spare;
  const packages = Math.ceil(requestedRolls / packSize);
  const packagedRolls = packages * packSize;
  return {
    walls: wallRows,
    wallHeightIn: height,
    trimAllowanceIn: trim,
    matchType,
    patternRepeatIn: appliedRepeat,
    rollWidthIn: rollWidth,
    rollLengthIn: rollLength,
    cutLengthIn,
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
    "wall", wall.label, wall.widthIn, wall.drops, result.wallHeightIn,
    result.trimAllowanceIn, result.matchType, result.patternRepeatIn, result.rollWidthIn,
    result.rollLengthIn, result.cutLengthIn, result.dropsPerRoll, result.totalDrops,
    result.baseRolls, result.extraRolls, result.requestedRolls, result.rollsPerPackage,
    result.packages, result.packagedRolls, result.surplusDropCapacity
  ]);
  rows.push([
    "summary", "", "", "", result.wallHeightIn, result.trimAllowanceIn, result.matchType,
    result.patternRepeatIn, result.rollWidthIn, result.rollLengthIn, result.cutLengthIn,
    result.dropsPerRoll, result.totalDrops, result.baseRolls, result.extraRolls,
    result.requestedRolls, result.rollsPerPackage, result.packages,
    result.packagedRolls, result.surplusDropCapacity
  ]);
  return [header, ...rows].map(row => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
