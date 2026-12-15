export function compareMulchPurchases({ zones, bagVolumeCuFt, bagPrice, bulkPricePerYd, bulkIncrementYd, bulkMinimumYd, deliveryFee }) {
  if (!Array.isArray(zones) || zones.length < 1 || zones.length > 30) throw new Error("Enter between 1 and 30 bed zones.");
  const positive = (value, label, max = 1000000) => {
    if (!Number.isFinite(value) || value <= 0 || value > max) throw new Error(`${label} must be greater than zero and no more than ${max}.`);
    const units = Math.round(value * 100);
    if (Math.abs(value * 100 - units) > 1e-7) throw new Error(`${label} supports increments of 0.01.`);
    return units;
  };
  const nonnegativeCents = (value, label) => {
    if (!Number.isFinite(value) || value < 0 || value > 1000000000) throw new Error(`${label} must be between 0 and 1,000,000,000.`);
    const cents = Math.round(value * 100);
    if (Math.abs(value * 100 - cents) > 1e-7) throw new Error(`${label} must be entered to the nearest cent.`);
    return cents;
  };
  const bagVolU = positive(bagVolumeCuFt, "Bag volume");
  const incrementU = positive(bulkIncrementYd, "Bulk order increment");
  const minimumU = positive(bulkMinimumYd, "Bulk minimum");
  const bagPriceCents = nonnegativeCents(bagPrice, "Bag price");
  const bulkPriceCents = nonnegativeCents(bulkPricePerYd, "Bulk price per cubic yard");
  const deliveryCents = nonnegativeCents(deliveryFee, "Delivery fee");
  const labels = new Set();
  const cleanZones = zones.map((zone, i) => {
    const label = String(zone.label ?? `Zone ${i + 1}`).trim();
    if (!label || labels.has(label.toLowerCase())) throw new Error("Zone labels must be nonempty and unique.");
    labels.add(label.toLowerCase());
    const areaU = positive(zone.areaSqFt, `${label} area`, 100000);
    const depthU = positive(zone.addedDepthIn, `${label} added depth`, 1000);
    if (!Number.isSafeInteger(areaU * depthU)) throw new Error(`${label}: area and depth are too large for exact calculation.`);
    return { label, areaSqFt: areaU / 100, addedDepthIn: depthU / 100, areaU, depthU, volumeNumerator: areaU * depthU };
  });
  const totalVolumeNumerator = cleanZones.reduce((sum, zone) => sum + zone.volumeNumerator, 0);
  if (!Number.isSafeInteger(totalVolumeNumerator)) throw new Error("Combined bed volume is too large for exact calculation.");
  const bagCount = Math.floor((totalVolumeNumerator + 1200 * bagVolU - 1) / (1200 * bagVolU));
  const requiredYd = totalVolumeNumerator / (120000 * 27);
  const incrementCountForNeed = Math.floor((totalVolumeNumerator + 32400 * incrementU - 1) / (32400 * incrementU));
  const incrementCountForMinimum = Math.floor((minimumU + incrementU - 1) / incrementU);
  const bulkIncrementCount = Math.max(incrementCountForNeed, incrementCountForMinimum);
  const bulkOrderYd = bulkIncrementCount * incrementU / 100;
  const bagTotalCents = bagCount * bagPriceCents;
  const bulkMaterialNumerator = BigInt(bulkIncrementCount) * BigInt(incrementU) * BigInt(bulkPriceCents);
  const bulkMaterialCents = Number((bulkMaterialNumerator + 50n) / 100n);
  const bulkTotalCents = bulkMaterialCents + deliveryCents;
  if (![bagTotalCents, bulkMaterialCents, bulkTotalCents].every(Number.isSafeInteger)) throw new Error("Quoted total exceeds the exact currency calculation range.");
  return {
    zones: cleanZones.map(zone => ({ label: zone.label, areaSqFt: zone.areaSqFt, addedDepthIn: zone.addedDepthIn, volumeCuFt: zone.volumeNumerator / 120000 })),
    totalVolumeCuFt: totalVolumeNumerator / 120000,
    totalVolumeYd: requiredYd,
    bag: { count: bagCount, unitVolumeCuFt: bagVolU / 100, unitPrice: bagPriceCents / 100, totalCost: bagTotalCents / 100, nominalSurplusCuFt: bagCount * bagVolU / 100 - totalVolumeNumerator / 120000 },
    bulk: { orderIncrementYd: incrementU / 100, minimumYd: minimumU / 100, incrementCount: bulkIncrementCount, orderYd: bulkOrderYd, pricePerYd: bulkPriceCents / 100, materialCost: bulkMaterialCents / 100, deliveryFee: deliveryCents / 100, totalCost: bulkTotalCents / 100, nominalSurplusYd: bulkOrderYd - requiredYd },
    deliveryBreakEven: Math.round((bagTotalCents - bulkMaterialCents)) / 100,
    lowerEnteredTotal: bagTotalCents === bulkTotalCents ? "tie" : bagTotalCents < bulkTotalCents ? "bagged" : "bulk"
  };
}

export function nextMulchZoneLabel(labels) {
  const used = new Set(labels.map(label => String(label).trim().toLowerCase()));
  let number = 1;
  while (used.has(`zone ${number}`)) number++;
  return `Zone ${number}`;
}

function csvCell(value) {
  let text = String(value ?? "");
  if (/^[\t\r\n ]*[=+@\-]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function mulchPurchaseCsv(result) {
  const rows = [["Row type", "Label", "Area sq ft", "Added depth in", "Volume cu ft", "Order quantity", "Order unit", "Material cost USD", "Delivery fee USD", "Total cost USD", "Bulk break-even delivery USD", "Bag volume cu ft", "Bag price USD", "Bulk price USD per cu yd", "Bulk increment cu yd", "Bulk minimum cu yd"]];
  for (const zone of result.zones) rows.push(["Zone", zone.label, zone.areaSqFt.toFixed(2), zone.addedDepthIn.toFixed(2), zone.volumeCuFt.toFixed(4), "", "", "", "", "", ""]);
  rows.push(["Summary", "Required volume", "", "", result.totalVolumeCuFt.toFixed(4), "", "", "", "", "", ""]);
  rows.push(["Quote", "Bagged", "", "", "", result.bag.count, "bags", result.bag.totalCost.toFixed(2), "Not entered", result.bag.totalCost.toFixed(2), "", result.bag.unitVolumeCuFt.toFixed(2), result.bag.unitPrice.toFixed(2)]);
  rows.push(["Quote", "Bulk", "", "", "", result.bulk.orderYd.toFixed(2), "cu yd", result.bulk.materialCost.toFixed(2), result.bulk.deliveryFee.toFixed(2), result.bulk.totalCost.toFixed(2), "", "", "", result.bulk.pricePerYd.toFixed(2), result.bulk.orderIncrementYd.toFixed(2), result.bulk.minimumYd.toFixed(2)]);
  rows.push(["Threshold", "Bulk delivery break-even", "", "", "", "", "", "", "", "", result.deliveryBreakEven.toFixed(2)]);
  return `${rows.map(row => Array.from({ length: rows[0].length }, (_, i) => csvCell(row[i])).join(",")).join("\r\n")}\r\n`;
}
