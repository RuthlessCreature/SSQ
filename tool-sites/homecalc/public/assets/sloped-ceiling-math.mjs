export function calculateSlopedPaint({
  ridgeLengthFt,
  spanFt,
  riseFt,
  ceilingOpeningSqFt,
  gableOpeningSqFt,
  ceilingCoverage,
  ceilingCoats,
  ceilingPackageGal,
  gableCoverage,
  gableCoats,
  gablePackageGal
}) {
  const values = {
    ridgeLengthFt, spanFt, riseFt, ceilingOpeningSqFt, gableOpeningSqFt,
    ceilingCoverage, ceilingCoats, ceilingPackageGal, gableCoverage, gableCoats, gablePackageGal
  };
  const numeric = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, Number(value)]));
  if (Object.values(numeric).some(value => !Number.isFinite(value))) {
    throw new RangeError("Enter finite numeric values for all dimensions and coating inputs.");
  }

  const positive = ["ridgeLengthFt", "spanFt", "riseFt", "ceilingCoverage", "ceilingCoats", "ceilingPackageGal", "gableCoverage", "gableCoats", "gablePackageGal"];
  if (positive.some(key => numeric[key] <= 0) || numeric.ceilingOpeningSqFt < 0 || numeric.gableOpeningSqFt < 0) {
    throw new RangeError("Dimensions, coverage, coats, and package sizes must be positive; opening areas cannot be negative.");
  }
  if (![numeric.ceilingCoats, numeric.gableCoats].every(Number.isInteger)) {
    throw new RangeError("Enter whole-number coat counts.");
  }

  const slopeLengthFt = Math.hypot(numeric.spanFt / 2, numeric.riseFt);
  const grossCeilingSqFt = 2 * numeric.ridgeLengthFt * slopeLengthFt;
  const grossGablesSqFt = numeric.spanFt * numeric.riseFt;
  if (numeric.ceilingOpeningSqFt > grossCeilingSqFt || numeric.gableOpeningSqFt > grossGablesSqFt) {
    throw new RangeError("Opening area cannot exceed the gross area of its surface group.");
  }

  const line = (grossArea, openings, coverage, coats, packageSize) => {
    const netAreaSqFt = grossArea - openings;
    const coatAreaSqFt = netAreaSqFt * coats;
    const gallons = coatAreaSqFt / coverage;
    const packages = Math.ceil((gallons - 1e-10) / packageSize);
    return { grossAreaSqFt: grossArea, openingSqFt: openings, netAreaSqFt, coatAreaSqFt, gallons, packages, purchasedGallons: packages * packageSize };
  };

  return {
    slopeLengthFt,
    grossCeilingSqFt,
    grossGablesSqFt,
    ceiling: line(grossCeilingSqFt, numeric.ceilingOpeningSqFt, numeric.ceilingCoverage, numeric.ceilingCoats, numeric.ceilingPackageGal),
    gables: line(grossGablesSqFt, numeric.gableOpeningSqFt, numeric.gableCoverage, numeric.gableCoats, numeric.gablePackageGal)
  };
}
