import { calculateDripEdgeSticks, dripEdgeCsv } from "./drip-edge-math.mjs";

const form = document.querySelector("[data-drip-form]");
const rows = document.querySelector("[data-drip-runs]");
const status = document.querySelector("[data-drip-status]");
const result = document.querySelector("[data-drip-result]");
const download = document.querySelector("[data-drip-csv]");
const addButton = document.querySelector("[data-add-drip-run]");

function addRun(initial = {}) {
  const row = document.createElement("div");
  row.className = "order-fields";
  row.dataset.dripRun = "";
  const key = `drip-${crypto.randomUUID()}`;
  for (const [name, title, value, type, step] of [
    ["label", "Edge run label", initial.label ?? `Run ${rows.children.length + 1}`, "text", ""],
    ["lengthFt", "Measured run (ft)", initial.lengthFt ?? 20, "number", "0.01"]
  ]) {
    const wrap = document.createElement("div");
    wrap.className = "field";
    const label = document.createElement("label");
    label.textContent = title;
    const input = document.createElement("input");
    input.id = `${key}-${name}`;
    input.name = name;
    input.type = type;
    input.value = value;
    input.required = true;
    if (type === "number") { input.min = "0.01"; input.max = "1000000"; input.step = step; }
    label.htmlFor = input.id;
    wrap.append(label, input);
    row.append(wrap);
  }
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "secondary";
  remove.textContent = "Remove run";
  remove.setAttribute("aria-label", "Remove this edge run");
  remove.style.gridColumn = "1 / -1";
  remove.addEventListener("click", () => row.remove());
  row.append(remove);
  rows.append(row);
}

function updateLimit() {
  addButton.disabled = rows.children.length >= 30;
  addButton.textContent = addButton.disabled ? "Maximum 30 runs reached" : "Add edge run";
}

function clear(message) {
  result.replaceChildren();
  download.hidden = true;
  download.removeAttribute("href");
  status.textContent = message;
}

addRun({ label: "North eave", lengthFt: 32 });
addRun({ label: "South eave", lengthFt: 28 });
addRun({ label: "West rake", lengthFt: 24 });
addRun({ label: "East rake", lengthFt: 24 });

addButton.addEventListener("click", () => {
  if (rows.children.length >= 30) return;
  addRun();
  updateLimit();
});
rows.addEventListener("click", event => {
  if (event.target.closest("[data-drip-run]")) setTimeout(updateLimit, 0);
});

form.addEventListener("submit", event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  try {
    const runs = [...rows.querySelectorAll("[data-drip-run]")].map(row => Object.fromEntries([...row.querySelectorAll("input")].map(input => [input.name, input.type === "number" ? Number(input.value) : input.value])));
    const data = calculateDripEdgeSticks({ runs, stockLengthFt: Number(form.elements.stockLengthFt.value), lapIn: Number(form.elements.lapIn.value) });
    const table = document.createElement("table");
    table.className = "info-table";
    table.innerHTML = `<caption>Stock count by independent edge run</caption><thead><tr><th>Run</th><th>Length</th><th>Pieces</th><th>Splices</th><th>Nominal remainder</th></tr></thead><tbody>${data.runs.map(run => `<tr><th>${run.label.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;")}</th><td>${run.lengthFt.toFixed(2)} ft</td><td>${run.pieces}</td><td>${run.laps}</td><td>${run.nominalRemainderFt.toFixed(2)} ft</td></tr>`).join("")}<tr><th>TOTAL</th><td>${data.totals.measuredFt.toFixed(2)} ft</td><td>${data.totals.pieces}</td><td>${data.totals.laps}</td><td>${data.totals.nominalRemainderFt.toFixed(2)} ft</td></tr></tbody>`;
    result.replaceChildren(table);
    download.href = URL.createObjectURL(new Blob([dripEdgeCsv(data)], { type: "text/csv;charset=utf-8" }));
    download.hidden = false;
    status.textContent = `${data.totals.pieces} stock pieces for ${data.totals.measuredFt.toFixed(2)} ft of separate runs; estimated splice allowance ${data.totals.lapAllowanceFt.toFixed(2)} ft.`;
  } catch (error) {
    clear(error.message);
  }
});
