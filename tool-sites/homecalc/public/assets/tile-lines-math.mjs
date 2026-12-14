const cartonsFor = (area, allowance, coverage) => {
  const adjustedArea = area * (1 + allowance / 100);
  const ratio = adjustedArea / coverage;
  const nearest = Math.round(ratio);
  const tolerance = Number.EPSILON * 8 * Math.max(1, ratio);
  const count = nearest > 0 && Math.abs(ratio - nearest) <= tolerance ? nearest : Math.ceil(ratio);
  return { area, adjustedArea, cartons: count, purchasedArea: count * coverage, leftoverArea: count * coverage - adjustedArea };
};

export function calculateSeparatedTileLines({ floorArea, floorAllowance, floorCarton, wallArea, wallAllowance, wallCarton, profileRun, profileStock, jointsAllowed }) {
  const values = [floorArea, floorAllowance, floorCarton, wallArea, wallAllowance, wallCarton, profileRun, profileStock].map(Number);
  if (values.some((value, index) => !Number.isFinite(value) || (index !== 1 && index !== 4 && value <= 0) || ((index === 1 || index === 4) && (value < 0 || value > 100)))) {
    throw new RangeError("Enter positive areas and package sizes, with separate allowances from 0 to 100%.");
  }
  if (typeof jointsAllowed !== "boolean") throw new RangeError("Specify whether the profile run allows a joint.");
  const [floorSqFt, floorWaste, floorCoverage, wallSqFt, wallWaste, wallCoverage, runFt, stockFt] = values;
  const ratio = runFt / stockFt;
  const pieces = Math.ceil(ratio - Number.EPSILON * 8 * Math.max(1, ratio));
  const profilePieces = runFt <= stockFt || jointsAllowed ? pieces : null;
  return {
    floor: cartonsFor(floorSqFt, floorWaste, floorCoverage),
    wall: cartonsFor(wallSqFt, wallWaste, wallCoverage),
    profile: {
      runFt,
      stockFt,
      pieces: profilePieces,
      purchasedFt: profilePieces === null ? null : profilePieces * stockFt,
      nominalRemainderFt: profilePieces === null ? null : profilePieces * stockFt - runFt,
      jointRequired: runFt > stockFt
    }
  };
}
