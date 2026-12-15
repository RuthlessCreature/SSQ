import { auditSidingCarton, sidingCartonCsv } from "./siding-carton-math.mjs";
const form = document.querySelector("[data-siding-form]");
const output = document.querySelector("[data-siding-result]");
const link = document.querySelector("[data-siding-csv]");
let csvUrl;
function calculate(event) {
  event?.preventDefault();
  if (csvUrl) URL.revokeObjectURL(csvUrl);
  csvUrl = undefined;
  link.hidden = true;
  link.removeAttribute("href");
  if (!form.checkValidity()) {
    output.textContent = "Complete all fields within the indicated minimum values.";
    return;
  }
  try {
    const result = auditSidingCarton(Object.fromEntries(new FormData(form)));
    output.textContent = `One carton in a continuous run covers ${result.geometryCoverageFt2.toFixed(4)} sq ft by geometry (${result.effectiveRunIn} in effective run). Using the stated ${result.statedCoverageFt2} sq ft label: ${result.statedCartons} cartons. Including overlaps between cartons: ${result.geometryCartons} cartons cover ${result.orderedGeometryCoverageFt2.toFixed(4)} sq ft; one fewer covers ${result.oneFewerGeometryCoverageFt2.toFixed(4)} sq ft.${result.cartonsDiffer ? " The order counts differ; verify the exact profile, overlap rule and label with the supplier." : " The carton counts match for this entered area."}`;
    csvUrl = URL.createObjectURL(new Blob([sidingCartonCsv(result)], { type: "text/csv;charset=utf-8" }));
    link.href = csvUrl;
    link.hidden = false;
  } catch (error) { output.textContent = error.message; }
}
form.addEventListener("input", calculate);
form.addEventListener("submit", calculate);
calculate();
