import { battPackCsv, calculateBattPacks } from "/assets/batt-pack-math.mjs";

const form = document.querySelector("[data-batt-pack-form]");
const status = document.querySelector("[data-batt-pack-status]");
const output = document.querySelector("[data-batt-pack-result]");
const download = document.querySelector("[data-batt-pack-csv]");
const fields = [...form.querySelectorAll("[data-batt-line]")];

form.addEventListener("submit", event => {
  event.preventDefault();
  try {
    const result = calculateBattPacks(fields.map(field => ({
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

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}
