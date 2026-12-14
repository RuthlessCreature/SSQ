export function reconcileDelivery({ orderedCartons, reportedCartons, physicalCartons, matchingUsableCartons, coveragePerCarton, planningTarget }) {
  const counts = [orderedCartons, reportedCartons, physicalCartons, matchingUsableCartons];
  if (!counts.every(Number.isInteger) || counts.some((value) => value < 0) || matchingUsableCartons > physicalCartons) {
    throw new RangeError("Enter non-negative whole-carton counts; matching usable cartons cannot exceed the physical count.");
  }
  if (!Number.isFinite(coveragePerCarton) || coveragePerCarton <= 0 || !Number.isFinite(planningTarget) || planningTarget <= 0) {
    throw new RangeError("Enter positive verified carton coverage and a positive planning target.");
  }

  const confirmedCoverage = matchingUsableCartons * coveragePerCarton;
  const coverageGap = Math.max(0, planningTarget - confirmedCoverage);
  const coverageSurplus = Math.max(0, confirmedCoverage - planningTarget);
  const flags = [];
  if (reportedCartons !== orderedCartons) flags.push("Delivery record differs from the order; check whether the shipment is split and compare the paperwork.");
  if (physicalCartons !== reportedCartons) flags.push("Physical count differs from the delivery record; document the count and any visible exceptions.");
  if (matchingUsableCartons !== physicalCartons) flags.push(`${physicalCartons - matchingUsableCartons} physically counted carton(s) are not yet confirmed as matching and usable; hold them outside the usable inventory.`);
  if (coverageGap > 0) flags.push("Confirmed coverage is below the entered planning target; check the takeoff, verified coverage, and matching-stock availability before deciding next steps.");

  const status = matchingUsableCartons !== physicalCartons
    ? "HOLD EXCEPTION"
    : reportedCartons !== orderedCartons || physicalCartons !== reportedCartons
      ? "RECONCILE COUNTS"
      : coverageGap > 0
        ? "COVERAGE SHORT"
        : "COUNTS MATCH; AREA CHECK COVERED";

  return {
    status,
    orderedCartons,
    reportedCartons,
    physicalCartons,
    matchingUsableCartons,
    confirmedCoverage,
    coverageGap,
    coverageSurplus,
    flags
  };
}

if (typeof document !== "undefined") {
  const form = document.querySelector("[data-delivery-check-form]");
  const result = document.querySelector("[data-delivery-check-result]");
  const status = document.querySelector("[data-delivery-status]");

  if (form && result && status) {
    const update = (event) => {
      event?.preventDefault();
      const values = Object.fromEntries(new FormData(form).entries());
      for (const key of Object.keys(values)) values[key] = Number(values[key]);
      try {
        const check = reconcileDelivery(values);
        status.textContent = check.status;
        const coverage = document.createElement("p");
        coverage.textContent = `Confirmed coverage: ${check.confirmedCoverage.toFixed(2)} sq ft. ${check.coverageGap > 0 ? `Gap: ${check.coverageGap.toFixed(2)} sq ft.` : `Above target: ${check.coverageSurplus.toFixed(2)} sq ft.`}`;
        const counts = document.createElement("p");
        counts.textContent = `Order ${check.orderedCartons}; delivery record ${check.reportedCartons}; physical count ${check.physicalCartons}; matching and usable ${check.matchingUsableCartons}.`;
        result.replaceChildren(coverage, counts);
        if (check.flags.length) {
          const list = document.createElement("ul");
          list.className = "checklist";
          for (const flag of check.flags) {
            const item = document.createElement("li");
            item.textContent = flag;
            list.append(item);
          }
          result.append(list);
        }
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
