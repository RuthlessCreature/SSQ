import assert from "node:assert/strict";
import { access, readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import test from "node:test";

const publicDir = fileURLToPath(new URL("../public/", import.meta.url));
const xml = await readFile(path.join(publicDir, "sitemap.xml"), "utf8");
const locations = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);

test("sitemap is parseable, unique, canonical-host-only and resolves to static documents", async () => {
  assert.ok(xml.trimStart().startsWith("<?xml"), "XML declaration is present");
  assert.ok(xml.includes("</urlset>"), "sitemap root closes");
  assert.ok(locations.length > 0, "at least one sitemap location exists");
  assert.equal(new Set(locations).size, locations.length, "sitemap URLs are unique");
  const recordsIndex = await readFile(path.join(publicDir, "records", "index.html"), "utf8");
  const canonicalUrls = new Set();

  for (const url of locations) {
    const parsed = new URL(url);
    assert.equal(parsed.origin, "https://homecalc.xyz", `canonical origin: ${url}`);
    assert.equal(parsed.search, "", `no query-string sitemap URL: ${url}`);
    assert.equal(parsed.hash, "", `no fragment sitemap URL: ${url}`);
    const relative = parsed.pathname === "/" ? "index.html" : `${parsed.pathname.slice(1)}${parsed.pathname.endsWith("/") ? "index.html" : ""}`;
    const diskPath = path.resolve(publicDir, relative);
    assert.ok(diskPath.startsWith(path.resolve(publicDir) + path.sep), `URL remains within public root: ${url}`);
    await access(diskPath);
    const html = await readFile(diskPath, "utf8");
    const canonical = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i)?.[1];
    assert.equal(canonical, url, `page canonical matches sitemap: ${url}`);
    assert.doesNotMatch(html, /<meta\s+name=["']robots["'][^>]*content=["'][^"']*noindex/i, `noindex page excluded: ${url}`);
    assert.ok((html.match(/<h1(?:\s[^>]*)?>/gi) || []).length === 1, `one page heading: ${url}`);
    assert.ok(html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().length > 300, `non-empty static text: ${url}`);
    assert.ok(!canonicalUrls.has(canonical), `canonical is not duplicated: ${canonical}`);
    canonicalUrls.add(canonical);

    if (parsed.pathname.startsWith("/records/") && parsed.pathname !== "/records/") {
      assert.ok(recordsIndex.includes(`href="${parsed.pathname}"`), `record is linked from records index: ${url}`);
    }
  }
});

test("sitemap locations are literal XML text and contain no malformed loc nodes", () => {
  assert.equal((xml.match(/<loc>/g) || []).length, locations.length);
  assert.equal((xml.match(/<\/loc>/g) || []).length, locations.length);
});

async function htmlFiles(directory, prefix = "") {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const relative = path.posix.join(prefix, entry.name);
    if (entry.isDirectory()) files.push(...await htmlFiles(path.join(directory, entry.name), relative));
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".html")) files.push(relative);
  }
  return files;
}

test("all local HTML href and src references resolve inside the public directory", async () => {
  const failures = [];
  for (const relativeHtml of await htmlFiles(publicDir)) {
    const html = await readFile(path.join(publicDir, relativeHtml), "utf8");
    const pageUrl = new URL(`/${relativeHtml.replaceAll("\\", "/")}`, "https://homecalc.xyz/");
    for (const match of html.matchAll(/\b(?:href|src)\s*=\s*(["'])(.*?)\1/gi)) {
      const value = match[2].trim();
      if (!value || value.startsWith("#") || /^(?:data:|mailto:|tel:|javascript:)/i.test(value)) continue;
      let target;
      try { target = new URL(value, pageUrl); } catch { failures.push(`${relativeHtml}: invalid URL ${value}`); continue; }
      if (target.origin !== "https://homecalc.xyz") continue;
      let pathname;
      try { pathname = decodeURIComponent(target.pathname); } catch { failures.push(`${relativeHtml}: malformed URL encoding ${value}`); continue; }
      const relativeTarget = pathname === "/" ? "index.html" : `${pathname.slice(1)}${pathname.endsWith("/") ? "index.html" : ""}`;
      const diskTarget = path.resolve(publicDir, relativeTarget);
      if (!diskTarget.startsWith(path.resolve(publicDir) + path.sep)) { failures.push(`${relativeHtml}: path escapes public root ${value}`); continue; }
      try { await access(diskTarget); }
      catch { failures.push(`${relativeHtml}: missing local target ${value}`); }
    }
  }
  assert.deepEqual(failures, []);
});
