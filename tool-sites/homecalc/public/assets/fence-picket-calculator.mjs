import { calculateFencePicketBays, fencePicketCsv } from "./fence-picket-math.mjs";

const form = document.querySelector("[data-fence-picket-form]");
const rows = document.querySelector("[data-fence-bays]");
const status = document.querySelector("[data-fence-picket-status]");
const result = document.querySelector("[data-fence-picket-result]");
const csv = document.querySelector("[data-fence-picket-csv]");
const format = value => new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 }).format(value);
let nextBayId = 0;

function readBays() {
  return Array.from(rows.querySelectorAll("[data-fence-bay]"), row => ({
    label: row.querySelector('[name="bayLabel"]').value,
    clearWidthIn: Number(row.querySelector('[name="clearWidthIn"]').value),
    picketCount: Number(row.querySelector('[name="picketCount"]').value)
  }));
}

function render() {
  try {
    const output = calculateFencePicketBays({
      bays: readBays(),
      picketFaceWidthIn: Number(form.elements.picketFaceWidthIn.value),
      minGapIn: Number(form.elements.minGapIn.value),
      maxGapIn: Number(form.elements.maxGapIn.value)
    });
    status.textContent = output.allBaysWithinRange
      ? `${output.totalPickets} pickets across ${output.bays.length} bays; every entered gap is within the selected range.`
      : `The selected count does not fit the gap range in: ${output.bays.filter(bay => !bay.withinGapRange).map(bay => bay.label).join(", ")}.`;
    const table = document.createElement("table");
    table.className = "info-table";
    table.innerHTML = "<caption>Per-bay picket fit check</caption><thead><tr><th scope=\"col\">Bay</th><th scope=\"col\">Clear width</th><th scope=\"col\">Selected pickets</th><th scope=\"col\">Equal inside gap</th><th scope=\"col\">Counts fitting range</th><th scope=\"col\">Check</th></tr></thead><tbody></tbody>";
    const tbody = table.querySelector("tbody");
    for (const bay of output.bays) {
      const tr = document.createElement("tr");
      [bay.label, `${format(bay.clearWidthIn)} in`, bay.picketCount, `${format(bay.gapIn)} in`, bay.feasibleCounts.join(", ") || "None", bay.withinGapRange ? "Within range" : "Outside range"].forEach((value, index) => {
        const cell = document.createElement(index === 0 ? "th" : "td");
        if (index === 0) cell.scope = "row";
        cell.textContent = value;
        tr.append(cell);
      });
      tbody.append(tr);
    }
    const total = document.createElement("tr");
    ["Total", "", output.totalPickets, "", "", output.allBaysWithinRange ? "All bays fit" : "Review failed bays"].forEach((value, index) => {
      const cell = document.createElement(index === 0 ? "th" : "td");
      if (index === 0) cell.scope = "row";
      cell.textContent = value;
      total.append(cell);
    });
    tbody.append(total);
    const wrapper = document.createElement("div");
    wrapper.className = "table-scroll";
    wrapper.append(table);
    result.replaceChildren(wrapper);
    csv.href = `data:text/csv;charset=utf-8,${encodeURIComponent(fencePicketCsv(output))}`;
    csv.hidden = false;
  } catch (error) {
    status.textContent = error.message;
    result.replaceChildren();
    csv.hidden = true;
    csv.removeAttribute("href");
  }
}

function addBay(values = {}) {
  const bayId = ++nextBayId;
  const row = document.createElement("fieldset");
  row.className = "order-row";
  row.dataset.fenceBay = "";
  const legend = document.createElement("legend");
  legend.textContent = "Fence bay";
  const grid = document.createElement("div");
  grid.className = "order-fields";
  const fields = [
    ["bayLabel", "Bay label", "text", values.label ?? `Bay ${bayId}`],
    ["clearWidthIn", "Clear width between boundaries (in)", "number", values.clearWidthIn ?? 96],
    ["picketCount", "Pickets selected for this bay", "number", values.picketCount ?? 12]
  ];
  for (const [name, label, type, value] of fields) {
    const field = document.createElement("div");
    field.className = "field";
    const id = `fence-${name}-${bayId}`;
    const control = document.createElement("input");
    control.id = id;
    control.name = name;
    control.type = type;
    control.value = value;
    control.required = true;
    if (type === "number") {
      control.step = name === "picketCount" ? "1" : "any";
      control.min = name === "picketCount" ? "2" : "0.001";
    }
    const caption = document.createElement("label");
    caption.htmlFor = id;
    caption.textContent = label;
    field.append(caption, control);
    grid.append(field);
  }
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "secondary order-remove";
  remove.textContent = "Remove bay";
  remove.addEventListener("click", () => {
    row.remove();
    rows.querySelectorAll("button.order-remove").forEach(button => button.disabled = rows.children.length === 1);
    render();
  });
  row.append(legend, grid, remove);
  rows.append(row);
  rows.querySelectorAll("button.order-remove").forEach(button => button.disabled = rows.children.length === 1);
  return row;
}

if (form && rows && status && result && csv) {
  rows.replaceChildren();
  addBay({ label: "Gate side", clearWidthIn: 96, picketCount: 12 });
  addBay({ label: "Garden return", clearWidthIn: 74, picketCount: 9 });
  addBay({ label: "Short return", clearWidthIn: 62, picketCount: 8 });
  form.addEventListener("input", render);
  form.addEventListener("submit", event => { event.preventDefault(); render(); });
  document.querySelector("[data-add-fence-bay]").addEventListener("click", () => {
    if (rows.children.length >= 100) return;
    addBay();
    render();
  });
  render();
}
