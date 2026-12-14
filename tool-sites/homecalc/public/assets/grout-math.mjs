const SQ_FT_TO_SQ_M = 0.09290304;
const IN_TO_MM = 25.4;

export function calculateGrout({ areaSqFt, tileLengthIn, tileWidthIn, tileThicknessIn, jointWidthIn, factor, allowancePct, packageKg }) {
  const values = [areaSqFt, tileLengthIn, tileWidthIn, tileThicknessIn, jointWidthIn, factor, allowancePct, packageKg].map(Number);
  if (values.some(value => !Number.isFinite(value)) || values.some((value, index) => index !== 6 && value <= 0) || allowancePct < 0) {
    throw new RangeError("Use positive dimensions, area, factor, and package weight; allowance cannot be negative.");
  }

  const [area, tileLength, tileWidth, thickness, joint, productFactor, allowance, packageWeight] = values;
  const a = tileLength * IN_TO_MM;
  const b = tileWidth * IN_TO_MM;
  const c = thickness * IN_TO_MM;
  const d = joint * IN_TO_MM;
  const kgPerSqM = ((a + b) / (a * b)) * c * d * productFactor;
  const areaSqM = area * SQ_FT_TO_SQ_M;
  const netKg = kgPerSqM * areaSqM;
  const plannedKg = netKg * (1 + allowance / 100);
  return {
    areaSqM,
    kgPerSqM,
    netKg,
    plannedKg,
    packageCount: Math.ceil((plannedKg - 1e-10) / packageWeight),
    purchasedKg: Math.ceil((plannedKg - 1e-10) / packageWeight) * packageWeight
  };
}
