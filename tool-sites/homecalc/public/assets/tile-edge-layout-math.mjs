const positive = (value, name, maximum) => {
  if (!Number.isFinite(value) || value <= 0 || value > maximum) {
    throw new RangeError(`${name} must be greater than zero and no more than ${maximum}.`);
  }
};

export function compareTileEdgeLayouts({ fieldWidthIn, tileWidthIn, repeatedRows, sawKerfIn }) {
  positive(fieldWidthIn, "Field width", 100000);
  positive(tileWidthIn, "Tile width", 1000);
  positive(repeatedRows, "Repeated rows", 100000);
  if (!Number.isInteger(repeatedRows)) throw new RangeError("Repeated rows must be a whole number.");
  if (!Number.isFinite(sawKerfIn) || sawKerfIn < 0 || sawKerfIn >= tileWidthIn) {
    throw new RangeError("Saw kerf must be zero or more and less than one tile width.");
  }
  if (fieldWidthIn < tileWidthIn) throw new RangeError("Field width must fit at least one full tile module.");

  const fullTilesPerRow = Math.floor(fieldWidthIn / tileWidthIn + 1e-10);
  const remainderIn = Math.max(0, fieldWidthIn - fullTilesPerRow * tileWidthIn);
  const hasEdgeCut = remainderIn > 1e-8;
  const alignedCutBlanksPerRow = hasEdgeCut ? 1 : 0;
  const centeredEdgeWidthIn = remainderIn / 2;
  const centeredPairFitsOneBlank = hasEdgeCut && remainderIn + 2 * sawKerfIn <= tileWidthIn + 1e-8;
  const centeredCutBlanksPerRow = !hasEdgeCut ? 0 : centeredPairFitsOneBlank ? 1 : 2;

  return {
    fullTilesPerRow,
    remainderIn: Number(remainderIn.toFixed(4)),
    centeredEdgeWidthIn: Number(centeredEdgeWidthIn.toFixed(4)),
    centeredPairFitsOneBlank,
    sourceRemainderIn: Number(Math.max(0, tileWidthIn - remainderIn - 2 * sawKerfIn).toFixed(4)),
    repeatedRows,
    alignedCutBlanks: alignedCutBlanksPerRow * repeatedRows,
    centeredCutBlanks: centeredCutBlanksPerRow * repeatedRows,
    alignedTotalBlanks: (fullTilesPerRow + alignedCutBlanksPerRow) * repeatedRows,
    centeredTotalBlanks: (fullTilesPerRow + centeredCutBlanksPerRow) * repeatedRows
  };
}
