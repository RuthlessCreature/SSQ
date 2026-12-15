import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("curtain diagram distinguishes horizontal drops from vertical repeats", async () => {
  const svg = await readFile(new URL("../public/assets/curtain-repeat-alignment.svg", import.meta.url), "utf8");
  for (let i = 1; i <= 4; i++) assert.match(svg, new RegExp(`>Drop ${i}<`));
  assert.match(svg, /Motifs repeat vertically/);
  assert.doesNotMatch(svg, />Repeat [1-4]</);
});
