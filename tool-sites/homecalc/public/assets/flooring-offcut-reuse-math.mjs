export function matchFlooringOffcuts({ offcuts, requiredPieces, kerfIn, minimumPieceIn, stockLengthIn }) {
  if (!Array.isArray(offcuts) || offcuts.length > 100) throw new Error("Enter no more than 100 measured offcuts.");
  if (!Array.isArray(requiredPieces) || requiredPieces.length < 1 || requiredPieces.length > 100) throw new Error("Enter between 1 and 100 planned starter cuts.");
  const units = (value, label, max = 1000000) => {
    if (!Number.isFinite(value) || value <= 0 || value > max) throw new Error(`${label} must be greater than zero and no more than ${max} in.`);
    const result = Math.round(value * 1000);
    if (Math.abs(value * 1000 - result) > 1e-7) throw new Error(`${label} supports increments of 0.001 in.`);
    return result;
  };
  const stock = units(stockLengthIn, "Stock plank length");
  const kerf = units(kerfIn, "Saw kerf", 1000);
  const minimum = units(minimumPieceIn, "Minimum permitted piece length");
  if (minimum > stock) throw new Error("Minimum permitted piece length cannot exceed the selected stock plank.");
  if (kerf >= stock) throw new Error("Saw kerf must be shorter than the selected stock plank.");
  const labelsFor = (items, type) => {
    const labels = new Set();
    return items.map((item, i) => {
      const label = String(item.label ?? `${type} ${i + 1}`).trim();
      if (!label || labels.has(label.toLowerCase())) throw new Error(`${type} labels must be nonempty and unique.`);
      labels.add(label.toLowerCase());
      return { ...item, label };
    });
  };
  const cleanOffcuts = labelsFor(offcuts, "Offcut").map(item => {
    const lengthUnits = units(item.lengthIn, `${item.label} length`);
    if (lengthUnits > stock) throw new Error(`${item.label} cannot be longer than the selected stock plank.`);
    return { label: item.label, lengthUnits, lengthIn: lengthUnits / 1000 };
  }).sort((a, b) => a.lengthUnits - b.lengthUnits || a.label.localeCompare(b.label));
  const cuts = labelsFor(requiredPieces, "Starter cut").map(item => {
    const lengthUnits = units(item.lengthIn, `${item.label} length`);
    if (lengthUnits < minimum) throw new Error(`${item.label} is shorter than the entered minimum permitted piece length.`);
    if (lengthUnits > stock) throw new Error(`${item.label} cannot be longer than one selected stock plank.`);
    return { label: item.label, lengthUnits, lengthIn: lengthUnits / 1000 };
  }).sort((a, b) => a.lengthUnits - b.lengthUnits || a.label.localeCompare(b.label));

  let offcutIndex = 0;
  const matched = cuts.map(cut => {
    while (offcutIndex < cleanOffcuts.length && cleanOffcuts[offcutIndex].lengthUnits < cut.lengthUnits + kerf) offcutIndex++;
    const offcut = cleanOffcuts[offcutIndex];
    if (!offcut) return { ...cut, offcutLabel: null, offcutLengthIn: null, remainderIn: null, source: "Needs new stock" };
    offcutIndex++;
    return { ...cut, offcutLabel: offcut.label, offcutLengthIn: offcut.lengthIn, remainderIn: (offcut.lengthUnits - cut.lengthUnits - kerf) / 1000, source: "Measured offcut" };
  });
  const reused = matched.filter(item => item.offcutLabel);
  const unmatched = matched.filter(item => !item.offcutLabel);
  return {
    stockLengthIn, kerfIn, minimumPieceIn,
    matched,
    totals: {
      requiredCuts: cuts.length,
      offcutsAvailable: cleanOffcuts.length,
      reusedCuts: reused.length,
    unmatchedCuts: unmatched.length,
      reusableOffcutsLeft: cleanOffcuts.length - reused.length,
      remainderFromMatchedCutsIn: reused.reduce((sum, item) => sum + item.remainderIn, 0)
    }
  };
}

function csvCell(value) {
  let text = String(value ?? "");
  if (/^[\t\r\n ]*[=+@\-]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function flooringOffcutCsv(result) {
  const rows = [["Planned starter cut", "Required length in", "Source", "Matched offcut", "Offcut length in", "Kerf in", "Remainder not reused in"]];
  for (const cut of result.matched) rows.push([cut.label, cut.lengthIn.toFixed(3), cut.source, cut.offcutLabel ?? "", cut.offcutLengthIn?.toFixed(3) ?? "", result.kerfIn.toFixed(3), cut.remainderIn?.toFixed(3) ?? ""]);
  rows.push(["TOTAL", result.totals.requiredCuts, `${result.totals.reusedCuts} reused; ${result.totals.unmatchedCuts} still need stock`, "", "", "", result.totals.remainderFromMatchedCutsIn.toFixed(3)]);
  return `${rows.map(row => row.map(csvCell).join(",")).join("\r\n")}\r\n`;
}
