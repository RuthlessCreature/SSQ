export const usgSpacingLimits = Object.freeze({
  "USG wall screw-spacing example": 16,
  "USG ceiling screw-spacing example": 12
});

export function estimateDrywallFasteners({ panelLengthIn, fasteningRows, maxSpacingIn, edgeOffsetIn = 0.375, scope }) {
  const length = Number(panelLengthIn);
  const rows = Number(fasteningRows);
  const spacing = Number(maxSpacingIn);
  const edge = Number(edgeOffsetIn);
  if (!Number.isFinite(length) || length <= 0 || length > 1000) throw new RangeError("Enter a panel length greater than 0 and no more than 1,000 inches.");
  if (!Number.isInteger(rows) || rows < 1 || rows > 100) throw new RangeError("Enter 1 to 100 fastening rows from the actual framing layout.");
  if (!Number.isFinite(spacing) || spacing <= 0 || spacing > 48) throw new RangeError("Enter a maximum fastener spacing greater than 0 and no more than 48 inches.");
  if (!Number.isFinite(edge) || edge < 0 || edge * 2 >= length) throw new RangeError("Edge offset must be non-negative and leave a positive fastening span.");
  if (scope !== undefined) {
    if (typeof scope !== "string" || !Object.hasOwn(usgSpacingLimits, scope)) throw new RangeError("Choose a supported USG example.");
    if (spacing > usgSpacingLimits[scope] || edge < 0.375) {
      throw new RangeError(`For this USG example, spacing must not exceed ${usgSpacingLimits[scope]} inches and end offset must be at least 0.375 inches.`);
    }
  }
  const usableSpanIn = length - edge * 2;
  const fastenersPerRow = Math.ceil(usableSpanIn / spacing - 1e-12) + 1;
  return { panelLengthIn: length, fasteningRows: rows, maxSpacingIn: spacing, edgeOffsetIn: edge, usableSpanIn, fastenersPerRow, totalFasteners: fastenersPerRow * rows };
}

export function drywallFastenerCsv(result, scope) {
  const quote = value => `"${String(value).replaceAll('"', '""')}"`;
  return [
    "field,value,unit",
    `scope,${quote(scope)},`,
    `panel_length,${result.panelLengthIn},in`,
    `fastening_rows_from_actual_framing,${result.fasteningRows},rows`,
    `maximum_spacing,${result.maxSpacingIn},in`,
    `edge_offset_each_end,${result.edgeOffsetIn},in`,
    `usable_span,${result.usableSpanIn},in`,
    `fasteners_per_row,${result.fastenersPerRow},count`,
    `estimated_total_fasteners,${result.totalFasteners},count`,
    `method,${quote("ceil((panel length - 2 x edge offset) / maximum spacing) + 1 positions per row; multiply by measured fastening rows")},`,
    `basis,${quote("Illustrative quantity estimate only; verify the applicable panel instructions and tested assembly")},`
  ].join("\r\n") + "\r\n";
}
