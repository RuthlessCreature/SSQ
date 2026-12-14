import { comparePaintPackageLines } from "./paint-package-lines-math.mjs";

const form = document.querySelector("[data-paint-lines-form]");
const result = document.querySelector("[data-paint-lines-result]");
const lines = [
  { id: "base", label: "Base-color finish" },
  { id: "accent", label: "Accent-color finish" },
  { id: "primer", label: "Primer" }
];

function readLine({ id, label }) {
  const value = key => form.elements.namedItem(`${id}${key}`).value;
  return {
    id,
    label,
    areaSqFt: value("Area"),
    coats: value("Coats"),
    coverageSqFtPerGal: value("Coverage"),
    reserveGal: value("Reserve"),
    largeSizeGal: value("LargeSize"),
    largePrice: value("LargePrice"),
    smallSizeGal: value("SmallSize"),
    smallPrice: value("SmallPrice")
  };
}

function update() {
  try {
    const comparisons = comparePaintPackageLines(lines.map(readLine));
    result.replaceChildren(...comparisons.map(line => {
      const row = document.createElement("p");
      const purchase = [
        line.largeCount ? `${line.largeCount} x ${form.elements.namedItem(`${line.id}LargeSize`).value} gal pack` : "",
        line.smallCount ? `${line.smallCount} x ${form.elements.namedItem(`${line.id}SmallSize`).value} gal pack` : ""
      ].filter(Boolean).join(" + ");
      row.textContent = `${line.label}: target ${line.targetGal.toFixed(3)} gal (theoretical ${line.theoreticalGal.toFixed(3)} + entered reserve). Lowest entered quote: ${purchase}, ${line.purchasedGal.toFixed(3)} gal for $${line.cost.toFixed(2)}. Large-pack-only option: ${line.largeOnlyCount} pack(s), $${line.largeOnlyCost.toFixed(2)}. Difference: $${line.savingsVsLargeOnly.toFixed(2)}.`;
      return row;
    }));
  } catch (error) {
    result.textContent = error.message;
  }
}

form.addEventListener("input", update);
form.addEventListener("submit", event => {
  event.preventDefault();
  update();
});
update();
