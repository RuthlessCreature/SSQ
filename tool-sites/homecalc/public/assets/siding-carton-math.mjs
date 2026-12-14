export function auditSidingCarton({ wallAreaFt2, panelLengthIn, exposureIn, overlapIn, piecesPerCarton, statedCoverageFt2 }) {
  const positive = (value, label) => {
    const number = Number(value);
    if (!Number.isFinite(number) || number <= 0) throw new RangeError(`${label} must be greater than zero`);
    return number;
  };
  const area = positive(wallAreaFt2, "Wall area");
  const length = positive(panelLengthIn, "Panel length");
  const exposure = positive(exposureIn, "Exposure");
  const overlap = Number(overlapIn);
  const pieces = positive(piecesPerCarton, "Pieces per carton");
  const stated = positive(statedCoverageFt2, "Stated carton coverage");
  if (!Number.isInteger(pieces)) throw new RangeError("Pieces per carton must be a whole number");
  if (!Number.isFinite(overlap) || overlap < 0 || overlap >= length) throw new RangeError("Overlap must be zero or greater and less than panel length");
  const effectiveRunIn = pieces * length - (pieces - 1) * overlap;
  const geometryCoverageFt2 = effectiveRunIn * exposure / 144;
  const differenceFt2 = stated - geometryCoverageFt2;
  const geometryCartons = Math.ceil((area - 1e-12) / geometryCoverageFt2);
  const statedCartons = Math.ceil((area - 1e-12) / stated);
  return { wallAreaFt2: area, panelLengthIn: length, exposureIn: exposure, overlapIn: overlap, piecesPerCarton: pieces, statedCoverageFt2: stated, effectiveRunIn, geometryCoverageFt2, differenceFt2, geometryCartons, statedCartons, cartonsDiffer: geometryCartons !== statedCartons };
}

export function sidingCartonCsv(result) {
  const rows = [["input_or_result", "value", "unit"], ["wall_area", result.wallAreaFt2, "sq ft"], ["panel_length", result.panelLengthIn, "in"], ["exposure", result.exposureIn, "in"], ["overlap", result.overlapIn, "in"], ["pieces_per_carton", result.piecesPerCarton, "pieces"], ["stated_carton_coverage", result.statedCoverageFt2, "sq ft"], ["effective_panel_run_per_carton", result.effectiveRunIn.toFixed(4), "in"], ["geometry_derived_coverage", result.geometryCoverageFt2.toFixed(4), "sq ft"], ["stated_minus_geometry", result.differenceFt2.toFixed(4), "sq ft"], ["cartons_using_stated_coverage", result.statedCartons, "cartons"], ["cartons_using_geometry", result.geometryCartons, "cartons"]];
  return `${rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n")}\r\n`;
}
