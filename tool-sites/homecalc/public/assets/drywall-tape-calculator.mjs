import { drywallTapeCsv, estimateDrywallTape } from "/assets/drywall-tape-math.mjs";

const form = document.querySelector("[data-drywall-tape-form]");
const list = document.querySelector("[data-drywall-seams]");
const status = document.querySelector("[data-drywall-tape-status]");
const result = document.querySelector("[data-drywall-tape-result]");
const download = document.querySelector("[data-drywall-tape-csv]");
const addButton = document.querySelector("[data-add-drywall-seam]");

let csvUrl = null;

function clearResult(message = "Edit the measured joint list and run the estimate again.") {
  result.replaceChildren();
  status.textContent = message;
  if (csvUrl) URL.revokeObjectURL(csvUrl);
  csvUrl = null;
  download.removeAttribute("href");
  download.hidden = true;
}

function rowMarkup(index, values = {}) {
  const section = document.createElement("fieldset");
  section.className = "order-row drywall-tape-row";
  section.dataset.seamRow = "";
  section.innerHTML = `<legend>Joint segment ${index + 1}</legend>
    <div class="order-fields">
      <div class="field"><label>Label<input name="label" type="text" maxlength="80" value="${escapeAttr(values.label ?? `Run ${index + 1}`)}" required></label></div>
      <div class="field"><label>Joint type<select name="type"><option value="flat">Flat/tapered joint</option><option value="butt">Butt joint</option><option value="inside-corner">Inside corner</option></select></label></div>
      <div class="field"><label>Measured tape run (ft)<input name="lengthFt" type="number" min="0.01" max="100000" step="0.01" value="${escapeAttr(values.lengthFt ?? "12")}" required></label></div>
    </div>
    <div class="button-row"><button type="button" class="secondary" data-remove-seam aria-label="Remove joint segment ${index + 1}">Remove segment</button></div>`;
  if (values.type) section.querySelector('[name="type"]').value = values.type;
  return section;
}

function escapeAttr(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function renumber() {
  [...list.querySelectorAll("[data-seam-row]")].forEach((row, index) => {
    row.querySelector("legend").textContent = `Joint segment ${index + 1}`;
    row.querySelector("[data-remove-seam]").setAttribute("aria-label", `Remove joint segment ${index + 1}`);
  });
  addButton.disabled = list.children.length >= 40;
}

function collect() {
  return [...list.querySelectorAll("[data-seam-row]")].map(row => ({
    label: row.querySelector('[name="label"]').value,
    type: row.querySelector('[name="type"]').value,
    lengthFt: row.querySelector('[name="lengthFt"]').value
  }));
}

function render(event) {
  event?.preventDefault();
  try {
    const rollLengthFt = new FormData(form).get("rollLengthFt");
    const estimate = estimateDrywallTape({ seams: collect(), rollLengthFt });
    const typeNames = { flat: "Flat/tapered joints", butt: "Butt joints", "inside-corner": "Inside corners" };
    const lines = Object.entries(estimate.totalsByType).filter(([, length]) => length > 0).map(([type, length]) => `${typeNames[type]}: ${length.toFixed(2)} ft`);
    const heading = document.createElement("h3");
    heading.textContent = `${estimate.totalLengthFt.toFixed(2)} ft total; ${estimate.rolls} roll${estimate.rolls === 1 ? "" : "s"} at ${estimate.rollLengthFt.toFixed(2)} ft each`;
    const detail = document.createElement("p");
    detail.textContent = `${lines.join(" | ")}. Nominal unallocated roll length: ${estimate.nominalRemainderFt.toFixed(2)} ft. No extra allowance is included.`;
    result.replaceChildren(heading, detail);
    status.textContent = "Calculated from the entered joint segments; verify the seams and tape product before ordering.";
    if (csvUrl) URL.revokeObjectURL(csvUrl);
    csvUrl = URL.createObjectURL(new Blob([drywallTapeCsv(estimate)], { type: "text/csv;charset=utf-8" }));
    download.href = csvUrl;
    download.hidden = false;
  } catch (error) {
    clearResult(error instanceof Error ? error.message : "Check the joint entries and try again.");
  }
}

list.append(rowMarkup(0, { label: "Flat joint A", type: "flat", lengthFt: 60 }));
list.append(rowMarkup(1, { label: "Flat joint B", type: "flat", lengthFt: 48 }));
list.append(rowMarkup(2, { label: "Butt joint A", type: "butt", lengthFt: 28 }));
list.append(rowMarkup(3, { label: "Inside corner A", type: "inside-corner", lengthFt: 8 }));
list.append(rowMarkup(4, { label: "Inside corner B", type: "inside-corner", lengthFt: 8 }));
renumber();

addButton.addEventListener("click", () => {
  if (list.children.length >= 40) return;
  list.append(rowMarkup(list.children.length));
  renumber();
  clearResult();
});
list.addEventListener("click", event => {
  if (!event.target.matches("[data-remove-seam]")) return;
  if (list.children.length === 1) return clearResult("Keep at least one measured joint segment.");
  event.target.closest("[data-seam-row]").remove();
  renumber();
  clearResult();
});
form.addEventListener("submit", render);
form.addEventListener("input", () => clearResult());
form.addEventListener("change", () => clearResult());
render();
