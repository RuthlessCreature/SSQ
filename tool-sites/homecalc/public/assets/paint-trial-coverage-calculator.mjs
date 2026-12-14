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
      usableStockGal: value("usableStockGal")
    });
    const values = [
      ["Observed withdrawal rate", `${data.observedWithdrawalPerCoat.toFixed(2)} sq ft/gal withdrawn/coat`],
      ["Projected total withdrawal", `${data.requiredGallons.toFixed(3)} gal`],
      ["Usable compatible stock", `${data.existingStockGallons.toFixed(3)} gal`],
      ["Additional product needed", `${data.additionalGallons.toFixed(3)} gal`],
      ["New packages to buy", `${data.packages} x ${data.packageGallons.toFixed(3)} gal`],
      ["Usable volume remaining", `${data.remainingUsableGallons.toFixed(3)} gal`]
    ];
    if (data.breakEvenCoverageForOneFewerPackage !== null) values.push(["Withdrawal rate needed to buy one fewer package", `${data.breakEvenCoverageForOneFewerPackage.toFixed(2)} sq ft/gal withdrawn/coat`]);
    const table = document.createElement("table");
    table.className = "info-table";
    table.innerHTML = `<caption>Paint trial projection</caption><tbody>${values.map(([label, value]) => `<tr><th scope="row">${label}</th><td>${value}</td></tr>`).join("")}</tbody>`;
    result.replaceChildren(table);
    csvObjectUrl = URL.createObjectURL(new Blob([paintTrialCsv(data)], { type: "text/csv;charset=utf-8" }));
    download.href = csvObjectUrl;
    download.hidden = false;
    status.textContent = "Projection calculated from the entered trial and compatible stock. Confirm the product, surface, preparation, application method, and required finish coats before ordering.";
  } catch (error) {
    result.replaceChildren();
    download.hidden = true;
    download.removeAttribute("href");
    status.textContent = error.message;
  }
});
