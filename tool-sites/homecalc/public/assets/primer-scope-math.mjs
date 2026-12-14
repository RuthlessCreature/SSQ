export function comparePrimerScopes({ patchAreaSqFt, fullAreaSqFt, coverageLow, coverageHigh, patchPackageGal, fullPackageGal }) {
  const values = [patchAreaSqFt, fullAreaSqFt, coverageLow, coverageHigh, patchPackageGal, fullPackageGal].map(Number);
  if (values.some(value => !Number.isFinite(value) || value <= 0)) {
    throw new RangeError("Enter positive areas, coverage values, and package sizes.");
  }
  const [patchArea, fullArea, low, high, patchPackage, fullPackage] = values;
  if (patchArea > fullArea || low > high) throw new RangeError("Patch area must not exceed the full area, and low coverage must not exceed high coverage.");
  const scope = (area, packageGal) => {
    const gallonsAtLowCoverage = area / low;
    const gallonsAtHighCoverage = area / high;
    return {
      area,
      gallonsAtLowCoverage,
      gallonsAtHighCoverage,
      packagesAtLowCoverage: Math.ceil((gallonsAtLowCoverage - 1e-10) / packageGal),
      packagesAtHighCoverage: Math.ceil((gallonsAtHighCoverage - 1e-10) / packageGal)
    };
  };
  return {
    patch: scope(patchArea, patchPackage),
    full: scope(fullArea, fullPackage),
    coverageLow: low,
    coverageHigh: high,
    patchPackageGal: patchPackage,
    fullPackageGal: fullPackage
  };
}
