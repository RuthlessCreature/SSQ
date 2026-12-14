const roundMoney = (amount) => Math.round((amount + Number.EPSILON) * 100) / 100;

function validateQuote(label, quote) {
  const values = [quote.coveragePerCarton, quote.cartonPrice, quote.availableCartons, quote.transportCost, quote.checkoutFees];
  if (!values.every(Number.isFinite) || quote.coveragePerCarton <= 0 || quote.cartonPrice < 0 || !Number.isSafeInteger(quote.availableCartons) || quote.availableCartons < 0 || quote.transportCost < 0 || quote.checkoutFees < 0) {
    throw new RangeError(`${label}: enter positive carton coverage, whole available-carton count, and non-negative quote costs.`);
  }
}

export function compareCartonQuotes({ requiredArea, quoteA, quoteB }) {
  if (!Number.isFinite(requiredArea) || requiredArea <= 0) {
    throw new RangeError("Enter a positive approved net coverage amount.");
  }
  validateQuote("Supplier A", quoteA);
  validateQuote("Supplier B", quoteB);

  const quotes = [quoteA, quoteB].map((quote, index) => {
    const cartonCount = Math.ceil(requiredArea / quote.coveragePerCarton - 1e-10);
    const purchasedArea = cartonCount * quote.coveragePerCarton;
    const shortCartons = Math.max(0, cartonCount - quote.availableCartons);
    const materialSubtotal = roundMoney(cartonCount * quote.cartonPrice);
    const total = roundMoney(materialSubtotal + quote.transportCost + quote.checkoutFees);
    return {
      supplier: index === 0 ? "A" : "B",
      cartonCount,
      purchasedArea: roundMoney(purchasedArea),
      excessArea: roundMoney(Math.max(0, purchasedArea - requiredArea)),
      shortCartons,
      shortageArea: roundMoney(Math.max(0, requiredArea - quote.availableCartons * quote.coveragePerCarton)),
      materialSubtotal,
      transportCost: roundMoney(quote.transportCost),
      checkoutFees: roundMoney(quote.checkoutFees),
      total,
      feasible: shortCartons === 0
    };
  });

  const feasible = quotes.filter((quote) => quote.feasible);
  let status;
  if (feasible.length === 0) status = "NO FEASIBLE QUOTE AT CONFIRMED STOCK";
  else if (feasible.length === 1) status = `ONLY SUPPLIER ${feasible[0].supplier} MEETS THE ENTERED STOCK LIMIT`;
  else if (feasible[0].total === feasible[1].total) status = "FEASIBLE QUOTES TIE ON ENTERED COSTS";
  else status = `SUPPLIER ${feasible[0].total < feasible[1].total ? "A" : "B"} HAS THE LOWER ENTERED TOTAL`;
  return { quotes, status };
}

if (typeof document !== "undefined") {
  const form = document.querySelector("[data-carton-quote-form]");
  const result = document.querySelector("[data-carton-quote-result]");
  const status = document.querySelector("[data-carton-quote-status]");

  if (form && result && status) {
    const update = (event) => {
      event?.preventDefault();
      const input = Object.fromEntries(new FormData(form).entries());
      for (const key of Object.keys(input)) input[key] = Number(input[key]);
      try {
        const comparison = compareCartonQuotes({
          requiredArea: input.requiredArea,
          quoteA: { coveragePerCarton: input.aCoverage, cartonPrice: input.aPrice, availableCartons: input.aStock, transportCost: input.aTransport, checkoutFees: input.aExtras },
          quoteB: { coveragePerCarton: input.bCoverage, cartonPrice: input.bPrice, availableCartons: input.bStock, transportCost: input.bTransport, checkoutFees: input.bExtras }
        });
        status.textContent = comparison.status;
        const lines = comparison.quotes.flatMap((quote) => {
          const common = [
            `Supplier ${quote.supplier}: ${quote.cartonCount} cartons; ${quote.purchasedArea} sq ft purchased (${quote.excessArea} sq ft above the approved amount).`,
            `Material $${quote.materialSubtotal.toFixed(2)} + entered delivery/collection $${quote.transportCost.toFixed(2)} + entered tax/fees $${quote.checkoutFees.toFixed(2)}.`
          ];
          common.push(quote.feasible
            ? `Entered comparison total: $${quote.total.toFixed(2)}.`
            : `Not currently feasible: ${quote.shortCartons} more matching carton(s) needed; confirmed stock is ${quote.shortageArea} sq ft short.`);
          return common;
        });
        result.replaceChildren(...lines.map((line) => {
          const paragraph = document.createElement("p");
          paragraph.textContent = line;
          return paragraph;
        }));
      } catch (error) {
        status.textContent = "CHECK INPUTS";
        const message = document.createElement("p");
        message.textContent = error.message;
        result.replaceChildren(message);
      }
    };

    form.addEventListener("input", update);
    form.addEventListener("submit", update);
    update();
  }
}
