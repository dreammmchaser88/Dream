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
function execute(data, address = url, status = 200, extras = {}) {
  const request = Object.freeze({url: address});
  const response = Object.freeze({body: typeof data === 'object' ? JSON.stringify(data) : data, status});
  const calls = [];
  script.runInNewContext({$request: request, $response: response, $done: value => calls.push(value), ...extras},
    {timeout: 1500, contextCodeGeneration: {strings: false, wasm: false}});
  ++runs;
  assert.equal(calls.length, 1);
  assert.deepEqual(Object.keys(calls[0]), calls[0].body ? ['body'] : []);
  return calls[0].body;
}
function run(...args) {
  const body = execute(...args);
  return body && JSON.parse(body);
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

// Keep non-caption data byte for byte, including escaped names and large numbers.
const sample = JSON.stringify({picker_filters:['sample'],sheet_filters:[{filter_ids:['sample']}],
  allows_custom_filters:true, extra:'quoted "key" and } ] , "overlay_items": [ ]'});
const native = '"camera_filter_config" : ' + JSON.stringify(sample) + ', "id":9007199254740993';
const leading = '{ "state":"UPDATE", "metadata":[{"entries":{"overlay_items":"outside"}}], "entr\\u0069es": { ';
const trailing = ' }, "other":{"overlay_dynamic_captions":"outside"}, "version":1.20e+3 }\n';
const inner = '"nested": {"overlay_items":[],"entries":{"x":1}}, "note":"\\u0041\\/B"';
const itemsValue = JSON.stringify(expected.entries.overlay_items);
const typesValue = JSON.stringify(expected.entries.overlay_dynamic_captions);
const itemKey = '"overlay_\\u0069tems"  : \n';
const typeKey = '"overlay_dynamic_captions": ';
const row = (items, types) => leading + itemKey + items + ', ' + native + ', ' + inner + ', ' + typeKey + types + trailing;
const input = row('"[]"','"[]"');
const wanted = row(itemsValue, typesValue);
assert(execute(input) === wanted);
assert(execute(row(itemsValue, '"[]"')) === wanted);
assert(execute(row('"[]"', typesValue)) === wanted);
assert.equal(execute(wanted), undefined);
assert(execute(leading + native + trailing) === leading + native + ' ,"overlay_items":' +
  itemsValue + ',"overlay_dynamic_captions":' + typesValue + trailing.slice(1));
assert.deepEqual(run('{"entries":{  }}').entries, {
  overlay_items: expected.entries.overlay_items, overlay_dynamic_captions: expected.entries.overlay_dynamic_captions
});
assert.equal(execute('{"entries":{},"entries":{}}'), undefined);
assert.equal(execute('{"entries":{"overlay_items":"[]","overlay_items":"[]"}}'), undefined);
assert.equal(execute({entries:{overlay_items:[1]}}), undefined);

// The optional module reports only coarse local status. It must never alter
// camera choices, log private strings or break profiles without script logging.
const marker = 'private-sample-340125';
function checkLine(data, expectedLine, status = 200, address = url + '?ignored=' + marker) {
  const lines = [];
  const body = execute(data, address, status, {$argument:'dream249-check', console:{log:(...parts)=>lines.push(parts)}});
  assert.deepEqual(lines, expectedLine ? [['[Dream 249 L1] ' + expectedLine]] : []);
  assert(body === execute(data, address, status), 'Diagnostics affected output');
  return body;
}
assert(checkLine(input, 'merged presets=listed custom=on') === wanted);
checkLine(wanted, 'present presets=listed custom=on');
checkLine({entries:{camera_filter_config:JSON.stringify({picker_filters:[],allows_custom_filters:false})}},
  'merged presets=empty custom=off');
checkLine({entries:{camera_filter_config:marker}}, 'merged presets=unknown custom=unknown');
checkLine({entries:{}}, 'merged presets=unknown custom=unknown');
checkLine({state:'NO_CHANGE'},'no-change');
checkLine({state:'NO_TEMPLATE'},'other-state');
checkLine({error:marker},'invalid');
checkLine({entries:{overlay_items:'{}'}},'invalid-catalog');
checkLine({state:'UPDATE'},'no-entries');
checkLine('', 'no-body');
checkLine('', 'no-change', 304);
checkLine(marker, 'http-error', 429);
checkLine(marker, 'invalid');
checkLine(input, null, 200, url.replace('locket-4252a', 'other'));
const silent = [];
const monitor = {log: s=>silent.push(s)};
for (const flag of [undefined, false, 'other']) {
  assert(execute(input, url, 200, {$argument:flag,console:monitor}) === wanted);
}
assert.deepEqual(silent, []);
for (const logger of [undefined, {log:()=>{throw new Error('unavailable');}}]) {
  assert(execute(input, url, 200, {$argument:'dream249-check',console:logger}) === wanted);
}

// Synthetic cache model. A NO_CHANGE response carries no replacement settings.
const cached = {camera_filter_config: 'old'};
const noChange = run({state:'NO_CHANGE'});
assert.equal(noChange, undefined);
assert.equal((noChange?.entries ?? cached).camera_filter_config, 'old');
const fresh = run({state:'UPDATE',entries:{camera_filter_config:sample}});
assert.equal(fresh.entries.camera_filter_config, sample);
assert.equal(JSON.parse(fresh.entries.overlay_items).flatMap(s=>s.items).length, 249);
console.log('OK · ' + runs + ' synthetic responses · 249 captions, byte preservation, AI settings, cache, errors and opt-in diagnostics');
