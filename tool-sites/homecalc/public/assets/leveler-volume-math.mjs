const ardexLimits = Object.freeze({ vb100: 0.25, "p82-p4": 0.5, "other-approved": 2 });

function assessThickness(zones, ardexPrimer, customMaxThicknessIn) {
  let max = null;
  let minAverage = null;
  let basis = "Unverified product limits";
  if (ardexPrimer !== undefined) {
    if (!Object.hasOwn(ardexLimits, ardexPrimer)) throw new RangeError("Select the approved ARDEX primer system.");
    max = ardexLimits[ardexPrimer];
    minAverage = 0.25;
    basis = `ARDEX V 1200: ${ardexPrimer}`;
  } else if (customMaxThicknessIn !== undefined) {
    max = Number(customMaxThicknessIn);
    if (!Number.isFinite(max) || max <= 0) throw new RangeError("Enter the custom product's verified maximum thickness.");
    basis = "User-entered product maximum; other limits unverified";
  }
  const area = zones.reduce((sum, zone) => sum + zone.areaFt2, 0);
  const average = zones.reduce((sum, zone) => sum + zone.areaFt2 * zone.thicknessIn, 0) / area;
  const issues = [];
  if (minAverage !== null && average < minAverage) issues.push("Area-weighted average is below the product minimum.");
  if (max !== null) {
    for (const zone of zones) {
      if (zone.thicknessIn > max) issues.push(`${zone.label} average exceeds the maximum thickness.`);
    }
  }
  return { basis, average, minAverage, max, issues, blocked: issues.length > 0,
    note: "Zone averages do not establish local maximum or minimum depths; verify the full product and substrate instructions." };
}

export function estimateLevelerVolume({ zones, bagYieldFt3, coverageBasis, ardexPrimer, customMaxThicknessIn }) {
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
  const thicknessRisk = assessThickness(results, ardexPrimer, customMaxThicknessIn);
  const bags = thicknessRisk.blocked ? null : Math.max(1, Math.abs(bagRatio - nearest) <= 4 * Number.EPSILON * bagRatio ? nearest : Math.ceil(bagRatio));
  return { zones: results, bagYieldFt3: yieldFt3, coverageBasis: coverageProduct === undefined ? null : { areaSqFt: Number(coverageBasis.areaSqFt), thicknessIn: Number(coverageBasis.thicknessIn) }, volumeFt3, thicknessRisk, bags, nominalSurplusFt3: bags === null ? null : bags * yieldFt3 - volumeFt3 };
}

export function levelerVolumeCsv(result) {
  const q = value => `"${String(value).replaceAll('"', '""')}"`;
  const risk = result.thicknessRisk;
  const rows = [["zone", "area_sq_ft", "average_thickness_in", "estimated_volume_cu_ft"], ...result.zones.map(z => [z.label, z.areaFt2, z.thicknessIn, z.volumeFt3.toFixed(6)]), ["TOTAL", "", "", result.volumeFt3.toFixed(6)], ["Bag yield (cu ft)", result.bagYieldFt3, "", ""], ["Yield basis", result.coverageBasis ? "Coverage area and thickness" : "Custom cu ft per bag", "", ""], ["Coverage area (sq ft per bag)", result.coverageBasis?.areaSqFt ?? "", "", ""], ["Coverage thickness (in)", result.coverageBasis?.thicknessIn ?? "", "", ""], ["Thickness limit basis", risk.basis, "", ""], ["Area-weighted average (in)", risk.average, "", ""], ["Minimum average (in)", risk.minAverage ?? "", "", ""], ["Maximum thickness (in)", risk.max ?? "", "", ""], ["Thickness status", risk.blocked ? "BLOCKED - no purchase count" : risk.max === null ? "UNVERIFIED" : "Screen only", "", ""], ["Thickness risks", risk.issues.join(" ") || "No violation detected from zone averages", "", ""], ["Limitations", risk.note, "", ""], ["Whole bags", result.bags ?? "", "", ""], ["Nominal surplus (cu ft)", result.nominalSurplusFt3 === null ? "" : result.nominalSurplusFt3.toFixed(6), "", ""]];
  return `${rows.map(row => row.map(q).join(",")).join("\r\n")}\r\n`;
}
