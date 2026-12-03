import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { deployProduction } from '../scripts/deploy-production.mjs';

const source = 'function initServiceLayout() {} function createSignedSession() {}';
const env = { CLOUDFLARE_API_TOKEN: 'test-only' };
function fixture({ noKv = false, noEtag = false, conflict = false, changedBindings = false, changedCron = false, mismatch = false } = {}) {
  let uploaded = false, writes = 0, backupDone = false;
  const bindings = [
    { name: 'ADMIN_USERNAME', type: 'plain_text', text: 'test-user' },
    { name: 'ADMIN_PASSWORD', type: 'plain_text', text: 'test-password' },
    { name: 'KEEPALIVE_CF_TOKEN', type: 'secret_text' },
    ...(!noKv ? [{ name: 'RENDER_KV', type: 'kv_namespace', namespace_id: '6650398d946c44c7abacb71a835afea8' }] : [])
  ];
  const json = result => Response.json({ success: true, result });
  const request = async (url, options) => {
    assert.equal(options.headers.Authorization, 'Bearer test-only');
    if (options.method === 'PUT') {
      writes++;
      assert(backupDone, 'backup must precede upload');
      assert(url.endsWith('/render-manager'), 'only script code may be written');
      assert.equal(options.headers['If-Match'], 'baseline');
      assert.equal(await options.body.get('index.js').text(), source);
      const meta = JSON.parse(await options.body.get('metadata').text());
      assert.deepEqual(meta.keep_bindings, ['secret_text']);
      assert.deepEqual(meta.bindings, bindings.filter(b => b.type !== 'secret_text'));
      if (conflict) return new Response('conflict', { status: 412 });
      uploaded = true;
      return json({ deployment_id: 'test-deployment' });
    }
    if (url.endsWith('/settings')) return json({ bindings: uploaded && changedBindings ? bindings.slice(1) : bindings, compatibility_date: '2026-01-20' });
    if (url.endsWith('/schedules')) return json({ schedules: [{ cron: uploaded && changedCron ? '*/5 * * * *' : '*/12 * * * *' }] });
    const code = uploaded && !mismatch ? source : 'old source';
    return new Response('--test\r\nContent-Disposition: form-data; name="index.js"\r\n\r\n' + code + '\r\n--test--\r\n', {
      headers: { 'Content-Type': 'multipart/form-data; boundary=test', ...(!noEtag ? { ETag: 'baseline' } : {}) }
    });
  };
  return { request, backup: async () => { backupDone = true; }, writes: () => writes };
}
const good = fixture();
const result = await deployProduction({ env, source, ...good });
assert.deepEqual(result.crons, ['*/12 * * * *'], 'saved intervals must survive code deployments');
assert.equal(good.writes(), 1);
for (const [options, expected, expectedWrites] of [
  [{ noKv: true }, /RENDER_KV/, 0], [{ noEtag: true }, /ETag/, 0],
  [{ conflict: true }, /412/, 1], [{ changedBindings: true }, /Bindings changed/, 1],
  [{ changedCron: true }, /Cron changed/, 1], [{ mismatch: true }, /source differs/, 1]
]) {
  const f = fixture(options);
  await assert.rejects(deployProduction({ env, source, ...f }), expected);
  assert.equal(f.writes(), expectedWrites);
}
await assert.rejects(deployProduction({ env: {}, source }), /credentials/);
await assert.rejects(deployProduction({ env: { ...env, CLOUDFLARE_ACCOUNT_ID: 'other' }, source }), /account/);
const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const config = await readFile(new URL('../wrangler.toml', import.meta.url), 'utf8');
assert.equal(pkg.scripts.deploy, 'node scripts/deploy-production.mjs');
assert.match(config, /main = "src\/render-manager-keepalive-hardened-index.js"/);
assert.match(config, /keep_vars = true/);
assert.match(config, /binding = "RENDER_KV"/);
assert.doesNotMatch(config, /\[vars\]|ADMIN_PASSWORD\s*=|\[triggers\]/);
console.log('production deploy passed: current entry, KV guard, preserve bindings/secrets/custom Cron, backup, ETag, readback, no upload retry or schedule writes');
