const positive = (value, name) => {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) throw new RangeError(`${name} must be greater than zero`);
  return number;
};

const nonnegative = (value, name) => {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) throw new RangeError(`${name} must be zero or greater`);
  return number;
};

const minimumPositive = (value, name, lowerBound) => {
  const number = positive(value, name);
  if (number < lowerBound) throw new RangeError(`${name} must be at least ${lowerBound}`);
  return number;
};

export function estimatePostHoleConcrete({ holeCount, holeDiameterIn, fillDepthIn, postShape, postSizeIn, bagYieldFt3 }) {
  const count = positive(holeCount, "Hole count");
  const diameter = minimumPositive(holeDiameterIn, "Hole diameter", 0.01);
  const depth = minimumPositive(fillDepthIn, "Concrete fill depth", 0.01);
  const postSize = nonnegative(postSizeIn, "Post size");
  const yieldPerBag = minimumPositive(bagYieldFt3, "Bag yield", 0.001);
  if (!Number.isSafeInteger(count)) throw new RangeError("Hole count must be a safe whole number");
  if (!["none", "round", "square"].includes(postShape)) throw new RangeError("Choose none, round or square for post shape");
  if (postShape === "none" && postSize !== 0) throw new RangeError("Post size must be zero when no post is entered");
  if (postShape !== "none" && postSize < 0.001) throw new RangeError("Post size must be at least 0.001 in for a post");
  if (postShape === "round" && postSize >= diameter) throw new RangeError("Round post diameter must be smaller than hole diameter");
  if (postShape === "square" && Math.SQRT2 * postSize >= diameter) throw new RangeError("Square post corners must fit inside the circular hole");

  const holeRadiusFt = diameter / 24;
  const depthFt = depth / 12;
  const holeVolumePerFt3 = Math.PI * holeRadiusFt ** 2 * depthFt;
  const postSizeFt = postSize / 12;
  const postAreaFt2 = postShape === "round"
    ? Math.PI * (postSizeFt / 2) ** 2
    : postShape === "square" ? postSizeFt ** 2 : 0;
  const postVolumePerFt3 = postAreaFt2 * depthFt;
  const netVolumePerFt3 = holeVolumePerFt3 - postVolumePerFt3;
  const totalHoleVolumeFt3 = holeVolumePerFt3 * count;
  const totalPostVolumeFt3 = postVolumePerFt3 * count;
  const netVolumeFt3 = netVolumePerFt3 * count;
  const bagRatio = netVolumeFt3 / yieldPerBag;
  const nearestWholeBag = Math.round(bagRatio);
  const floatingTolerance = Number.EPSILON * Math.max(1, Math.abs(bagRatio)) * 8;
  const bags = nearestWholeBag >= 1 && Math.abs(bagRatio - nearestWholeBag) <= floatingTolerance
    ? nearestWholeBag
    : Math.ceil(bagRatio);
  if (![holeVolumePerFt3, postVolumePerFt3, netVolumeFt3, bagRatio].every(Number.isFinite) || !Number.isSafeInteger(bags)) {
    throw new RangeError("Calculated volume or bag count exceeds the supported numeric range");
  }

  return {
    holeCount: count,
    holeDiameterIn: diameter,
    fillDepthIn: depth,
    postShape,
    postSizeIn: postSize,
    bagYieldFt3: yieldPerBag,
    holeVolumePerFt3,
    postVolumePerFt3,
    netVolumePerFt3,
    totalHoleVolumeFt3,
    totalPostVolumeFt3,
    netVolumeFt3,
    bags,
    purchasedYieldFt3: bags * yieldPerBag,
    nominalSurplusFt3: bags * yieldPerBag - netVolumeFt3
  };
}

export function postHoleCsv(result) {
  const rows = [
    ["metric", "value", "unit"],
    ["calculation_scope", "Identical straight cylindrical holes; post occupies the full concrete fill depth", ""],
    ["gross_volume_formula", "pi*(hole_diameter_in/24)^2*(concrete_fill_depth_in/12)", "cu ft per hole"],
    ["post_displacement_formula", "square:(post_size_in/12)^2*(concrete_fill_depth_in/12); round:pi*(post_size_in/24)^2*(concrete_fill_depth_in/12); none:0", "cu ft per hole"],
    ["net_volume_formula", "(gross_volume_each-post_displacement_each)*hole_count", "cu ft total"],
    ["bag_count_rule", "ceil(net_volume_total/bag_yield)", "bags; floating-point noise at an exact boundary is ignored"],
    ["hole_count", result.holeCount, "holes"],
    ["hole_diameter", result.holeDiameterIn, "in"],
    ["concrete_fill_depth", result.fillDepthIn, "in"],
    ["post_shape", result.postShape, ""],
    ["post_size", result.postSizeIn, "in"],
    ["bag_yield", result.bagYieldFt3, "cu ft per bag"],
    ["gross_hole_volume_each", result.holeVolumePerFt3.toFixed(6), "cu ft"],
    ["post_displacement_each", result.postVolumePerFt3.toFixed(6), "cu ft"],
    ["net_concrete_each", result.netVolumePerFt3.toFixed(6), "cu ft"],
    ["gross_hole_volume_total", result.totalHoleVolumeFt3.toFixed(6), "cu ft"],
    ["post_displacement_total", result.totalPostVolumeFt3.toFixed(6), "cu ft"],
    ["net_concrete_total", result.netVolumeFt3.toFixed(6), "cu ft"],
    ["whole_bags", result.bags, "bags"],
    ["purchased_nominal_yield", result.purchasedYieldFt3.toFixed(6), "cu ft"],
    ["nominal_surplus", result.nominalSurplusFt3.toFixed(6), "cu ft"]
  ];
  return `${rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n")}\r\n`;
}
