import { estimateJointCompound, jointCompoundCsv } from "/assets/joint-compound-math.mjs";

const form = document.querySelector("[data-joint-compound-form]");
const status = document.querySelector("[data-joint-compound-status]");
const result = document.querySelector("[data-joint-compound-result]");
const csv = document.querySelector("[data-joint-compound-csv]");

if (form && status && result && csv) {
  const render = event => {
    event?.preventDefault();
    try {
      if (!form.checkValidity()) throw new Error("Enter a valid board area before calculating.");
      const output = estimateJointCompound(new FormData(form).get("areaSqFt"));
      status.textContent = "Approximate manufacturer-rate estimate.";
      result.replaceChildren();
      const heading = document.createElement("h3");
      heading.textContent = `${output.estimatedGallons.toFixed(4)} to ${output.estimatedGallonsHigh.toFixed(4)} US gal; ${output.pails} to ${output.pailsHigh} whole 4.5-gal pails`;
      const note = document.createElement("p");
      note.textContent = `The rounded purchase range is ${output.purchasedGallons.toFixed(2)} to ${output.purchasedGallonsHigh.toFixed(2)} US gal. Use the upper end for a conservative order, then confirm project conditions.`;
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
