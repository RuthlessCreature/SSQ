import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { estimateUnderlaymentRolls, underlaymentRollCsv } from "../public/assets/roof-underlayment-math.mjs";

test("underlayment changes across an exact roll boundary", () => {
  const input = { planes: [{ label: "North", areaSqFt: 1100 }, { label: "South", areaSqFt: 774 }], coveragePerRollSqFt: 937 };
  assert.equal(estimateUnderlaymentRolls(input).rolls, 2);
  const changed = estimateUnderlaymentRolls({ ...input, planes: [input.planes[0], { label: "South", areaSqFt: 774.01 }] });
  assert.deepEqual([changed.rolls, changed.nominalRemainingSqFt], [3, 936.99]);
  assert.match(underlaymentRollCsv(changed), /936\.99/);
});

test("underlayment edits and row changes invalidate the old download", async () => {
  const script = await readFile(new URL("../public/assets/roof-underlayment-calculator.mjs", import.meta.url), "utf8");
  assert.match(script, /form\.addEventListener\("input", clearResult\)/);
  assert.match(script, /row\.remove\(\); updateLimit\(\); clearResult\(\)/);
  assert.match(script, /addPlane\(\{ label: nextLabel\(\)/);
  assert.match(script, /URL\.revokeObjectURL\(csvUrl\)/);
  assert.match(script, /labelEl\.htmlFor = input\.id/);
});

test("underlayment UI discards the old CSV after editing or removing a plane", async () => {
  class Element {
    constructor(tag) { this.tag = tag; this.children = []; this.dataset = {}; this.handlers = {}; }
    append(...children) { for (const child of children) { child.parent = this; this.children.push(child); } }
    replaceChildren(...children) { this.children = []; this.append(...children); }
    remove() { this.parent.children = this.parent.children.filter(child => child !== this); }
    addEventListener(type, handler) { this.handlers[type] = handler; }
    fire(type) { this.handlers[type]?.({ preventDefault() {} }); }
    removeAttribute(name) { delete this[name]; }
    reportValidity() { return true; }
    querySelectorAll(selector) {
      const descendants = this.children.flatMap(child => [child, ...child.querySelectorAll("*")]);
      if (selector === "*") return descendants;
      if (selector === "input") return descendants.filter(child => child.tag === "input");
      if (selector === "[data-underlayment-plane]") return descendants.filter(child => "underlaymentPlane" in child.dataset);
      if (selector === '[name="label"]') return descendants.filter(child => child.name === "label");
      return [];
    }
  }
  const form = new Element("form");
  form.elements = { coveragePerRollSqFt: { value: "937" } };
  const planes = new Element("div");
  const result = new Element("div");
  const status = new Element("p");
  const download = new Element("a");
  const add = new Element("button");
  const selectors = new Map([
    ["[data-underlayment-form]", form], ["[data-underlayment-planes]", planes],
    ["[data-underlayment-result]", result], ["[data-underlayment-status]", status],
    ["[data-underlayment-csv]", download], ["[data-add-underlayment-plane]", add]
  ]);
  const previousDocument = globalThis.document;
  const createUrl = URL.createObjectURL;
  const revokeUrl = URL.revokeObjectURL;
  const revoked = [];
  try {
    globalThis.document = { querySelector: selector => selectors.get(selector), createElement: tag => new Element(tag) };
    URL.createObjectURL = () => "blob:underlayment-test";
    URL.revokeObjectURL = url => revoked.push(url);
    await import("../public/assets/roof-underlayment-calculator.mjs");
    form.fire("submit");
    assert.match(status.textContent, /2 whole rolls/);
    assert.equal(download.hidden, false);
    planes.children[1].querySelectorAll("input")[1].value = "774.01";
    form.fire("input");
    assert.equal(download.hidden, true);
    assert.equal(download.href, undefined);
    assert.deepEqual(revoked, ["blob:underlayment-test"]);
    form.fire("submit");
    assert.match(status.textContent, /3 whole rolls/);
    add.fire("click");
    assert.equal(download.hidden, true);
    form.fire("submit");
    planes.children[2].children.at(-1).fire("click");
    assert.equal(download.hidden, true);
    assert.equal(planes.children.length, 2);
  } finally {
    globalThis.document = previousDocument;
    URL.createObjectURL = createUrl;
    URL.revokeObjectURL = revokeUrl;
  }
});
