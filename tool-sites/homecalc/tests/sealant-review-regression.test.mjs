import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { nextSealantLabel } from "../public/assets/sealant-volume-math.mjs";

test("new sealant labels do not collide after deletion or manual renaming", () => {
  assert.equal(nextSealantLabel(["Second run", "Joint 3", "Joint 4"]), "Joint 1");
  assert.equal(nextSealantLabel([" joint 1 ", "JOINT 2", "Joint 4"]), "Joint 3");
  assert.equal(nextSealantLabel([]), "Joint 1");
});

test("sealant invalidates both the result and object URL on edits and run changes", async () => {
  const script = await readFile(new URL("../public/assets/sealant-volume-calculator.mjs", import.meta.url), "utf8");
  assert.match(script, /form\.addEventListener\("input", \(\) => clearResult\(/);
  assert.match(script, /form\.addEventListener\("change", \(\) => clearResult\(/);
  assert.match(script, /row\.remove\(\);\s*syncAddButton\(\);\s*clearResult\(/);
  assert.match(script, /addLine\(\);\s*syncAddButton\(\);\s*clearResult\(/);
  const clear = script.match(/function clearResult\(message\) \{([\s\S]*?)\n\}/)?.[1];
  assert.ok(clear);
  assert.match(clear, /URL\.revokeObjectURL\(csvUrl\)/);
  assert.match(clear, /result\.replaceChildren\(\)/);
  assert.match(clear, /download\.hidden = true/);
  assert.match(clear, /download\.removeAttribute\("href"\)/);
});
