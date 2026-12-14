import { calculateRoofPlaneArea, roofPlaneCsv } from "./roof-plane-area-math.mjs";
const form = document.querySelector("[data-roof-area-form]");
const output = document.querySelector("[data-roof-area-result]");
function calculate(event) {
  event?.preventDefault();
  try {
    const planes = [...form.querySelectorAll("[data-plane]")].map((row, i) => ({ label: `Plane ${i + 1}`, ridgeLengthFt: row.querySelector("[name=length]").value, horizontalRunFt: row.querySelector("[name=run]").value, pitchRiseIn: row.querySelector("[name=pitch]").value }));
    const result = calculateRoofPlaneArea(planes);
    output.textContent = `${result.projectedTotalFt2.toFixed(2)} sq ft horizontal projection becomes ${result.slopedTotalFt2.toFixed(2)} sq ft of sloped roof surface. Apply product-specific waste only after this geometry step.`;
    const link = document.querySelector("[data-roof-area-csv]");
    link.href = URL.createObjectURL(new Blob([roofPlaneCsv(result)], { type: "text/csv;charset=utf-8" }));
    link.hidden = false;
  } catch (error) { output.textContent = error.message; document.querySelector("[data-roof-area-csv]").hidden = true; }
}
form.addEventListener("input", calculate);
form.addEventListener("submit", calculate);
calculate();
