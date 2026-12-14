import { calculateSidingAccessories, sidingAccessoryCsv } from "/assets/siding-accessory-math.mjs";

const form = document.querySelector("[data-siding-accessory-form]");
const status = document.querySelector("[data-siding-accessory-status]");
const result = document.querySelector("[data-siding-accessory-result]");
const csv = document.querySelector("[data-siding-accessory-csv]");
const labels = {
  starterStripFt: "Starter strip",
  outsideCornerPostFt: "Outside cornerpost",
  insideCornerPostFt: "Inside cornerpost",
  otherJChannelFt: "J-channel: other measured runs",
  insideCornerJChannelFt: "J-channel: inside corners",
  totalJChannelFt: "J-channel total"
};
const format = value => new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value);

function render() {
  try {
    const output = calculateSidingAccessories({
      starterBaseFt: form.elements.starterBaseFt.value,
      outsideCornersFt: form.elements.outsideCornersFt.value,
      insideCornersFt: form.elements.insideCornersFt.value,
      insideCornerMethod: form.elements.insideCornerMethod.value,
      otherJChannelFt: form.elements.otherJChannelFt.value
    });
    status.textContent = "Linear-foot takeoff calculated. This is not a stick count or waste allowance.";
    const table = document.createElement("table");
    table.className = "info-table";
    table.innerHTML = "<caption>Separated accessory takeoff</caption><thead><tr><th scope=\"col\">Accessory line</th><th scope=\"col\">Linear feet</th></tr></thead><tbody></tbody>";
    const body = table.querySelector("tbody");
    for (const [key, label] of Object.entries(labels)) {
      const row = document.createElement("tr");
      const heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = label;
      const value = document.createElement("td");
      value.textContent = format(output[key]);
      row.append(heading, value);
      body.append(row);
    }
    const wrapper = document.createElement("div");
    wrapper.className = "table-scroll";
    wrapper.append(table);
    result.replaceChildren(wrapper);
    csv.href = `data:text/csv;charset=utf-8,${encodeURIComponent(sidingAccessoryCsv(output))}`;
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
  form.addEventListener("change", render);
  form.addEventListener("submit", event => { event.preventDefault(); render(); });
  render();
}
