export function estimateDeckFaceFasteners({ boardJoistIntersections, screwsPerIntersection = 2, screwsPerPackage }) {
  const intersections = Number(boardJoistIntersections);
  const screwsPer = Number(screwsPerIntersection);
  const packageSize = Number(screwsPerPackage);
  if (!Number.isInteger(intersections) || intersections < 1 || intersections > 1000000) {
    throw new RangeError("Enter 1 to 1,000,000 counted board-to-joist intersections.");
  }
  if (screwsPer !== 2) throw new RangeError("This Trex face-screw example uses two screws per board-to-joist intersection.");
  if (!Number.isInteger(packageSize) || packageSize < 1 || packageSize > 1000000) {
    throw new RangeError("Enter an integer package count greater than 0 and no more than 1,000,000 screws.");
  }
  const screwCount = intersections * screwsPer;
  const packages = Math.ceil(screwCount / packageSize);
  return { boardJoistIntersections: intersections, screwsPerIntersection: screwsPer, screwCount, screwsPerPackage: packageSize, packages, purchasedScrews: packages * packageSize };
}

export function deckFaceFastenerCsv(result) {
  return [
    "field,value,unit",
    `counted_board_joist_intersections,${result.boardJoistIntersections},intersections`,
    `screws_per_intersection,${result.screwsPerIntersection},screws`,
    `estimated_screw_count,${result.screwCount},screws`,
    `screws_per_package,${result.screwsPerPackage},screws`,
    `whole_packages,${result.packages},packages`,
    `purchased_screws,${result.purchasedScrews},screws`,
    `method,"intersections x 2 screws; packages rounded up independently",`,
    `scope,"Trex face-screw example only; not hidden clips, plug systems, stairs, fascia, or another board/framing system",`
  ].join("\r\n") + "\r\n";
}
