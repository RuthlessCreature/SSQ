function integer(value, name, min, max) {
  if (value == null || String(value).trim() === "") throw new RangeError(name + " is required.");
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < min || n > max) throw new RangeError(name + " must be a whole number from " + min + " to " + max + ".");
  return n;
}

export function calculateTileSpacerGrid(input) {
  const columns = integer(input.columns, "Columns", 1, 1000);
  const rows = integer(input.rows, "Rows", 1, 1000);
  const boundary = input.boundary;
  if (!["include", "exclude"].includes(boundary)) throw new RangeError("Choose a boundary policy.");
  const spareCross = integer(input.spareCross, "Extra crosses", 0, 100000);
  const spareT = integer(input.spareT, "Extra T spacers", 0, 100000);
  const crossPack = integer(input.crossPack, "Crosses per bag", 1, 100000);
  const tPack = integer(input.tPack, "T spacers per bag", 1, 100000);
  const crosses = (columns - 1) * (rows - 1);
  const edgeNodes = 2 * (columns - 1) + 2 * (rows - 1);
  const tees = boundary === "include" ? edgeNodes : 0;
  const crossDemand = crosses + spareCross;
  const tDemand = tees + spareT;
  return { columns, rows, boundary, crosses, edgeNodes, tees, spareCross, spareT, crossPack, tPack,
    crossDemand, tDemand, crossBags: Math.ceil(crossDemand / crossPack), tBags: Math.ceil(tDemand / tPack) };
}

export function tileSpacerGridRows(r) {
  return [
    ["columns", r.columns, "tiles"], ["rows", r.rows, "tiles"], ["boundary_policy", r.boundary, ""],
    ["interior_cross_nodes", r.crosses, "spacers"], ["boundary_joint_nodes", r.edgeNodes, "nodes"],
    ["boundary_T_spacers", r.tees, "spacers"], ["extra_crosses", r.spareCross, "spacers"],
    ["extra_T_spacers", r.spareT, "spacers"], ["crosses_per_bag", r.crossPack, "spacers"],
    ["T_spacers_per_bag", r.tPack, "spacers"], ["cross_demand", r.crossDemand, "spacers"],
    ["T_demand", r.tDemand, "spacers"], ["cross_bags", r.crossBags, "bags"], ["T_bags", r.tBags, "bags"]
  ];
}

export function tileSpacerGridCsv(r) {
  return [["metric", "value", "unit"], ...tileSpacerGridRows(r)].map(row => row.join(",")).join("\r\n") + "\r\n";
}
