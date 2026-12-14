export function planTileSpareReturns({ unopenedCartons, tilesPerCarton, looseFullTiles, minimumReserveTiles, returnAllowed }) {
  const counts = [unopenedCartons, tilesPerCarton, looseFullTiles, minimumReserveTiles];
  if (!counts.every(Number.isSafeInteger) || unopenedCartons < 0 || tilesPerCarton < 1 || looseFullTiles < 0 || minimumReserveTiles < 0) {
    throw new RangeError("Enter non-negative whole-piece counts and at least one tile per carton.");
  }
  if (typeof returnAllowed !== "boolean") {
    throw new TypeError("Confirm whether the current seller terms allow an unopened-carton return.");
  }

  const totalMatchingFullTiles = unopenedCartons * tilesPerCarton + looseFullTiles;
  const cartonsWithinReserve = Math.max(0, Math.floor((totalMatchingFullTiles - minimumReserveTiles) / tilesPerCarton));
  const maxReturnableCartons = returnAllowed ? Math.min(unopenedCartons, cartonsWithinReserve) : 0;
  const retainedFullTiles = totalMatchingFullTiles - maxReturnableCartons * tilesPerCarton;
  const reserveShortfall = Math.max(0, minimumReserveTiles - retainedFullTiles);
  const bufferAboveReserve = Math.max(0, retainedFullTiles - minimumReserveTiles);

  let status;
  if (reserveShortfall > 0) status = "STOCK BELOW CHOSEN RESERVE";
  else if (maxReturnableCartons > 0) status = `${maxReturnableCartons} CARTON${maxReturnableCartons === 1 ? "" : "S"} FITS THE SELECTED RESERVE`;
  else if (unopenedCartons > 0 && !returnAllowed) status = "NO RETURN ASSUMED";
  else if (unopenedCartons > 0) status = "KEEP SEALED STOCK FOR THE SELECTED RESERVE";
  else status = "NO SEALED CARTON TO RETURN";

  return {
    totalMatchingFullTiles,
    maxReturnableCartons,
    retainedFullTiles,
    reserveShortfall,
    bufferAboveReserve,
    status
  };
}

export function compareTileReturnEconomics({ cartonCredit, restockingPercent, fixedFees, returnFreight, replacementCost }) {
  const amounts = [cartonCredit, restockingPercent, fixedFees, returnFreight, replacementCost];
  if (!amounts.every(Number.isFinite) || cartonCredit < 0 || restockingPercent < 0 || restockingPercent > 100 || fixedFees < 0 || returnFreight < 0 || replacementCost < 0) {
    throw new RangeError("Enter non-negative prices and fees; the restocking fee must be between 0 and 100 percent.");
  }
  const roundMoney = (amount) => Math.round((amount + Number.EPSILON) * 100) / 100;
  const restockingFee = roundMoney(cartonCredit * restockingPercent / 100);
  const netReturnAmount = roundMoney(cartonCredit - restockingFee - fixedFees - returnFreight);
  const replacementPremium = roundMoney(replacementCost - netReturnAmount);
  return { restockingFee, netReturnAmount, replacementPremium };
}

if (typeof document !== "undefined") {
  const form = document.querySelector("[data-tile-spare-form]");
  const result = document.querySelector("[data-tile-spare-result]");
  const status = document.querySelector("[data-tile-spare-status]");

  if (form && result && status) {
    const update = (event) => {
      event?.preventDefault();
      const values = Object.fromEntries(new FormData(form).entries());
      for (const key of ["unopenedCartons", "tilesPerCarton", "looseFullTiles", "minimumReserveTiles"]) values[key] = Number(values[key]);
      values.returnAllowed = form.elements.returnAllowed.checked;

      try {
        const plan = planTileSpareReturns(values);
        status.textContent = plan.status;
        const lines = [
          `Matching full tiles counted: ${plan.totalMatchingFullTiles}.`,
          `Maximum unopened cartons within the selected reserve: ${plan.maxReturnableCartons}.`,
          `Full tiles remaining after that return: ${plan.retainedFullTiles}.`
        ];
        if (plan.reserveShortfall > 0) lines.push(`Short of your chosen minimum by ${plan.reserveShortfall} full tile(s); do not return stock based on this count.`);
        else lines.push(`${plan.bufferAboveReserve} full tile(s) above the chosen minimum after the maximum return.`);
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

if (typeof document !== "undefined") {
  const form = document.querySelector("[data-tile-economics-form]");
  const result = document.querySelector("[data-tile-economics-result]");
  const status = document.querySelector("[data-tile-economics-status]");

  if (form && result && status) {
    const update = (event) => {
      event?.preventDefault();
      const values = Object.fromEntries(new FormData(form).entries());
      for (const key of ["cartonCredit", "restockingPercent", "fixedFees", "returnFreight", "replacementCost"]) values[key] = Number(values[key]);
      try {
        const comparison = compareTileReturnEconomics(values);
        status.textContent = "PRICE DIFFERENCE ONLY";
        const lines = [
          `Restocking fee: $${comparison.restockingFee.toFixed(2)}.`,
          `Net amount after entered return deductions: $${comparison.netReturnAmount.toFixed(2)}.`,
          `Later replacement quote minus net return amount: $${comparison.replacementPremium.toFixed(2)}.`
        ];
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
