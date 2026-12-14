import { comparePlankDirections } from "./plank-direction-math.mjs";

const form = document.querySelector("[data-plank-direction-form]");
const status = document.querySelector("[data-plank-direction-status]");
const output = document.querySelector("[data-plank-direction-result]");

if (form && status && output) {
  const update = event => {
    event?.preventDefault();
    const values = Object.fromEntries(new FormData(form).entries());
    for (const key of Object.keys(values)) values[key] = Number(values[key]);

    try {
      const comparison = comparePlankDirections(values);
      const directions = [
        ["Planks along the long room dimension", comparison.longDirection],
        ["Planks along the short room dimension", comparison.shortDirection]
      ];
      const rows = directions.map(([label, result]) => {
        const boundaryStatus = result.edgeRowsPass && result.endPiecesPass
          ? "Passes the entered row-width and end-piece checks only"
          : "Fails at least one entered row-width or end-piece check";
        return `<tr><th scope="row">${label}</th><td>${result.rowCount}</td><td>${result.balancedEdgeRowWidthIn.toFixed(2)} in</td><td>${result.piecesPerRow}</td><td>${result.balancedEndPieceLengthIn.toFixed(2)} in</td><td>${result.roughBlankCount}</td><td>${result.areaLowerBoundPlanks}</td><td>${boundaryStatus}; adjacent-row joint offset not checked</td></tr>`;
      }).join("");
      const table = document.createElement("div");
      table.className = "table-scroll";
      table.innerHTML = `<table class="info-table"><caption>Updated comparison from entered dimensions</caption><thead><tr><th scope="col">Direction</th><th scope="col">Rows</th><th scope="col">Balanced first/last row</th><th scope="col">Pieces per row</th><th scope="col">Balanced first/last piece</th><th scope="col">Rough blanks*</th><th scope="col">Area lower bound</th><th scope="col">Boundary screen</th></tr></thead><tbody>${rows}</tbody></table>`;
      output.replaceChildren(table);
      status.textContent = "Dimension screen updated. Joint staggering, cut reuse and carton count remain unchecked.";
    } catch (error) {
      status.textContent = "CHECK INPUTS";
      const message = document.createElement("p");
      message.textContent = error.message;
      output.replaceChildren(message);
    }
  };

  form.addEventListener("input", update);
  form.addEventListener("submit", update);
  update();
}
