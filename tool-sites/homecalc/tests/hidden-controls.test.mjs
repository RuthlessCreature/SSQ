import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("hidden controls cannot be exposed by component display styles", async () => {
  const css = await readFile(new URL("../public/assets/styles.css", import.meta.url), "utf8");
  assert.match(css, /\[hidden\]\s*\{\s*display:\s*none\s*!important\s*;/);
});
