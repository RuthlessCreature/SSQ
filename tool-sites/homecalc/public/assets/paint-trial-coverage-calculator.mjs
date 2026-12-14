import { calculatePaintTrial, paintTrialCsv } from "./paint-trial-coverage-math.mjs";

const form = document.querySelector("[data-paint-trial-form]");
const result = document.querySelector("[data-paint-trial-result]");
const status = document.querySelector("[data-paint-trial-status]");
const download = document.querySelector("[data-paint-trial-csv]");
let csvObjectUrl;

function clearResult(message) {
  result.replaceChildren();
  download.hidden = true;
  download.removeAttribute("href");
  if (csvObjectUrl) URL.revokeObjectURL(csvObjectUrl);
  csvObjectUrl = undefined;
  status.textContent = message;
}

form.addEventListener("input", () => clearResult("Inputs changed. Recalculate to create a new projection."));

form.addEventListener("submit", event => {
  event.preventDefault();
  clearResult("Correct the highlighted values before relying on a new projection.");
  if (!form.reportValidity()) return;
  try {
    const value = name => Number(form.elements[name].value);
    const data = calculatePaintTrial({
      trialAreaSqFt: value("trialAreaSqFt"), trialCoats: value("trialCoats"), paintUsedGal: value("paintUsedGal"),
      targetAreaSqFt: value("targetAreaSqFt"), targetCoats: value("targetCoats"), packageGallons: value("packageGallons"),
      labelLowCoverage: value("labelLowCoverage"), labelHighCoverage: value("labelHighCoverage")
    });
    const values = [
      ["Observed coverage per coat", `${data.observedCoveragePerCoat.toFixed(2)} sq ft/gal`],
      ["Projected paint for target", `${data.requiredGallons.toFixed(3)} gal`],
      ["Selected packages", `${data.packages} x ${data.packageGallons.toFixed(3)} gal`],
      ["Nominal purchased remainder", `${data.nominalRemainderGallons.toFixed(3)} gal`],
      ["Compared with entered label range", data.labelPosition]
    ];
    if (data.breakEvenCoverageForOneFewerPackage !== null) values.push(["Coverage needed to buy one fewer package", `${data.breakEvenCoverageForOneFewerPackage.toFixed(2)} sq ft/gal`]);
    const table = document.createElement("table");
    table.className = "info-table";
    table.innerHTML = `<caption>Paint trial projection</caption><tbody>${values.map(([label, value]) => `<tr><th scope="row">${label}</th><td>${value}</td></tr>`).join("")}</tbody>`;
    result.replaceChildren(table);
    csvObjectUrl = URL.createObjectURL(new Blob([paintTrialCsv(data)], { type: "text/csv;charset=utf-8" }));
    download.href = csvObjectUrl;
    download.hidden = false;
    status.textContent = "Projection calculated from the entered trial. Confirm the product, surface, preparation, application method, and required finish coats before ordering.";
  } catch (error) {
    result.replaceChildren();
    download.hidden = true;
    download.removeAttribute("href");
    status.textContent = error.message;
  }
});
