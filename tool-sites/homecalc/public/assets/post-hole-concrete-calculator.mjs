import { estimatePostHoleConcrete, postHoleCsv } from "./post-hole-concrete-math.mjs";

const form = document.querySelector("[data-post-hole-form]");
const output = document.querySelector("[data-post-hole-result]");
const shape = form.elements.postShape;
const size = form.elements.postSizeIn;
let csvObjectUrl;

function clearCsv() {
  const csv = document.querySelector("[data-post-hole-csv]");
  csv.hidden = true;
  csv.removeAttribute("href");
  if (csvObjectUrl) URL.revokeObjectURL(csvObjectUrl);
  csvObjectUrl = undefined;
}

function render() {
  if (!form.checkValidity()) {
    output.textContent = "Enter values within the allowed ranges to calculate.";
    clearCsv();
    return;
  }
  try {
    const values = Object.fromEntries(new FormData(form));
    if (values.postShape === "none") values.postSizeIn = "0";
    const result = estimatePostHoleConcrete(values);
    output.replaceChildren();
    const summary = document.createElement("p");
    summary.textContent = `${result.netVolumeFt3.toFixed(3)} cu ft net concrete; ${result.bags} whole bags at ${result.bagYieldFt3.toFixed(3)} cu ft per bag.`;
    const detail = document.createElement("p");
    detail.textContent = `Each hole: ${result.holeVolumePerFt3.toFixed(3)} cu ft gross less ${result.postVolumePerFt3.toFixed(3)} cu ft post displacement. Nominal purchased-yield surplus: ${result.nominalSurplusFt3.toFixed(3)} cu ft.`;
    output.append(summary, detail);
    const csv = document.querySelector("[data-post-hole-csv]");
    if (csvObjectUrl) URL.revokeObjectURL(csvObjectUrl);
    csvObjectUrl = URL.createObjectURL(new Blob([postHoleCsv(result)], { type: "text/csv;charset=utf-8" }));
    csv.href = csvObjectUrl;
    csv.hidden = false;
  } catch (error) {
    output.textContent = error.message;
    clearCsv();
  }
}

function updateShape() {
  const hasPost = shape.value !== "none";
  size.disabled = !hasPost;
  size.value = hasPost ? (size.value || "4") : "0";
  if (hasPost && Number(size.value) === 0) size.value = "4";
  render();
}

form.addEventListener("input", render);
shape.addEventListener("change", updateShape);
form.addEventListener("submit", event => { event.preventDefault(); render(); });
render();
