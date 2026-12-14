export const WATERPROOF_BAND_ROLLS = Object.freeze([
  { id: "5m", label: '5 in x 16 ft 5 in', lengthInMilli: 197000 },
  { id: "10m", label: '5 in x 33 ft', lengthInMilli: 396000 },
  { id: "30m", label: '5 in x 98 ft 5 in', lengthInMilli: 1181000 }
]);

const MAX_RUNS = 20;
const MAX_SEARCH_NODES = 200000;

function parseLength(value) {
  const text = String(value).trim();
  if (!/^\d+(?:\.\d{1,3})?$/.test(text)) throw new RangeError("Enter each continuous seam length in inches, using no more than three decimal places.");
  const number = Number(text);
  if (!Number.isFinite(number) || number <= 0 || number > 1000000) throw new RangeError("Each seam run must be greater than zero and no longer than 1,000,000 inches.");
  return Math.round(number * 1000);
}

function parsePrice(value) {
  if (value === undefined || value === null || value === "") return null;
  const text = String(value).trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(text)) throw new RangeError("Enter a non-negative roll quote with no more than two decimal places, or leave it blank.");
  const amount = Number(text);
  if (!Number.isFinite(amount) || amount > 1000000) throw new RangeError("Enter a valid roll quote no greater than $1,000,000.");
  return Math.round(amount * 100);
}

function firstFitDecreasing(items, capacity) {
  const bins = [];
  for (const item of items) {
    let index = bins.findIndex(bin => bin.load + item.lengthMilli <= capacity);
    if (index < 0) {
      index = bins.length;
      bins.push({ load: 0, runs: [] });
    }
    bins[index].load += item.lengthMilli;
    bins[index].runs.push(item);
  }
  return bins;
}

function packRuns(runs, capacity, maxSearchNodes = MAX_SEARCH_NODES) {
  const items = [...runs].sort((a, b) => b.lengthMilli - a.lengthMilli || a.id.localeCompare(b.id));
  const ffd = firstFitDecreasing(items, capacity);
  const totalLengthMilli = items.reduce((sum, item) => sum + item.lengthMilli, 0);
  const volumeBound = Math.floor((totalLengthMilli + capacity - 1) / capacity);
  const lowerBound = Math.max(volumeBound, items.filter(item => item.lengthMilli * 2 > capacity).length);
  if (ffd.length === lowerBound) return { bins: ffd, optimal: true, lowerBound, searchNodes: 0 };

  let searchNodes = 0;
  for (let target = lowerBound; target < ffd.length; target++) {
    const loads = Array(target).fill(0);
    const bins = Array.from({ length: target }, () => []);
    let exhausted = false;
    function place(index) {
      if (index === items.length) return true;
      if (++searchNodes > maxSearchNodes) {
        exhausted = true;
        return false;
      }
      const item = items[index];
      let previousLoad = -1;
      for (let binIndex = 0; binIndex < loads.length; binIndex++) {
        const load = loads[binIndex];
        if (load === previousLoad) continue;
        if (load + item.lengthMilli <= capacity) {
          loads[binIndex] += item.lengthMilli;
          bins[binIndex].push(item);
          if (place(index + 1)) return true;
          bins[binIndex].pop();
          loads[binIndex] -= item.lengthMilli;
          previousLoad = load;
        }
        if (load === 0) break;
        if (exhausted) return false;
      }
      return false;
    }

    if (place(0)) return { bins: loads.map((load, index) => ({ load, runs: bins[index] })).filter(bin => bin.runs.length), optimal: true, lowerBound, searchNodes };
    if (exhausted) return { bins: ffd, optimal: false, lowerBound, searchNodes };
  }
  return { bins: ffd, optimal: true, lowerBound, searchNodes };
}

export function calculateWaterproofBandOrder({ runs, quotes = {} }) {
  if (!Array.isArray(runs) || runs.length < 1 || runs.length > MAX_RUNS) {
    throw new RangeError(`Enter 1 to ${MAX_RUNS} measured continuous seam runs.`);
  }

  const seen = new Set();
  const normalizedRuns = runs.map((run, index) => {
    const id = String(run.id ?? `Run ${index + 1}`).trim();
    const seamType = String(run.seamType ?? "Wall joint").trim();
    if (!id || id.length > 40 || /[\r\n]/.test(id) || !seamType || seamType.length > 60 || /[\r\n]/.test(seamType)) {
      throw new RangeError("Give every seam run a short, single-line label and seam type.");
    }
    if (seen.has(id.toLowerCase())) throw new RangeError("Each seam run label must be unique so its cut assignment can be checked.");
    seen.add(id.toLowerCase());
    return { id, seamType, lengthMilli: parseLength(run.lengthIn) };
  });

  const totalLengthMilli = normalizedRuns.reduce((sum, run) => sum + run.lengthMilli, 0);
  const longestRunMilli = Math.max(...normalizedRuns.map(run => run.lengthMilli));
  if (longestRunMilli > WATERPROOF_BAND_ROLLS.at(-1).lengthInMilli) {
    throw new RangeError("A measured run is longer than the listed 98 ft 5 in roll. This worksheet does not plan a splice; confirm a different roll or an approved detail.");
  }

  const options = WATERPROOF_BAND_ROLLS.map(roll => {
    const quoteCents = parsePrice(quotes[roll.id]);
    if (longestRunMilli > roll.lengthInMilli) {
      return { ...roll, eligible: false, reason: "At least one continuous run is longer than this roll; no splice is assumed.", quoteCents, rollCount: null, bins: [], purchasedIn: null, leftoverIn: null, totalQuoteCents: null, optimal: false, lowerBound: null };
    }
    const packing = packRuns(normalizedRuns, roll.lengthInMilli);
    const purchasedIn = packing.bins.length * roll.lengthInMilli / 1000;
    return {
      ...roll,
      eligible: true,
      quoteCents,
      rollCount: packing.bins.length,
      bins: packing.bins.map((bin, index) => ({ rollNumber: index + 1, loadInMilli: bin.load, runs: bin.runs.map(run => ({ ...run })) })),
      purchasedIn,
      leftoverIn: purchasedIn - totalLengthMilli / 1000,
      totalQuoteCents: quoteCents === null ? null : quoteCents * packing.bins.length,
      optimal: packing.optimal,
      lowerBound: packing.lowerBound,
      searchNodes: packing.searchNodes
    };
  });

  const priced = options.filter(option => option.eligible && option.totalQuoteCents !== null);
  const lowestQuoteCents = priced.length ? Math.min(...priced.map(option => option.totalQuoteCents)) : null;
  return {
    runs: normalizedRuns.map(run => ({ ...run, lengthIn: run.lengthMilli / 1000 })),
    totalLengthIn: totalLengthMilli / 1000,
    longestRunIn: longestRunMilli / 1000,
    options,
    lowestQuoteCents,
    cheapestRollIds: lowestQuoteCents === null ? [] : priced.filter(option => option.totalQuoteCents === lowestQuoteCents).map(option => option.id)
  };
}

function csvCell(value) {
  const safe = /^[\s]*[=+@\-]/.test(String(value)) ? `'${value}` : String(value);
  return `"${safe.replaceAll('"', '""')}"`;
}

export function waterproofBandOrderCsv(order) {
  const header = ["roll_option", "roll_length_in", "roll_count", "roll_number", "run_id", "seam_type", "run_length_in", "roll_load_in", "unused_roll_length_in", "entered_price_per_roll", "total_quote", "packing_status"];
  const rows = [header.map(csvCell).join(",")];
  for (const option of order.options) {
    if (!option.eligible) {
      rows.push([option.label, option.lengthInMilli / 1000, "", "", "", option.reason, "", "", "", option.quoteCents === null ? "" : (option.quoteCents / 100).toFixed(2), "", "Not evaluated"].map(csvCell).join(","));
      continue;
    }
    let quoteTotalWritten = false;
    for (const bin of option.bins) {
      for (const run of bin.runs) {
        rows.push([
          option.label,
          option.lengthInMilli / 1000,
          option.rollCount,
          bin.rollNumber,
          run.id,
          run.seamType,
          run.lengthMilli / 1000,
          bin.loadInMilli / 1000,
          (option.lengthInMilli - bin.loadInMilli) / 1000,
          option.quoteCents === null ? "" : (option.quoteCents / 100).toFixed(2),
          option.totalQuoteCents === null || quoteTotalWritten ? "" : (option.totalQuoteCents / 100).toFixed(2),
          option.optimal ? "Minimum roll count proven" : `Feasible plan; lower bound ${option.lowerBound}`
        ].map(csvCell).join(","));
        quoteTotalWritten = true;
      }
    }
  }
  return `${rows.join("\r\n")}\r\n`;
}
