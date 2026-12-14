import { flooringOffcutCsv, matchFlooringOffcuts } from "./flooring-offcut-reuse-math.mjs";

const form = document.querySelector("[data-offcut-form]");
const offcutsEl = document.querySelector("[data-offcuts]");
const cutsEl = document.querySelector("[data-starter-cuts]");
const addOffcut = document.querySelector("[data-add-offcut]");
const addCut = document.querySelector("[data-add-starter-cut]");
const status = document.querySelector("[data-offcut-status]");
const result = document.querySelector("[data-offcut-result]");
const download = document.querySelector("[data-offcut-csv]");
let csvObjectUrl;
let nextRowId = 0;
const nextOffcutNumber = { value: 4 };
const nextCutNumber = { value: 4 };

function clearResult(message) {
  result.replaceChildren();
  download.hidden = true;
  download.removeAttribute("href");
  if (csvObjectUrl) URL.revokeObjectURL(csvObjectUrl);
  csvObjectUrl = undefined;
  status.textContent = message;
}

function addRow(container, type, initial) {
  const row = document.createElement("div"); row.className = "order-fields"; row.dataset.cutRow = "";
  for (const [name, title, value, number] of [["label", type === "offcut" ? "Offcut label" : "Planned starter-cut label", initial.label, false], ["lengthIn", type === "offcut" ? "Measured leftover length (in)" : "Required cut length (in)", initial.lengthIn, true]]) {
    const wrap = document.createElement("div"); wrap.className = "field";
    const input = document.createElement("input"); input.id = `offcut-${nextRowId}-${name}`; input.name = name; input.type = number ? "number" : "text"; input.value = value; input.required = true;
    if (number) { input.min = "0.001"; input.max = "1000000"; input.step = "0.001"; }
    const label = document.createElement("label"); label.htmlFor = input.id; label.textContent = title; wrap.append(label, input); row.append(wrap);
  }
  nextRowId++;
  const remove = document.createElement("button"); remove.type = "button"; remove.className = "secondary"; remove.textContent = `Remove ${initial.label}`; remove.addEventListener("click", () => { row.remove(); updateButtons(); clearResult("Inputs changed. Match the cut list again to refresh the result and CSV."); }); row.append(remove); container.append(row); updateButtons();
}

function updateButtons() { addOffcut.disabled = offcutsEl.children.length >= 100; addCut.disabled = cutsEl.children.length >= 100; }
function nextUniqueLabel(container, prefix, counter) {
  const used = new Set([...container.querySelectorAll('input[name="label"]')].map(input => input.value.trim().toLowerCase()));
  let label;
  do { label = `${prefix} ${counter.value++}`; } while (used.has(label.toLowerCase()));
  return label;
}
function collect(container) { return [...container.querySelectorAll("[data-cut-row]")].map(row => Object.fromEntries([...row.querySelectorAll("input")].map(input => [input.name, input.type === "number" ? Number(input.value) : input.value]))); }

addRow(offcutsEl, "offcut", { label: "Offcut A", lengthIn: 8.12 });
addRow(offcutsEl, "offcut", { label: "Offcut B", lengthIn: 15 });
addRow(offcutsEl, "offcut", { label: "Offcut C", lengthIn: 20 });
addRow(cutsEl, "cut", { label: "Row 1 start", lengthIn: 8 });
addRow(cutsEl, "cut", { label: "Row 2 start", lengthIn: 11 });
addRow(cutsEl, "cut", { label: "Row 3 start", lengthIn: 18 });
addOffcut.addEventListener("click", () => { if (offcutsEl.children.length < 100) { addRow(offcutsEl, "offcut", { label: nextUniqueLabel(offcutsEl, "Offcut", nextOffcutNumber), lengthIn: 12 }); clearResult("Inputs changed. Match the cut list again to refresh the result and CSV."); } });
addCut.addEventListener("click", () => { if (cutsEl.children.length < 100) { addRow(cutsEl, "cut", { label: nextUniqueLabel(cutsEl, "Starter", nextCutNumber), lengthIn: 12 }); clearResult("Inputs changed. Match the cut list again to refresh the result and CSV."); } });

form.addEventListener("input", () => clearResult("Inputs changed. Match the cut list again to refresh the result and CSV."));

form.addEventListener("submit", event => {
  event.preventDefault(); if (!form.reportValidity()) { clearResult("Correct the highlighted values before matching this cut list."); return; }
  try {
    const data = matchFlooringOffcuts({ offcuts: collect(offcutsEl), requiredPieces: collect(cutsEl), kerfIn: Number(form.elements.kerfIn.value), minimumPieceIn: Number(form.elements.minimumPieceIn.value), stockLengthIn: Number(form.elements.stockLengthIn.value) });
    const table = document.createElement("table"); table.className = "info-table";
    table.innerHTML = `<caption>Starter cut inventory match</caption><thead><tr><th>Planned cut</th><th>Required</th><th>Source</th><th>Offcut remainder</th></tr></thead><tbody>${data.matched.map(cut => `<tr><th>${escapeText(cut.label)}</th><td>${cut.lengthIn.toFixed(3)} in</td><td>${cut.offcutLabel ? `${escapeText(cut.offcutLabel)} (${cut.offcutLengthIn.toFixed(3)} in)` : "Needs new stock"}</td><td>${cut.remainderIn === null ? "-" : `${cut.remainderIn.toFixed(3)} in; not reused`}</td></tr>`).join("")}</tbody><tfoot><tr><th>Total</th><td>${data.totals.requiredCuts} planned</td><td>${data.totals.reusedCuts} from offcuts</td><td>${data.totals.unmatchedCuts} still need stock</td></tr></tfoot>`;
    result.replaceChildren(table);
    if (csvObjectUrl) URL.revokeObjectURL(csvObjectUrl);
    csvObjectUrl = URL.createObjectURL(new Blob([flooringOffcutCsv(data)], { type: "text/csv;charset=utf-8" })); download.href = csvObjectUrl; download.hidden = false;
    status.textContent = `${data.totals.reusedCuts} of ${data.totals.requiredCuts} planned cuts match existing offcuts; ${data.totals.unmatchedCuts} still need stock. This is not a whole-plank order count.`;
  } catch (error) { clearResult(error.message); }
});

function escapeText(value) { return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"); }
