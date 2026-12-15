import assert from "node:assert/strict";
import test from "node:test";
import { access, readFile } from "node:fs/promises";

test("roof page resources resolve from its nested public URL", async () => {
  const page = await readFile(new URL("../public/records/convert-roof-projection-to-surface-area/index.html", import.meta.url), "utf8");
  const script = page.match(/<script\s+type="module"\s+src="([^"]+)"/)?.[1];
  const style = page.match(/<link\s+rel="stylesheet"\s+href="([^"]+)"/)?.[1];
  for (const [resource, expected] of [[script, "/assets/roof-plane-area-calculator.mjs"], [style, "/assets/styles.css"]]) {
    assert.ok(resource);
    const resolved = new URL(resource, "https://homecalc.xyz/records/convert-roof-projection-to-surface-area/");
    assert.equal(resolved.pathname, expected);
    await access(new URL(`../public${expected}`, import.meta.url));
  }
});
