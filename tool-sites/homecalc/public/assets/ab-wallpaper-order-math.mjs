function nonnegativeMoney(value, label, max = 1_000_000) {
  if (value == null || !/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(String(value).trim())) {
    throw new RangeError(`${label} must be a nonnegative amount with at most two decimal places.`);
  }
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0 || amount > max) {
    throw new RangeError(`${label} must be from 0 to ${max}.`);
  }
  return amount;
}

export function estimateABWallpaperOrder({
  requiredDrops,
  usableDropsPerRoll,
  rollPriceA,
  rollPriceB,
  fixedLandedCharges
}) {
  const drops = Number(requiredDrops);
  const dropsPerRoll = Number(usableDropsPerRoll);
  if (!Number.isInteger(drops) || drops < 1 || drops > 100_000) {
    throw new RangeError("Enter a whole number of required wallpaper drops from 1 to 100,000.");
  }
  if (!Number.isInteger(dropsPerRoll) || dropsPerRoll < 1 || dropsPerRoll > 10_000) {
    throw new RangeError("Enter a whole number of usable drops per roll from 1 to 10,000.");
  }
  const priceA = nonnegativeMoney(rollPriceA, "A-roll all-in price");
  const priceB = nonnegativeMoney(rollPriceB, "B-roll all-in price");
  const charges = nonnegativeMoney(fixedLandedCharges, "Fixed order charges", 100_000_000);
  const dropsA = Math.ceil(drops / 2);
  const dropsB = Math.floor(drops / 2);
  const aRollsNeeded = Math.ceil(dropsA / dropsPerRoll);
  const bRollsNeeded = Math.ceil(dropsB / dropsPerRoll);
  const equalRollsEach = Math.max(aRollsNeeded, bRollsNeeded);
  const rollsTotal = 2 * equalRollsEach;
  const purchasedDropCapacity = rollsTotal * dropsPerRoll;
  return {
    requiredDrops: drops,
    dropsA,
    dropsB,
    usableDropsPerRoll: dropsPerRoll,
    aRollsNeeded,
    bRollsNeeded,
    equalRollsEach,
    rollsTotal,
    purchasedDropCapacity,
    extraDropCapacity: purchasedDropCapacity - drops,
    rollPriceA: priceA,
    rollPriceB: priceB,
    fixedLandedCharges: charges,
    landedTotal: (equalRollsEach * (Math.round(priceA * 100) + Math.round(priceB * 100)) + Math.round(charges * 100)) / 100
  };
}

export function abWallpaperOrderCsv(result) {
  const header = [
    "required_drops", "A_drops_needed", "B_drops_needed", "usable_drops_per_roll",
    "A_rolls_needed_before_equal_pair_rule", "B_rolls_needed_before_equal_pair_rule",
    "rolls_of_each_type_to_order", "total_rolls_to_order", "purchased_drop_capacity",
    "unused_drop_capacity", "A_roll_all_in_price", "B_roll_all_in_price",
    "fixed_landed_charges", "total_landed_order"
  ];
  const values = [
    result.requiredDrops, result.dropsA, result.dropsB, result.usableDropsPerRoll,
    result.aRollsNeeded, result.bRollsNeeded, result.equalRollsEach, result.rollsTotal,
    result.purchasedDropCapacity, result.extraDropCapacity, result.rollPriceA.toFixed(2),
    result.rollPriceB.toFixed(2), result.fixedLandedCharges.toFixed(2), result.landedTotal.toFixed(2)
  ];
  return `${header.join(",")}\r\n${values.join(",")}\r\n`;
}
