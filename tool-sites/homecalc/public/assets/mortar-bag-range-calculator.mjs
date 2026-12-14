import { estimateMortarBagRange } from "./mortar-bag-range-math.mjs";

const form = document.querySelector("[data-mortar-range-form]");
const status = document.querySelector("[data-mortar-range-status]");
const output = document.querySelector("[data-mortar-range-result]");

if (form && status && output) {
  const update = event => {
    event?.preventDefault();
    const values = Object.fromEntries(new FormData(form).entries());
    try {
      const estimate = estimateMortarBagRange(values);
      const highCoverage = Number(values.coverageHighSqFtPerBag);
      const lowCoverage = Number(values.coverageLowSqFtPerBag);
      const metrics = [
        [`At upper coverage endpoint (${highCoverage} sq ft/bag)`, estimate.bagsAtHighCoverage],
        [`At lower coverage endpoint (${lowCoverage} sq ft/bag)`, estimate.bagsAtLowCoverage],
        ["Does the range cross a whole-bag boundary?", estimate.crossesWholeBagBoundary ? "Yes" : "No"]
      ];
      const list = document.createElement("dl");
      list.className = "mortar-range-metrics";
      for (const [label, value] of metrics) {
        const row = document.createElement("div");
        const term = document.createElement("dt");
        const detail = document.createElement("dd");
        term.textContent = label;
        detail.textContent = `${value}${typeof value === "number" ? " bags" : ""}`;
        row.append(term, detail);
        list.append(row);
      }
      output.replaceChildren(list);
      status.textContent = estimate.crossesWholeBagBoundary
        ? "The published coverage endpoints produce different whole-bag counts. This is a range comparison, not a probability forecast."
        : "Both published coverage endpoints round to the same whole-bag count. Actual use may still differ.";
    } catch (error) {
      status.textContent = "CHECK INPUTS";
      const message = document.createElement("p");
      message.textContent = error.message;
      output.replaceChildren(message);
    }
  };

  form.addEventListener("input", update);
  form.addEventListener("submit", update);
  update();
}
