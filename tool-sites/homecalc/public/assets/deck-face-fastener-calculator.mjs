import { deckFaceFastenerCsv, estimateDeckFaceFasteners } from "/assets/deck-face-fastener-math.mjs";

const form = document.querySelector("[data-deck-fastener-form]");
const status = document.querySelector("[data-deck-fastener-status]");
const result = document.querySelector("[data-deck-fastener-result]");
const csv = document.querySelector("[data-deck-fastener-csv]");

if (form && status && result && csv) {
  const render = event => {
    event?.preventDefault();
    try {
      const values = new FormData(form);
      const output = estimateDeckFaceFasteners({
        boardJoistIntersections: values.get("intersections"),
        screwsPerPackage: values.get("packageSize")
      });
      status.textContent = "Counts use the entered physical board-to-joist intersections and the cited two-screw face-fastening example.";
      result.replaceChildren();
      const heading = document.createElement("h3");
      heading.textContent = `${output.packages} packages (${output.purchasedScrews} screws purchased)`;
      const detail = document.createElement("p");
      detail.textContent = `${output.boardJoistIntersections} intersections × 2 = ${output.screwCount} screws required before package rounding.`;
      result.append(heading, detail);
      csv.href = `data:text/csv;charset=utf-8,${encodeURIComponent(deckFaceFastenerCsv(output))}`;
      csv.hidden = false;
    } catch (error) {
      status.textContent = error.message;
      result.replaceChildren();
      csv.hidden = true;
      csv.removeAttribute("href");
    }
  };
  form.addEventListener("submit", render);
  form.addEventListener("input", render);
  render();
}
