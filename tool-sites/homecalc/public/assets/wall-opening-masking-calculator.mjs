import { calculateOpeningMasking, openingMaskingRows, openingMaskingCsv, parseMaskingOpenings } from "./wall-opening-masking-math.mjs";

const form = document.querySelector("[data-wall-opening-masking-form]");
const status = document.querySelector("[data-wall-opening-masking-status]");
const result = document.querySelector("[data-wall-opening-masking-result]");
const download = document.querySelector("[data-wall-opening-masking-csv]");
let url;

function clear() {
  result.replaceChildren();
  download.hidden = true;
  download.removeAttribute("href");
  if (url) URL.revokeObjectURL(url);
  url = undefined;
}

function calculate(event) {
  event?.preventDefault();
  clear();
  if (!form.checkValidity()) { status.textContent = "Complete all fields within the stated limits."; return; }
  try {
    const input = Object.fromEntries(new FormData(form));
    input.openings = parseMaskingOpenings(input.openings);
    const output = calculateOpeningMasking(input);
    const table = document.createElement("table");
    table.className = "info-table";
    const caption = document.createElement("caption");
    caption.textContent = "Calculation ledger";
    table.append(caption);
    const body = document.createElement("tbody");
    for (const values of openingMaskingRows(output)) {
      const row = document.createElement("tr");
      for (const value of values) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.append(cell);
      }
      body.append(row);
    }
    table.append(body);
    result.append(table);
    url = URL.createObjectURL(new Blob([openingMaskingCsv(output)], { type: "text/csv;charset=utf-8" }));
    download.href = url;
    download.hidden = false;
    status.textContent = "Calculation ready. Review the ledger and product limits before ordering.";
  } catch (error) { status.textContent = error.message; }
}
form.addEventListener("input", () => { clear(); status.textContent = "Inputs changed. Calculate again to refresh the ledger and CSV."; });
form.addEventListener("submit", calculate);
calculate();
