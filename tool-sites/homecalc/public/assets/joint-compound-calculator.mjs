import { estimateJointCompound, jointCompoundCsv } from "/assets/joint-compound-math.mjs";

const form = document.querySelector("[data-joint-compound-form]");
const status = document.querySelector("[data-joint-compound-status]");
const result = document.querySelector("[data-joint-compound-result]");
const csv = document.querySelector("[data-joint-compound-csv]");

if (form && status && result && csv) {
  const render = event => {
    event?.preventDefault();
    try {
      const output = estimateJointCompound(new FormData(form).get("areaSqFt"));
      status.textContent = "Approximate manufacturer-rate estimate.";
      result.replaceChildren();
      const heading = document.createElement("h3");
      heading.textContent = `${output.estimatedGallons.toFixed(2)} US gal; ${output.pails} whole 4.5-gal pails`;
      const note = document.createElement("p");
      note.textContent = `The purchase contains ${output.purchasedGallons.toFixed(2)} US gal before any project-specific adjustment.`;
      result.append(heading, note);
      csv.href = `data:text/csv;charset=utf-8,${encodeURIComponent(jointCompoundCsv(output))}`;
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
  render();
}
