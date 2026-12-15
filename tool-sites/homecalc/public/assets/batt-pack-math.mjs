export function calculateBattPacks(rows) {
  if (!Array.isArray(rows) || rows.length === 0) throw new Error("Add at least one product line.");
  const seen = new Set();
  const lines = rows.map((row, index) => {
    const sku = String(row.sku ?? "").trim();
    const piecesNeeded = Number(row.piecesNeeded);
    const piecesPerPack = Number(row.piecesPerPack);
    if (!sku) throw new Error(`Line ${index + 1}: enter a product or cavity group label.`);
    if (seen.has(sku.toLowerCase())) throw new Error(`Line ${index + 1}: labels must be unique; combine matching product lines.`);
    seen.add(sku.toLowerCase());
    if (!Number.isSafeInteger(piecesNeeded) || piecesNeeded < 0) throw new Error(`Line ${index + 1}: pieces needed must be a nonnegative whole number.`);
    if (!Number.isSafeInteger(piecesPerPack) || piecesPerPack < 1) throw new Error(`Line ${index + 1}: pieces per pack must be a positive whole number.`);
    const packs = Math.ceil(piecesNeeded / piecesPerPack);
    return { sku, piecesNeeded, piecesPerPack, packs, piecesPurchased: packs * piecesPerPack, leftover: packs * piecesPerPack - piecesNeeded };
  });
  return {
    lines,
    totals: lines.reduce((total, line) => ({
      piecesNeeded: total.piecesNeeded + line.piecesNeeded,
      packs: total.packs + line.packs,
      piecesPurchased: total.piecesPurchased + line.piecesPurchased,
      leftover: total.leftover + line.leftover
    }), { piecesNeeded: 0, packs: 0, piecesPurchased: 0, leftover: 0 })
  };
}

export function battPackCsv(result) {
  const rows = [["Product or cavity group", "Pieces needed", "Pieces per pack", "Packs to buy", "Pieces purchased", "Unallocated pieces"], ...result.lines.map(line => [line.sku, line.piecesNeeded, line.piecesPerPack, line.packs, line.piecesPurchased, line.leftover]), ["TOTAL (packs remain separate by line)", result.totals.piecesNeeded, "", result.totals.packs, result.totals.piecesPurchased, result.totals.leftover]];
  return `${rows.map(row => row.map(csvCell).join(",")).join("\r\n")}\r\n`;
}

function csvCell(value) {
  if (typeof value === "number") return String(value);
  const text = String(value);
  const safe = /^[\s\uFEFF]*[=+\-@\t\r\n]/u.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}
