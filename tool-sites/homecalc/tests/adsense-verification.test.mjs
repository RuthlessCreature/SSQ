import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = new URL('../public/', import.meta.url);
const tag = '<meta name="google-adsense-account" content="ca-pub-8433474721209734">';

function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? htmlFiles(path) : entry.name.endsWith('.html') ? [path] : [];
  });
}

test('every public HTML page contains exactly one AdSense verification tag in head', () => {
  const files = htmlFiles(fileURLToPath(root));
  assert.ok(files.length > 0);
  for (const file of files) {
    const html = readFileSync(file, 'utf8');
    const head = html.match(/<head>[\s\S]*?<\/head>/i)?.[0] ?? '';
    assert.ok(head.includes(tag), file);
    assert.equal(html.split('google-adsense-account').length, 2, file);
  }
});
