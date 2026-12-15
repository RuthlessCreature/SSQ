const RATE_GALLONS_PER_1000_SQFT = 9;
const HIGH_RATE_GALLONS_PER_1000_SQFT = 10;
const PAIL_GALLONS = 4.5;

export function estimateJointCompound(areaSqFt) {
  const area = Number(areaSqFt);
  if (!Number.isFinite(area) || area <= 0 || area > 100000) {
    throw new RangeError("Enter a board area greater than 0 and no more than 100,000 sq ft.");
  }
  const estimatedGallons = area * RATE_GALLONS_PER_1000_SQFT / 1000;
  const estimatedGallonsHigh = area * HIGH_RATE_GALLONS_PER_1000_SQFT / 1000;
  const pails = Math.ceil(area / 500);
  const pailsHigh = Math.ceil(area / 450);
  return {
    areaSqFt: area,
    estimatedGallons,
    pailGallons: PAIL_GALLONS,
    pails,
    purchasedGallons: pails * PAIL_GALLONS,
    estimatedGallonsHigh,
    pailsHigh,
    purchasedGallonsHigh: pailsHigh * PAIL_GALLONS,
    approximateCoverage: true
  };
}

export function jointCompoundCsv(result) {
  const quote = value => `"${String(value).replaceAll('"', '""')}"`;
  return [
    "field,value,unit",
    `board_area,${result.areaSqFt},sq ft`,
    `estimated_compound_low,${result.estimatedGallons.toFixed(4)},US gal`,
    `estimated_compound_high,${result.estimatedGallonsHigh.toFixed(4)},US gal`,
    `pail_size,${result.pailGallons},US gal`,
    `whole_pails_low,${result.pails},pails`,
    `whole_pails_high,${result.pailsHigh},pails`,
    `purchased_volume_low,${result.purchasedGallons.toFixed(2)},US gal`,
    `purchased_volume_high,${result.purchasedGallonsHigh.toFixed(2)},US gal`,
    `coverage_basis,${quote("approximately 9 to 10 US gallons per 1000 sq ft, USG J2051 submittal")},`
  ].join("\r\n") + "\r\n";
}
