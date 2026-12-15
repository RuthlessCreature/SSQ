import { estimateSealantVolume, nextSealantLabel, sealantLimits, sealantVolumeCsv } from "./sealant-volume-math.mjs";

const form = document.querySelector("[data-sealant-volume-form]");
const lines = document.querySelector("[data-sealant-lines]");
const result = document.querySelector("[data-sealant-result]");
const status = document.querySelector("[data-sealant-status]");
const download = document.querySelector("[data-sealant-csv]");
const addButton = document.querySelector("[data-add-sealant-line]");
let csvUrl = null;

function addLine(initial = {}) {
  const row = document.createElement("div");
  const lineId = `sealant-line-${crypto.randomUUID()}`;
  row.className = "order-fields";
  row.dataset.sealantLine = "";
  const fields = [
    ["Joint label", "label", initial.label ?? nextSealantLabel([...lines.querySelectorAll('input[name="label"]')].map(input => input.value)), "text", ""],
    ["Width (mm)", "widthMm", initial.widthMm ?? 10, "number", "0.1"],
    ["Sealant depth (mm)", "depthMm", initial.depthMm ?? 5, "number", "0.1"],
    ["Run length (m)", "lengthM", initial.lengthM ?? 10, "number", "0.01"]
  ];
  for (const [label, name, value, type, step] of fields) {
    const wrap = document.createElement("div");
    wrap.className = "field";
    const input = document.createElement("input");
    input.id = `${lineId}-${name}`;
    input.type = type;
    input.name = name;
    input.value = value;
    input.required = true;
    if (type === "number") {
      input.min = name === "lengthM" ? "0.01" : "0.1";
      input.max = String(name === "lengthM" ? sealantLimits.lengthM : sealantLimits.dimensionMm);
      input.step = step;
    }
    const caption = document.createElement("label");
    caption.htmlFor = input.id;
    caption.textContent = label;
    wrap.append(caption, input);
    row.append(wrap);
  }
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "secondary";
  remove.textContent = "Remove run";
  remove.setAttribute("aria-label", "Remove this joint run");
  remove.style.gridColumn = "1 / -1";
  remove.addEventListener("click", () => {
    row.remove();
    syncAddButton();
    clearResult("Inputs changed. Calculate again to update the estimate and CSV.");
  });
  row.append(remove);
  lines.append(row);
}

function clearResult(message) {
  if (csvUrl) URL.revokeObjectURL(csvUrl);
  csvUrl = null;
  result.replaceChildren();
  download.hidden = true;
  download.removeAttribute("href");
  status.textContent = message;
}

addLine({ label: "First run", widthMm: 20, depthMm: 10, lengthM: 10 });
addLine({ label: "Second run", widthMm: 26, depthMm: 13, lengthM: 10 });

function syncAddButton() {
  const atLimit = lines.children.length >= 30;
  addButton.disabled = atLimit;
  addButton.textContent = atLimit ? "Maximum 30 runs reached" : "Add joint run";
}

addButton.addEventListener("click", () => {
  if (lines.children.length >= 30) return;
  addLine();
  syncAddButton();
  clearResult("Inputs changed. Calculate again to update the estimate and CSV.");
});
form.addEventListener("input", () => clearResult("Inputs changed. Calculate again to update the estimate and CSV."));
form.addEventListener("change", () => clearResult("Inputs changed. Calculate again to update the estimate and CSV."));

form.addEventListener("submit", event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  try {
    const joints = [...lines.querySelectorAll("[data-sealant-line]")].map(row => Object.fromEntries([...row.querySelectorAll("input")].map(input => [input.name, input.type === "number" ? Number(input.value) : input.value])));
    const estimate = estimateSealantVolume({ joints, packageVolumeMl: Number(form.elements.packageVolumeMl.value) });
    const table = document.createElement("table");
    table.className = "info-table";
    table.innerHTML = `<caption>Volume estimate by measured joint run</caption><thead><tr><th>Run</th><th>Volume (mL)</th></tr></thead><tbody>${estimate.lines.map(line => `<tr><th>${line.label.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;")}</th><td>${line.volumeMl.toFixed(4)}</td></tr>`).join("")}<tr><th>Total estimated volume</th><td>${estimate.totalVolumeMl.toFixed(4)} mL</td></tr><tr><th>Whole packages</th><td>${estimate.packages}</td></tr><tr><th>Nominal volume remaining</th><td>${estimate.nominalSurplusMl.toFixed(4)} mL</td></tr></tbody>`;
    result.replaceChildren(table);
    if (csvUrl) URL.revokeObjectURL(csvUrl);
    csvUrl = URL.createObjectURL(new Blob([sealantVolumeCsv(estimate)], { type: "text/csv;charset=utf-8" }));
    download.href = csvUrl;
    download.hidden = false;
    status.textContent = `Estimated ${estimate.totalVolumeMl.toFixed(4)} mL; buy ${estimate.packages} package${estimate.packages === 1 ? "" : "s"}.`;
  } catch (error) {
    clearResult(error.message);
  }
});
