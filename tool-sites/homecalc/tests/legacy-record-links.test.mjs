import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const record = slug => readFile(new URL(`../public/records/${slug}/index.html`, import.meta.url), 'utf8');

test('tile edging points to a tile profile rather than a floor transition', async () => {
  const html = await record('separate-wall-and-floor-tile-orders');
  const profile = await record('select-tile-edge-profile');
  assert.match(html, /href="\/records\/select-tile-edge-profile\/"/);
  assert.doesNotMatch(html, /href="\/records\/flooring-transition-schedule\/"/);
  assert.match(profile, /wall-tile edge profile/i);
  assert.match(html, /36 in cut/);
});

test('primer example distinguishes the finish preset from the primer scope', async () => {
  const html = await record('compare-patch-and-full-primer-quantities');
  assert.match(html, /#bedroom-finish/);
  assert.match(html, /not the 48 sq ft patch-primer scope/);
});
