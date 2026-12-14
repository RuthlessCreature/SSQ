const positive = (value, name) => {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) throw new RangeError(`${name} must be greater than zero`);
  return number;
};

const minimum = (value, name, lowerBound) => {
  const number = positive(value, name);
  if (number < lowerBound) throw new RangeError(`${name} must be at least ${lowerBound}`);
  return number;
};

export function estimateSolidStairConcrete({ stepCount, riseIn, treadRunIn, widthIn, bagYieldFt3 }) {
  const count = positive(stepCount, "Step count");
  const rise = minimum(riseIn, "Rise", 0.001);
  const treadRun = minimum(treadRunIn, "Tread run", 0.001);
  const width = minimum(widthIn, "Stair width", 0.001);
  const yieldPerBag = minimum(bagYieldFt3, "Bag yield", 0.001);
  if (!Number.isSafeInteger(count)) throw new RangeError("Step count must be a safe whole number");

  const accumulatedStepHeights = count * (count + 1) / 2;
  const crossSectionAreaIn2 = rise * treadRun * accumulatedStepHeights;
  const volumeIn3 = width * crossSectionAreaIn2;
  const volumeFt3 = volumeIn3 / 1728;
  const bagRatio = volumeFt3 / yieldPerBag;
  const nearestWholeBag = Math.round(bagRatio);
  const floatingTolerance = Number.EPSILON * Math.max(1, Math.abs(bagRatio)) * 8;
  const bags = nearestWholeBag >= 1 && Math.abs(bagRatio - nearestWholeBag) <= floatingTolerance
    ? nearestWholeBag
    : Math.ceil(bagRatio);
  if (![accumulatedStepHeights, crossSectionAreaIn2, volumeIn3, volumeFt3, bagRatio].every(Number.isFinite) || !Number.isSafeInteger(bags)) {
    throw new RangeError("Calculated volume or bag count exceeds the supported numeric range");
  }

  return {
    stepCount: count,
    riseIn: rise,
    treadRunIn: treadRun,
    widthIn: width,
    bagYieldFt3: yieldPerBag,
    accumulatedStepHeights,
    crossSectionAreaIn2,
    volumeIn3,
    volumeFt3,
    bags,
    purchasedYieldFt3: bags * yieldPerBag,
    nominalSurplusFt3: bags * yieldPerBag - volumeFt3
  };
}

export function solidStairConcreteCsv(result) {
  const rows = [
    ["metric", "value", "unit"],
    ["calculation_scope", "Identical steps forming a solid stepped mass; no landing or voids", ""],
    ["cross_section_formula", "tread_run_in*rise_in*(1+2+...+step_count)", "sq in"],
    ["volume_formula", "width_in*cross_section_area_in2/1728", "cu ft"],
    ["bag_count_rule", "ceil(volume_cu_ft/bag_yield_cu_ft)", "bags; floating-point noise at an exact boundary is ignored"],
    ["step_count", result.stepCount, "steps"],
    ["rise_per_step", result.riseIn, "in"],
    ["tread_run_per_step", result.treadRunIn, "in"],
    ["stair_width", result.widthIn, "in"],
    ["bag_yield", result.bagYieldFt3, "cu ft per bag"],
    ["sum_of_step_heights", result.accumulatedStepHeights, "rise units"],
    ["cross_section_area", result.crossSectionAreaIn2.toFixed(3), "sq in"],
    ["total_volume_cu_in", result.volumeIn3.toFixed(3), "cu in"],
    ["total_concrete_volume", result.volumeFt3.toFixed(6), "cu ft"],
    ["whole_bags", result.bags, "bags"],
    ["purchased_nominal_yield", result.purchasedYieldFt3.toFixed(6), "cu ft"],
    ["nominal_surplus", result.nominalSurplusFt3.toFixed(6), "cu ft"]
  ];
  return `${rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n")}\r\n`;
}
