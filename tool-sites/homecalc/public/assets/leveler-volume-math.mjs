export function estimateLevelerVolume({ zones, bagYieldFt3, coverageBasis }) {
  let coverageProduct;
  if (coverageBasis !== undefined) {
    const area = Number(coverageBasis?.areaSqFt);
    const thickness = Number(coverageBasis?.thicknessIn);
    if (![area, thickness].every(value => Number.isFinite(value) && value > 0)) throw new RangeError("Coverage area and thickness must be greater than zero");
    coverageProduct = area * thickness;
  }
  const yieldFt3 = coverageProduct === undefined ? Number(bagYieldFt3) : coverageProduct / 12;
  if (!Number.isFinite(yieldFt3) || yieldFt3 <= 0) throw new RangeError("Bag yield must be greater than zero");
  if (!Array.isArray(zones) || zones.length < 1) throw new RangeError("Enter at least one zone");
  const results = zones.map((zone, index) => {
    const area = Number(zone.areaFt2);
    const thickness = Number(zone.thicknessIn);
    if (!Number.isFinite(area) || area <= 0 || !Number.isFinite(thickness) || thickness <= 0) throw new RangeError(`Zone ${index + 1} area and thickness must be greater than zero`);
    return { label: String(zone.label || `Zone ${index + 1}`), areaFt2: area, thicknessIn: thickness, volumeFt3: area * thickness / 12 };
  });
  const volumeFt3 = results.reduce((total, zone) => total + zone.volumeFt3, 0);
  const bagRatio = coverageProduct === undefined ? volumeFt3 / yieldFt3 : results.reduce((sum, zone) => sum + zone.areaFt2 * zone.thicknessIn, 0) / coverageProduct;
  if (!Number.isFinite(bagRatio) || bagRatio <= 0) throw new RangeError("Volume exceeds the supported calculation range");
  const nearest = Math.round(bagRatio);
  const bags = Math.max(1, Math.abs(bagRatio - nearest) <= 4 * Number.EPSILON * bagRatio ? nearest : Math.ceil(bagRatio));
  return { zones: results, bagYieldFt3: yieldFt3, volumeFt3, bags, nominalSurplusFt3: bags * yieldFt3 - volumeFt3 };
}

export function levelerVolumeCsv(result) {
  const q = value => `"${String(value).replaceAll('"', '""')}"`;
  const rows = [["zone", "area_sq_ft", "average_thickness_in", "estimated_volume_cu_ft"], ...result.zones.map(z => [z.label, z.areaFt2, z.thicknessIn, z.volumeFt3.toFixed(6)]), ["TOTAL", "", "", result.volumeFt3.toFixed(6)], ["Bag yield (cu ft)", result.bagYieldFt3, "", ""], ["Whole bags", result.bags, "", ""], ["Nominal surplus (cu ft)", result.nominalSurplusFt3.toFixed(6), "", ""]];
  return `${rows.map(row => row.map(q).join(",")).join("\r\n")}\r\n`;
}
