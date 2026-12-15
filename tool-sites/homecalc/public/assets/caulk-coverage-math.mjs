const packageCoverage = Object.freeze([
  { label: "10.1 fl oz cartridge", coverageFt: 55 },
  { label: "5.5 fl oz squeeze tube", coverageFt: 30 }
]);

export function estimateCaulkPackages(totalLinearFt) {
  const length = Number(totalLinearFt);
  if (!Number.isFinite(length) || length <= 0 || length > 100000) {
    throw new RangeError("Enter a measured joint length greater than 0 and no more than 100,000 linear ft.");
  }
  return {
    totalLinearFt: length,
    beadDiameterIn: 3 / 16,
    options: packageCoverage.map(item => ({
      ...item,
      packages: Math.ceil(length / item.coverageFt - 1e-12),
      nominalCoveredFt: Math.ceil(length / item.coverageFt - 1e-12) * item.coverageFt
    }))
  };
}

export function caulkCoverageCsv(result) {
  const quote = value => `"${String(value).replaceAll('"', '""')}"`;
  return [
    "field,value,unit",
    `measured_joint_length,${result.totalLinearFt},linear ft`,
    `manufacturer_example_bead_diameter,${result.beadDiameterIn},in`,
    ...result.options.flatMap(option => [
      `package_${option.label},${option.packages},packages`,
      `labeled_coverage_${option.label},${option.coverageFt},linear ft per package`,
      `nominal_purchased_coverage_${option.label},${option.nominalCoveredFt},linear ft`
    ]),
    `basis,${quote("DAP ALEX PLUS TDS coverage at a 3/16-inch bead; actual yield varies with bead and application")},`
  ].join("\r\n") + "\r\n";
}
