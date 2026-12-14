import { comparePrimerScopes } from "./primer-scope-math.mjs";

const form = document.querySelector("[data-primer-form]");
const output = document.querySelector("[data-primer-result]");
const fields = ["patchAreaSqFt", "fullAreaSqFt", "coverageLow", "coverageHigh", "patchPackageGal", "fullPackageGal"];

function update() {
  try {
    const values = Object.fromEntries(fields.map(name => [name, form.elements.namedItem(name).value]));
    const result = comparePrimerScopes(values);
    output.textContent = `Patch scope: ${result.patch.gallonsAtHighCoverage.toFixed(3)} to ${result.patch.gallonsAtLowCoverage.toFixed(3)} gal; ${result.patch.packagesAtHighCoverage} to ${result.patch.packagesAtLowCoverage} package(s) at ${values.patchPackageGal} gal each. Full-surface scope: ${result.full.gallonsAtHighCoverage.toFixed(3)} to ${result.full.gallonsAtLowCoverage.toFixed(3)} gal; ${result.full.packagesAtHighCoverage} to ${result.full.packagesAtLowCoverage} package(s) at ${values.fullPackageGal} gal each. The range comes from the entered label coverage, not a prediction of actual use.`;
  } catch (error) {
    output.textContent = error.message;
  }
}

form.addEventListener("input", update);
form.addEventListener("submit", event => {
  event.preventDefault();
  update();
});
update();
