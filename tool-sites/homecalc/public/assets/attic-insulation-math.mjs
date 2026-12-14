const coverageRows = Object.freeze([
  { rValue: "R-30", bagsPer1000SqFt: 14.6, maxCoverageSqFt: 68.5 },
  { rValue: "R-38", bagsPer1000SqFt: 19, maxCoverageSqFt: 52.6 },
  { rValue: "R-49", bagsPer1000SqFt: 25, maxCoverageSqFt: 39.9 },
  { rValue: "R-60", bagsPer1000SqFt: 31.5, maxCoverageSqFt: 31.8 }
]);

export function compareAttiCatBagCounts(atticAreaSqFt) {
  const area = Number(atticAreaSqFt);
  if (!Number.isFinite(area) || area <= 0 || area > 1000000) {
    throw new RangeError("Enter a measured attic area greater than 0 and no more than 1,000,000 sq ft.");
  }
  return {
    atticAreaSqFt: area,
    options: coverageRows.map(row => {
      const byBagsPer1000 = Math.ceil(area * row.bagsPer1000SqFt / 1000 - 1e-12);
      const byMaxCoverage = Math.ceil(area / row.maxCoverageSqFt - 1e-12);
      return { ...row, byBagsPer1000, byMaxCoverage, bagsToBuy: Math.max(byBagsPer1000, byMaxCoverage) };
    })
  };
}

export function atticInsulationCsv(result) {
  return [
    "attic_area_sq_ft,r_value,bags_per_1000_sq_ft,maximum_coverage_sq_ft_per_bag,bags_from_rate,bags_from_max_coverage,bags_to_buy_conservative",
    ...result.options.map(row => [result.atticAreaSqFt, row.rValue, row.bagsPer1000SqFt, row.maxCoverageSqFt, row.byBagsPer1000, row.byMaxCoverage, row.bagsToBuy].join(","))
  ].join("\r\n") + "\r\n";
}
