// Offline regression tests for the active caption script with synthetic data only.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { sections, dynamic, checkCatalog } from './locket.mjs';

checkCatalog();
const file = new URL('../leviethung-signed/js/Locket/Locket_Captions.js', import.meta.url);
const script = new vm.Script(fs.readFileSync(file, 'utf8'), {filename: 'Locket_Captions.js'});
const url = 'https://firebaseremoteconfig.googleapis.com/v1/projects/locket-4252a/namespaces/firebase:fetch';
const original = {
  state: 'UPDATE', templateVersion: '101', experimentDescriptions: [{id: 1}],
  entries: {camera_filter_config: '{"filters":["native"]}', captions_enabled: 'true',
            overlays_v2_config: '{"other":1}', other: 'untouched', ai_enabled: 'false'}
};
let runs = 0;
function run(data, address = url, status = 200) {
  const request = Object.freeze({url: address});
  const response = Object.freeze({body: typeof data === 'object' ? JSON.stringify(data) : data, status});
  const calls = [];
  script.runInNewContext({$request: request, $response: response, $done: value => calls.push(value)},
    {timeout: 1500, contextCodeGeneration: {strings: false, wasm: false}});
  ++runs;
  assert.equal(calls.length, 1);
  assert.deepEqual(Object.keys(calls[0]), calls[0].body ? ['body'] : []);
  return calls[0].body && JSON.parse(calls[0].body);
}

const expected = structuredClone(original);
expected.entries.overlay_items = JSON.stringify(sections);
expected.entries.overlay_dynamic_captions = JSON.stringify(dynamic);
assert.deepEqual(run(original, url + '?query=test', 'HTTP/1.1 200 OK'), expected);
const withoutState = structuredClone(expected);
delete withoutState.state;
assert.deepEqual(run({...original, state: undefined}), withoutState);
assert.equal(run(expected), undefined);

const nativeItem = {overlay_id: sections[0].items[0].overlay_id, source: 'local', version: 2};
const nativeGroup = {section: sections[0].section, items: [nativeItem], extra: 'keep'};
const newGroup = {section: 'Native', items: [{overlay_id: 'caption:future', source: 'local'}]};
const mixed = structuredClone(original);
mixed.entries.overlay_items = JSON.stringify([nativeGroup, newGroup]);
mixed.entries.overlay_dynamic_captions = JSON.stringify(['future', dynamic[1]]);
const merged = run(mixed);
const groups = JSON.parse(merged.entries.overlay_items);
const all = groups.flatMap(group => group.items);
assert.equal(groups.length, 12);
assert.equal(groups[0].extra, 'keep');
assert.deepEqual(groups[0].items[0], nativeItem);
assert.deepEqual(groups[1], newGroup);
assert.equal(all.length, 250);
assert.equal(new Set(all.map(item => item.overlay_id)).size, 250);
assert.deepEqual(JSON.parse(merged.entries.overlay_dynamic_captions),
  ['future', dynamic[1], ...dynamic.filter(type => type !== dynamic[1])]);
assert.equal(run(merged), undefined);

for (const value of ['', 'null', '{', undefined, '[]', {}, {entries: []}, {entries: null},
  {...original, error: {code: 403}}, {...original, state: 'NO_CHANGE'}, {...original, state: 'INCREMENTAL_UPDATE'},
  {entries: {overlay_items:'[{}]'}}, {entries: {overlay_items:'{"future":true}'}},
  {entries: {overlay_items:'[{"items":[{}]}]'}}, {entries: {overlay_dynamic_captions:'bad json'}},
  {entries: {overlay_dynamic_captions:'[1]'}}]) {
  assert.equal(run(value), undefined);
}
for (const address of [url.replace('https:', 'http:'), url.replace('locket-4252a', 'other'),
  url.replace('.com/', '.com.example/'), url + '/extra', url + 'More', url.replace(':fetch', ':other')]) {
  assert.equal(run(original, address), undefined);
}
for (const status of [304, 403, 'HTTP/2 429', 500]) assert.equal(run(original, url, status), undefined);
console.log('OK · ' + runs + ' synthetic Locket responses · caption parity, native data, scope, errors and repeat runs');
