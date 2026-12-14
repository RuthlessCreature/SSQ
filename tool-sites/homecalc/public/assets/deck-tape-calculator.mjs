import { calculateDeckTapeAudit, deckTapeAuditCsv, DECK_TAPE_TYPES, nextDeckTapeRunLabel } from "/assets/deck-tape-math.mjs";

const form = document.querySelector("[data-deck-tape-form]");
const host = document.querySelector("[data-deck-tape-runs]");
const status = document.querySelector("[data-deck-tape-status]");
const result = document.querySelector("[data-deck-tape-result]");
const csv = document.querySelector("[data-deck-tape-csv]");
const addButton = document.querySelector("[data-deck-tape-add]");

function addRow({ id = "", type = "singleJoist", lengthFt = "" } = {}) {
  const row = document.createElement("fieldset");
  row.className = "order-row";
  row.innerHTML = `<legend>Measured framing run</legend><div class="order-fields"><div class="field"><label>Run label<input name="runId" maxlength="50" required></label></div><div class="field"><label>Surface type<select name="surfaceType">${DECK_TAPE_TYPES.map(item => `<option value="${item.id}">${item.label} (${item.widthIn} in tape)</option>`).join("")}</select></label></div><div class="field"><label>Continuous length (ft)<input name="lengthFt" type="number" min="0.001" max="1000000" step="0.001" required></label></div><div class="field"><button type="button" class="secondary" data-deck-tape-remove>Remove run</button></div></div>`;
  row.elements.runId.value = id;
  row.elements.surfaceType.value = type;
  row.elements.lengthFt.value = lengthFt;
  host.append(row);
}

function render() {
  if (!form.checkValidity()) {
    status.textContent = "Check each run label, surface type, and positive measured length before using the audit.";
    result.replaceChildren();
    csv.hidden = true;
    csv.removeAttribute("href");
    return;
  }
  try {
    const runs = [...host.querySelectorAll(".order-row")].map(row => ({ id: row.elements.runId.value, type: row.elements.surfaceType.value, lengthFt: row.elements.lengthFt.value }));
    const inventory = Object.fromEntries(DECK_TAPE_TYPES.map(type => [type.id, form.elements[`rolls-${type.id}`].value]));
    const audit = calculateDeckTapeAudit({ runs, inventory });
    status.textContent = `${audit.totalRunCount} measured runs total ${audit.totalDemandFt.toFixed(3)} ft. Width categories remain separate; total-length coverage is not a cut-fit guarantee.`;
    const table = document.createElement("table");
    table.className = "info-table";
    table.innerHTML = `<caption>Demand and on-hand roll capacity by required width</caption><thead><tr><th>Surface category</th><th>Runs</th><th>Demand (ft)</th><th>50-ft rolls on hand</th><th>Length capacity (ft)</th><th>Length-only minimum rolls</th><th>Length status</th></tr></thead><tbody></tbody>`;
    for (const group of audit.groups) {
      const row = document.createElement("tr");
      const cells = [`${group.label}, ${group.widthIn} in`, group.runCount, group.demandFt.toFixed(3), group.rollsOnHand, group.capacityFt.toFixed(3), group.minimumRollsByLength, group.lengthShortFt ? `Short ${group.lengthShortFt.toFixed(3)} ft` : `At least ${group.lengthSurplusFt.toFixed(3)} ft by total length`];
      for (const value of cells) { const cell = document.createElement("td"); cell.textContent = String(value); row.append(cell); }
      table.querySelector("tbody").append(row);
    }
    const scroll = document.createElement("div");
    scroll.className = "table-scroll";
    scroll.append(table);
    result.replaceChildren(scroll);
    csv.href = `data:text/csv;charset=utf-8,${encodeURIComponent(deckTapeAuditCsv(audit))}`;
    csv.hidden = false;
  } catch (error) {
    status.textContent = error.message;
    result.replaceChildren();
    csv.hidden = true;
    csv.removeAttribute("href");
  }
}

if (form && host && status && result && csv && addButton) {
  let nextRunNumber = host.children.length + 1;
  addButton.addEventListener("click", () => {
    if (host.children.length >= 60) { status.textContent = "This audit supports up to 60 framing runs. Split a larger schedule into documented sections."; return; }
    const next = nextDeckTapeRunLabel([...host.querySelectorAll("input[name=runId]")].map(input => input.value), nextRunNumber);
    nextRunNumber = next.nextNumber;
    addRow({ id: next.label });
    render();
  });
  host.addEventListener("click", event => {
    const button = event.target.closest("[data-deck-tape-remove]");
    if (!button) return;
    if (host.children.length <= 1) { status.textContent = "Keep at least one run in the schedule."; return; }
    button.closest(".order-row").remove();
    render();
  });
  form.addEventListener("input", render);
  form.addEventListener("change", render);
  render();
}
