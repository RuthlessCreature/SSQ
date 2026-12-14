import { estimateSolidStairConcrete, solidStairConcreteCsv } from "./solid-stair-concrete-math.mjs";

const form = document.querySelector("[data-solid-stair-form]");
const output = document.querySelector("[data-solid-stair-result]");
const download = document.querySelector("[data-solid-stair-csv]");
let csvObjectUrl;

function clearDownload() {
  download.hidden = true;
  download.removeAttribute("href");
  if (csvObjectUrl) URL.revokeObjectURL(csvObjectUrl);
  csvObjectUrl = undefined;
}

function render() {
  if (!form.checkValidity()) {
    output.textContent = "Enter values within the allowed ranges to calculate.";
    clearDownload();
    return;
  }
  try {
    const result = estimateSolidStairConcrete(Object.fromEntries(new FormData(form)));
    output.textContent = `${result.volumeFt3.toFixed(3)} cu ft nominal concrete volume; ${result.bags} whole bags at ${result.bagYieldFt3.toFixed(3)} cu ft per bag. The model includes only the solid stepped profile.`;
    if (csvObjectUrl) URL.revokeObjectURL(csvObjectUrl);
    csvObjectUrl = URL.createObjectURL(new Blob([solidStairConcreteCsv(result)], { type: "text/csv;charset=utf-8" }));
    download.href = csvObjectUrl;
    download.hidden = false;
  } catch (error) {
    output.textContent = error.message;
    clearDownload();
  }
}

form.addEventListener("input", render);
form.addEventListener("submit", event => { event.preventDefault(); render(); });
render();
