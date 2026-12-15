export function calculateDripEdgeSticks({ runs, stockLengthFt, lapIn }) {
  if (!Array.isArray(runs) || runs.length < 1 || runs.length > 30) throw new Error("Enter between 1 and 30 edge runs.");
  if (![stockLengthFt, lapIn].every(Number.isFinite) || stockLengthFt <= 0 || stockLengthFt > 1000000 || lapIn < 0 || lapIn > 1000000) throw new Error("Stock length and overlap must be within the supported range.");
  const scaled = (value, factor, label) => {
    const result = Math.round(value * factor);
    if (Math.abs(value * factor - result) > 1e-7) throw new Error(`${label} has more precision than supported.`);
    return result;
  };
  const stockUnits = scaled(stockLengthFt, 1200, "Stock length");
  const lapUnits = scaled(lapIn, 100, "Joint overlap");
  if (lapUnits >= stockUnits) throw new Error("Joint overlap must be shorter than one stock piece.");
  const labels = new Set();
  const results = runs.map((run, index) => {
    const label = String(run.label ?? `Run ${index + 1}`).trim();
    if (!label || labels.has(label.toLowerCase())) throw new Error("Run labels must be nonempty and unique.");
    labels.add(label.toLowerCase());
    if (!Number.isFinite(run.lengthFt) || run.lengthFt <= 0 || run.lengthFt > 1000000) throw new Error(`${label}: length must be between 0 and 1,000,000 ft.`);
    const lengthUnits = scaled(run.lengthFt, 1200, `${label} length`);
    const coveredByFirstPiece = lengthUnits - lapUnits;
    const advanceUnits = stockUnits - lapUnits;
    const pieces = coveredByFirstPiece <= 0
      ? 1
      : Math.floor((coveredByFirstPiece + advanceUnits - 1) / advanceUnits);
    const laps = pieces - 1;
    const purchasedUnits = pieces * stockUnits;
    const lapUnitsTotal = laps * lapUnits;
    return {
      label,
      lengthFt: run.lengthFt,
      lengthUnits,
      pieces,
      laps,
      purchasedFt: purchasedUnits / 1200,
      lapAllowanceUnits: lapUnitsTotal,
      remainderUnits: purchasedUnits - lapUnitsTotal - lengthUnits,
      lapAllowanceFt: lapUnitsTotal / 1200,
      nominalRemainderFt: (purchasedUnits - lapUnitsTotal - lengthUnits) / 1200
    };
  });
  const sums = results.reduce((sum, row) => ({
    pieces: sum.pieces + row.pieces,
    laps: sum.laps + row.laps,
    lengthUnits: sum.lengthUnits + row.lengthUnits,
    remainderUnits: sum.remainderUnits + row.remainderUnits
  }), { pieces: 0, laps: 0, lengthUnits: 0, remainderUnits: 0 });
  const totals = {
    runs: results.length,
    measuredFt: sums.lengthUnits / 1200,
    pieces: sums.pieces,
    laps: sums.laps,
    purchasedFt: sums.pieces * stockUnits / 1200,
    lapAllowanceFt: sums.laps * lapUnits / 1200,
    nominalRemainderFt: sums.remainderUnits / 1200
  };
  return { stockLengthFt, lapIn, runs: results, totals };
}

function csvCell(value) {
  let text = String(value ?? "");
  if (/^[\t\r\n ]*[=+@\-]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function dripEdgeCsv(result) {
  const rows = [["Run", "Measured run ft", "Stock length ft", "Joint lap in", "Pieces", "Splices", "Purchased stock ft", "Total lap allowance in", "Nominal remainder ft"]];
  for (const run of result.runs) rows.push([run.label, run.lengthFt, result.stockLengthFt, result.lapIn, run.pieces, run.laps, run.purchasedFt.toFixed(2), (run.laps * result.lapIn).toFixed(2), run.nominalRemainderFt.toFixed(2)]);
  rows.push(["TOTAL", result.totals.measuredFt.toFixed(2), result.stockLengthFt, result.lapIn, result.totals.pieces, result.totals.laps, result.totals.purchasedFt.toFixed(2), (result.totals.laps * result.lapIn).toFixed(2), result.totals.nominalRemainderFt.toFixed(2)]);
  return `${rows.map(row => row.map(csvCell).join(",")).join("\r\n")}\r\n`;
}
