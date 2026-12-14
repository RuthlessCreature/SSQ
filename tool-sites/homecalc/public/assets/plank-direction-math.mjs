const nearWhole = value => Math.ceil(value - 1e-10);
const round = value => Math.round((value + Number.EPSILON) * 100) / 100;

export function calculatePlankOrientation({
  runLengthIn,
  crossWidthIn,
  plankLengthIn,
  plankWidthIn,
  minEdgeWidthIn = 1.97,
  minEndLengthIn = 7.88
}) {
  const values = [runLengthIn, crossWidthIn, plankLengthIn, plankWidthIn, minEdgeWidthIn, minEndLengthIn];
  if (!values.every(Number.isFinite) || values.some(value => value <= 0)) {
    throw new RangeError("Enter positive room, plank, and minimum-size dimensions in inches.");
  }
  if (plankLengthIn < plankWidthIn) {
    throw new RangeError("Plank length must be at least as large as plank face width.");
  }

  const rowCount = nearWhole(crossWidthIn / plankWidthIn);
  const piecesPerRow = nearWhole(runLengthIn / plankLengthIn);
  const balancedEdgeRowWidthIn = rowCount === 1
    ? crossWidthIn
    : (crossWidthIn - (rowCount - 2) * plankWidthIn) / 2;
  const balancedEndPieceLengthIn = piecesPerRow === 1
    ? runLengthIn
    : (runLengthIn - (piecesPerRow - 2) * plankLengthIn) / 2;
  const roughBlankCount = rowCount * piecesPerRow;
  const areaLowerBoundPlanks = nearWhole(runLengthIn * crossWidthIn / (plankLengthIn * plankWidthIn));

  return {
    rowCount,
    piecesPerRow,
    balancedEdgeRowWidthIn: round(balancedEdgeRowWidthIn),
    balancedEndPieceLengthIn: round(balancedEndPieceLengthIn),
    edgeRowsPass: balancedEdgeRowWidthIn >= minEdgeWidthIn - 1e-10,
    endPiecesPass: piecesPerRow === 1
      ? runLengthIn > minEndLengthIn
      : balancedEndPieceLengthIn > minEndLengthIn,
    roughBlankCount,
    areaLowerBoundPlanks,
    blanksAboveAreaLowerBound: roughBlankCount - areaLowerBoundPlanks,
    adjacentRowJointOffsetChecked: false
  };
}

export function comparePlankDirections({
  roomLongIn,
  roomShortIn,
  plankLengthIn,
  plankWidthIn,
  minEdgeWidthIn = 1.97,
  minEndLengthIn = 7.88
}) {
  const longDirection = calculatePlankOrientation({
    runLengthIn: roomLongIn,
    crossWidthIn: roomShortIn,
    plankLengthIn,
    plankWidthIn,
    minEdgeWidthIn,
    minEndLengthIn
  });
  const shortDirection = calculatePlankOrientation({
    runLengthIn: roomShortIn,
    crossWidthIn: roomLongIn,
    plankLengthIn,
    plankWidthIn,
    minEdgeWidthIn,
    minEndLengthIn
  });
  return { longDirection, shortDirection };
}
