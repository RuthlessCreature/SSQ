function hundredths(value, label, max, allowZero = false) {
  const text = String(value ?? "").trim();
  const match = text.length <= 40 && text.match(/^(?:(\d+)(?:\.(\d*))?|\.(\d+))$/);
  const fraction = match ? (match[2] ?? match[3] ?? "").replace(/0+$/, "") : "";
  if (!match || fraction.length > 2) throw new RangeError(`${label} must be a decimal with at most two decimal places.`);
  const units = BigInt(match[1] ?? "0") * 100n + BigInt(fraction.padEnd(2, "0") || "0");
  if ((!allowZero && units === 0n) || units > BigInt(max) * 100n) {
    throw new RangeError(`${label} must be ${allowZero ? "between 0 and" : "greater than 0 and no more than"} ${max}.`);
  }
  return units;
}

function packagesFor(quantity, coverage) {
  return (quantity + coverage - 1n) / coverage;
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
  const roofArea = hundredths(roofAreaSqFt, "Measured sloped roof area", 1000000);
  const fieldCoverage = hundredths(fieldCoveragePerBundleSqFt, "Field-shingle coverage per bundle", 1000);
  const allowance = hundredths(fieldAllowancePct, "Field-shingle allowance", 100, true);
  const starterLength = hundredths(starterEdgeLengthFt, "Measured starter-edge length", 1000000, true);
  const starterCoverage = hundredths(starterCoveragePerBundleFt, "Starter coverage per bundle", 1000);
  const capLength = hundredths(hipRidgeLengthFt, "Measured hip-and-ridge length", 1000000, true);
  const capCoverage = hundredths(hipRidgeCoveragePerBundleFt, "Hip-and-ridge coverage per bundle", 1000);

  // Keep the allowance product exact until after whole-bundle rounding.
  const fieldAreaNumerator = roofArea * (10000n + allowance);
  const fieldBundles = packagesFor(fieldAreaNumerator, fieldCoverage * 10000n);
  const starterBundles = packagesFor(starterLength, starterCoverage);
  const hipRidgeBundles = packagesFor(capLength, capCoverage);
  const decimal = units => Number(units) / 100;
  return {
    roofAreaSqFt: decimal(roofArea),
    fieldCoveragePerBundleSqFt: decimal(fieldCoverage),
    fieldAllowancePct: decimal(allowance),
    fieldAreaWithAllowance: Number(fieldAreaNumerator) / 1000000,
    fieldBundles: Number(fieldBundles),
    fieldPurchasedCoverageSqFt: decimal(fieldBundles * fieldCoverage),
    starterEdgeLengthFt: decimal(starterLength),
    starterCoveragePerBundleFt: decimal(starterCoverage),
    starterBundles: Number(starterBundles),
    starterPurchasedCoverageFt: decimal(starterBundles * starterCoverage),
    hipRidgeLengthFt: decimal(capLength),
    hipRidgeCoveragePerBundleFt: decimal(capCoverage),
    hipRidgeBundles: Number(hipRidgeBundles),
    hipRidgePurchasedCoverageFt: decimal(hipRidgeBundles * capCoverage)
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
