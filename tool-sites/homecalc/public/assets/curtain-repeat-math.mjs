const SCALE = 1_000_000_000_000n;
const MAX_UNITS = 100_000;

function decimalUnits(value, label, allowZero = false) {
  const raw = String(value).trim();
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric > MAX_UNITS || numeric < 0 || (!allowZero && numeric === 0)) {
    throw new RangeError(`${label} must be ${allowZero ? "0 or greater" : "greater than 0"} and no more than ${MAX_UNITS}.`);
  }
  if (raw.length > 128) throw new RangeError(`${label} is too long.`);
  const match = raw.match(/^\+?(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i);
  if (!match || (!match[1] && !match[2])) throw new RangeError(`${label} must be a decimal number.`);
  const integer = match[1] || "0";
  const fraction = (match[2] || "").replace(/0+$/, "");
  const exponent = Number(match[3] || 0);
  if (Math.abs(exponent) > 100) throw new RangeError(`${label} exponent is out of range.`);
  const power = 12 + exponent - fraction.length;
  if (power < 0) throw new RangeError(`${label} supports at most 12 decimal places.`);
  const digits = BigInt((integer + fraction) || "0");
  const units = digits * (10n ** BigInt(power));
  if (!allowZero && units === 0n) throw new RangeError(`${label} must be greater than 0.`);
  return units;
}

function ceilDiv(numerator, denominator) {
  return (numerator + denominator - 1n) / denominator;
}

function asNumber(units) {
  return Number(units) / Number(SCALE);
}

function decimalText(units) {
  const whole = units / SCALE;
  const fraction = (units % SCALE).toString().padStart(12, "0").replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : String(whole);
}

export function calculateCurtainRepeatYardage({ finishedDropIn, topAllowanceIn, hemAllowanceIn, verticalRepeatIn, cutDrops, extraRepeatsTotal = 0, orderIncrementYd }) {
  const finished = decimalUnits(finishedDropIn, "Finished drop");
  const top = decimalUnits(topAllowanceIn, "Top allowance", true);
  const hem = decimalUnits(hemAllowanceIn, "Hem allowance", true);
  const repeat = decimalUnits(verticalRepeatIn, "Vertical pattern repeat", true);
  const drops = Number(cutDrops);
  const extraRepeats = Number(extraRepeatsTotal);
  if (!Number.isInteger(drops) || drops < 1 || drops > 500) throw new RangeError("Cut drops must be a whole number from 1 to 500.");
  if (!Number.isInteger(extraRepeats) || extraRepeats < 0 || extraRepeats > 100) throw new RangeError("Extra repeats for the order must be a whole number from 0 to 100.");
  if (repeat === 0n && extraRepeats > 0) throw new RangeError("Extra repeats require a positive pattern repeat.");
  const increment = decimalUnits(orderIncrementYd, "Order increment");
  const baseCut = finished + top + hem;
  const repeatsPerDrop = repeat === 0n ? 0n : ceilDiv(baseCut, repeat);
  const adjustedCut = repeat === 0n ? baseCut : repeatsPerDrop * repeat;
  const plainTotalIn = baseCut * BigInt(drops);
  const matchedTotalIn = adjustedCut * BigInt(drops) + repeat * BigInt(extraRepeats);
  const extraTotalIn = matchedTotalIn - plainTotalIn;
  const orderIncrementCount = ceilDiv(matchedTotalIn, 36n * increment);
  const orderUnits = orderIncrementCount * increment;
  return {
    finishedDropIn: Number(finishedDropIn),
    topAllowanceIn: Number(topAllowanceIn),
    hemAllowanceIn: Number(hemAllowanceIn),
    verticalRepeatIn: Number(verticalRepeatIn),
    cutDrops: drops,
    extraRepeatsTotal: extraRepeats,
    baseCutLengthIn: asNumber(baseCut),
    fullRepeatsPerDrop: Number(repeatsPerDrop),
    adjustedCutLengthIn: asNumber(adjustedCut),
    plainTotalYd: asNumber(plainTotalIn) / 36,
    matchedTotalYd: asNumber(matchedTotalIn) / 36,
    extraYardageYd: asNumber(extraTotalIn) / 36,
    orderIncrementYd: Number(orderIncrementYd),
    orderYd: asNumber(orderUnits),
    orderYdText: decimalText(orderUnits),
  };
}

export function curtainRepeatCsv(result) {
  const rows = [
    ["input_or_result", "value", "unit_or_method"],
    ["finished_drop", result.finishedDropIn, "in"],
    ["top_allowance", result.topAllowanceIn, "in"],
    ["hem_allowance", result.hemAllowanceIn, "in"],
    ["vertical_repeat", result.verticalRepeatIn, "in; zero means no match adjustment"],
    ["cut_drops", result.cutDrops, "drops"],
    ["extra_repeats_total", result.extraRepeatsTotal, "user-entered full repeats for the entire order"],
    ["base_cut_length", result.baseCutLengthIn, "in"],
    ["full_repeats_per_drop", result.fullRepeatsPerDrop, "repeats"],
    ["matched_cut_length", result.adjustedCutLengthIn, "in per drop"],
    ["plain_fabric_total", result.plainTotalYd, "yd"],
    ["repeat_matched_total", result.matchedTotalYd, "yd before seller increment"],
    ["additional_yardage", result.extraYardageYd, "yd"],
    ["seller_order_increment", result.orderIncrementYd, "yd"],
    ["rounded_order_quantity", result.orderYdText, "yd"]
  ];
  const cell = value => typeof value === "number" ? String(Number(value.toPrecision(15))) : `"${String(value).replaceAll('"', '""')}"`;
  return rows.map(row => row.map(cell).join(",")).join("\r\n") + "\r\n";
}
