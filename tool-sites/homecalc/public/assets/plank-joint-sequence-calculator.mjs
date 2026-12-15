import { checkPlankJointSequence, plankJointSequenceCsv } from "/assets/plank-joint-sequence-math.mjs";

const form = document.querySelector("[data-joint-sequence-form]");
const status = document.querySelector("[data-joint-sequence-status]");
const result = document.querySelector("[data-joint-sequence-result]");
const download = document.querySelector("[data-joint-sequence-download]");

function clear() {
  result.replaceChildren();
  status.textContent = "Enter the measured clear run, product limits, and one starting-piece length per row.";
  download.removeAttribute("href");
  download.hidden = true;
}

form.addEventListener("submit", event => {
  event.preventDefault();
  try {
    const values = new FormData(form);
    const startLengthsIn = String(values.get("startLengthsIn")).split(",").map(value => Number(value.trim()));
    const plan = checkPlankJointSequence({
      runLengthIn: Number(values.get("runLengthIn")),
      plankLengthIn: Number(values.get("plankLengthIn")),
      minimumCutIn: Number(values.get("minimumCutIn")),
      minimumStaggerIn: Number(values.get("minimumStaggerIn")),
      startLengthsIn
    });
    const table = document.createElement("table");
    table.className = "info-table";
    table.innerHTML = "<thead><tr><th>Row</th><th>Start cut (in)</th><th>Full after start</th><th>End cut (in)</th><th>Nearest previous-row joint (in)</th><th>Rough blanks</th><th>Check</th></tr></thead>";
    const body = document.createElement("tbody");
    plan.rows.forEach((row, index) => {
      const tr = document.createElement("tr");
      const cells = [row.row, row.startLengthIn, row.fullPlanksAfterStart, row.endLengthIn ?? "none", plan.comparisons[index - 1]?.nearestJointDistanceIn?.toFixed(2) ?? "n/a", row.roughBlanks, row.cutPiecesPass && (index === 0 || plan.comparisons[index - 1].pass) ? "Pass" : "Review"];
      cells.forEach(value => { const td = document.createElement("td"); td.textContent = value; tr.append(td); });
      body.append(tr);
    });
    table.append(body);
    result.replaceChildren(table);
    status.textContent = `${plan.pass ? "Passes the entered screen" : "Does not pass the entered screen"}. ${plan.totalRoughBlanks} rough whole-plank blanks before any offcut reuse; this is not a carton count or optimized cut list.`;
    download.href = URL.createObjectURL(new Blob([plankJointSequenceCsv(plan)], { type: "text/csv;charset=utf-8" }));
    download.hidden = false;
  } catch (error) {
    clear();
    status.textContent = error instanceof Error ? error.message : "Check the inputs and try again.";
  }
});
form.addEventListener("input", clear);
form.requestSubmit();
