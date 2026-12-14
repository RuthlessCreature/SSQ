import { compareDeckBoardOptions, deckBoardCompareCsv } from "./deck-board-compare.mjs";

const form = document.querySelector("[data-deck-board-form]");
const rowsEl = document.querySelector("[data-deck-board-rows]");
const optionsEl = document.querySelector("[data-deck-board-options]");
const status = document.querySelector("[data-deck-board-status]");
const result = document.querySelector("[data-deck-board-result]");
const download = document.querySelector("[data-deck-board-csv]");

function addEntry(container, data, kind) {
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
    input.name = name;
    input.type = type;
    input.value = value;
    input.required = true;
    if (type === "number") { input.min = "0"; input.step = name === "price" ? "0.01" : "0.01"; input.max = name === "price" ? "1000000000" : "1000000"; }
    const label = document.createElement("label");
    label.textContent = title;
    wrap.append(label, input);
    row.append(wrap);
  }
  container.append(row);
}

addEntry(rowsEl, { label: "North run A", lengthFt: 11.5 }, "row");
addEntry(rowsEl, { label: "North run B", lengthFt: 11.5 }, "row");
addEntry(rowsEl, { label: "South run A", lengthFt: 15.5 }, "row");
addEntry(rowsEl, { label: "South run B", lengthFt: 15.5 }, "row");
addEntry(rowsEl, { label: "West return", lengthFt: 9.25 }, "row");
addEntry(optionsEl, { label: "10-ft board", lengthFt: 10, price: 15 }, "option");
addEntry(optionsEl, { label: "12-ft board", lengthFt: 12, price: 18 }, "option");
addEntry(optionsEl, { label: "16-ft board", lengthFt: 16, price: 24 }, "option");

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
    download.href = URL.createObjectURL(new Blob([deckBoardCompareCsv(data)], { type: "text/csv;charset=utf-8" }));
    download.hidden = false;
    status.textContent = data.totals.uncoveredRows.length
      ? `No listed board fits: ${data.totals.uncoveredRows.join(", " )}. Add an eligible stock length before ordering.`
      : `${data.totals.boardCount} rows covered at entered prices totaling $${data.totals.totalCost.toFixed(2)}.`;
  } catch (error) {
    result.replaceChildren(); download.hidden = true; download.removeAttribute("href"); status.textContent = error.message;
  }
});

function escapeText(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
