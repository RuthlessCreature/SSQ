import { calculateRoofPlaneArea, roofPlaneCsv } from "./roof-plane-area-math.mjs";

const form = document.querySelector("[data-roof-area-form]");
const output = document.querySelector("[data-roof-area-result]");
const link = document.querySelector("[data-roof-area-csv]");
let csvUrl;

function clearDownload() {
  if (csvUrl) URL.revokeObjectURL(csvUrl);
  csvUrl = undefined;
  link.hidden = true;
  link.removeAttribute("href");
}

const add = document.createElement("button");
add.type = "button";
add.className = "secondary";
add.textContent = "Add roof plane";
form.querySelector(".button-row").prepend(add);

function refreshRows() {
  const rows = [...form.querySelectorAll("[data-plane]")];
  rows.forEach((row, index) => {
    row.querySelector("strong").textContent = `Plane ${index + 1}`;
    row.querySelector("[data-remove-plane]").disabled = rows.length === 1;
  });
  add.disabled = rows.length >= 30;
}

function attachRemove(row) {
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "secondary";
  remove.dataset.removePlane = "";
  remove.textContent = "Remove plane";
  remove.addEventListener("click", () => {
    if (form.querySelectorAll("[data-plane]").length > 1) {
      row.remove();
      refreshRows();
      calculate();
    }
  });
  row.append(remove);
}

function calculate(event) {
  event?.preventDefault();
  clearDownload();
  if (!form.checkValidity()) {
    output.textContent = "Complete every plane's length, run and pitch. Enter 0 only for a flat plane.";
    return;
  }
  try {
    const planes = [...form.querySelectorAll("[data-plane]")].map((row, i) => ({
      label: `Plane ${i + 1}`,
      ridgeLengthFt: row.querySelector("[name=length]").value,
      horizontalRunFt: row.querySelector("[name=run]").value,
      pitchRiseIn: row.querySelector("[name=pitch]").value
    }));
    const result = calculateRoofPlaneArea(planes);
    output.textContent = `${result.projectedTotalFt2.toFixed(2)} sq ft horizontal projection becomes ${result.slopedTotalFt2.toFixed(2)} sq ft of sloped roof surface. Apply product-specific waste only after this geometry step.`;
    csvUrl = URL.createObjectURL(new Blob([roofPlaneCsv(result)], { type: "text/csv;charset=utf-8" }));
    link.href = csvUrl;
    link.hidden = false;
  } catch (error) {
    output.textContent = error.message;
  }
}

form.querySelectorAll("[data-plane]").forEach(attachRemove);
add.addEventListener("click", () => {
  const rows = [...form.querySelectorAll("[data-plane]")];
  if (rows.length >= 30) return;
  const row = rows[0].cloneNode(true);
  row.querySelector("[data-remove-plane]").remove();
  row.querySelectorAll("input").forEach(input => { input.value = ""; });
  attachRemove(row);
  add.closest(".button-row").before(row);
  refreshRows();
  calculate();
});
form.addEventListener("input", calculate);
form.addEventListener("submit", calculate);
refreshRows();
calculate();
