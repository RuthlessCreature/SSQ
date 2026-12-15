import { auditSidingCarton, sidingCartonCsv } from "./siding-carton-math.mjs";
const form = document.querySelector("[data-siding-form]");
const output = document.querySelector("[data-siding-result]");
function calculate(event) {
  event?.preventDefault();
  try {
    const result = auditSidingCarton(Object.fromEntries(new FormData(form)));
    output.textContent = `One carton in a continuous run covers ${result.geometryCoverageFt2.toFixed(2)} sq ft by geometry (${result.effectiveRunIn.toFixed(2)} in effective run). Using the stated ${result.statedCoverageFt2} sq ft label: ${result.statedCartons} cartons. Including overlaps between cartons: ${result.geometryCartons} cartons cover ${result.orderedGeometryCoverageFt2.toFixed(2)} sq ft.${result.cartonsDiffer ? " The order counts differ; verify the exact profile, overlap rule and label with the supplier." : " The carton counts match for this entered area, but the coverage figures are not identical."}`;
    const link = document.querySelector("[data-siding-csv]");
    link.href = URL.createObjectURL(new Blob([sidingCartonCsv(result)], { type: "text/csv;charset=utf-8" }));
    link.hidden = false;
  } catch (error) { output.textContent = error.message; document.querySelector("[data-siding-csv]").hidden = true; }
}
form.addEventListener("input", calculate);
form.addEventListener("submit", calculate);
calculate();
