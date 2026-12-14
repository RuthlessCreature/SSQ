const TYPES = new Set(["flat", "butt", "inside-corner"]);

export function estimateDrywallTape({ seams, rollLengthFt }) {
  const roll = Number(rollLengthFt);
  if (!Number.isFinite(roll) || roll <= 0 || roll > 100000) {
    throw new RangeError("Enter a tape roll length greater than zero and no more than 100,000 ft.");
  }
  const rollUnits = Math.round(roll * 100);
  if (Math.abs(roll * 100 - rollUnits) > 1e-8) throw new RangeError("Enter roll length in 0.01 ft increments.");
  if (!Array.isArray(seams) || seams.length < 1 || seams.length > 40) {
    throw new RangeError("Enter between 1 and 40 measured joint segments.");
  }
  const seen = new Set();
  const rows = seams.map((seam, index) => {
    const label = String(seam.label ?? "").trim();
    const type = String(seam.type ?? "");
    const length = Number(seam.lengthFt);
    if (!label || label.length > 80 || seen.has(label.toLowerCase())) {
      throw new RangeError(`Joint segment ${index + 1} needs a unique label of 1 to 80 characters.`);
    }
    if (!TYPES.has(type)) throw new RangeError(`Joint segment ${index + 1} has an unsupported type.`);
    if (!Number.isFinite(length) || length <= 0 || length > 100000) {
      throw new RangeError(`Joint segment ${index + 1} needs a positive finite length in feet.`);
    }
    const lengthUnits = Math.round(length * 100);
    if (Math.abs(length * 100 - lengthUnits) > 1e-8) throw new RangeError(`Joint segment ${index + 1} must use 0.01 ft increments.`);
    seen.add(label.toLowerCase());
    return { label, type, lengthFt: lengthUnits / 100, lengthUnits };
  });

  const totalsByType = Object.fromEntries([...TYPES].map(type => [type, rows.filter(row => row.type === type).reduce((sum, row) => sum + row.lengthUnits, 0) / 100]));
  const totalUnits = rows.reduce((sum, row) => sum + row.lengthUnits, 0);
  const totalLengthFt = totalUnits / 100;
  const rolls = Math.ceil(totalUnits / rollUnits);
  const purchasedLengthFt = rolls * rollUnits / 100;
  return {
    seams: rows,
    rollLengthFt: roll,
    totalsByType,
    totalLengthFt,
    rolls,
    purchasedLengthFt,
    nominalRemainderFt: purchasedLengthFt - totalLengthFt
  };
}

const csvText = value => {
  let text = String(value ?? "");
  if (/^[\s]*[=+@-]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
};

export function drywallTapeCsv(result) {
  const lines = ["record_type,label,joint_type,measured_length_ft,roll_length_ft,rolls,total_run_ft,nominal_purchased_ft,nominal_remainder_ft"];
  for (const seam of result.seams) {
    lines.push(["joint", seam.label, seam.type, seam.lengthFt, result.rollLengthFt, "", "", "", ""].map(csvText).join(","));
  }
  lines.push(["summary", "TOTAL", "", "", result.rollLengthFt, result.rolls, result.totalLengthFt, result.purchasedLengthFt, result.nominalRemainderFt].map(csvText).join(","));
  return `${lines.join("\r\n")}\r\n`;
}
