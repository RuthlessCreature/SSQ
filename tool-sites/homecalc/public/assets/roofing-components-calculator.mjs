import { estimateRoofingComponents, roofingComponentsCsv } from "/assets/roofing-component-math.mjs";

const form = document.querySelector("[data-roofing-components-form]");
const status = document.querySelector("[data-roofing-components-status]");
const result = document.querySelector("[data-roofing-components-result]");
const csv = document.querySelector("[data-roofing-components-csv]");

if (form && status && result && csv) {
  const formatQuantity = value => new Intl.NumberFormat("en-US", { maximumFractionDigits: 3 }).format(value);
  const formatArea = value => new Intl.NumberFormat("en-US", { maximumFractionDigits: 6 }).format(value);
  const render = event => {
    event?.preventDefault();
    try {
      const values = new FormData(form);
      const output = estimateRoofingComponents({
        roofAreaSqFt: values.get("roofAreaSqFt"),
        fieldCoveragePerBundleSqFt: values.get("fieldCoveragePerBundleSqFt"),
        fieldAllowancePct: values.get("fieldAllowancePct"),
        starterEdgeLengthFt: values.get("starterEdgeLengthFt"),
        starterCoveragePerBundleFt: values.get("starterCoveragePerBundleFt"),
        hipRidgeLengthFt: values.get("hipRidgeLengthFt"),
        hipRidgeCoveragePerBundleFt: values.get("hipRidgeCoveragePerBundleFt")
      });
      status.textContent = "Three independent material lines are rounded using their own measured scope and package coverage.";
      result.replaceChildren();
      const table = document.createElement("table");
      table.className = "info-table";
      table.innerHTML = "<caption>Separate roofing purchase lines</caption><thead><tr><th>Component</th><th>Requirement</th><th>Whole packages</th><th>Nominal coverage bought</th></tr></thead><tbody></tbody>";
      const tbody = table.querySelector("tbody");
      for (const row of [
        ["Field shingles", `${formatArea(output.fieldAreaWithAllowance)} sq ft`, output.fieldBundles, `${formatQuantity(output.fieldPurchasedCoverageSqFt)} sq ft`],
        ["Starter Strip Plus", `${formatQuantity(output.starterEdgeLengthFt)} linear ft`, output.starterBundles, `${formatQuantity(output.starterPurchasedCoverageFt)} linear ft`],
        ["RIZERidge hip and ridge", `${formatQuantity(output.hipRidgeLengthFt)} linear ft`, output.hipRidgeBundles, `${formatQuantity(output.hipRidgePurchasedCoverageFt)} linear ft`]
      ]) {
        const tr = document.createElement("tr");
        for (const value of row) {
          const td = document.createElement("td");
          td.textContent = String(value);
          tr.append(td);
        }
        tbody.append(tr);
      }
      result.replaceChildren(table);
      csv.href = `data:text/csv;charset=utf-8,${encodeURIComponent(roofingComponentsCsv(output))}`;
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
