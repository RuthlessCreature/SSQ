const finitePositive = value => Number.isFinite(value) && value > 0;

export function checkPlankJointSequence({ runLengthIn, plankLengthIn, minimumCutIn, minimumStaggerIn, startLengthsIn }) {
  if (!finitePositive(runLengthIn) || !finitePositive(plankLengthIn) || !finitePositive(minimumCutIn) || !finitePositive(minimumStaggerIn)) {
    throw new RangeError("Run, plank, cut, and stagger dimensions must be positive finite numbers.");
  }
  if (!Array.isArray(startLengthsIn) || startLengthsIn.length < 1 || startLengthsIn.length > 40 || startLengthsIn.some(value => !finitePositive(value) || value > plankLengthIn)) {
    throw new RangeError("Enter 1 to 40 positive start-piece lengths no longer than one plank.");
  }

  const rows = startLengthsIn.map((startLengthIn, index) => {
    const remainder = runLengthIn - startLengthIn;
    if (remainder < 0) throw new RangeError(`Row ${index + 1} starts beyond the measured run.`);
    const fullPlanksAfterStart = Math.floor(remainder / plankLengthIn);
    const endLengthIn = remainder - fullPlanksAfterStart * plankLengthIn;
    const hasEndCut = endLengthIn > 1e-9;
    const joints = [];
    for (let position = startLengthIn; position < runLengthIn - 1e-9; position += plankLengthIn) joints.push(position);
    const cutLengths = [startLengthIn, ...(hasEndCut ? [endLengthIn] : [])].filter(length => length < plankLengthIn - 1e-9);
    return {
      row: index + 1,
      startLengthIn,
      fullPlanksAfterStart,
      endLengthIn: hasEndCut ? endLengthIn : null,
      joints,
      cutLengths,
      roughBlanks: 1 + fullPlanksAfterStart + (hasEndCut ? 1 : 0),
      cutPiecesPass: cutLengths.every(length => length > minimumCutIn)
    };
  });

  const comparisons = rows.slice(1).map((row, index) => {
    const previous = rows[index];
    const distances = previous.joints.flatMap(a => row.joints.map(b => Math.abs(a - b)));
    const nearestJointDistanceIn = distances.length ? Math.min(...distances) : null;
    return { rows: `${previous.row}-${row.row}`, nearestJointDistanceIn, pass: nearestJointDistanceIn === null || nearestJointDistanceIn + 1e-9 >= minimumStaggerIn };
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
  const lines = ["row,run_in,plank_in,start_piece_in,full_planks_after_start,end_piece_in,nearest_joint_offset_in,cut_check,stagger_check,rough_blanks"];
  result.rows.forEach((row, index) => {
    const comparison = index ? result.comparisons[index - 1] : null;
    lines.push([
      row.row, result.runLengthIn, result.plankLengthIn, row.startLengthIn,
      row.fullPlanksAfterStart, row.endLengthIn ?? "", comparison?.nearestJointDistanceIn ?? "",
      row.cutPiecesPass ? "pass" : "fail", comparison ? (comparison.pass ? "pass" : "fail") : "not_applicable", row.roughBlanks
    ].map(csv).join(","));
  });
  return `${lines.join("\r\n")}\r\n`;
}
