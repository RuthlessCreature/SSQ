import { auditOrderHandoff } from "./takeoff-handoff-math.mjs";

const form = document.querySelector("[data-handoff-form]");
const result = document.querySelector("[data-handoff-result]");
const fields = ["referenceArea", "referenceAllowance", "referenceSku", "referenceCoverage", "worksheetArea", "worksheetAllowance", "worksheetSku", "worksheetCoverage", "worksheetCartons"];

function update() {
  try {
    const values = Object.fromEntries(fields.map(name => [name, form.elements.namedItem(name).value]));
    const audit = auditOrderHandoff({
      reference: { netArea: values.referenceArea, allowance: values.referenceAllowance, sku: values.referenceSku, coverage: values.referenceCoverage },
      worksheet: { netArea: values.worksheetArea, allowance: values.worksheetAllowance, sku: values.worksheetSku, coverage: values.worksheetCoverage, displayedCartons: values.worksheetCartons }
    });
    const state = audit.checks.sameOrder ? "MATCH: the loaded worksheet matches this takeoff." : "HOLD: do not place this order until the differences below are resolved.";
    const checks = [
      `Scope (net area and allowance): ${audit.checks.scopeMatches ? "match" : "DIFFERENT"}`,
      `Product identifier and carton coverage: ${audit.checks.productMatches ? "match" : "DIFFERENT"}`,
      `Worksheet calculation: ${audit.checks.worksheetMathMatches ? "displayed count matches its inputs" : `display says ${audit.displayedCartons}, but these inputs calculate to ${audit.loaded.cartons}`}`
    ];
    result.textContent = `${state} Approved takeoff: ${audit.approved.adjustedArea.toFixed(2)} sq ft, ${audit.approved.cartons} cartons at ${audit.approved.coverage.toFixed(2)} sq ft/carton. Worksheet: ${audit.loaded.adjustedArea.toFixed(2)} sq ft, ${audit.loaded.cartons} calculated carton(s), ${audit.loaded.purchasedArea.toFixed(2)} sq ft purchased. ${checks.join(". ")}.`;
  } catch (error) {
    result.textContent = error.message;
  }
}

form.addEventListener("input", update);
form.addEventListener("submit", event => {
  event.preventDefault();
  update();
});
form.querySelector("[data-load-mismatch]").addEventListener("click", () => {
  form.elements.namedItem("worksheetSku").value = "Alternate flooring SKU";
  form.elements.namedItem("worksheetCoverage").value = "23.64";
  form.elements.namedItem("worksheetCartons").value = "9";
  update();
});
form.querySelector("[data-reset-match]").addEventListener("click", () => {
  form.elements.namedItem("worksheetArea").value = form.elements.namedItem("referenceArea").value;
  form.elements.namedItem("worksheetAllowance").value = form.elements.namedItem("referenceAllowance").value;
  form.elements.namedItem("worksheetSku").value = form.elements.namedItem("referenceSku").value;
  form.elements.namedItem("worksheetCoverage").value = form.elements.namedItem("referenceCoverage").value;
  const area = Number(form.elements.namedItem("worksheetArea").value);
  const allowance = Number(form.elements.namedItem("worksheetAllowance").value);
  const coverage = Number(form.elements.namedItem("worksheetCoverage").value);
  const ratio = area * (1 + allowance / 100) / coverage;
  form.elements.namedItem("worksheetCartons").value = String(Math.ceil(ratio - Number.EPSILON * 8 * Math.max(1, ratio)));
  update();
});
update();
