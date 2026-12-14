import { abWallpaperOrderCsv, estimateABWallpaperOrder } from "/assets/ab-wallpaper-order-math.mjs";

const form = document.querySelector("[data-ab-wallpaper-form]");
const status = document.querySelector("[data-ab-wallpaper-status]");
const result = document.querySelector("[data-ab-wallpaper-result]");
const csv = document.querySelector("[data-ab-wallpaper-csv]");
const number = value => new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
const drops = value => `${number(value)} drop${value === 1 ? "" : "s"}`;
const dollars = value => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

if (form && status && result && csv) {
  const render = event => {
    event?.preventDefault();
    try {
      const output = estimateABWallpaperOrder(Object.fromEntries(new FormData(form)));
      status.textContent = `Order ${output.equalRollsEach} A roll${output.equalRollsEach === 1 ? "" : "s"} and the same number of B rolls: ${output.rollsTotal} rolls total for ${drops(output.requiredDrops)}.`;
      const rows = [
        ["Alternating drops to cover", drops(output.dropsA), drops(output.dropsB), ""],
        ["Rolls needed before equal-pair rule", `${number(output.aRollsNeeded)} rolls`, `${number(output.bRollsNeeded)} rolls`, ""],
        ["Rolls to order", `${number(output.equalRollsEach)} rolls`, `${number(output.equalRollsEach)} rolls`, `${number(output.rollsTotal)} rolls total`],
        ["Verified usable drops per roll entered", number(output.usableDropsPerRoll), number(output.usableDropsPerRoll), ""],
        ["Combined unused drop capacity", "", "", `${drops(output.extraDropCapacity)}; capacity only`],
        ["Entered landed cost", dollars(output.equalRollsEach * output.rollPriceA), dollars(output.equalRollsEach * output.rollPriceB), ""],
        ["Total order including fixed charges", "", "", dollars(output.landedTotal)]
      ];
      const table = document.createElement("table");
      table.className = "info-table";
      table.innerHTML = "<caption>Balanced order for the entered A/B product</caption><thead><tr><th scope=\"col\">Order measure</th><th scope=\"col\">Roll A</th><th scope=\"col\">Roll B</th><th scope=\"col\">Combined</th></tr></thead><tbody></tbody>";
      const tbody = table.querySelector("tbody");
      for (const values of rows) {
        const tr = document.createElement("tr");
        values.forEach((value, index) => {
          const cell = document.createElement(index === 0 ? "th" : "td");
          if (index === 0) cell.scope = "row";
          cell.textContent = value;
          tr.append(cell);
        });
        tbody.append(tr);
      }
      const scroll = document.createElement("div");
      scroll.className = "table-scroll";
      scroll.append(table);
      result.replaceChildren(scroll);
      csv.href = `data:text/csv;charset=utf-8,${encodeURIComponent(abWallpaperOrderCsv(output))}`;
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
