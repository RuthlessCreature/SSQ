import { calculateSlopedPaint } from "./sloped-ceiling-math.mjs";

const form = document.querySelector("[data-slope-form]");
const result = document.querySelector("[data-slope-result]");
const fields = [
  "ridgeLengthFt", "spanFt", "riseFt", "ceilingOpeningSqFt", "gableOpeningSqFt",
  "ceilingCoverage", "ceilingCoats", "ceilingPackageGal", "gableCoverage", "gableCoats", "gablePackageGal"
];

function update() {
  try {
    const values = Object.fromEntries(fields.map(name => [name, form.elements.namedItem(name).value]));
    const estimate = calculateSlopedPaint(values);
    result.textContent = `Slope length: ${estimate.slopeLengthFt.toFixed(2)} ft. Ceiling faces: ${estimate.ceiling.netAreaSqFt.toFixed(2)} sq ft net, ${estimate.ceiling.gallons.toFixed(2)} gal theoretical, ${estimate.ceiling.packages} package(s) at ${values.ceilingPackageGal} gal each. Gables: ${estimate.gables.netAreaSqFt.toFixed(2)} sq ft net, ${estimate.gables.gallons.toFixed(2)} gal theoretical, ${estimate.gables.packages} package(s) at ${values.gablePackageGal} gal each. Rounded quantities assume separate coating lines.`;
  } catch (error) {
    result.textContent = error.message;
  }
}

form.addEventListener("input", update);
form.addEventListener("submit", event => {
  event.preventDefault();
  update();
});
update();
