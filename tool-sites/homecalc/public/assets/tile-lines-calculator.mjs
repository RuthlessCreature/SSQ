import { calculateSeparatedTileLines } from "./tile-lines-math.mjs";

const form = document.querySelector("[data-tile-lines-form]");
const result = document.querySelector("[data-tile-lines-result]");
const names = ["floorArea", "floorAllowance", "floorCarton", "wallArea", "wallAllowance", "wallCarton", "profileRun", "profileStock"];

function update() {
  try {
    const inputs = Object.fromEntries(names.map(name => [name, form.elements.namedItem(name).value]));
    inputs.jointsAllowed = form.elements.namedItem("jointsAllowed").checked;
    const order = calculateSeparatedTileLines(inputs);
    const profile = order.profile.pieces === null
      ? `No feasible stick count: the ${order.profile.runFt} ft run exceeds ${order.profile.stockFt} ft stock and joints are not allowed.`
      : `${order.profile.pieces} stick(s), ${order.profile.purchasedFt.toFixed(2)} ft purchased; ${order.profile.nominalRemainderFt.toFixed(2)} ft nominal remainder before cuts.`;
    result.textContent = `Floor tile: ${order.floor.adjustedArea.toFixed(2)} sq ft with allowance, ${order.floor.cartons} cartons (${order.floor.purchasedArea.toFixed(2)} sq ft listed coverage). Wall tile: ${order.wall.adjustedArea.toFixed(2)} sq ft with allowance, ${order.wall.cartons} cartons (${order.wall.purchasedArea.toFixed(2)} sq ft listed coverage). Edge profile: ${profile}`;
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
