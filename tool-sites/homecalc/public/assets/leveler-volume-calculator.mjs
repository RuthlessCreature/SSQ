import { estimateLevelerVolume, levelerVolumeCsv } from "./leveler-volume-math.mjs";

const form = document.querySelector("[data-leveler-form]");
const zones = form.querySelector("[data-leveler-zones]");
const result = document.querySelector("[data-leveler-result]");
const link = document.querySelector("[data-leveler-csv]");
const custom = form.querySelector("[data-custom-yield]");
const customMax = form.querySelector("[data-custom-max]");
const primer = form.querySelector("[data-ardex-primer]");
const add = form.querySelector("[data-add-zone]");
let downloadUrl;

function updateControls() {
  const isCustom = form.elements.basis.value === "custom";
  custom.hidden = !isCustom;
  customMax.hidden = !isCustom;
  primer.hidden = isCustom;
  form.elements.bagYieldFt3.disabled = !isCustom;
  form.elements.customMaxThicknessIn.disabled = !isCustom;
  form.elements.ardexPrimer.disabled = isCustom;
  add.disabled = zones.children.length >= 30;
  for (const [index, row] of [...zones.querySelectorAll("[data-zone]")].entries()) {
    row.querySelector("legend").textContent = "Zone " + (index + 1);
    row.querySelector("[data-remove-zone]").disabled = zones.children.length <= 1;
  }
}

function calculate(event) {
  event?.preventDefault();
  updateControls();
  if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  link.hidden = true;
  link.removeAttribute("href");
  if (!form.checkValidity()) {
    result.textContent = "Complete all zone and yield fields with valid values.";
    return;
  }
  try {
    const entries = [...zones.querySelectorAll("[data-zone]")].map((row, i) => ({
      label: "Zone " + (i + 1),
      areaFt2: row.querySelector("[name=area]").value,
      thicknessIn: row.querySelector("[name=thickness]").value
    }));
    const basis = form.elements.basis.value === "ardex"
      ? { coverageBasis: { areaSqFt: 25, thicknessIn: 0.25 }, ardexPrimer: form.elements.ardexPrimer.value }
      : { bagYieldFt3: form.elements.bagYieldFt3.value, customMaxThicknessIn: form.elements.customMaxThicknessIn.value };
    const output = estimateLevelerVolume({ zones: entries, ...basis });
    result.textContent = `${output.volumeFt3.toFixed(3)} cu ft estimated volume. ` + (output.thicknessRisk.blocked
      ? `No purchase count: ${output.thicknessRisk.issues.join(" ")}`
      : `${output.bags} bags at approximately ${output.bagYieldFt3.toFixed(6)} cu ft per bag. Nominal surplus: ${output.nominalSurplusFt3.toFixed(3)} cu ft.`);
    result.textContent += ` ${output.thicknessRisk.note}`;
    downloadUrl = URL.createObjectURL(new Blob([levelerVolumeCsv(output)], { type: "text/csv;charset=utf-8" }));
    link.href = downloadUrl;
    link.hidden = false;
  } catch (error) {
    result.textContent = error.message;
  }
}

add.addEventListener("click", () => {
  if (zones.children.length >= 30) return;
  const row = document.createElement("fieldset");
  row.dataset.zone = "";
  const legend = document.createElement("legend");
  legend.textContent = "Zone";
  row.append(legend);
  for (const [name, title, min, value] of [
    ["area", "Area (sq ft)", "0.01", "100"],
    ["thickness", "Average thickness (in)", "0.001", "0.25"]
  ]) {
    const field = document.createElement("div");
    field.className = "field";
    const label = document.createElement("label");
    label.textContent = title;
    const input = document.createElement("input");
    input.name = name;
    input.type = "number";
    input.min = min;
    input.step = "any";
    input.value = value;
    input.required = true;
    label.append(input);
    field.append(label);
    row.append(field);
  }
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "secondary";
  remove.dataset.removeZone = "";
  remove.textContent = "Remove zone";
  row.append(remove);
  zones.append(row);
  calculate();
});
zones.addEventListener("click", event => {
  if (!event.target.closest("[data-remove-zone]") || zones.children.length <= 1) return;
  event.target.closest("[data-zone]").remove();
  calculate();
});
form.addEventListener("input", calculate);
form.addEventListener("change", calculate);
form.addEventListener("submit", calculate);
calculate();
