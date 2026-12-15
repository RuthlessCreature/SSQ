import { calculateLaminateClearance, clearanceCsv } from "/assets/laminate-clearance-math.mjs";

const form = document.querySelector("[data-laminate-clearance-form]");
const status = document.querySelector("[data-laminate-clearance-status]");
const result = document.querySelector("[data-laminate-clearance-result]");
const csv = document.querySelector("[data-laminate-clearance-csv]");

if (form && status && result && csv) {
  const render = event => {
    event?.preventDefault();
    if (!form.checkValidity()) {
      status.textContent = "Enter both dimensions from 0.01 to 13 m.";
      result.replaceChildren();
      csv.hidden = true;
      csv.removeAttribute("href");
      return;
    }
    try {
      const values = new FormData(form);
      const output = calculateLaminateClearance({
        lengthM: values.get("lengthM"),
        widthM: values.get("widthM"),
        humidity: values.get("humidity")
      });
      status.textContent = "Screen calculated from the selected guide example.";
      result.replaceChildren();
      const heading = document.createElement("h3");
      heading.textContent = output.clearanceMm === null
        ? `At least ${output.minimumClearanceMm} mm; verify the product-specific gap before installation`
        : `${output.clearanceMm} mm (approximately ${output.clearanceIn.toFixed(4)} in) at each applicable boundary`;
      const note = document.createElement("p");
      note.textContent = `${output.rule}. This is not a universal flooring specification.`;
      result.append(heading, note);
      csv.href = `data:text/csv;charset=utf-8,${encodeURIComponent(clearanceCsv(output))}`;
      csv.hidden = false;
    } catch (error) {
      status.textContent = error.message;
      result.replaceChildren();
      csv.hidden = true;
      csv.removeAttribute("href");
    }
  };
  form.addEventListener("submit", render);
  form.addEventListener("input", render);
  form.addEventListener("change", render);
  render();
}
