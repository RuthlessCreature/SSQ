export function calculatePaintTrial({ trialAreaSqFt, trialCoats, paintUsedGal, targetAreaSqFt, targetCoats, packageGallons, usableStockGal = 0 }) {
  const positive = (value, name, max = 1000000) => {
    if (!Number.isFinite(value) || value <= 0 || value > max) throw new Error(`${name} must be greater than zero and no more than ${max}.`);
    return value;
  };
  const toUnits = (value, name, scale, max, allowZero = false) => {
    if (!Number.isFinite(value) || value < 0 || (!allowZero && value === 0) || value > max) throw new Error(`${name} must be ${allowZero ? "zero or more" : "greater than zero"} and no more than ${max}.`);
    const units = Math.round(value * scale);
    if (Math.abs(value * scale - units) > 1e-7) throw new Error(`${name} supports increments of ${1 / scale}.`);
    return BigInt(units);
  };
  const coats = (value, name) => {
    if (!Number.isInteger(value) || value < 1 || value > 10) throw new Error(`${name} must be a whole number from 1 to 10.`);
    return value;
  };
  const ceilDiv = (numerator, denominator) => (numerator + denominator - 1n) / denominator;

  const trialAreaUnits = toUnits(positive(trialAreaSqFt, "Trial area"), "Trial area", 100, 1000000);
  const appliedCoats = coats(trialCoats, "Trial coats");
  const usedMilli = toUnits(positive(paintUsedGal, "Paint withdrawn", 10000), "Paint withdrawn", 1000, 10000);
  const targetAreaUnits = toUnits(positive(targetAreaSqFt, "Target area"), "Target area", 100, 1000000);
  const plannedCoats = coats(targetCoats, "Target coats");
  const packageMilli = toUnits(positive(packageGallons, "Package size", 1000), "Package size", 1000, 1000);
  const stockMilli = toUnits(usableStockGal, "Usable compatible stock", 1000, 10000, true);

  const requiredNumerator = targetAreaUnits * BigInt(plannedCoats) * usedMilli;
  const requiredDenominator = 1000n * trialAreaUnits * BigInt(appliedCoats);
  const requiredGallons = Number(requiredNumerator) / Number(requiredDenominator);
  const netNumerator = requiredNumerator * 1000n - stockMilli * requiredDenominator;
  const packagesBig = netNumerator <= 0n ? 0n : ceilDiv(netNumerator, requiredDenominator * packageMilli);
  if (packagesBig > 1000000000n) throw new Error("This input combination exceeds one billion packages; check the measured values and units.");
  const packages = Number(packagesBig);
  const purchasedGallons = Number(packagesBig * packageMilli) / 1000;
  const existingStockGallons = Number(stockMilli) / 1000;
  const additionalGallons = netNumerator <= 0n ? 0 : Number(netNumerator) / Number(requiredDenominator * 1000n);
  const remainingUsableGallons = Math.max(0, Number((stockMilli + packagesBig * packageMilli) * requiredDenominator - requiredNumerator * 1000n) / Number(requiredDenominator * 1000n));
  const oneFewerPackageStockMilli = stockMilli + (packagesBig - 1n) * packageMilli;
  const breakEvenCoverageForOneFewerPackage = packages > 0 && oneFewerPackageStockMilli > 0n
    ? Number(targetAreaUnits * 10n * BigInt(plannedCoats)) / Number(oneFewerPackageStockMilli)
    : null;

  return {
    observedWithdrawalPerCoat: Number(trialAreaUnits * 10n * BigInt(appliedCoats)) / Number(usedMilli),
    requiredGallons,
    existingStockGallons,
    additionalGallons,
    packages,
    packageGallons: Number(packageMilli) / 1000,
    purchasedGallons,
    remainingUsableGallons,
    breakEvenCoverageForOneFewerPackage,
    inputs: { trialAreaSqFt: Number(trialAreaUnits) / 100, trialCoats: appliedCoats, paintUsedGal: Number(usedMilli) / 1000, targetAreaSqFt: Number(targetAreaUnits) / 100, targetCoats: plannedCoats, usableStockGal: existingStockGallons }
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
    ["Product withdrawn for trial", result.inputs.paintUsedGal.toFixed(3), "US gal"],
    ["Observed withdrawal per coat", result.observedWithdrawalPerCoat.toFixed(2), "sq ft/US gal withdrawn/coat"],
    ["Target area", result.inputs.targetAreaSqFt.toFixed(2), "sq ft"],
    ["Target coats", result.inputs.targetCoats, "coats"],
    ["Projected total withdrawal", result.requiredGallons.toFixed(3), "US gal"],
    ["Usable compatible stock", result.existingStockGallons.toFixed(3), "US gal"],
    ["Additional product needed", result.additionalGallons.toFixed(3), "US gal"],
    ["Package size", result.packageGallons.toFixed(3), "US gal"],
    ["New packages to buy", result.packages, "packages"],
    ["Purchased volume", result.purchasedGallons.toFixed(3), "US gal"],
    ["Usable volume remaining after plan", result.remainingUsableGallons.toFixed(3), "US gal"]
  ];
  if (result.breakEvenCoverageForOneFewerPackage !== null) rows.push(["Withdrawal rate needed to buy one fewer package", result.breakEvenCoverageForOneFewerPackage.toFixed(2), "sq ft/US gal withdrawn/coat"]);
  return `${rows.map(row => row.map(csvCell).join(",")).join("\r\n")}\r\n`;
}
