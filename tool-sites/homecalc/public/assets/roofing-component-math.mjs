function positive(value, label, max) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0 || number > max) throw new RangeError(`${label} must be greater than 0 and no more than ${max}.`);
  return number;
}

function nonNegative(value, label, max) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0 || number > max) throw new RangeError(`${label} must be between 0 and ${max}.`);
  return number;
}

function packagesFor(quantity, coverage) {
  return quantity === 0 ? 0 : Math.ceil(quantity / coverage - 1e-12);
}

function roundQuantity(value) {
  return Math.round((value + Number.EPSILON) * 1e6) / 1e6;
}

export function estimateRoofingComponents({
  roofAreaSqFt,
  fieldCoveragePerBundleSqFt = 32.8,
  fieldAllowancePct = 10,
  starterEdgeLengthFt,
  starterCoveragePerBundleFt = 105,
  hipRidgeLengthFt,
  hipRidgeCoveragePerBundleFt = 33.3
}) {
  const roofArea = positive(roofAreaSqFt, "Measured sloped roof area", 1000000);
  const fieldCoverage = positive(fieldCoveragePerBundleSqFt, "Field-shingle coverage per bundle", 1000);
  const allowance = nonNegative(fieldAllowancePct, "Field-shingle allowance", 100);
  const starterLength = nonNegative(starterEdgeLengthFt, "Measured starter-edge length", 1000000);
  const starterCoverage = positive(starterCoveragePerBundleFt, "Starter coverage per bundle", 1000);
  const capLength = nonNegative(hipRidgeLengthFt, "Measured hip-and-ridge length", 1000000);
  const capCoverage = positive(hipRidgeCoveragePerBundleFt, "Hip-and-ridge coverage per bundle", 1000);

  const fieldAreaWithAllowance = roundQuantity(roofArea * (1 + allowance / 100));
  const fieldBundles = packagesFor(fieldAreaWithAllowance, fieldCoverage);
  const starterBundles = packagesFor(starterLength, starterCoverage);
  const hipRidgeBundles = packagesFor(capLength, capCoverage);
  return {
    roofAreaSqFt: roofArea,
    fieldCoveragePerBundleSqFt: fieldCoverage,
    fieldAllowancePct: allowance,
    fieldAreaWithAllowance,
    fieldBundles,
    fieldPurchasedCoverageSqFt: roundQuantity(fieldBundles * fieldCoverage),
    starterEdgeLengthFt: starterLength,
    starterCoveragePerBundleFt: starterCoverage,
    starterBundles,
    starterPurchasedCoverageFt: roundQuantity(starterBundles * starterCoverage),
    hipRidgeLengthFt: capLength,
    hipRidgeCoveragePerBundleFt: capCoverage,
    hipRidgeBundles,
    hipRidgePurchasedCoverageFt: roundQuantity(hipRidgeBundles * capCoverage)
  };
}

export function roofingComponentsCsv(result) {
  return [
    "component,input,unit,package_coverage,unit,whole_packages,purchased_coverage,unit",
    `field shingles,${result.fieldAreaWithAllowance},sq ft,${result.fieldCoveragePerBundleSqFt},sq ft per bundle,${result.fieldBundles},${result.fieldPurchasedCoverageSqFt},sq ft`,
    `Starter Strip Plus,${result.starterEdgeLengthFt},linear ft,${result.starterCoveragePerBundleFt},linear ft per bundle,${result.starterBundles},${result.starterPurchasedCoverageFt},linear ft`,
    `RIZERidge hip and ridge,${result.hipRidgeLengthFt},linear ft,${result.hipRidgeCoveragePerBundleFt},linear ft per bundle,${result.hipRidgeBundles},${result.hipRidgePurchasedCoverageFt},linear ft`
  ].join("\r\n") + "\r\n";
}
