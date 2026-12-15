import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const publicRoot = "tool-sites/homecalc/public";
const git = (...args) => execFileSync("git", args, { cwd: repo, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
const manifest = JSON.parse(readFileSync(path.resolve(process.argv[2]), "utf8"));
if (!/^[a-f0-9]{40}$/.test(manifest.sourceCommit) || !/^[a-f0-9]{40}$/.test(manifest.baseCommit) || !/^\d{4}-\d{2}-\d{2}$/.test(manifest.date) ||
    !Array.isArray(manifest.records) || !manifest.records.length) throw new Error("Invalid review manifest");
const slugs = new Set(manifest.records.map(record => record.slug));
if (slugs.size !== manifest.records.length) throw new Error("Duplicate record");
const local = relative => path.join(repo, publicRoot, relative);
const source = relative => git("show", `${manifest.sourceCommit}:${publicRoot}/${relative}`);
const pending = new Map();
const assets = new Set();

function collectAsset(relative) {
  if (assets.has(relative)) return;
  assets.add(relative);
  if (existsSync(local(relative))) {
    if (!["assets/styles.css", "assets/favicon.svg"].includes(relative) &&
        readFileSync(local(relative), "utf8").replaceAll("\r\n", "\n") !== source(relative).replaceAll("\r\n", "\n")) {
      throw new Error(`Shared asset differs from reviewed source: ${relative}`);
    }
  }
  const content = source(relative);
  if (!existsSync(local(relative))) pending.set(relative, content);
  if (relative.endsWith(".mjs")) {
    for (const match of content.matchAll(/(?:from\s*|import\s*)["'](\.[^"']+|\/assets\/[^"']+)["']/g)) {
      const dependency = match[1].startsWith("/") ? match[1].slice(1) :
        path.posix.normalize(path.posix.join(path.posix.dirname(relative), match[1]));
      if (!dependency.startsWith("assets/")) throw new Error(`Invalid module dependency ${dependency}`);
      collectAsset(dependency);
    }
  }
}

const cards = [];
for (const record of manifest.records) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(record.slug) || record.status !== "ACCEPT" ||
      !record.reviewer || !record.evidence) throw new Error(`Missing review evidence: ${record.slug}`);
  const relative = `records/${record.slug}/index.html`;
  const existingAtBase = git("ls-tree", "--name-only", manifest.baseCommit, `${publicRoot}/${relative}`).trim();
  if (existingAtBase) throw new Error(`Record already exists in base: ${record.slug}`);
  const blob = git("rev-parse", `${manifest.sourceCommit}:${publicRoot}/${relative}`).trim();
  if (blob !== record.blob) throw new Error(`Reviewed blob changed: ${record.slug}`);
  const html = source(relative);
  if (!html.includes(`href="https://homecalc.xyz/records/${record.slug}/"`)) throw new Error(`Missing canonical: ${record.slug}`);
  for (const match of html.matchAll(/(?:href|src)="\/(assets\/[^"?#]+)(?:[?#][^"]*)?"/g)) collectAsset(match[1]);
  for (const match of html.matchAll(/href="\/records\/([a-z0-9-]+)\//g)) {
    if (!slugs.has(match[1]) && !existsSync(local(`records/${match[1]}/index.html`))) {
      throw new Error(`Unpublished link in ${record.slug}: ${match[1]}`);
    }
  }
  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1]?.replace(/ \| HomeCalc Tools$/, "");
  const description = html.match(/<meta name="description" content="([^"]+)"/i)?.[1];
  if (!title || !description) throw new Error(`Missing title or description: ${record.slug}`);
  cards.push(`        <a class="record-link" href="/records/${record.slug}/"><span class="tool-kicker floor">Worked record</span><h2>${title}</h2><p>${description}</p></a>`);
  pending.set(relative, html);
}

const index = git("show", `${manifest.baseCommit}:${publicRoot}/records/index.html`);
const sitemap = git("show", `${manifest.baseCommit}:${publicRoot}/sitemap.xml`);
if (!index.includes("</main>") || !sitemap.includes("</urlset>")) throw new Error("Unexpected site index format");
pending.set("records/index.html", index.replace("</main>", `    <section class="content-section"><div class="panel">\n      <h2>Additional worked purchase records</h2>\n      <div class="record-grid">\n${cards.join("\n")}\n      </div>\n    </div></section>\n  </main>`));
const entries = [...slugs].map(slug => `  <url><loc>https://homecalc.xyz/records/${slug}/</loc><lastmod>${manifest.date}</lastmod></url>`).join("\n");
pending.set("sitemap.xml", sitemap.replace("</urlset>", `${entries}\n</urlset>`));
if (!process.argv.includes("--check")) {
  for (const [relative, content] of pending) {
    mkdirSync(path.dirname(local(relative)), { recursive: true });
    writeFileSync(local(relative), content);
  }
}
process.stdout.write(`Prepared ${slugs.size} reviewed records and ${assets.size} assets. Run all tests and preview before merging.\n`);
