// Read the two literal arrays as data. Never execute the archived script.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const dir = new URL('../leviethung-signed/js/Locket/', import.meta.url);
const source = fs.readFileSync(new URL('Locket_Unlocked.js', dir), 'utf8').replaceAll('\r\n', '\n');
const target = new URL('Locket_Captions.js', dir);

function literal(name) {
  const match = [...source.matchAll(new RegExp(
    '^ *' + name + ': JSON\\.stringify\\((\\[[\\s\\S]*?\\n {8}\\])\\),? *$', 'gm'))];
  assert.equal(match.length, 1, name + ' missing or ambiguous');
  // Keep strings intact. Quote property names and drop trailing commas.
  const json = match[0][1].replace(/"(?:\\.|[^"\\])*"|([a-zA-Z_][a-zA-Z0-9_]*)\s*(?=:)|,(?=\s*[\]}])/g,
    (token, key) => key ? JSON.stringify(key) : token === ',' ? '' : token);
  return JSON.parse(json);
}

export const sections = literal('overlay_items');
export const dynamic = literal('overlay_dynamic_captions');
assert.equal(sections.length, 11);
assert.equal(new Set(sections.map(group => group.section)).size, 11);
const items = sections.flatMap(group => group.items);
assert.equal(items.length, 249);
assert.equal(new Set(items.map(item => item.overlay_id)).size, 249);
assert(items.every(item => item.overlay_id.startsWith('caption:') && item.caption?.type));
assert.equal(dynamic.length, 18);
assert.equal(new Set(dynamic).size, 18);
assert(dynamic.every(type => typeof type === 'string'));

export function checkCatalog(write = false) {
  const runtime = fs.readFileSync(target, 'utf8').replaceAll('\r\n', '\n');
  const begin = '    // BEGIN catalog (node scripts/locket.mjs --write)\n';
  const end = '    // END catalog';
  const start = runtime.indexOf(begin);
  const stop = runtime.indexOf(end);
  assert(start >= 0 && stop > start && runtime.lastIndexOf(begin) === start && runtime.lastIndexOf(end) === stop);
  const data = sections.map(group => {
    assert.deepEqual(Object.keys(group), ['section', 'items']);
    const rows = group.items.map(item => '        ' + JSON.stringify(item));
    return '      {section: ' + JSON.stringify(group.section) + ', items: [\n' + rows.join(',\n') + '\n      ]}';
  });
  const output = runtime.slice(0, start) + begin +
    '    const sections = [\n' + data.join(',\n') + '\n    ];\n' +
    '    const dynamic = ' + JSON.stringify(dynamic) + ';\n' + runtime.slice(stop);
  if (write && runtime !== output) fs.writeFileSync(target, output);
  else assert(runtime === output, 'Catalog has drifted. Run node scripts/locket.mjs --write');
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  checkCatalog(process.argv.includes('--write'));
  console.log('Locket · 249 unique captions · 11 sections · 18 dynamic types');
}
