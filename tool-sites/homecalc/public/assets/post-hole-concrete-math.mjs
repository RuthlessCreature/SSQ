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

export function estimatePostHoleConcrete({ holeCount, holeDiameterIn, fillDepthIn, postShape, postSizeIn, bagYieldFt3 }) {
  const count = positive(holeCount, "Hole count");
  const diameter = positive(holeDiameterIn, "Hole diameter");
  const depth = positive(fillDepthIn, "Concrete fill depth");
  const postSize = nonnegative(postSizeIn, "Post size");
  const yieldPerBag = positive(bagYieldFt3, "Bag yield");
  if (!Number.isInteger(count)) throw new RangeError("Hole count must be a whole number");
  if (!["none", "round", "square"].includes(postShape)) throw new RangeError("Choose none, round or square for post shape");
  if (postShape === "none" && postSize !== 0) throw new RangeError("Post size must be zero when no post is entered");
  if (postShape !== "none" && postSize <= 0) throw new RangeError("Post size must be greater than zero for a post");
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
  const bags = Math.ceil(bagRatio - 1e-12 * Math.max(1, bagRatio));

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
