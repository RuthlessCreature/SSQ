const MAX_SPAN_M = 13;

export function calculateLaminateClearance({ lengthM, widthM, humidity }) {
  const length = Number(lengthM);
  const width = Number(widthM);
  if (lengthM == null || widthM == null || String(lengthM).trim() === "" || String(widthM).trim() === "" ||
      !Number.isFinite(length) || !Number.isFinite(width) || length < 0.01 || width < 0.01) {
    throw new RangeError("Enter positive installation dimensions of at least 0.01 m.");
  }
  if (length > MAX_SPAN_M || width > MAX_SPAN_M) {
    throw new RangeError("This guide's example is limited to installations no larger than 13 m by 13 m.");
  }

  let clearanceMm;
  let rule;
  if (humidity === "standard") {
    clearanceMm = Math.max(8, width);
    rule = "1 mm per metre of the entered floor width, with an 8 mm minimum";
  } else if (humidity === "very-low") {
    clearanceMm = 5;
    rule = "5 mm wall clearance for the guide's very-low-relative-humidity example";
  } else if (humidity === "high") {
    clearanceMm = null;
    rule = "High RH: the guide states at least 10 mm; confirm the required gap from the exact product instructions";
  } else {
    throw new RangeError("Select a humidity condition from the product guide.");
  }

  return {
    lengthM: length,
    widthM: width,
    humidity,
    clearanceMm,
    clearanceIn: clearanceMm === null ? null : clearanceMm / 25.4,
    minimumClearanceMm: humidity === "high" ? 10 : null,
    rule,
    scope: "Pergo laminate floating-installation example; verify the exact product and local requirements."
  };
}

export function clearanceCsv(result) {
  const quote = value => `"${String(value).replaceAll('"', '""')}"`;
  const safe = value => /^[=+\-@\t\r]/.test(String(value)) ? `'${value}` : value;
  return [
    "field,value,unit",
    `length,${result.lengthM},m`,
    `width,${result.widthM},m`,
    `humidity,${quote(safe(result.humidity))},`,
    `guide_rule,${quote(safe(result.rule))},`,
    `clearance,${result.clearanceMm ?? ""},mm`,
    `clearance,${result.clearanceIn === null ? "" : result.clearanceIn.toFixed(4)},in`,
    `high_rh_published_minimum,${result.minimumClearanceMm ?? ""},mm`,
    `scope,${quote(safe(result.scope))},`
  ].join("\r\n") + "\r\n";
}
