const finitePositive = value => Number.isFinite(value) && value > 0;
const SCALE = 1_000_000;
function units(value) {
  const scaled = Math.round(value * SCALE);
  if (!Number.isSafeInteger(scaled) || scaled / SCALE !== value) {
    throw new RangeError("Dimensions support at most six decimal places.");
  }
  return scaled;
}

export function checkPlankJointSequence({ runLengthIn, plankLengthIn, minimumCutIn, minimumStaggerIn, startLengthsIn }) {
  if (!finitePositive(runLengthIn) || !finitePositive(plankLengthIn) || !finitePositive(minimumCutIn) || !finitePositive(minimumStaggerIn)) {
    throw new RangeError("Run, plank, cut, and stagger dimensions must be positive finite numbers.");
  }
  if ([runLengthIn, plankLengthIn, minimumCutIn, minimumStaggerIn].some(value => value > 1000000) || runLengthIn / plankLengthIn > 1000) {
    throw new RangeError("Use dimensions no greater than 1,000,000 in and no more than 1,000 planks per run.");
  }
  if (minimumCutIn >= plankLengthIn) {
    throw new RangeError("The plank must be longer than the strict minimum cut length.");
  }
  if (!Array.isArray(startLengthsIn) || startLengthsIn.length < 1 || startLengthsIn.length > 40 || startLengthsIn.some(value => !finitePositive(value) || value > plankLengthIn)) {
    throw new RangeError("Enter 1 to 40 positive start-piece lengths no longer than one plank.");
  }

  const run = units(runLengthIn);
  const plank = units(plankLengthIn);
  const minCut = units(minimumCutIn);
  const minStagger = units(minimumStaggerIn);
  if (run > 1000 * plank) throw new RangeError("Use no more than 1,000 planks per run.");
  const rows = startLengthsIn.map((startLengthIn, index) => {
    const start = units(startLengthIn);
    const remainder = run - start;
    if (remainder < 0) throw new RangeError(`Row ${index + 1} starts beyond the measured run.`);
    const fullPlanksAfterStart = Math.floor(remainder / plank);
    const end = remainder - fullPlanksAfterStart * plank;
    const endLengthIn = end / SCALE;
    const hasEndCut = end > 0;
    const joints = [];
    for (let position = start; position < run; position += plank) joints.push(position);
    const cuts = [start, ...(hasEndCut ? [end] : [])].filter(length => length < plank);
    return {
      row: index + 1,
      startLengthIn,
      fullPlanksAfterStart,
      endLengthIn: hasEndCut ? endLengthIn : null,
      joints: joints.map(position => position / SCALE),
      cutLengths: cuts.map(length => length / SCALE),
      roughBlanks: 1 + fullPlanksAfterStart + (hasEndCut ? 1 : 0),
      cutPiecesPass: cuts.every(length => length > minCut)
    };
  });

  const comparisons = rows.slice(1).map((row, index) => {
    const previous = rows[index];
    let left = 0;
    let right = 0;
    let nearestJointDistanceIn = null;
    while (left < previous.joints.length && right < row.joints.length) {
      const a = units(previous.joints[left]);
      const b = units(row.joints[right]);
      const distance = Math.abs(a - b);
      nearestJointDistanceIn = nearestJointDistanceIn === null ? distance : Math.min(nearestJointDistanceIn, distance);
      if (a <= b) left++;
      else right++;
    }
    return { rows: `${previous.row}-${row.row}`, nearestJointDistanceIn: nearestJointDistanceIn === null ? null : nearestJointDistanceIn / SCALE, pass: nearestJointDistanceIn === null || nearestJointDistanceIn >= minStagger };
  });

  return {
    runLengthIn,
    plankLengthIn,
    minimumCutIn,
    minimumStaggerIn,
    rows,
    comparisons,
    totalRoughBlanks: rows.reduce((sum, row) => sum + row.roughBlanks, 0),
    cutsPass: rows.every(row => row.cutPiecesPass),
    staggerPass: comparisons.every(comparison => comparison.pass),
    pass: rows.every(row => row.cutPiecesPass) && comparisons.every(comparison => comparison.pass)
  };
}

const csv = value => `"${String(value ?? "").replaceAll('"', '""')}"`;
export function plankJointSequenceCsv(result) {
  const lines = ["row,run_in,plank_in,start_piece_in,full_planks_after_start,end_piece_in,nearest_joint_offset_in,cut_check,stagger_check,rough_blanks,strict_minimum_cut_in,minimum_stagger_in"];
  result.rows.forEach((row, index) => {
    const comparison = index ? result.comparisons[index - 1] : null;
    lines.push([
      row.row, result.runLengthIn, result.plankLengthIn, row.startLengthIn,
      row.fullPlanksAfterStart, row.endLengthIn ?? "", comparison?.nearestJointDistanceIn ?? "",
      row.cutPiecesPass ? "pass" : "fail", comparison ? (comparison.pass ? "pass" : "fail") : "not_applicable", row.roughBlanks,
      result.minimumCutIn, result.minimumStaggerIn
    ].map(csv).join(","));
  });
  return `${lines.join("\r\n")}\r\n`;
}
