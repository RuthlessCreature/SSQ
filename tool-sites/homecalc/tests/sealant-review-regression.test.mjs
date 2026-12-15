import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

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
