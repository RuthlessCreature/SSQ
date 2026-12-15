import { drywallFastenerCsv, estimateDrywallFasteners, usgSpacingLimits } from "./drywall-fastener-math.mjs";

const form = document.querySelector("[data-drywall-fastener-form]");
const status = document.querySelector("[data-drywall-fastener-status]");
const result = document.querySelector("[data-drywall-fastener-result]");
const csv = document.querySelector("[data-drywall-fastener-csv]");

if (form && status && result && csv) {
  const scopeInput = form.elements.namedItem("scope");
  const spacingInput = form.elements.namedItem("maxSpacingIn");
  spacingInput.max = String(usgSpacingLimits[scopeInput.value]);
  scopeInput?.addEventListener("change", () => {
    spacingInput.max = String(usgSpacingLimits[scopeInput.value]);
    spacingInput.value = spacingInput.max;
    render();
  });
  const render = event => {
    event?.preventDefault();
    try {
      if (!form.checkValidity()) throw new Error("Check the panel length, rows, spacing and end offset before calculating.");
      const values = new FormData(form);
      const output = estimateDrywallFasteners({
        panelLengthIn: values.get("panelLengthIn"),
        fasteningRows: values.get("fasteningRows"),
        maxSpacingIn: values.get("maxSpacingIn"),
        edgeOffsetIn: values.get("edgeOffsetIn"),
        scope: values.get("scope")
      });
      const scope = values.get("scope");
      status.textContent = "Estimate uses the row count you entered. Confirm every row follows the actual framing and applicable panel instructions.";
      result.replaceChildren();
      const heading = document.createElement("h3");
      heading.textContent = `${output.totalFasteners} fasteners for this panel scope`;
      const detail = document.createElement("p");
      detail.textContent = `${output.fastenersPerRow} positions per row × ${output.fasteningRows} measured rows; ${output.maxSpacingIn} in maximum spacing with ${output.edgeOffsetIn} in end offset.`;
      result.append(heading, detail);
      csv.href = `data:text/csv;charset=utf-8,${encodeURIComponent(drywallFastenerCsv(output, scope))}`;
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
