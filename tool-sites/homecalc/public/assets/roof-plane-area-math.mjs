export function calculateRoofPlaneArea(planes) {
  if (!Array.isArray(planes) || planes.length < 1 || planes.length > 30) throw new RangeError("Enter between 1 and 30 roof planes");
  const result = planes.map((plane, index) => {
    if ([plane.ridgeLengthFt, plane.horizontalRunFt, plane.pitchRiseIn].some(value => value == null || (typeof value === "string" && !value.trim()))) {
      throw new RangeError(`Plane ${index + 1} needs a length, run and explicit pitch (0 for flat)`);
    }
    const length = Number(plane.ridgeLengthFt);
    const run = Number(plane.horizontalRunFt);
    const pitch = Number(plane.pitchRiseIn);
    if (![length, run, pitch].every(Number.isFinite) || length <= 0 || run <= 0 || pitch < 0) throw new RangeError(`Plane ${index + 1} needs positive length/run and nonnegative pitch`);
    const projectedAreaFt2 = length * run;
    const slopeFactor = Math.sqrt(1 + (pitch / 12) ** 2);
    const slopedAreaFt2 = projectedAreaFt2 * slopeFactor;
    if (!Number.isFinite(slopedAreaFt2)) throw new RangeError(`Plane ${index + 1} area is out of range`);
    return { label: String(plane.label || `Plane ${index + 1}`), ridgeLengthFt: length, horizontalRunFt: run, pitchRiseIn: pitch, projectedAreaFt2, slopeFactor, slopedAreaFt2 };
  });
  return { planes: result, projectedTotalFt2: result.reduce((sum, plane) => sum + plane.projectedAreaFt2, 0), slopedTotalFt2: result.reduce((sum, plane) => sum + plane.slopedAreaFt2, 0) };
}

export function roofPlaneCsv(result) {
  const q = v => `"${String(v).replaceAll('"', '""')}"`;
  const rows = [["plane", "ridge_length_ft", "horizontal_run_ft_including_overhang", "pitch_rise_in_per_12", "projected_area_sq_ft", "slope_factor", "sloped_area_sq_ft"], ...result.planes.map(p => [p.label, p.ridgeLengthFt, p.horizontalRunFt, p.pitchRiseIn, p.projectedAreaFt2.toFixed(4), p.slopeFactor.toFixed(6), p.slopedAreaFt2.toFixed(4)]), ["TOTAL", "", "", "", result.projectedTotalFt2.toFixed(4), "", result.slopedTotalFt2.toFixed(4)]];
  return `${rows.map(row => row.map(q).join(",")).join("\r\n")}\r\n`;
}
