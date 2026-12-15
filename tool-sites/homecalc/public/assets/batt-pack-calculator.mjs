import { battPackCsv, calculateBattPacks } from "/assets/batt-pack-math.mjs";

const form = document.querySelector("[data-batt-pack-form]");
const status = document.querySelector("[data-batt-pack-status]");
const output = document.querySelector("[data-batt-pack-result]");
const download = document.querySelector("[data-batt-pack-csv]");
const lines = form.querySelector("[data-batt-lines]");
let nextLine = lines.querySelectorAll("[data-batt-line]").length + 1;

form.querySelector("[data-add-batt-line]").addEventListener("click", () => {
  if (lines.children.length >= 50) {
    status.textContent = "This worksheet supports up to 50 product lines. Split larger takeoffs into separate worksheets.";
    return;
  }
  lines.append(createLine(nextLine++));
  status.textContent = "Product line added. Enter the exact product label and package piece count.";
});

lines.addEventListener("click", event => {
  const remove = event.target.closest("[data-remove-batt-line]");
  if (!remove) return;
  if (lines.children.length <= 1) {
    status.textContent = "Keep at least one product line.";
    return;
  }
  remove.closest("[data-batt-line]").remove();
  status.textContent = "Product line removed. Recalculate to refresh the takeoff.";
});

form.addEventListener("submit", event => {
  event.preventDefault();
  try {
    const result = calculateBattPacks([...lines.querySelectorAll("[data-batt-line]")].map(field => ({
      sku: field.querySelector("[name=sku]").value,
      piecesNeeded: field.querySelector("[name=needed]").value,
      piecesPerPack: field.querySelector("[name=pack]").value
    })));
    output.innerHTML = `<div class="table-scroll"><table class="info-table"><thead><tr><th>Product line</th><th>Needed</th><th>Pack size</th><th>Packs</th><th>Purchased</th><th>Left over</th></tr></thead><tbody>${result.lines.map(line => `<tr><th>${escapeHtml(line.sku)}</th><td>${line.piecesNeeded}</td><td>${line.piecesPerPack}</td><td>${line.packs}</td><td>${line.piecesPurchased}</td><td>${line.leftover}</td></tr>`).join("")}<tr><th>Total (packs stay separate)</th><td>${result.totals.piecesNeeded}</td><td>—</td><td>${result.totals.packs}</td><td>${result.totals.piecesPurchased}</td><td>${result.totals.leftover}</td></tr></tbody></table></div>`;
    status.textContent = "Package quantities calculated separately for each entered line.";
    download.href = URL.createObjectURL(new Blob([battPackCsv(result)], { type: "text/csv;charset=utf-8" }));
    download.hidden = false;
  } catch (error) {
    output.replaceChildren();
    download.hidden = true;
    status.textContent = error.message;
  }
});

function createLine(number) {
  const fieldset = document.createElement("fieldset");
  fieldset.dataset.battLine = "";
  const legend = document.createElement("legend");
  legend.textContent = `Line ${number}`;
  fieldset.append(legend);
  fieldset.append(createField(`batt-sku-${number}`, "sku", "Product/SKU or cavity group", "", "text"));
  fieldset.append(createField(`batt-needed-${number}`, "needed", "Pieces needed", "", "number", "0"));
  fieldset.append(createField(`batt-pack-${number}`, "pack", "Pieces per package", "", "number", "1"));
  const remove = document.createElement("button");
  remove.type = "button";
  remove.dataset.removeBattLine = "";
  remove.textContent = "Remove line";
  fieldset.append(remove);
  return fieldset;
}

function createField(id, name, labelText, value, type, min) {
  const field = document.createElement("div");
  field.className = "field";
  const label = document.createElement("label");
  label.htmlFor = id;
  label.textContent = labelText;
  const input = document.createElement("input");
  input.id = id;
  input.name = name;
  input.type = type;
  input.value = value;
  input.required = true;
  if (type === "number") {
    input.min = min;
    input.step = "1";
  }
  field.append(label, input);
  return field;
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}
