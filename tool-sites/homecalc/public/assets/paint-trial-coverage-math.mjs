export function calculatePaintTrial({ trialAreaSqFt, trialCoats, paintUsedGal, targetAreaSqFt, targetCoats, packageGallons, labelLowCoverage, labelHighCoverage }) {
  const positive = (value, name, max = 1000000) => {
    if (!Number.isFinite(value) || value <= 0 || value > max) throw new Error(`${name} must be greater than zero and no more than ${max}.`);
    return value;
  };
  const area = (value, name) => {
    positive(value, name);
    if (Math.abs(value * 100 - Math.round(value * 100)) > 1e-7) throw new Error(`${name} supports increments of 0.01 sq ft.`);
    return value;
  };
  const coats = (value, name) => {
    if (!Number.isInteger(value) || value < 1 || value > 10) throw new Error(`${name} must be a whole number from 1 to 10.`);
    return value;
  };
  const volume = (value, name, max = 10000) => {
    positive(value, name, max);
    if (Math.abs(value * 1000 - Math.round(value * 1000)) > 1e-7) throw new Error(`${name} supports increments of 0.001 gal.`);
    return value;
  };

  const trialArea = area(trialAreaSqFt, "Trial area");
  const appliedCoats = coats(trialCoats, "Trial coats");
  const used = volume(paintUsedGal, "Paint used");
  const targetArea = area(targetAreaSqFt, "Target area");
  const plannedCoats = coats(targetCoats, "Target coats");
  const packageSize = volume(packageGallons, "Package size", 1000);
  const labelLow = positive(labelLowCoverage, "Lower label coverage", 10000);
  const labelHigh = positive(labelHighCoverage, "Upper label coverage", 10000);
  for (const [value, name] of [[labelLow, "Lower label coverage"], [labelHigh, "Upper label coverage"]]) {
    if (Math.abs(value * 100 - Math.round(value * 100)) > 1e-7) throw new Error(`${name} supports increments of 0.01 sq ft/gal.`);
  }
  if (labelLow > labelHigh) throw new Error("Lower label coverage cannot exceed upper label coverage.");

  const observedCoveragePerCoat = trialArea * appliedCoats / used;
  const requiredGallons = targetArea * plannedCoats / observedCoveragePerCoat;
  const packages = Math.ceil(requiredGallons / packageSize - 1e-12);
  const purchasedGallons = packages * packageSize;
  return {
    observedCoveragePerCoat,
    requiredGallons,
    packages,
    packageGallons: packageSize,
    purchasedGallons,
    nominalRemainderGallons: purchasedGallons - requiredGallons,
    labelPosition: observedCoveragePerCoat < labelLow ? "below" : observedCoveragePerCoat > labelHigh ? "above" : "within",
    breakEvenCoverageForOneFewerPackage: packages > 1 ? targetArea * plannedCoats / ((packages - 1) * packageSize) : null,
    inputs: { trialAreaSqFt: trialArea, trialCoats: appliedCoats, paintUsedGal: used, targetAreaSqFt: targetArea, targetCoats: plannedCoats, labelLowCoverage: labelLow, labelHighCoverage: labelHigh }
  };
}

function csvCell(value) {
  let text = String(value ?? "");
  if (/^[\t\r\n ]*[=+@\-]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function paintTrialCsv(result) {
  const rows = [
    ["Measure", "Value", "Unit"],
    ["Trial area", result.inputs.trialAreaSqFt.toFixed(2), "sq ft"],
    ["Trial coats", result.inputs.trialCoats, "coats"],
    ["Paint used on trial", result.inputs.paintUsedGal.toFixed(3), "US gal"],
    ["Observed coverage per coat", result.observedCoveragePerCoat.toFixed(2), "sq ft/US gal"],
    ["Target area", result.inputs.targetAreaSqFt.toFixed(2), "sq ft"],
    ["Target coats", result.inputs.targetCoats, "coats"],
    ["Projected paint", result.requiredGallons.toFixed(3), "US gal"],
    ["Package size", result.packageGallons.toFixed(3), "US gal"],
    ["Packages to buy", result.packages, "packages"],
    ["Nominal remainder", result.nominalRemainderGallons.toFixed(3), "US gal"],
    ["Label coverage comparison", result.labelPosition, ""]
  ];
  return `${rows.map(row => row.map(csvCell).join(",")).join("\r\n")}\r\n`;
}
