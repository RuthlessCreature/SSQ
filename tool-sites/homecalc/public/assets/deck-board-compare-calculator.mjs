import { compareDeckBoardOptions, deckBoardCompareCsv } from "./deck-board-compare.mjs";

const form = document.querySelector("[data-deck-board-form]");
const rowsEl = document.querySelector("[data-deck-board-rows]");
const optionsEl = document.querySelector("[data-deck-board-options]");
const status = document.querySelector("[data-deck-board-status]");
const result = document.querySelector("[data-deck-board-result]");
const download = document.querySelector("[data-deck-board-csv]");
const addRow = document.querySelector("[data-add-deck-row]");
const addOption = document.querySelector("[data-add-deck-option]");
const exampleLink = document.querySelector("[data-deck-board-example]");
let nextId = 0;
let resultUrl;

function clearResult() {
  result.replaceChildren();
  download.hidden = true;
  download.removeAttribute("href");
  if (resultUrl) URL.revokeObjectURL(resultUrl);
  resultUrl = undefined;
  status.textContent = "Compare the current rows and quotes to calculate a new result.";
}

function syncControls() {
  addRow.disabled = rowsEl.children.length >= 100;
  addOption.disabled = optionsEl.children.length >= 20;
  for (const container of [rowsEl, optionsEl]) {
    for (const button of container.querySelectorAll("button")) button.disabled = container.children.length === 1;
  }
}

function addEntry(container, data, kind) {
  const id = ++nextId;
  const row = document.createElement("div");
  row.className = "order-fields";
  row.dataset.deckEntry = kind;
  const fields = kind === "row"
    ? [["label", "Row label", data.label, "text"], ["lengthFt", "Required cut length (ft)", data.lengthFt, "number"]]
    : [["label", "Stock option", data.label, "text"], ["lengthFt", "Board length (ft)", data.lengthFt, "number"], ["price", "Price per board (USD)", data.price, "number"]];
  for (const [name, title, value, type] of fields) {
    const wrap = document.createElement("div");
    wrap.className = "field";
    const input = document.createElement("input");
    input.id = `deck-board-${id}-${name}`;
    input.name = name;
    input.type = type;
    input.value = value;
    input.required = true;
    if (type === "number") { input.min = name === "price" ? "0" : "0.01"; input.step = "0.01"; input.max = name === "price" ? "1000000000" : "1000000"; }
    const label = document.createElement("label");
    label.htmlFor = input.id;
    label.textContent = title;
    wrap.append(label, input);
    row.append(wrap);
  }
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "secondary";
  remove.textContent = kind === "row" ? "Remove row" : "Remove option";
  remove.style.gridColumn = "1 / -1";
  remove.addEventListener("click", () => { row.remove(); syncControls(); clearResult(); });
  row.append(remove);
  container.append(row);
  syncControls();
}

const exampleRows = [
  { label: "North run A", lengthFt: 11.5 }, { label: "North run B", lengthFt: 11.5 },
  { label: "South run A", lengthFt: 15.5 }, { label: "South run B", lengthFt: 15.5 },
  { label: "West return", lengthFt: 9.25 }
];
const exampleOptions = [
  { label: "10-ft board", lengthFt: 10, price: 15 }, { label: "12-ft board", lengthFt: 12, price: 18 },
  { label: "16-ft board", lengthFt: 16, price: 24 }
];
exampleRows.forEach(row => addEntry(rowsEl, row, "row"));
exampleOptions.forEach(option => addEntry(optionsEl, option, "option"));
exampleLink.href = URL.createObjectURL(new Blob([deckBoardCompareCsv(compareDeckBoardOptions({ rows: exampleRows, options: exampleOptions }))], { type: "text/csv;charset=utf-8" }));
exampleLink.hidden = false;
addRow.addEventListener("click", () => {
  if (rowsEl.children.length < 100) { addEntry(rowsEl, { label: `Row ${nextId + 1}`, lengthFt: 10 }, "row"); clearResult(); }
});
addOption.addEventListener("click", () => {
  if (optionsEl.children.length < 20) { addEntry(optionsEl, { label: `Option ${nextId + 1}`, lengthFt: 12, price: "" }, "option"); clearResult(); }
});
form.addEventListener("input", clearResult);

function collect(container) {
  return [...container.querySelectorAll("[data-deck-entry]")].map(entry => Object.fromEntries(
    [...entry.querySelectorAll("input")].map(input => [input.name, input.type === "number" ? Number(input.value) : input.value])
  ));
}

form.addEventListener("submit", event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  try {
    const data = compareDeckBoardOptions({ rows: collect(rowsEl), options: collect(optionsEl) });
    const table = document.createElement("table");
    table.className = "info-table";
    table.innerHTML = `<caption>Lowest entered price among listed boards long enough for each row</caption><thead><tr><th>Row</th><th>Required cut</th><th>Selected stock</th><th>Entered price</th><th>Nominal remainder</th></tr></thead><tbody>${data.rows.map(row => `<tr><th>${escapeText(row.label)}</th><td>${row.lengthFt.toFixed(2)} ft</td><td>${row.selected ? `${escapeText(row.selected.label)} (${row.selected.lengthFt.toFixed(2)} ft)` : "No fit"}</td><td>${row.selected ? `$${row.selected.price.toFixed(2)}` : "-"}</td><td>${row.selected ? `${row.selected.remainderFt.toFixed(2)} ft` : "-"}</td></tr>`).join("")}</tbody><tfoot><tr><th>Total</th><td>${data.totals.coveredRows}/${data.totals.rows} rows covered</td><td>${data.totals.boardCount} boards</td><td>$${data.totals.totalCost.toFixed(2)}</td><td>${data.totals.nominalRemainderFt.toFixed(2)} ft</td></tr></tfoot>`;
    result.replaceChildren(table);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    resultUrl = URL.createObjectURL(new Blob([deckBoardCompareCsv(data)], { type: "text/csv;charset=utf-8" }));
    download.href = resultUrl;
    download.hidden = false;
    status.textContent = data.totals.uncoveredRows.length
      ? `No listed board fits: ${data.totals.uncoveredRows.join(", " )}. Add an eligible stock length before ordering.`
      : `${data.totals.boardCount} rows covered at entered prices totaling $${data.totals.totalCost.toFixed(2)}.`;
  } catch (error) {
    clearResult(); status.textContent = error.message;
  }
});

function escapeText(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
