export const sealantLimits = Object.freeze({ dimensionMm: 10000, lengthM: 1000000, packageMl: 1000000 });
const maxTotalUnits = 10000000000000n; // 1,000,000,000 mL in 0.0001 mL units.

export function nextSealantLabel(labels) {
  const used = new Set(labels.map(label => String(label).trim().toLowerCase()));
  let index = 1;
  while (used.has(`joint ${index}`)) index++;
  return `Joint ${index}`;
}

export function estimateSealantVolume({ joints, packageVolumeMl }) {
  if (!Array.isArray(joints) || joints.length < 1 || joints.length > 30) throw new Error("Enter between 1 and 30 joint runs.");
  if (!Number.isFinite(packageVolumeMl) || packageVolumeMl < 0.1 || packageVolumeMl > sealantLimits.packageMl) throw new Error("Package volume must be between 0.1 and 1,000,000 mL.");
  const scaled = (value, digits, label) => {
    const match = String(value).match(new RegExp(`^(\\d+)(?:\\.(\\d{1,${digits}}))?$`));
    if (!match) throw new Error(`${label} has more precision than the worksheet supports.`);
    return BigInt(match[1]) * 10n ** BigInt(digits) + BigInt((match[2] ?? "").padEnd(digits, "0") || "0");
  };
  const packageUnits = scaled(packageVolumeMl, 4, "Package volume");
  const labels = new Set();
  const lines = joints.map((joint, index) => {
    const label = String(joint.label ?? `Joint ${index + 1}`).trim();
    if (!label || labels.has(label.toLowerCase())) throw new Error("Joint labels must be nonempty and unique.");
    labels.add(label.toLowerCase());
    const { widthMm, depthMm, lengthM } = joint;
    if (![widthMm, depthMm, lengthM].every(Number.isFinite) || widthMm <= 0 || depthMm <= 0 || lengthM <= 0) {
      throw new Error(`${label}: width, sealant depth, and length must all be greater than zero.`);
    }
    if (widthMm > sealantLimits.dimensionMm || depthMm > sealantLimits.dimensionMm || lengthM > sealantLimits.lengthM) {
      throw new Error(`${label}: width and depth cannot exceed 10,000 mm; length cannot exceed 1,000,000 m.`);
    }
    const volumeUnits = scaled(widthMm, 1, `${label} width`) * scaled(depthMm, 1, `${label} depth`) * scaled(lengthM, 2, `${label} length`);
    return { label, widthMm, depthMm, lengthM, volumeUnits, volumeMl: Number(volumeUnits) / 10000 };
  });
  const totalUnits = lines.reduce((sum, line) => sum + line.volumeUnits, 0n);
  if (totalUnits > maxTotalUnits) throw new Error("Total volume cannot exceed 1,000,000,000 mL.");
  const count = (totalUnits + packageUnits - 1n) / packageUnits;
  const totalVolumeMl = Number(totalUnits) / 10000;
  return { lines, packageVolumeMl, totalVolumeMl, packages: Number(count), nominalSurplusMl: Number(count * packageUnits - totalUnits) / 10000 };
}

function csvCell(value) {
  let text = String(value ?? "");
  if (/^[\t\r\n ]*[=+@\-]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function sealantVolumeCsv(result) {
  const rows = [["Line", "Width mm", "Sealant depth mm", "Length m", "Estimated volume ml"]];
  for (const line of result.lines) rows.push([line.label, line.widthMm, line.depthMm, line.lengthM, line.volumeMl.toFixed(4)]);
  rows.push(["TOTAL", "", "", "", result.totalVolumeMl.toFixed(4)]);
  rows.push(["Package net volume ml", "", "", "", result.packageVolumeMl]);
  rows.push(["Whole packages", "", "", "", result.packages]);
  rows.push(["Nominal remainder ml", "", "", "", result.nominalSurplusMl.toFixed(4)]);
  return `${rows.map(row => row.map(csvCell).join(",")).join("\r\n")}\r\n`;
}
