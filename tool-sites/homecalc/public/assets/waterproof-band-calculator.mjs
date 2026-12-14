import { calculateWaterproofBandOrder, waterproofBandOrderCsv, WATERPROOF_BAND_ROLLS } from "/assets/waterproof-band-math.mjs";

const form = document.querySelector("[data-band-order-form]");
const runsHost = document.querySelector("[data-band-runs]");
const addButton = document.querySelector("[data-band-add]");
const status = document.querySelector("[data-band-status]");
const result = document.querySelector("[data-band-result]");
const csvLink = document.querySelector("[data-band-csv]");

function makeRunRow({ id = "", seamType = "Wall joint", lengthIn = "" } = {}) {
  const fieldset = document.createElement("fieldset");
  fieldset.className = "order-row";
  fieldset.innerHTML = `<legend>Continuous seam run</legend>
    <div class="order-fields">
      <div class="field"><label>Run label<input name="runId" type="text" maxlength="40" value=""></label></div>
      <div class="field"><label>Seam category<select name="seamType"><option>Wall joint</option><option>Shower-pan joint</option><option>Floor-to-wall transition</option></select></label></div>
      <div class="field"><label>Required continuous strip cut (in)<input name="lengthIn" type="number" min="0.001" max="1000000" step="0.001" required></label></div>
      <div class="field"><button class="secondary order-remove" type="button" data-band-remove>Remove run</button></div>
    </div>`;
  fieldset.elements.runId.value = id;
  fieldset.elements.seamType.value = seamType;
  fieldset.elements.lengthIn.value = lengthIn;
  return fieldset;
}

function dollars(cents) {
  return cents === null ? "Not entered" : `$${(cents / 100).toFixed(2)}`;
}

function render() {
  try {
    const runs = [...runsHost.querySelectorAll(".order-row")].map(row => ({
      id: row.elements.runId.value,
      seamType: row.elements.seamType.value,
      lengthIn: row.elements.lengthIn.value
    }));
    const quotes = Object.fromEntries(WATERPROOF_BAND_ROLLS.map(roll => [roll.id, form.elements[`quote-${roll.id}`].value]));
    const order = calculateWaterproofBandOrder({ runs, quotes });
    const lines = [
      `Measured tape-run total: ${order.totalLengthIn.toLocaleString("en-US")} in (${(order.totalLengthIn / 12).toFixed(3)} ft).`,
      `Longest single run: ${order.longestRunIn.toLocaleString("en-US")} in. No run is split or spliced in this worksheet.`
    ];
    if (order.cheapestRollIds.length) {
      const labels = order.options.filter(option => order.cheapestRollIds.includes(option.id)).map(option => option.label);
      lines.push(`Lowest total among the entered, eligible quotes: ${dollars(order.lowestQuoteCents)} (${labels.join(", ")}). This is only a quote comparison for this takeoff.`);
    } else {
      lines.push("Enter one or more roll quotes to compare the package cost. Roll length alone does not determine the cheapest purchase.");
    }
    status.textContent = lines.join(" ");

    const table = document.createElement("table");
    table.className = "info-table";
    table.innerHTML = `<caption>5-inch KERDI-BAND roll options</caption><thead><tr><th scope="col">Roll</th><th scope="col">Roll count</th><th scope="col">Footage bought</th><th scope="col">Unassigned footage</th><th scope="col">Entered quote total</th><th scope="col">Packing result</th></tr></thead><tbody></tbody>`;
    for (const option of order.options) {
      const row = document.createElement("tr");
      const values = option.eligible
        ? [option.label, option.rollCount, `${(option.purchasedIn / 12).toFixed(3)} ft`, `${(option.leftoverIn / 12).toFixed(3)} ft`, dollars(option.totalQuoteCents), option.optimal ? "Minimum count proven" : `Feasible plan; lower bound ${option.lowerBound}`]
        : [option.label, "Not eligible", "-", "-", dollars(option.totalQuoteCents), option.reason];
      for (const value of values) {
        const cell = document.createElement("td");
        cell.textContent = String(value);
        row.append(cell);
      }
      table.querySelector("tbody").append(row);
    }

    const planTitle = document.createElement("h3");
    planTitle.textContent = "Run-to-roll cut assignment";
    const planIntro = document.createElement("p");
    planIntro.textContent = "Each continuous run is assigned to one roll; separate offcuts are not combined by splicing. Review the listed fit before ordering.";
    const plans = document.createElement("div");
    plans.className = "table-scroll";
    plans.append(table);
    for (const option of order.options.filter(entry => entry.eligible)) {
      const heading = document.createElement("h4");
      heading.textContent = `${option.label}: ${option.rollCount} roll${option.rollCount === 1 ? "" : "s"}`;
      const list = document.createElement("ul");
      list.className = "checklist";
      for (const bin of option.bins) {
        const item = document.createElement("li");
        item.textContent = `Roll ${bin.rollNumber}: ${bin.runs.map(run => `${run.id} (${run.lengthMilli / 1000} in)`).join(" + ")} = ${(bin.loadInMilli / 1000).toLocaleString("en-US")} in used.`;
        list.append(item);
      }
      plans.append(heading, list);
    }
    result.replaceChildren(planTitle, planIntro, plans);
    csvLink.href = `data:text/csv;charset=utf-8,${encodeURIComponent(waterproofBandOrderCsv(order))}`;
    csvLink.hidden = false;
  } catch (error) {
    status.textContent = error.message;
    result.replaceChildren();
    csvLink.hidden = true;
    csvLink.removeAttribute("href");
  }
}

if (form && runsHost && addButton && status && result && csvLink) {
  let nextRunNumber = runsHost.children.length + 1;
  runsHost.addEventListener("click", event => {
    const button = event.target.closest("[data-band-remove]");
    if (!button) return;
    if (runsHost.children.length <= 1) {
      status.textContent = "Keep at least one measured seam run. Remove the final row only after entering another run.";
      return;
    }
    button.closest(".order-row").remove();
    render();
  });
  addButton.addEventListener("click", () => {
    if (runsHost.children.length >= 20) {
      status.textContent = "This worksheet supports up to 20 continuous runs. Split the project into separately checked takeoffs.";
      return;
    }
    runsHost.append(makeRunRow({ id: `Run ${nextRunNumber++}` }));
    render();
  });
  form.addEventListener("input", render);
  form.addEventListener("submit", event => { event.preventDefault(); render(); });
  render();
}
