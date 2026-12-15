import { calculateCurtainRepeatYardage, curtainRepeatCsv } from "/assets/curtain-repeat-math.mjs";

const form = document.querySelector("[data-curtain-repeat-form]");
const status = document.querySelector("[data-curtain-repeat-status]");
const result = document.querySelector("[data-curtain-repeat-result]");
const csv = document.querySelector("[data-curtain-repeat-csv]");
const format = value => new Intl.NumberFormat("en-US", { maximumFractionDigits: 3 }).format(value);

function render() {
  try {
    const output = calculateCurtainRepeatYardage({
      finishedDropIn: form.elements.finishedDropIn.value,
      topAllowanceIn: form.elements.topAllowanceIn.value,
      hemAllowanceIn: form.elements.hemAllowanceIn.value,
      verticalRepeatIn: form.elements.verticalRepeatIn.value,
      cutDrops: form.elements.cutDrops.value,
      extraRepeatsTotal: form.elements.extraRepeatsTotal.value,
      orderIncrementYd: form.elements.orderIncrementYd.value
    });
    status.textContent = output.verticalRepeatIn === 0
      ? "No repeat-matching adjustment applied. Confirm that the fabric is solid or the workroom does not require alignment."
      : `${output.fullRepeatsPerDrop} full repeats cover each cut drop; ${output.extraRepeatsTotal} additional full repeat${output.extraRepeatsTotal === 1 ? "" : "s"} are applied once to the whole order.`;
    const values = [
      ["Base cut length", `${format(output.baseCutLengthIn)} in per drop`],
      ["Full repeats per drop", output.verticalRepeatIn === 0 ? "Not applied" : output.fullRepeatsPerDrop],
      ["Repeat-adjusted cut length", `${format(output.adjustedCutLengthIn)} in per drop`],
      ["Plain-fabric baseline", `${format(output.plainTotalYd)} yd`],
      ["Repeat-matched yardage", `${format(output.matchedTotalYd)} yd before order-increment rounding`],
      ["Added for matching", `${format(output.extraYardageYd)} yd`],
      ["Quantity at entered order increment", `${output.orderYdText} yd`]
    ];
    const table = document.createElement("table");
    table.className = "info-table";
    table.innerHTML = "<caption>Repeat-adjusted fabric estimate</caption><tbody></tbody>";
    for (const [label, value] of values) {
      const row = document.createElement("tr");
      const heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = label;
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(heading, cell);
      table.querySelector("tbody").append(row);
    }
    const wrapper = document.createElement("div");
    wrapper.className = "table-scroll";
    wrapper.append(table);
    result.replaceChildren(wrapper);
    csv.href = `data:text/csv;charset=utf-8,${encodeURIComponent(curtainRepeatCsv(output))}`;
    csv.hidden = false;
  } catch (error) {
    status.textContent = error.message;
    result.replaceChildren();
    csv.hidden = true;
    csv.removeAttribute("href");
  }
}

if (form && status && result && csv) {
  form.addEventListener("input", render);
  form.addEventListener("submit", event => { event.preventDefault(); render(); });
  render();
}
