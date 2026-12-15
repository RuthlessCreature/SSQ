import { calculateGrout } from "./grout-math.mjs";

const form = document.querySelector("[data-grout-form]");
const result = document.querySelector("[data-grout-result]");
const fields = ["areaSqFt", "tileLengthIn", "tileWidthIn", "tileThicknessIn", "jointWidthIn", "factor", "allowancePct", "packageKg"];

function update() {
  try {
    if (!form.checkValidity()) throw new Error("Check all grout inputs before calculating.");
    const values = Object.fromEntries(fields.map(name => [name, form.elements.namedItem(name).value]));
    const estimate = calculateGrout(values);
    result.textContent = `Estimated consumption: ${estimate.kgPerSqM.toFixed(3)} kg/m2. Net grout: ${estimate.netKg.toFixed(2)} kg. With the entered ${values.allowancePct}% reserve: ${estimate.plannedKg.toFixed(2)} kg, or ${estimate.packageCount} package(s) at ${values.packageKg} kg each (${estimate.purchasedKg.toFixed(2)} kg purchased).`;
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
