import { estimateUnderlaymentRolls, underlaymentRollCsv } from "./roof-underlayment-math.mjs";

const form = document.querySelector("[data-underlayment-form]");
const planesEl = document.querySelector("[data-underlayment-planes]");
const status = document.querySelector("[data-underlayment-status]");
const result = document.querySelector("[data-underlayment-result]");
const download = document.querySelector("[data-underlayment-csv]");
const addButton = document.querySelector("[data-add-underlayment-plane]");
let csvUrl;
let nextPlaneId = 0;

function clearResult() {
  result.replaceChildren();
  download.hidden = true;
  download.removeAttribute("href");
  if (csvUrl) URL.revokeObjectURL(csvUrl);
  csvUrl = undefined;
  status.textContent = "Inputs changed. Calculate again to refresh the result and CSV.";
}

function nextLabel() {
  const used = new Set([...planesEl.querySelectorAll('[name="label"]')].map(input => input.value.trim().toLowerCase()));
  let label;
  do { label = `Plane ${++nextPlaneId}`; } while (used.has(label.toLowerCase()));
  return label;
}

function addPlane({ label, areaSqFt }) {
  const id = ++nextPlaneId;
  const row = document.createElement("div");
  row.className = "order-fields";
  row.dataset.underlaymentPlane = "";
  for (const [name, title, value, type] of [["label", "Plane label", label, "text"], ["areaSqFt", "Measured sloped area (sq ft)", areaSqFt, "number"]]) {
    const wrap = document.createElement("div"); wrap.className = "field";
    const input = document.createElement("input"); input.id = `underlayment-${id}-${name}`; input.name = name; input.type = type; input.value = value; input.required = true;
    if (type === "number") { input.min = "0.01"; input.max = "1000000"; input.step = "0.01"; }
    const labelEl = document.createElement("label"); labelEl.htmlFor = input.id; labelEl.textContent = title; wrap.append(labelEl, input); row.append(wrap);
  }
  const remove = document.createElement("button"); remove.type = "button"; remove.className = "secondary"; remove.textContent = "Remove plane";
  remove.addEventListener("click", () => { row.remove(); updateLimit(); clearResult(); });
  row.append(remove); planesEl.append(row); updateLimit();
}

function updateLimit() {
  addButton.disabled = planesEl.children.length >= 30;
  addButton.textContent = addButton.disabled ? "Maximum 30 planes reached" : "Add roof plane";
}

addPlane({ label: "North plane", areaSqFt: 1100 });
addPlane({ label: "South plane", areaSqFt: 774 });
addButton.addEventListener("click", () => {
  if (planesEl.children.length < 30) {
    addPlane({ label: nextLabel(), areaSqFt: 200 });
    clearResult();
  }
});

form.addEventListener("input", clearResult);

form.addEventListener("submit", event => {
  event.preventDefault();
  clearResult();
  if (!form.reportValidity()) return;
  try {
    const planes = [...planesEl.querySelectorAll("[data-underlayment-plane]")].map(row => Object.fromEntries([...row.querySelectorAll("input")].map(input => [input.name, input.type === "number" ? Number(input.value) : input.value])));
    const data = estimateUnderlaymentRolls({ planes, coveragePerRollSqFt: Number(form.elements.coveragePerRollSqFt.value) });
    const table = document.createElement("table"); table.className = "info-table";
    table.innerHTML = `<caption>Underlayment area by measured roof plane</caption><thead><tr><th>Roof plane</th><th>Sloped area</th></tr></thead><tbody>${data.planes.map(plane => `<tr><th>${escapeText(plane.label)}</th><td>${plane.areaSqFt.toFixed(2)} sq ft</td></tr>`).join("")}<tr><th>TOTAL</th><td>${data.totalAreaSqFt.toFixed(2)} sq ft</td></tr></tbody>`;
    result.replaceChildren(table);
    csvUrl = URL.createObjectURL(new Blob([underlaymentRollCsv(data)], { type: "text/csv;charset=utf-8" })); download.href = csvUrl; download.hidden = false;
    status.textContent = `${data.rolls} whole rolls at ${data.coveragePerRollSqFt.toFixed(2)} sq ft published coverage per roll; nominal remainder ${data.nominalRemainingSqFt.toFixed(2)} sq ft.`;
  } catch (error) { result.replaceChildren(); download.hidden = true; download.removeAttribute("href"); status.textContent = error.message; }
});

function escapeText(value) { return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"); }
