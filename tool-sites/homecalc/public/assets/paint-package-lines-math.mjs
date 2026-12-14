const MAX_LARGE_PACK_CANDIDATES = 5000;
const EPSILON = 1e-10;

export function comparePaintPackageLines(lines) {
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new RangeError("Add at least one paint product line.");
  }

  return lines.map(line => {
    const values = [
      line.areaSqFt, line.coats, line.coverageSqFtPerGal, line.reserveGal,
      line.largeSizeGal, line.largePrice, line.smallSizeGal, line.smallPrice
    ].map(Number);
    if (values.some(value => !Number.isFinite(value))) {
      throw new RangeError("Enter finite numbers for each paint line.");
    }
    const [area, coats, coverage, reserve, largeSize, largePrice, smallSize, smallPrice] = values;
    if (area <= 0 || coats <= 0 || !Number.isInteger(coats) || coverage <= 0 || reserve < 0 || largeSize <= smallSize || smallSize <= 0 || largePrice <= 0 || smallPrice <= 0) {
      throw new RangeError("Area, coats, coverage, package sizes, and prices must be positive; coats must be whole; reserve cannot be negative; large pack size must exceed small pack size.");
    }

    const theoreticalGal = area * coats / coverage;
    const targetGal = theoreticalGal + reserve;
    const maxLargeCount = Math.ceil((targetGal - EPSILON) / largeSize);
    if (maxLargeCount > MAX_LARGE_PACK_CANDIDATES) {
      throw new RangeError("This quantity is too large to compare safely; check the area and package-size units.");
    }

    let best = null;
    for (let largeCount = 0; largeCount <= maxLargeCount; largeCount += 1) {
      const remaining = Math.max(0, targetGal - largeCount * largeSize);
      const smallCount = Math.max(0, Math.ceil((remaining - EPSILON) / smallSize));
      const purchasedGal = largeCount * largeSize + smallCount * smallSize;
      const cost = largeCount * largePrice + smallCount * smallPrice;
      const candidate = { largeCount, smallCount, purchasedGal, surplusGal: purchasedGal - targetGal, cost };
      if (!best) {
        best = candidate;
        continue;
      }
      const costDifference = cost - best.cost;
      const tiedOnCost = Math.abs(costDifference) < 0.005;
      const lessSurplus = candidate.surplusGal < best.surplusGal - EPSILON;
      const tiedOnSurplus = Math.abs(candidate.surplusGal - best.surplusGal) < EPSILON;
      const fewerPackages = largeCount + smallCount < best.largeCount + best.smallCount;
      if (costDifference < -0.005 || (tiedOnCost && (lessSurplus || (tiedOnSurplus && fewerPackages)))) {
        best = candidate;
      }
    }

    const largeOnlyCount = Math.ceil((targetGal - EPSILON) / largeSize);
    const largeOnlyCost = largeOnlyCount * largePrice;
    return {
      id: line.id,
      label: line.label,
      theoreticalGal,
      targetGal,
      ...best,
      largeOnlyCount,
      largeOnlyCost,
      savingsVsLargeOnly: largeOnlyCost - best.cost
    };
  });
}
