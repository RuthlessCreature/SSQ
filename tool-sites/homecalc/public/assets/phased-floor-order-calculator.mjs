import { comparePhaseOrders } from "/assets/phased-floor-order-math.mjs";

const form = document.querySelector("[data-phase-order-form]");
const result = document.querySelector("[data-phase-order-result]");

if (form && result) {
  const money = (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
  const calculate = () => {
    try {
      const values = Object.fromEntries(new FormData(form).entries());
      for (const key of Object.keys(values)) values[key] = Number(values[key]);
      const estimate = comparePhaseOrders(values);
      result.innerHTML = `<p><strong>Combined plan:</strong> ${estimate.totalCartons} cartons</p><p><strong>Phase allocations:</strong> ${estimate.phase1Cartons} now; ${estimate.laterCartons} for phase 2 before subtracting actual usable leftover stock</p><p><strong>All-now expected cost:</strong> ${money(estimate.allNowExpectedCost)}<br><span class="note">${money(estimate.allNowBaseCost)} before expected cancellation credit of ${money(estimate.cancellationCredit)}</span></p><p><strong>Staged expected cost:</strong> ${money(estimate.stagedExpectedCost)}<br><span class="note">${money(estimate.phase1Cost)} now; ${money(estimate.phase2CostIfCompleted)} more if phase 2 proceeds, before any leftover-stock credit</span></p><p class="callout"><strong>Lower modeled expected cost:</strong> ${estimate.lowerExpectedCost === "tie" ? "Tie" : estimate.lowerExpectedCost === "all-now" ? "Buy all now" : "Stage the order"}</p>`;
    } catch (error) {
      result.textContent = error.message;
    }
  };
  form.addEventListener("input", calculate);
  form.addEventListener("submit", (event) => event.preventDefault());
  calculate();
}
