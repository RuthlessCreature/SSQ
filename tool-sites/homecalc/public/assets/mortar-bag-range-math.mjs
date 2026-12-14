function positive(value, name, maximum) {
  if (!Number.isFinite(value) || value <= 0 || value > maximum) {
    throw new RangeError(`${name} must be greater than zero and no more than ${maximum}.`);
  }
}

export function estimateMortarBagRange({ areaSqFt, coverageLowSqFtPerBag, coverageHighSqFtPerBag }) {
  const area = Number(areaSqFt);
  const lowCoverage = Number(coverageLowSqFtPerBag);
  const highCoverage = Number(coverageHighSqFtPerBag);
  positive(area, "Area", 10000000);
  positive(lowCoverage, "Lower coverage per bag", 100000);
  positive(highCoverage, "Upper coverage per bag", 100000);
  if (lowCoverage > highCoverage) {
    throw new RangeError("Lower coverage cannot exceed upper coverage.");
  }

  const bagsAtLowCoverage = Math.ceil(area / lowCoverage - 1e-10);
  const bagsAtHighCoverage = Math.ceil(area / highCoverage - 1e-10);
  return {
    bagsAtHighCoverage,
    bagsAtLowCoverage,
    crossesWholeBagBoundary: bagsAtHighCoverage !== bagsAtLowCoverage
  };
}
