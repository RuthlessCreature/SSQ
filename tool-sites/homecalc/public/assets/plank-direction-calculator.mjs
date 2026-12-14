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
      const groups = directions.map(([label, result]) => {
        const boundaryStatus = result.edgeRowsPass && result.endPiecesPass
          ? "Passes the entered row-width and end-piece checks only"
          : "Fails at least one entered row-width or end-piece check";
        const section = document.createElement("section");
        section.className = "plank-direction-result";
        const heading = document.createElement("h3");
        heading.textContent = label;
        const note = document.createElement("p");
        note.className = "plank-direction-result__status";
        note.textContent = `${boundaryStatus}. Adjacent-row joint offset is not checked.`;
        const metrics = [
          ["Rows", result.rowCount],
          ["Balanced first/last row", `${result.balancedEdgeRowWidthIn.toFixed(2)} in`],
          ["Pieces per row", result.piecesPerRow],
          ["Balanced first/last piece", `${result.balancedEndPieceLengthIn.toFixed(2)} in`],
          ["Rough blanks, no offcut reuse", result.roughBlankCount],
          ["Area-only lower bound", result.areaLowerBoundPlanks]
        ];
        const list = document.createElement("dl");
        list.className = "plank-direction-result__metrics";
        for (const [term, value] of metrics) {
          const pair = document.createElement("div");
          const dt = document.createElement("dt");
          const dd = document.createElement("dd");
          dt.textContent = term;
          dd.textContent = value;
          pair.append(dt, dd);
          list.append(pair);
        }
        section.append(heading, note, list);
        return section;
      });
      const container = document.createElement("div");
      container.className = "plank-direction-results";
      container.setAttribute("aria-label", "Updated comparison from entered dimensions");
      container.append(...groups);
      output.replaceChildren(container);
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
