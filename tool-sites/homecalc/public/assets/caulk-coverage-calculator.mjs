import { caulkCoverageCsv, estimateCaulkPackages } from "/assets/caulk-coverage-math.mjs";

const form = document.querySelector("[data-caulk-coverage-form]");
const status = document.querySelector("[data-caulk-coverage-status]");
const result = document.querySelector("[data-caulk-coverage-result]");
const csv = document.querySelector("[data-caulk-coverage-csv]");

if (form && status && result && csv) {
  const render = event => {
    event?.preventDefault();
    try {
      if (!form.checkValidity()) throw new Error("Enter a valid measured joint length before calculating.");
      const output = estimateCaulkPackages(new FormData(form).get("lengthFt"));
      status.textContent = "Package counts use the cited DAP label coverage at its stated bead diameter.";
      result.replaceChildren();
      for (const option of output.options) {
        const section = document.createElement("section");
        const heading = document.createElement("h3");
        heading.textContent = `${option.packages} x ${option.label}`;
        const note = document.createElement("p");
        note.textContent = `Labeled coverage: ${option.coverageFt} linear ft each at 3/16 in; nominal purchased coverage ${option.nominalCoveredFt} linear ft.`;
        section.append(heading, note);
        result.append(section);
      }
      csv.href = `data:text/csv;charset=utf-8,${encodeURIComponent(caulkCoverageCsv(output))}`;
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
