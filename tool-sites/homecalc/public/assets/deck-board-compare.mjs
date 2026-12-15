export function compareDeckBoardOptions({ rows, options }) {
  if (!Array.isArray(rows) || rows.length < 1 || rows.length > 100) throw new Error("Enter between 1 and 100 board rows.");
  if (!Array.isArray(options) || options.length < 1 || options.length > 20) throw new Error("Enter between 1 and 20 stock options.");
  const validLabel = (label, seen, kind) => {
    const value = String(label ?? "").trim();
    if (!value || seen.has(value.toLowerCase())) throw new Error(`${kind} labels must be nonempty and unique.`);
    seen.add(value.toLowerCase());
    return value;
  };
  const rowLabels = new Set();
  const optionLabels = new Set();
  const cleanRows = rows.map((row, i) => {
    const label = validLabel(row.label ?? `Row ${i + 1}`, rowLabels, "Row");
    if (!Number.isFinite(row.lengthFt) || row.lengthFt <= 0 || row.lengthFt > 1000000) throw new Error(`${label}: required length must be between 0 and 1,000,000 ft.`);
    if (Math.abs(row.lengthFt * 100 - Math.round(row.lengthFt * 100)) > 1e-7) throw new Error(`${label}: length supports increments of 0.01 ft.`);
    return { label, lengthFt: row.lengthFt };
  });
  const cleanOptions = options.map(option => {
    const label = validLabel(option.label, optionLabels, "Stock option");
    if (!Number.isFinite(option.lengthFt) || option.lengthFt <= 0 || option.lengthFt > 1000000) throw new Error(`${label}: stock length must be between 0 and 1,000,000 ft.`);
    if (Math.abs(option.lengthFt * 100 - Math.round(option.lengthFt * 100)) > 1e-7) throw new Error(`${label}: length supports increments of 0.01 ft.`);
    if (!Number.isFinite(option.price) || option.price < 0 || option.price > 1000000000) throw new Error(`${label}: price must be between $0 and $1,000,000,000.`);
    if (Math.abs(option.price * 100 - Math.round(option.price * 100)) > 1e-7) throw new Error(`${label}: price must be entered to the nearest cent.`);
    return { label, lengthFt: option.lengthFt, price: Math.round(option.price * 100) / 100 };
  });
  const candidates = cleanRows.map(row => {
    const fitting = cleanOptions.filter(option => option.lengthFt + 1e-9 >= row.lengthFt)
      .map(option => ({ ...option, remainderFt: option.lengthFt - row.lengthFt }))
      .sort((a, b) => a.price - b.price || a.lengthFt - b.lengthFt || a.label.localeCompare(b.label));
    return { ...row, choices: fitting, selected: fitting[0] ?? null };
  });
  const summary = cleanOptions.map(option => {
    const assigned = candidates.filter(row => row.selected?.label === option.label);
    return { ...option, rowCount: assigned.length, totalFt: assigned.length * option.lengthFt,
      totalCost: Math.round(assigned.length * option.price * 100) / 100,
      nominalRemainderFt: assigned.reduce((sum, row) => sum + row.selected.remainderFt, 0) };
  });
  return {
    rows: candidates,
    options: summary,
    totals: {
      rows: candidates.length,
      coveredRows: candidates.filter(row => row.selected).length,
      uncoveredRows: candidates.filter(row => !row.selected).map(row => row.label),
      boardCount: candidates.filter(row => row.selected).length,
      totalCost: Math.round(summary.reduce((sum, option) => sum + option.totalCost, 0) * 100) / 100,
      nominalRemainderFt: summary.reduce((sum, option) => sum + option.nominalRemainderFt, 0)
    }
  };
}

function csvCell(value) {
  let text = String(value ?? "");
  if (/^[\t\r\n ]*[=+@\-]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function deckBoardCompareCsv(result) {
  const rows = [["Row", "Required cut length ft", "Selected stock", "Stock length ft", "Entered price USD", "Nominal remainder ft", "Status"]];
  for (const row of result.rows) rows.push([row.label, row.lengthFt, row.selected?.label ?? "", row.selected?.lengthFt ?? "", row.selected?.price.toFixed(2) ?? "", row.selected?.remainderFt.toFixed(2) ?? "", row.selected ? "Assigned" : "No listed board fits"]);
  rows.push(["TOTAL", "", "", "", result.totals.totalCost.toFixed(2), result.totals.nominalRemainderFt.toFixed(2), `${result.totals.boardCount} board${result.totals.boardCount === 1 ? "" : "s"}; ${result.totals.coveredRows}/${result.totals.rows} rows covered`]);
  return `${rows.map(row => row.map(csvCell).join(",")).join("\r\n")}\r\n`;
}
