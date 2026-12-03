const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const { webcrypto } = require('node:crypto');

async function run() {
  const file = path.join(__dirname, '../src/render-manager-keepalive-hardened-index.js');
  const source = fs.readFileSync(file, 'utf8').replace(/export \{\n  index_default as default\n\};/,
    'globalThis.renderLayoutPreview = renderDashboard;');
  const runtime = { Response, Headers, crypto: webcrypto, Uint8Array, btoa };
  vm.runInNewContext(source, runtime, { filename: file });
  const html = await runtime.renderLayoutPreview().text();
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(match => match[1]);
  scripts.forEach(script => new vm.Script(script));
  const script = scripts.find(value => value.includes('function initServiceLayout()'));
  const start = script.indexOf('function initServiceLayout()');
  const end = script.indexOf('\n// ', start);
  const init = script.slice(start, end);
  const storageKey = 'render-manager:service-columns';
  const makePage = (saved, blocked = false, missing = false) => {
    const handlers = {}, events = {}, writes = [];
    const select = { value: '', addEventListener: (type, fn) => { handlers[type] = fn; } };
    const grid = { dataset: {} };
    const localStorage = {
      getItem(key) { assert.equal(key, storageKey); if (blocked) throw Error('blocked'); return saved; },
      setItem(key, value) { if (blocked) throw Error('quota'); writes.push([key, value]); }
    };
    const context = {
      document: { getElementById: id => missing ? null : id === 'serviceColumns' ? select : grid },
      window: { addEventListener: (type, fn) => { events[type] = fn; } }, localStorage
    };
    vm.runInNewContext(init + '\ninitServiceLayout();', context);
    return { select, grid, handlers, events, writes };
  };
  for (const value of ['auto', '2', '3', '4']) {
    const page = makePage(value);
    assert.equal(page.grid.dataset.columns, value);
    assert.equal(page.select.value, value);
    for (const choice of ['4', '3', '2', 'auto']) {
      page.select.value = choice;
      page.handlers.change();
      assert.equal(page.grid.dataset.columns, choice);
      assert.deepEqual(page.writes.at(-1), [storageKey, choice]);
    }
    page.events.storage({ key: storageKey, newValue: '3' });
    assert.equal(page.grid.dataset.columns, '3');
    page.events.storage({ key: 'unrelated', newValue: '2' });
    assert.equal(page.grid.dataset.columns, '3');
    page.events.storage({ key: null, newValue: null });
    assert.equal(page.grid.dataset.columns, 'auto');
  }
  for (const value of [null, '', '1', '5', 'invalid']) {
    assert.equal(makePage(value).grid.dataset.columns, 'auto');
  }
  const blocked = makePage('4', true);
  assert.equal(blocked.grid.dataset.columns, 'auto');
  blocked.select.value = '4';
  blocked.handlers.change();
  assert.equal(blocked.grid.dataset.columns, '4');
  assert.doesNotThrow(() => makePage(null, false, true));
  assert.match(html, /for="serviceColumns"/);
  assert.match(html, /id="serviceColumns"[^>]*aria-controls="services-container"/);
  assert.match(html, /initEventDelegation\(\);\s+initServiceLayout\(\);\s+fetchServices\(\);/);
  console.log('service layout passed: choices, persistence, cross-tab sync, invalid values, blocked storage, optional DOM and rendered script syntax');
}

run().catch(error => { console.error(error); process.exitCode = 1; });
