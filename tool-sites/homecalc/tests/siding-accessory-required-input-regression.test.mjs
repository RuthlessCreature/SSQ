import assert from "node:assert/strict";
import test from "node:test";
import { calculateSidingAccessories } from "../public/assets/siding-accessory-math.mjs";

const fields = ["starterBaseFt", "outsideCornersFt", "insideCornersFt", "otherJChannelFt"];
const valid = {
  starterBaseFt: "160", outsideCornersFt: "40", insideCornersFt: "18",
  otherJChannelFt: "96", insideCornerMethod: "two-j"
};

test("required siding measurements reject blanks but accept explicit zero", () => {
  for (const field of fields) {
    for (const value of ["", "  ", null, undefined, false]) {
      assert.throws(() => calculateSidingAccessories({ ...valid, [field]: value }), /required/);
    }
    assert.doesNotThrow(() => calculateSidingAccessories({ ...valid, [field]: "0" }));
    assert.doesNotThrow(() => calculateSidingAccessories({ ...valid, [field]: 0 }));
  }
});

test("clearing a siding input removes the previous result and CSV", async t => {
  class Element {
    children = [];
    handlers = {};
    hidden = true;
    href = "";
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = children; }
    querySelector() { return this.body ??= new Element(); }
    addEventListener(name, handler) { this.handlers[name] = handler; }
    removeAttribute(name) { delete this[name]; }
  }
  const form = new Element();
  form.elements = Object.fromEntries(Object.entries(valid).map(([key, value]) => [key, { value }]));
  const status = new Element();
  const result = new Element();
  const csv = new Element();
  const selectors = {
    "[data-siding-accessory-form]": form, "[data-siding-accessory-status]": status,
    "[data-siding-accessory-result]": result, "[data-siding-accessory-csv]": csv
  };
  const previous = globalThis.document;
  globalThis.document = { querySelector: key => selectors[key], createElement: () => new Element() };
  t.after(() => { if (previous === undefined) delete globalThis.document; else globalThis.document = previous; });
  await import("../public/assets/siding-accessory-calculator.mjs");
  for (const field of fields) {
    assert.equal(result.children.length, 1);
    assert.equal(csv.hidden, false);
    assert.ok(csv.href);
    form.elements[field].value = "";
    form.handlers.input();
    assert.match(status.textContent, /required/);
    assert.equal(result.children.length, 0);
    assert.equal(csv.hidden, true);
    assert.equal(csv.href, undefined);
    form.elements[field].value = "0";
    form.handlers.input();
  }
  assert.equal(result.children.length, 1);
  assert.equal(csv.hidden, false);
});
