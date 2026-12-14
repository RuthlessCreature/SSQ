const numericClose = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

function normalizeLine(line, name) {
  if (!line || typeof line.sku !== "string" || !line.sku.trim() || line.sku.trim().length > 100) {
    throw new RangeError(`${name} needs a product or SKU label of 1 to 100 characters.`);
  }
  const netArea = Number(line.netArea);
  const allowance = Number(line.allowance);
  const coverage = Number(line.coverage);
  if (![netArea, allowance, coverage].every(Number.isFinite) || netArea <= 0 || allowance < 0 || allowance > 100 || coverage <= 0) {
    throw new RangeError(`${name} needs positive area and coverage, and an allowance from 0 to 100%.`);
  }
  const adjustedArea = netArea * (1 + allowance / 100);
  const ratio = adjustedArea / coverage;
  const cartons = Math.ceil(ratio - Number.EPSILON * 8 * Math.max(1, ratio));
  return { netArea, allowance, coverage, adjustedArea, cartons, purchasedArea: cartons * coverage, sku: line.sku.trim() };
}

export function auditOrderHandoff({ reference, worksheet }) {
  const approved = normalizeLine(reference, "Approved takeoff");
  const loaded = normalizeLine(worksheet, "Worksheet");
  const displayedCartons = Number(worksheet.displayedCartons);
  if (!Number.isInteger(displayedCartons) || displayedCartons < 1) {
    throw new RangeError("Worksheet displayed cartons must be a positive whole number.");
  }
  const scopeMatches = numericClose(approved.netArea, loaded.netArea) && numericClose(approved.allowance, loaded.allowance);
  const productMatches = approved.sku.localeCompare(loaded.sku, undefined, { sensitivity: "accent" }) === 0 && numericClose(approved.coverage, loaded.coverage);
  const worksheetMathMatches = displayedCartons === loaded.cartons;
  const sameOrder = scopeMatches && productMatches && worksheetMathMatches && approved.cartons === loaded.cartons;
  return {
    approved,
    loaded,
    displayedCartons,
    checks: { scopeMatches, productMatches, worksheetMathMatches, sameOrder }
  };
}
