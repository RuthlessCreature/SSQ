function finiteNonNegative(value, label) {
  if ((typeof value !== "number" && typeof value !== "string") ||
      (typeof value === "string" && value.trim() === "")) {
    throw new RangeError(`${label} is required. Enter 0 if there is no run.`);
  }
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0 || number > 1_000_000) {
    throw new RangeError(`${label} must be between 0 and 1,000,000 linear feet.`);
  }
  return number;
}

const insideCornerFactors = Object.freeze({
  "inside-post": { jChannel: 0, insideCornerPost: 1 },
  "single-j": { jChannel: 1, insideCornerPost: 0 },
  "two-j": { jChannel: 2, insideCornerPost: 0 }
});

export function calculateSidingAccessories({ starterBaseFt, outsideCornersFt, insideCornersFt, insideCornerMethod, otherJChannelFt }) {
  const starter = finiteNonNegative(starterBaseFt, "Starter-strip base run");
  const outside = finiteNonNegative(outsideCornersFt, "Outside-corner run");
  const inside = finiteNonNegative(insideCornersFt, "Inside-corner run");
  const otherJ = finiteNonNegative(otherJChannelFt, "Other J-channel runs");
  if (typeof insideCornerMethod !== "string" || !Object.hasOwn(insideCornerFactors, insideCornerMethod)) {
    throw new RangeError("Choose one inside-corner treatment.");
  }
  const factor = insideCornerFactors[insideCornerMethod];
  const jChannelFt = otherJ + inside * factor.jChannel;
  const insideCornerPostFt = inside * factor.insideCornerPost;
  return {
    starterStripFt: starter,
    outsideCornerPostFt: outside,
    insideCornerPostFt,
    otherJChannelFt: otherJ,
    insideCornerJChannelFt: inside * factor.jChannel,
    totalJChannelFt: jChannelFt,
    insideCornerMethod
  };
}

export function sidingAccessoryCsv(result) {
  const rows = [
    ["accessory_line", "linear_feet", "basis"],
    ["Starter strip", result.starterStripFt, "Measured along building base"],
    ["Outside cornerpost", result.outsideCornerPostFt, "Measured outside corners"],
    ["Inside cornerpost", result.insideCornerPostFt, result.insideCornerMethod === "inside-post" ? "Selected inside-corner method" : "Not selected"],
    ["J-channel other runs", result.otherJChannelFt, "User-entered non-corner runs"],
    ["J-channel at inside corners", result.insideCornerJChannelFt, `Selected method: ${result.insideCornerMethod}`],
    ["J-channel total", result.totalJChannelFt, "Other runs plus selected inside-corner treatment"]
  ];
  const cell = value => typeof value === "number" ? String(Number(value.toPrecision(12))) : `"${String(value).replaceAll('"', '""')}"`;
  return rows.map(row => row.map(cell).join(",")).join("\r\n") + "\r\n";
}
