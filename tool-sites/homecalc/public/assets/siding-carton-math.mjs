const SCALE = 1_000_000n;

function units(value, label, allowZero = false) {
  if (value == null || String(value).trim() === "") throw new RangeError(`${label} is required.`);
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0 || (!allowZero && number === 0) || number > 1_000_000) {
    throw new RangeError(`${label} must be ${allowZero ? "zero or greater" : "positive"} and at most 1,000,000.`);
  }
  const scaled = Math.round(number * Number(SCALE));
  if (!Number.isSafeInteger(scaled) || scaled / Number(SCALE) !== number) {
    throw new RangeError(`${label} supports at most six decimal places.`);
  }
  return BigInt(scaled);
}

function ceilDiv(a, b) {
  return a <= 0n ? 0n : (a + b - 1n) / b;
}

export function auditSidingCarton({ wallAreaFt2, panelLengthIn, exposureIn, overlapIn, piecesPerCarton, statedCoverageFt2 }) {
  const area = units(wallAreaFt2, "Wall area");
  const length = units(panelLengthIn, "Panel length");
  const exposure = units(exposureIn, "Exposure");
  const overlap = units(overlapIn, "End overlap", true);
  const stated = units(statedCoverageFt2, "Stated carton coverage");
  if ([["Wall area", area], ["Panel length", length], ["Exposure", exposure], ["Stated carton coverage", stated]]
    .some(([, value]) => value < SCALE / 100n)) {
    throw new RangeError("Wall area, panel length, exposure and stated coverage must each be at least 0.01 in their entered units.");
  }
  const pieces = Number(piecesPerCarton);
  if (piecesPerCarton == null || String(piecesPerCarton).trim() === "" || !Number.isSafeInteger(pieces) || pieces < 1 || pieces > 1_000_000) {
    throw new RangeError("Pieces per carton must be a whole number from 1 to 1,000,000.");
  }
  if (overlap >= length) throw new RangeError("Overlap must be less than panel length.");

  // Compare areas as integer numerators, without rounding square feet at the boundary.
  const denominator = 144n * SCALE * SCALE;
  const target = area * 144n * SCALE;
  const step = BigInt(pieces) * (length - overlap) * exposure;
  const firstOffset = overlap * exposure;
  const count = ceilDiv(target - firstOffset, step);
  const geometryCount = count > 0n ? count : 1n;
  const statedCount = ceilDiv(area, stated);
  if (geometryCount > BigInt(Number.MAX_SAFE_INTEGER) || statedCount > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new RangeError("The requested carton count is outside the supported range.");
  }
  const coverage = n => n === 0n ? 0 : Number(n * step + firstOffset) / Number(denominator);
  const effectiveRun = BigInt(pieces) * length - BigInt(pieces - 1) * overlap;
  const geometryCoverageFt2 = coverage(1n);
  const statedCoverage = Number(stated) / Number(SCALE);
  const geometryCartons = Number(geometryCount);
  const statedCartons = Number(statedCount);
  return {
    wallAreaFt2: Number(area) / Number(SCALE),
    panelLengthIn: Number(length) / Number(SCALE),
    exposureIn: Number(exposure) / Number(SCALE),
    overlapIn: Number(overlap) / Number(SCALE),
    piecesPerCarton: pieces,
    statedCoverageFt2: statedCoverage,
    effectiveRunIn: Number(effectiveRun) / Number(SCALE),
    geometryCoverageFt2,
    differenceFt2: statedCoverage - geometryCoverageFt2,
    geometryCartons,
    statedCartons,
    orderedGeometryCoverageFt2: coverage(geometryCount),
    oneFewerGeometryCoverageFt2: coverage(geometryCount - 1n),
    cartonsDiffer: geometryCartons !== statedCartons
  };
}

export function sidingCartonCsv(result) {
  const rows = [["input_or_result", "value", "unit"], ["wall_area", result.wallAreaFt2, "sq ft"], ["panel_length", result.panelLengthIn, "in"], ["exposure", result.exposureIn, "in"], ["overlap", result.overlapIn, "in"], ["pieces_per_carton", result.piecesPerCarton, "pieces"], ["stated_carton_coverage", result.statedCoverageFt2, "sq ft"], ["effective_panel_run_per_carton", result.effectiveRunIn.toFixed(4), "in"], ["geometry_derived_coverage", result.geometryCoverageFt2.toFixed(4), "sq ft"], ["stated_minus_geometry", result.differenceFt2.toFixed(4), "sq ft"], ["cartons_using_stated_coverage", result.statedCartons, "cartons"], ["cartons_using_geometry", result.geometryCartons, "cartons"], ["continuous_coverage_at_geometry_order", result.orderedGeometryCoverageFt2.toFixed(4), "sq ft"], ["continuous_coverage_one_fewer_carton", result.oneFewerGeometryCoverageFt2.toFixed(4), "sq ft"]];
  return `${rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n")}\r\n`;
}
