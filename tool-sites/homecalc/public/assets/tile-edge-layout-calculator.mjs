import { compareTileEdgeLayouts } from "./tile-edge-layout-math.mjs";

const form = document.querySelector("[data-tile-edge-form]");
const status = document.querySelector("[data-tile-edge-status]");
const output = document.querySelector("[data-tile-edge-result]");

if (form && status && output) {
  const render = event => {
    event?.preventDefault();
    const values = Object.fromEntries(new FormData(form).entries());
    const input = {
      fieldWidthIn: Number(values.fieldWidthIn),
      tileWidthIn: Number(values.tileWidthIn),
      repeatedRows: Number(values.repeatedRows),
      sawKerfIn: Number(values.sawKerfIn)
    };

    try {
      const result = compareTileEdgeLayouts(input);
      const comparisons = [
        {
          title: "Wall-aligned edge",
          edge: result.remainderIn,
          cutBlanks: result.alignedCutBlanks,
          totalBlanks: result.alignedTotalBlanks,
          note: result.remainderIn === 0
            ? "The entered width leaves no partial edge strip in this one-axis model."
            : "One cut source tile is counted for the partial edge in each repeated row."
        },
        {
          title: "Centered edges",
          edge: result.centeredEdgeWidthIn,
          cutBlanks: result.centeredCutBlanks,
          totalBlanks: result.centeredTotalBlanks,
          note: result.remainderIn === 0
            ? "The entered width leaves no partial edge strip in this one-axis model."
            : result.centeredPairFitsOneBlank
              ? `Both edge strips fit one source tile per row after two cuts, leaving ${result.sourceRemainderIn.toFixed(2)} in of source width.`
              : "The paired strips plus entered saw kerf do not fit one source tile; two cut source tiles per row are counted."
        }
      ];
      const groups = comparisons.map(item => {
        const group = document.createElement("section");
        group.className = "tile-edge-result";
        const heading = document.createElement("h3");
        heading.textContent = item.title;
        const note = document.createElement("p");
        note.textContent = item.note;
        const list = document.createElement("dl");
        list.className = "tile-edge-result__metrics";
        const metrics = [
          ["Full tiles per row", result.fullTilesPerRow],
          ["Edge width on each side", `${item.edge.toFixed(2)} in`],
          ["Cut source tiles", item.cutBlanks],
          ["Total blanks across entered rows", item.totalBlanks]
        ];
        for (const [term, value] of metrics) {
          const pair = document.createElement("div");
          const dt = document.createElement("dt");
          const dd = document.createElement("dd");
          dt.textContent = term;
          dd.textContent = value;
          pair.append(dt, dd);
          list.append(pair);
        }
        group.append(heading, note, list);
        return group;
      });
      output.replaceChildren(...groups);
      status.textContent = "Updated one-axis comparison. Corner pieces, joints, pattern direction, breakage, reserve and cartons are not included.";
    } catch (error) {
      status.textContent = "CHECK INPUTS";
      const message = document.createElement("p");
      message.textContent = error.message;
      output.replaceChildren(message);
    }
  };

  form.addEventListener("input", render);
  form.addEventListener("submit", render);
  render();
}
