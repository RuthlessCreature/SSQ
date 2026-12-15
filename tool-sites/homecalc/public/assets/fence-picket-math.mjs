function positive(value, label, max = 1_000_000) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0 || number > max) {
    throw new RangeError(`${label} must be greater than 0 and no more than ${max}.`);
  }
  return number;
}

function csvCell(value) {
  if (typeof value === "number") return String(Number(value.toPrecision(12)));
  if (typeof value !== "string") return String(value);
  const safe = /^[\s\uFEFF]*[=+\-@\t\r\n]/u.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function calculateFencePicketBays({ bays, picketFaceWidthIn, minGapIn, maxGapIn }) {
  if (!Array.isArray(bays) || bays.length < 1 || bays.length > 100) {
    throw new RangeError("Enter between 1 and 100 fence bays.");
  }
  const face = positive(picketFaceWidthIn, "Measured picket face width", 1000);
  const minimum = positive(minGapIn, "Minimum permitted gap", 1000);
  const maximum = positive(maxGapIn, "Maximum permitted gap", 1000);
  if (minimum > maximum) throw new RangeError("Minimum permitted gap cannot exceed the maximum gap.");

  const results = bays.map((bay, index) => {
    const label = String(bay.label ?? `Bay ${index + 1}`).trim();
    if (!label || label.length > 80) throw new RangeError(`Bay ${index + 1} needs a label under 80 characters.`);
    const width = positive(bay.clearWidthIn, `${label} clear width`, 10000);
    const count = Number(bay.picketCount);
    if (!Number.isInteger(count) || count < 2 || count > 10000) {
      throw new RangeError(`${label} picket count must be a whole number from 2 to 10,000.`);
    }
    const gap = (width - count * face) / (count - 1);
    const feasibleCounts = [];
    const maxCandidate = Math.min(10000, Math.floor(width / face));
    for (let candidate = 2; candidate <= maxCandidate; candidate++) {
      const candidateGap = (width - candidate * face) / (candidate - 1);
      if (candidateGap + 1e-9 >= minimum && candidateGap - 1e-9 <= maximum) feasibleCounts.push(candidate);
    }
    return {
      label,
      clearWidthIn: width,
      picketFaceWidthIn: face,
      picketCount: count,
      gapIn: gap,
      withinGapRange: gap + 1e-9 >= minimum && gap - 1e-9 <= maximum,
      feasibleCounts
    };
  });
  return {
    bays: results,
    totalPickets: results.reduce((sum, bay) => sum + bay.picketCount, 0),
    minGapIn: minimum,
    maxGapIn: maximum,
    allBaysWithinRange: results.every(bay => bay.withinGapRange)
  };
}

export function fencePicketCsv(result) {
  const rows = [
    ["bay", "clear_width_in", "picket_face_width_in", "selected_pickets", "calculated_equal_gap_in", "minimum_gap_in", "maximum_gap_in", "within_gap_range", "feasible_picket_counts"],
    ...result.bays.map(bay => [
      bay.label, bay.clearWidthIn, bay.picketFaceWidthIn, bay.picketCount,
      bay.gapIn.toFixed(4), result.minGapIn, result.maxGapIn,
      bay.withinGapRange, bay.feasibleCounts.join(" | ")
    ]),
    ["TOTAL", "", "", result.totalPickets, "", result.minGapIn, result.maxGapIn, result.allBaysWithinRange, ""]
  ];
  return rows.map(row => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
