const bagYields = Object.freeze({
  40: 0.30,
  50: 0.375,
  60: 0.45,
  80: 0.60,
  90: 0.675
});

function numeric(value, label) {
  if (value === null || value === undefined || (typeof value === "string" && !value.trim())) {
    throw new RangeError(`${label} is required.`);
  }
  return Number(value);
}

function nonnegative(value, label, max = 1_000_000) {
  const number = numeric(value, label);
  if (!Number.isFinite(number) || number < 0 || number > max) {
    throw new RangeError(`${label} must be from 0 to ${max}.`);
  }
  return number;
}

function money(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function roundVolume(value) {
  return Math.round((value + Number.EPSILON) * 1_000_000) / 1_000_000;
}

export function compareConcreteQuotes({
  projectVolumeCuFt,
  allowancePercent,
  bagSizeLb,
  bagPriceEach,
  bagFlatCharges,
  readyMixQuoteYards,
  readyMixLandedTotal
}) {
  const volume = numeric(projectVolumeCuFt, "Project volume");
  const reserve = nonnegative(allowancePercent, "Allowance percent", 100);
  const size = numeric(bagSizeLb, "Bag size");
  if (!Number.isFinite(volume) || volume <= 0 || volume > 100_000) {
    throw new RangeError("Project volume must be greater than 0 and no more than 100,000 cu ft.");
  }
  if (!Object.hasOwn(bagYields, size)) {
    throw new RangeError("Choose a listed QUIKRETE Concrete Mix bag size.");
  }
  const unitPrice = nonnegative(bagPriceEach, "Bagged mix all-in price per bag", 1_000_000);
  const bagCharges = nonnegative(bagFlatCharges, "Bag-order flat charges", 100_000_000);
  const readyYards = numeric(readyMixQuoteYards, "Ready-mix quote volume");
  if (!Number.isFinite(readyYards) || readyYards < 0 || readyYards > 100_000) {
    throw new RangeError("Ready-mix quote volume must be from 0 to 100,000 cubic yards.");
  }
  const readyTotal = nonnegative(readyMixLandedTotal, "Ready-mix all-in quote", 100_000_000);
  const required = volume * (1 + reserve / 100);
  const requiredCuFt = Number(required.toPrecision(15));
  const bagYieldCuFt = bagYields[size];
  const ratio = required / bagYieldCuFt;
  const nearest = Math.round(ratio);
  const bags = Math.max(1, Math.abs(ratio - nearest) <= 4 * Number.EPSILON * ratio ? nearest : Math.ceil(ratio));
  if (bags > 1_000_000) throw new RangeError("Bag count is above the supported comparison limit.");
  const baggedSupplyCuFt = roundVolume(bags * bagYieldCuFt);
  const readySupplyCuFt = Number((readyYards * 27).toPrecision(15));
  const readyAdequate = readySupplyCuFt >= required || Math.abs(readySupplyCuFt - required) <= 4 * Number.EPSILON * required;
  let lowerLandedQuote = "No adequate ready-mix quote";
  if (readyAdequate) {
    const bagTotal = money(bags * unitPrice + bagCharges);
    const readyCost = money(readyTotal);
    lowerLandedQuote = bagTotal < readyCost ? "Bagged mix" : readyCost < bagTotal ? "Ready-mix delivery" : "Tie";
  }
  return {
    projectVolumeCuFt: volume,
    allowancePercent: reserve,
    requiredCuFt,
    bagSizeLb: size,
    bagYieldCuFt,
    bagPriceEach: unitPrice,
    bagFlatCharges: bagCharges,
    bags,
    baggedSupplyCuFt,
    baggedSurplusCuFt: roundVolume(baggedSupplyCuFt - requiredCuFt),
    bagWeightLb: bags * size,
    bagLandedTotal: money(bags * unitPrice + bagCharges),
    readyMixQuoteYards: readyYards,
    readyMixSupplyCuFt: readySupplyCuFt,
    readyMixSurplusCuFt: readyAdequate ? roundVolume(readySupplyCuFt - requiredCuFt) : null,
    readyMixLandedTotal: money(readyTotal),
    readyAdequate,
    lowerLandedQuote
  };
}

export function concreteQuoteCsv(result) {
  const header = [
    "project_volume_cu_ft", "allowance_percent", "volume_to_cover_cu_ft", "bag_size_lb",
    "published_yield_cu_ft_per_bag", "bags_to_buy", "bagged_volume_cu_ft",
    "bagged_surplus_cu_ft", "total_bag_weight_lb", "bagged_landed_total",
    "ready_mix_quote_cu_yd", "ready_mix_volume_cu_ft", "ready_mix_surplus_cu_ft",
    "ready_mix_landed_total", "ready_mix_adequate", "lower_landed_quote",
    "bag_price_each_usd", "bag_flat_charges_usd"
  ];
  const values = [
    result.projectVolumeCuFt, result.allowancePercent, result.requiredCuFt, result.bagSizeLb,
    result.bagYieldCuFt, result.bags, result.baggedSupplyCuFt,
    result.baggedSurplusCuFt.toFixed(3), result.bagWeightLb, result.bagLandedTotal.toFixed(2),
    result.readyMixQuoteYards, result.readyMixSupplyCuFt,
    result.readyMixSurplusCuFt === null ? "" : result.readyMixSurplusCuFt.toFixed(3),
    result.readyMixLandedTotal.toFixed(2), result.readyAdequate, result.lowerLandedQuote,
    result.bagPriceEach.toFixed(2), result.bagFlatCharges.toFixed(2)
  ];
  return `${header.join(",")}\r\n${values.join(",")}\r\n`;
}
