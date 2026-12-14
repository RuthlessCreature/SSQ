import { atticInsulationCsv, compareAttiCatBagCounts } from "/assets/attic-insulation-math.mjs";

const form = document.querySelector("[data-attic-insulation-form]");
const status = document.querySelector("[data-attic-insulation-status]");
const result = document.querySelector("[data-attic-insulation-result]");
const csv = document.querySelector("[data-attic-insulation-csv]");

if (form && status && result && csv) {
  const render = event => {
    event?.preventDefault();
    try {
      const area = new FormData(form).get("areaSqFt");
      const output = compareAttiCatBagCounts(area);
      status.textContent = "Package counts compare two rounded figures from the cited AttiCat coverage table; the higher whole-bag count is shown for planning.";
      result.replaceChildren();
      const table = document.createElement("table");
      table.className = "info-table";
      table.innerHTML = "<caption>Nominal AttiCat bag estimate by selected product R-value</caption><thead><tr><th>Product R-value</th><th>Bags / 1,000 sq ft</th><th>Max sq ft / bag</th><th>From rate</th><th>From coverage</th><th>Planning bags</th></tr></thead><tbody></tbody>";
      const tbody = table.querySelector("tbody");
      for (const row of output.options) {
        const tr = document.createElement("tr");
        for (const value of [row.rValue, row.bagsPer1000SqFt, row.maxCoverageSqFt, row.byBagsPer1000, row.byMaxCoverage, row.bagsToBuy]) {
          const td = document.createElement("td");
          td.textContent = String(value);
          tr.append(td);
        }
        tbody.append(tr);
      }
      result.replaceChildren(table);
      csv.href = `data:text/csv;charset=utf-8,${encodeURIComponent(atticInsulationCsv(output))}`;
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
