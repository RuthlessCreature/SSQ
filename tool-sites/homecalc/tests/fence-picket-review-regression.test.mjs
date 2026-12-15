import assert from "node:assert/strict";
import test from "node:test";

class Element {
  constructor(tag) {
    this.tag = tag;
    this.children = [];
    this.dataset = {};
    this.handlers = {};
  }
  append(...children) {
    for (const child of children) { child.parent = this; this.children.push(child); }
  }
  replaceChildren(...children) { this.children = []; this.append(...children); }
  remove() { this.parent.children = this.parent.children.filter(child => child !== this); }
  addEventListener(type, handler) { this.handlers[type] = handler; }
  click() { this.handlers.click?.({ preventDefault() {} }); }
  removeAttribute(name) { delete this[name]; }
  querySelectorAll(selector) {
    const matches = node => selector === "[data-fence-bay]" ? Object.hasOwn(node.dataset, "fenceBay")
      : selector === "button.order-remove" ? node.tag === "button" && node.className?.includes("order-remove")
      : selector === `[name="${node.name}"]`;
    return this.children.flatMap(child => [...(matches(child) ? [child] : []), ...child.querySelectorAll(selector)]);
  }
  querySelector(selector) {
    if (selector === "tbody") return this.tbody ??= new Element("tbody");
    return this.querySelectorAll(selector)[0];
  }
}

test("removing a middle bay and adding another keeps labels linked to unique inputs", async t => {
  const form = new Element("form");
  form.elements = { picketFaceWidthIn: { value: "5.5" }, minGapIn: { value: "2" }, maxGapIn: { value: "3.5" } };
  const rows = new Element("div");
  const add = new Element("button");
  const nodes = new Map([
    ["[data-fence-picket-form]", form], ["[data-fence-bays]", rows], ["[data-add-fence-bay]", add],
    ["[data-fence-picket-status]", new Element("p")], ["[data-fence-picket-result]", new Element("div")],
    ["[data-fence-picket-csv]", new Element("a")]
  ]);
  const previous = globalThis.document;
  globalThis.document = { querySelector: selector => nodes.get(selector), createElement: tag => new Element(tag) };
  t.after(() => { if (previous === undefined) delete globalThis.document; else globalThis.document = previous; });
  await import("../public/assets/fence-picket-calculator.mjs");
  rows.children[1].querySelector("button.order-remove").click();
  add.click();
  assert.equal(rows.children.length, 3);
  const controls = rows.children.flatMap(row => row.children[1].children.map(field => field.children));
  const ids = controls.map(([, input]) => input.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const [label, input] of controls) assert.equal(label.htmlFor, input.id);
});
