const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');

const workerPath = path.join(__dirname, '..', 'src', 'render-manager-keepalive-hardened-index.js');
const source = fs.readFileSync(workerPath, 'utf8').replace(
  /export \{\n  index_default as default\n\};/,
  'globalThis.__apiKeyTest = { handleGetAccounts, handleRevealAccountApiKey, renderAccountsPage };'
);

const context = {
  AbortController,
  btoa,
  crypto: webcrypto,
  Date,
  Headers,
  JSON,
  Math,
  Promise,
  Request,
  Response,
  Set,
  TextDecoder,
  TextEncoder,
  URL,
  URLSearchParams,
  clearTimeout,
  console,
  fetch: async () => new Response('ok'),
  setTimeout,
};
context.globalThis = context;
vm.runInNewContext(source, context, { filename: workerPath });

const { handleGetAccounts, handleRevealAccountApiKey, renderAccountsPage } = context.__apiKeyTest;
const records = [{
  id: 'acc-test',
  name: 'demo',
  email: 'demo@example.com',
  ownerName: 'Demo Owner',
  ownerType: 'user',
  apiKey: 'rnd_secret_test_key_123456789',
  createdAt: '2026-01-01T00:00:00.000Z',
}];
const env = {
  RENDER_KV: {
    async get(key) {
      assert.equal(key, 'render:accounts');
      return JSON.stringify(records);
    },
  },
};

(async () => {
  const listResponse = await handleGetAccounts(new Request('https://render.example/api/accounts'), env);
  const list = await listResponse.json();
  assert.equal(listResponse.status, 200);
  assert.equal(list[0].apiKeyPreview, 'rnd_secr...6789');
  assert.equal(Object.prototype.hasOwnProperty.call(list[0], 'apiKey'), false);

  const missingConfirmation = await handleRevealAccountApiKey(
    new Request('https://render.example/api/accounts/acc-test/api-key/reveal', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}',
    }), ['acc-test', 'acc-test'], env,
  );
  assert.equal(missingConfirmation.status, 400);

  const revealed = await handleRevealAccountApiKey(
    new Request('https://render.example/api/accounts/acc-test/api-key/reveal', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ confirm: true }),
    }), ['acc-test', 'acc-test'], env,
  );
  const revealedBody = await revealed.json();
  assert.equal(revealed.status, 200);
  assert.equal(revealedBody.apiKey, records[0].apiKey);
  assert.equal(revealedBody.expiresInSeconds, 30);
  assert.equal(revealed.headers.get('Cache-Control'), 'no-store');

  const missingAccount = await handleRevealAccountApiKey(
    new Request('https://render.example/api/accounts/missing/api-key/reveal', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ confirm: true }),
    }), ['missing', 'missing'], env,
  );
  assert.equal(missingAccount.status, 404);

  const html = await renderAccountsPage().text();
  assert.match(html, /data-action="toggle-api-key"/);
  assert.match(html, /api-key\/reveal/);
  assert.match(html, /id="accountSearch"/);
  assert.match(html, /data-action="clear-account-search"/);
  assert.match(html, /accountSearchSummary/);
  assert.match(html, /id="apiKeyRevealConfirmModal" class="modal"/);
  assert.match(html, /data-action="confirm-api-key-reveal"/);
  assert.match(source, /\[account\.name, account\.email, account\.ownerName, account\.id\]/);
  assert.doesNotMatch(html, /confirm\(['"]完整 API Key/);
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(match => match[1]);
  scripts.forEach(script => new vm.Script(script));
  console.log('Account UI verification passed: identity-field search, clear/no-match controls, centered confirmation dialog markup, masked key contract, and script syntax');
})().catch(error => {
  console.error(error.stack || error);
  process.exitCode = 1;
});
