const RATE_GALLONS_PER_1000_SQFT = 9;
const PAIL_GALLONS = 4.5;

export function estimateJointCompound(areaSqFt) {
  const area = Number(areaSqFt);
  if (!Number.isFinite(area) || area <= 0 || area > 100000) {
    throw new RangeError("Enter a board area greater than 0 and no more than 100,000 sq ft.");
  }
  const estimatedGallons = area * RATE_GALLONS_PER_1000_SQFT / 1000;
  const pails = Math.ceil(estimatedGallons / PAIL_GALLONS - 1e-12);
  return {
    areaSqFt: area,
    estimatedGallons,
    pailGallons: PAIL_GALLONS,
    pails,
    purchasedGallons: pails * PAIL_GALLONS,
    approximateCoverage: true
  };
}

export function jointCompoundCsv(result) {
  const quote = value => `"${String(value).replaceAll('"', '""')}"`;
  return [
    "field,value,unit",
    `board_area,${result.areaSqFt},sq ft`,
    `estimated_compound,${result.estimatedGallons.toFixed(2)},US gal`,
    `pail_size,${result.pailGallons},US gal`,
    `whole_pails,${result.pails},pails`,
    `purchased_volume,${result.purchasedGallons.toFixed(2)},US gal`,
    `coverage_basis,${quote("approximately two 4.5-gallon pails per 1000 sq ft, manufacturer FAQ")},`
  ].join("\r\n") + "\r\n";
}
