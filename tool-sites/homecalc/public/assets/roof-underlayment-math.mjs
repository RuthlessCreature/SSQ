export function estimateUnderlaymentRolls({ planes, coveragePerRollSqFt }) {
  if (!Array.isArray(planes) || planes.length < 1 || planes.length > 30) throw new Error("Enter between 1 and 30 roof planes.");
  if (!Number.isFinite(coveragePerRollSqFt) || coveragePerRollSqFt <= 0 || coveragePerRollSqFt > 1000000) throw new Error("Published coverage per roll must be greater than zero and no more than 1,000,000 sq ft.");
  const toHundredths = (value, label) => {
    if (!Number.isFinite(value) || value <= 0 || value > 1000000) throw new Error(`${label} must be greater than zero and no more than 1,000,000 sq ft.`);
    const units = Math.round(value * 100);
    if (Math.abs(value * 100 - units) > 1e-7) throw new Error(`${label} supports increments of 0.01 sq ft.`);
    return units;
  };
  const coverageUnits = toHundredths(coveragePerRollSqFt, "Coverage per roll");
  const labels = new Set();
  const resultPlanes = planes.map((plane, index) => {
    const label = String(plane.label ?? `Plane ${index + 1}`).trim();
    if (!label || labels.has(label.toLowerCase())) throw new Error("Roof-plane labels must be nonempty and unique.");
    labels.add(label.toLowerCase());
    const areaUnits = toHundredths(plane.areaSqFt, label);
    return { label, areaSqFt: areaUnits / 100, areaUnits };
  });
  const areaUnits = resultPlanes.reduce((sum, plane) => sum + plane.areaUnits, 0);
  const rolls = Math.floor((areaUnits + coverageUnits - 1) / coverageUnits);
  return {
    planes: resultPlanes,
    coveragePerRollSqFt,
    totalAreaSqFt: areaUnits / 100,
    rolls,
    publishedCoverageSqFt: rolls * coverageUnits / 100,
    nominalRemainingSqFt: (rolls * coverageUnits - areaUnits) / 100
  };
}

function csvCell(value) {
  let text = String(value ?? "");
  if (/^[\t\r\n ]*[=+@\-]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function underlaymentRollCsv(result) {
  const rows = [["Roof plane", "Measured sloped area sq ft", "Coverage per roll sq ft", "Whole rolls for combined area", "Nominal remaining coverage sq ft"]];
  for (const plane of result.planes) rows.push([plane.label, plane.areaSqFt.toFixed(2), result.coveragePerRollSqFt.toFixed(2), "", ""]);
  rows.push(["TOTAL", result.totalAreaSqFt.toFixed(2), result.coveragePerRollSqFt.toFixed(2), result.rolls, result.nominalRemainingSqFt.toFixed(2)]);
  return `${rows.map(row => row.map(csvCell).join(",")).join("\r\n")}\r\n`;
}
