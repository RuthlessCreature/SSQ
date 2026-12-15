import { compareConcreteQuotes, concreteQuoteCsv } from "/assets/concrete-quote-math.mjs";

const form = document.querySelector("[data-concrete-quote-form]");
const status = document.querySelector("[data-concrete-quote-status]");
const result = document.querySelector("[data-concrete-quote-result]");
const csv = document.querySelector("[data-concrete-quote-csv]");
const format = value => new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value);
const dollars = value => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

if (form && status && result && csv) {
  const render = event => {
    event?.preventDefault();
    if (!form.checkValidity()) {
      status.textContent = "Complete all required fields with valid values to compare quotes.";
      result.replaceChildren();
      csv.hidden = true;
      csv.removeAttribute("href");
      return;
    }
    try {
      const output = compareConcreteQuotes(Object.fromEntries(new FormData(form)));
      status.textContent = output.readyAdequate
        ? `Both quotes cover ${format(output.requiredCuFt)} cu ft. Lower entered landed total: ${output.lowerLandedQuote}.`
        : `The ready-mix quote supplies ${format(output.readyMixSupplyCuFt)} cu ft, below the ${format(output.requiredCuFt)} cu ft comparison volume. It is not ranked.`;
      const table = document.createElement("table");
      table.className = "info-table";
      table.innerHTML = "<caption>Quantity and entered landed-cost comparison</caption><thead><tr><th scope=\"col\">Measure</th><th scope=\"col\">Bagged mix</th><th scope=\"col\">Ready-mix delivery</th></tr></thead><tbody></tbody>";
      const rows = [
        ["Volume required, including entered allowance", `${format(output.requiredCuFt)} cu ft`, `${format(output.requiredCuFt)} cu ft`],
        ["Quoted package / volume", `${output.bags} bags at ${output.bagSizeLb} lb`, `${format(output.readyMixQuoteYards)} cu yd (${format(output.readyMixSupplyCuFt)} cu ft)`],
        ["Material above comparison volume", `${format(output.baggedSurplusCuFt)} cu ft`, output.readyAdequate ? `${format(output.readyMixSurplusCuFt)} cu ft` : "Not enough quoted volume"],
        ["Total bag weight", `${format(output.bagWeightLb)} lb`, "Not calculated"],
        ["Entered landed total", dollars(output.bagLandedTotal), dollars(output.readyMixLandedTotal)],
        ["Adequate for comparison volume?", "Yes, by published bag yield", output.readyAdequate ? "Yes, by entered quote volume" : "No"]
      ];
      const tbody = table.querySelector("tbody");
      for (const values of rows) {
        const tr = document.createElement("tr");
        values.forEach((value, index) => {
          const cell = document.createElement(index ? "td" : "th");
          if (!index) cell.scope = "row";
          cell.textContent = value;
          tr.append(cell);
        });
        tbody.append(tr);
      }
      const scroll = document.createElement("div");
      scroll.className = "table-scroll";
      scroll.append(table);
      result.replaceChildren(scroll);
      csv.href = `data:text/csv;charset=utf-8,${encodeURIComponent(concreteQuoteCsv(output))}`;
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
