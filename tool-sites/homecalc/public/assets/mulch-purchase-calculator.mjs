import { compareMulchPurchases, mulchPurchaseCsv, nextMulchZoneLabel } from "./mulch-purchase-math.mjs";

const form = document.querySelector("[data-mulch-purchase-form]");
const zonesEl = document.querySelector("[data-mulch-purchase-zones]");
const status = document.querySelector("[data-mulch-purchase-status]");
const result = document.querySelector("[data-mulch-purchase-result]");
const download = document.querySelector("[data-mulch-purchase-csv]");
const addButton = document.querySelector("[data-add-mulch-zone]");
let downloadUrl;

function invalidate() {
  if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  downloadUrl = undefined;
  download.hidden = true;
  download.removeAttribute("href");
  result.replaceChildren();
  status.textContent = "Enter each zone and supplier terms, then compare purchase totals.";
}

function nextZoneLabel() {
  return nextMulchZoneLabel([...zonesEl.querySelectorAll('input[name="label"]')].map(input => input.value));
}

function addZone({ label, areaSqFt, addedDepthIn }) {
  const row = document.createElement("div"); row.className = "order-fields"; row.dataset.mulchZone = "";
  for (const [name, title, value] of [["label", "Zone label", label], ["areaSqFt", "Measured area (sq ft)", areaSqFt], ["addedDepthIn", "Planned added depth (in)", addedDepthIn]]) {
    const wrap = document.createElement("div"); wrap.className = "field";
    const input = document.createElement("input"); input.name = name; input.type = name === "label" ? "text" : "number"; input.value = value; input.required = true;
    if (input.type === "number") { input.min = "0.01"; input.max = "1000000"; input.step = "0.01"; }
    input.id = `mulch-${crypto.randomUUID()}`;
    const labelEl = document.createElement("label"); labelEl.htmlFor = input.id; labelEl.textContent = title; wrap.append(labelEl, input); row.append(wrap);
  }
  const remove = document.createElement("button"); remove.type = "button"; remove.className = "secondary"; remove.textContent = "Remove zone"; remove.addEventListener("click", () => { row.remove(); updateLimit(); invalidate(); }); row.append(remove); zonesEl.append(row); updateLimit();
}

function updateLimit() { addButton.disabled = zonesEl.children.length >= 30; addButton.textContent = addButton.disabled ? "Maximum 30 zones reached" : "Add bed zone"; }
function readZones() { return [...zonesEl.querySelectorAll("[data-mulch-zone]")].map(row => Object.fromEntries([...row.querySelectorAll("input")].map(input => [input.name, input.type === "number" ? Number(input.value) : input.value]))); }

addZone({ label: "New bed", areaSqFt: 240, addedDepthIn: 2 });
addZone({ label: "Refresh bed", areaSqFt: 160, addedDepthIn: 1 });
addButton.addEventListener("click", () => {
  if (zonesEl.children.length < 30) {
    addZone({ label: nextZoneLabel(), areaSqFt: 100, addedDepthIn: 2 });
    invalidate();
  }
});
form.addEventListener("input", invalidate);
form.addEventListener("change", invalidate);

form.addEventListener("submit", event => {
  event.preventDefault(); invalidate(); if (!form.reportValidity()) return;
  try {
    const data = compareMulchPurchases({ zones: readZones(), bagVolumeCuFt: Number(form.elements.bagVolumeCuFt.value), bagPrice: Number(form.elements.bagPrice.value), bulkPricePerYd: Number(form.elements.bulkPricePerYd.value), bulkIncrementYd: Number(form.elements.bulkIncrementYd.value), bulkMinimumYd: Number(form.elements.bulkMinimumYd.value), deliveryFee: Number(form.elements.deliveryFee.value) });
    const table = document.createElement("table"); table.className = "info-table";
    table.innerHTML = `<caption>Bagged and delivered bulk quotes using entered prices</caption><thead><tr><th>Purchase method</th><th>Order quantity</th><th>Material</th><th>Delivery</th><th>Entered total</th></tr></thead><tbody><tr><th>Bagged</th><td>${data.bag.count} × ${data.bag.unitVolumeCuFt.toFixed(2)} cu ft</td><td>$${data.bag.totalCost.toFixed(2)}</td><td>Not entered</td><td>$${data.bag.totalCost.toFixed(2)}</td></tr><tr><th>Bulk</th><td>${data.bulk.orderYd.toFixed(2)} cu yd</td><td>$${data.bulk.materialCost.toFixed(2)}</td><td>$${data.bulk.deliveryFee.toFixed(2)}</td><td>$${data.bulk.totalCost.toFixed(2)}</td></tr></tbody>`;
    result.replaceChildren(table); downloadUrl = URL.createObjectURL(new Blob([mulchPurchaseCsv(data)], { type: "text/csv;charset=utf-8" })); download.href = downloadUrl; download.hidden = false;
    const comparison = data.lowerEnteredTotal === "tie" ? "Entered totals are equal" : `${data.lowerEnteredTotal === "bagged" ? "Bagged is lower" : "Bulk delivered is lower"} by $${Math.abs(data.bag.totalCost - data.bulk.totalCost).toFixed(2)}`;
    const threshold = data.deliveryBreakEven < 0 ? "Bulk material alone exceeds the bagged total" : `Bulk delivery break-even fee: $${data.deliveryBreakEven.toFixed(2)}`;
    status.textContent = `${data.totalVolumeCuFt.toFixed(4)} cu ft (${data.totalVolumeYd.toFixed(4)} cu yd) required. ${comparison}. ${threshold}.`;
  } catch (error) { result.replaceChildren(); download.hidden = true; download.removeAttribute("href"); status.textContent = error.message; }
});
