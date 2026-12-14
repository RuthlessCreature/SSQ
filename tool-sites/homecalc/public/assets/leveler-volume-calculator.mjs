import { estimateLevelerVolume, levelerVolumeCsv } from "./leveler-volume-math.mjs";
const form = document.querySelector("[data-leveler-form]");
const result = document.querySelector("[data-leveler-result]");
function calculate(event) {
  event?.preventDefault();
  try {
    const zones = [...form.querySelectorAll("[data-zone]")].map((row, i) => ({ label: `Zone ${i + 1}`, areaFt2: row.querySelector("[name=area]").value, thicknessIn: row.querySelector("[name=thickness]").value }));
    const output = estimateLevelerVolume({ zones, bagYieldFt3: form.elements.bagYieldFt3.value });
    result.textContent = `${output.volumeFt3.toFixed(3)} cu ft estimated volume; ${output.bags} bags at ${output.bagYieldFt3} cu ft per bag. Nominal yield surplus: ${output.nominalSurplusFt3.toFixed(3)} cu ft.`;
    const link = document.querySelector("[data-leveler-csv]");
    link.href = URL.createObjectURL(new Blob([levelerVolumeCsv(output)], { type: "text/csv;charset=utf-8" }));
    link.hidden = false;
  } catch (error) { result.textContent = error.message; document.querySelector("[data-leveler-csv]").hidden = true; }
}
form.addEventListener("input", calculate);
form.addEventListener("submit", calculate);
calculate();
