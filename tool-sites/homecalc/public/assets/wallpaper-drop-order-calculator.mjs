import { calculateWallpaperRollOrder, wallpaperRollOrderCsv } from "/assets/wallpaper-drop-order-math.mjs";

const form = document.querySelector("[data-wallpaper-drop-form]");
const runs = document.querySelector("[data-wallpaper-runs]");
const status = document.querySelector("[data-wallpaper-drop-status]");
const result = document.querySelector("[data-wallpaper-drop-result]");
const csv = document.querySelector("[data-wallpaper-drop-csv]");
const number = value => new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value);
let wallSequence = 0;

function addWall(label, width) {
  wallSequence += 1;
  const row = document.createElement("fieldset");
  row.className = "order-row wallpaper-run";
  row.dataset.wallpaperRun = "";
  const legend = document.createElement("legend");
  legend.textContent = "Wall run";
  const fields = document.createElement("div");
  fields.className = "order-fields";
  for (const [name, caption, value] of [["label", "Wall label", label], ["widthIn", "Width from corner to corner (in)", width]]) {
    const wrapper = document.createElement("div");
    wrapper.className = "field";
    const id = `wallpaper-${name}-${wallSequence}`;
    const labelElement = document.createElement("label");
    labelElement.htmlFor = id;
    labelElement.textContent = caption;
    const input = document.createElement("input");
    input.id = id;
    input.name = name;
    input.value = value;
    input.required = true;
    input.type = name === "widthIn" ? "number" : "text";
    if (name === "widthIn") {
      input.min = "0.001";
      input.max = "20000";
      input.step = "any";
    }
    wrapper.append(labelElement, input);
    fields.append(wrapper);
  }
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "secondary order-remove";
  remove.textContent = "Remove wall";
  remove.addEventListener("click", () => {
    if (runs.children.length > 1) row.remove();
    render();
  });
  row.append(legend, fields, remove);
  runs.append(row);
  return row;
}

function inputs() {
  return {
    walls: Array.from(runs.querySelectorAll("[data-wallpaper-run]"), row => ({
      label: row.querySelector('[name="label"]').value,
      widthIn: row.querySelector('[name="widthIn"]').value
    })),
    wallHeightIn: form.elements.wallHeightIn.value,
    trimAllowanceIn: form.elements.trimAllowanceIn.value,
    matchType: form.elements.matchType.value,
    patternRepeatIn: form.elements.patternRepeatIn.value,
    rollWidthIn: form.elements.rollWidthIn.value,
    rollLengthIn: form.elements.rollLengthIn.value,
    extraRolls: form.elements.extraRolls.value,
    rollsPerPackage: form.elements.rollsPerPackage.value
  };
}

function render(event) {
  event?.preventDefault();
  try {
    const output = calculateWallpaperRollOrder(inputs());
    status.textContent = `${number(output.totalDrops)} full drops require ${number(output.baseRolls)} rolls before your entered spare and package rounding.`;
    const metrics = [
      ["Drop length to cut", `${number(output.cutLengthIn)} in`],
      ["Full drops per roll", number(output.dropsPerRoll)],
      ["Wall drops required", number(output.totalDrops)],
      ["Base rolls", number(output.baseRolls)],
      ["Extra rolls entered", number(output.extraRolls)],
      ["Roll-equivalent packages", number(output.packages)],
      ["Rolls in those packages", number(output.packagedRolls)],
      ["Unused drop capacity", `${number(output.surplusDropCapacity)} drops; capacity only`]
    ];
    const dl = document.createElement("dl");
    dl.className = "wallpaper-drop-metrics";
    for (const [term, value] of metrics) {
      const item = document.createElement("div");
      const dt = document.createElement("dt");
      dt.textContent = term;
      const dd = document.createElement("dd");
      dd.textContent = value;
      item.append(dt, dd);
      dl.append(item);
    }
    const table = document.createElement("table");
    table.className = "info-table";
    table.innerHTML = '<caption>Drop count by measured wall</caption><thead><tr><th scope="col">Wall</th><th scope="col">Width</th><th scope="col">Full-width drops</th></tr></thead><tbody></tbody>';
    const body = table.querySelector("tbody");
    for (const wall of output.walls) {
      const row = document.createElement("tr");
      for (const value of [wall.label, `${number(wall.widthIn)} in`, number(wall.drops)]) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.append(cell);
      }
      body.append(row);
    }
    const scroll = document.createElement("div");
    scroll.className = "table-scroll";
    scroll.append(table);
    result.replaceChildren(dl, scroll);
    csv.href = `data:text/csv;charset=utf-8,${encodeURIComponent(wallpaperRollOrderCsv(output))}`;
    csv.hidden = false;
  } catch (error) {
    status.textContent = error.message;
    result.replaceChildren();
    csv.hidden = true;
    csv.removeAttribute("href");
  }
}

if (form && runs && status && result && csv) {
  [["North", 120], ["East", 144], ["South", 120], ["West", 144]].forEach(([label, width]) => addWall(label, width));
  let rememberedPatternRepeat = form.elements.patternRepeatIn.value;
  form.elements.patternRepeatIn.addEventListener("input", () => {
    if (!form.elements.patternRepeatIn.disabled) rememberedPatternRepeat = form.elements.patternRepeatIn.value;
  });
  form.elements.matchType.addEventListener("change", () => {
    const repeat = form.elements.patternRepeatIn;
    if (form.elements.matchType.value === "free") {
      rememberedPatternRepeat = repeat.value;
      repeat.value = "0";
      repeat.disabled = true;
    } else {
      repeat.value = rememberedPatternRepeat;
      repeat.disabled = false;
    }
    render();
  });
  form.addEventListener("input", render);
  form.addEventListener("submit", render);
  document.querySelector("[data-add-wallpaper-run]").addEventListener("click", () => {
    if (runs.children.length < 30) addWall(`Wall ${runs.children.length + 1}`, 120);
    render();
  });
  render();
}
