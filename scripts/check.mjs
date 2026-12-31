// Offline checks. JavaScript is parsed, never executed.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { checkCatalog } from './locket.mjs';

const root = fileURLToPath(new URL('../leviethung-signed/', import.meta.url));
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const digest = file => createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const repo = 'https://github.com/dreammmchaser88/Dream';
const rawBase = 'https://raw.githubusercontent.com/dreammmchaser88/Dream/refs/heads/';
const full = 'Config/leviethung_siuuu.conf';
const moduleFile = 'Config/lvhung_siuuu.sgmodule';
const locketOnly = 'Config/Dream_Locket_249.sgmodule';
const profile = 'Locket/LocketGold.mobileconfig';
const html = read('index.html');
const configURL = html.match(/id="config" href="([^"]+)"/)?.[1];
assert(configURL?.startsWith(rawBase) && configURL.endsWith('/leviethung-signed/' + full));
const branch = configURL.slice(rawBase.length, -('/leviethung-signed/' + full).length);
assert(/^[A-Za-z0-9_./-]+$/.test(branch) && !branch.includes('..'));
const raw = rawBase + branch + '/leviethung-signed/';
const files = new Set();
const hashes = new Map();
let parsed = 0;
function walk(dir = '') {
  for (const entry of fs.readdirSync(path.join(root, dir), {withFileTypes: true})) {
    const rel = path.posix.join(dir, entry.name);
    if (entry.isDirectory()) { walk(rel); continue; }
    assert(entry.isFile(), rel);
    const hash = digest(rel);
    assert(!hashes.has(hash), 'Duplicate: ' + rel + ' and ' + hashes.get(hash));
    hashes.set(hash, rel);
    files.add(rel);
    if (rel.endsWith('.js')) {
      new vm.Script(read(rel), {filename: rel});
      parsed++;
    }
  }
}
walk();
checkCatalog();
function checkRaw(url) {
  assert(url.startsWith(raw), 'Unexpected source: ' + url);
  const file = url.slice(raw.length);
  assert(files.has(file), 'Missing or wrong case: ' + file);
  return file;
}
const vendor = 'vendor/sub-store/';
const sums = read(vendor + 'SHA256SUMS').trim().split(/\r?\n/);
assert.equal(sums.length, 3);
const captions = 'js/Locket/Locket_Captions.js';
const expected = ['js/Media/youtube.response.js', captions];
for (const row of sums) {
  const [sum, name] = row.split('  ');
  assert(/^[\w.-]+\.min\.js$/.test(name));
  assert.equal(digest(vendor + name), sum, 'Unexpected changes in ' + name);
  expected.push(vendor + name);
}
const configs = [full, moduleFile].map(file => read(file).replaceAll('\r\n', '\n'));
for (const content of configs) {
  assert(!/^\s*(?:ca-p12|ca-passphrase|private-key)\s*=/im.test(content));
  assert(!/script-path=http:|releases\/latest|enable\s*=\s*true/i.test(content));
  const paths = [...content.matchAll(/script-path=([^,\s]+)/g)].map(match => checkRaw(match[1]));
  assert.deepEqual(paths.sort(), [...expected].sort());
  assert.equal(content.match(/^youtube\.response = type=http-response,/gm)?.length, 1);
  const rules = content.split('\n').filter(line => line.startsWith('locket.captions = '));
  assert.equal(rules.length, 1);
  assert(rules[0].includes('type=http-response,') && rules[0].includes('requires-body=true,'));
  assert(rules[0].endsWith('script-path=' + raw + captions));
  const filter = new RegExp(rules[0].match(/pattern=([^,]+),/)[1]);
  const endpoint = 'https://firebaseremoteconfig.googleapis.com/v1/projects/locket-4252a/namespaces/firebase:fetch';
  assert(filter.test(endpoint) && filter.test(endpoint + '?query=test'));
  assert(!filter.test(endpoint.replace('locket-4252a', 'other')));
  assert(!filter.test(endpoint.replace('firebase:fetch', 'firebase:other')));
  assert(!filter.test(endpoint + '/other'));
  assert(!content.includes('youtube.request'));
  for (const [, pattern] of content.matchAll(/pattern=([^,\n]+),/g)) new RegExp(pattern);
  const domains = content.match(/^hostname\s*=\s*(.+)$/m)[1].replace('%APPEND% ', '');
  assert.equal(domains, '*.googlevideo.com, youtubei.googleapis.com, www.youtube.com, s.youtube.com, -redirector*.googlevideo.com, sub.store, firebaseremoteconfig.googleapis.com');
}
assert(configs[0].includes('enable = false'));
assert(!configs[1].includes('[General]'));
assert.deepEqual(configs[0].split('[URL Rewrite]')[1].split('[MITM]')[0],
                 configs[1].split('[URL Rewrite]')[1].split('[MITM]')[0]);
const isolated = read(locketOnly).split(/\r?\n/).map(line => line.trim())
  .filter(line => line && !line.startsWith('#'));
const activeRule = configs[0].split('\n').find(line => line.startsWith('locket.captions = '));
assert(!activeRule.includes('argument='));
assert.deepEqual(isolated, [
  '[Script]', activeRule.replace(',script-path=', ',argument=dream249-check,script-path='),
  '[MITM]', 'hostname = %APPEND% firebaseremoteconfig.googleapis.com'
]);
const links = [...html.matchAll(/\shref="([^"]+)"/g)].map(match => match[1]);
for (const link of links) {
  if (link.startsWith(raw)) { checkRaw(link); continue; }
  if (link === repo || link === repo + '/issues') continue;
  if (link.startsWith('data:image/') || link.startsWith('shadowrocket://color?')) continue;
  if (link.startsWith('shadowrocket://install?')) {
    assert.equal(new URL(link).searchParams.get('module'), raw + moduleFile);
    continue;
  }
  const tree = repo + '/tree/' + branch + '/leviethung-signed/';
  const blob = repo + '/blob/' + branch + '/leviethung-signed/';
  if (link.startsWith(tree)) {
    assert([...files].some(file => file.startsWith(link.slice(tree.length) + '/')), link);
  } else {
    assert(link.startsWith(blob) && files.has(link.slice(blob.length)), link);
  }
}
for (const name of [full, moduleFile, profile, locketOnly]) assert(links.includes(raw + name));
assert(html.includes('data-copy="config"') && html.includes('data-copy="module"'));
assert(!html.includes('assets/') && !html.includes('@@') && !html.includes('<script src='));
const inline = [...html.matchAll(/<script>([\s\S]+?)<\/script>/g)];
assert.equal(inline.length, 1);
new vm.Script(inline[0][1], {filename:'index.html'});
assert(read(profile).includes('com.apple.dnsSettings.managed'));
console.log('OK · ' + branch + ' · ' + files.size + ' unique files in leviethung-signed · ' + parsed +
            ' JS + inline HTML · ' + links.length + ' links · 2 Dream profiles + Locket only · 3 Sub-Store checksums');
