import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const accountId = 'daaeb30c895425d2f6cff639698a3b30';
const scriptName = 'render-manager';
const sha = value => createHash('sha256').update(value).digest('hex');
const fingerprint = bindings => sha(JSON.stringify([...bindings].sort((a, b) => a.name.localeCompare(b.name))));

export function extractModule(raw, contentType) {
  const match = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(contentType || '');
  if (!match) throw Error('Expected multipart Worker download.');
  for (const part of raw.toString('utf8').split('--' + (match[1] || match[2]))) {
    const split = part.indexOf('\r\n\r\n');
    if (split > 0 && /name="index\.js"/.test(part.slice(0, split))) {
      return part.slice(split + 4).replace(/\r\n$/, '');
    }
  }
  throw Error('Missing index.js in Worker download.');
}

export async function deployProduction({ env = process.env, request = fetch, source, backup } = {}) {
  const token = env.CLOUDFLARE_API_TOKEN || env.CF_API_TOKEN;
  const email = env.CLOUDFLARE_EMAIL || env.CF_API_EMAIL;
  const key = env.CLOUDFLARE_API_KEY || env.CF_API_KEY;
  if (!token && !(email && key)) throw Error('Cloudflare deploy credentials are missing.');
  const configuredAccount = env.CLOUDFLARE_ACCOUNT_ID || env.CF_ACCOUNT_ID;
  if (configuredAccount && configuredAccount !== accountId) throw Error('Unexpected Cloudflare account.');
  const auth = token ? { Authorization: 'Bearer ' + token } : { 'X-Auth-Email': email, 'X-Auth-Key': key };
  const base = 'https://api.cloudflare.com/client/v4/accounts/' + accountId + '/workers/scripts/' + scriptName;
  const call = async (suffix, options = {}) => {
    const response = await request(base + suffix, { ...options, headers: { ...auth, ...options.headers }, signal: AbortSignal.timeout(60000) });
    if (!response.ok) throw Error('Cloudflare ' + (options.method || 'GET') + ' ' + suffix + ' HTTP ' + response.status);
    return response;
  };
  const json = async suffix => {
    const body = await (await call(suffix)).json();
    if (!body.success) throw Error('Cloudflare read failed: ' + suffix);
    return body.result;
  };
  const original = await call('');
  const etag = original.headers.get('etag');
  if (!etag) throw Error('Missing ETag; refusing an unconditional upload.');
  const raw = Buffer.from(await original.arrayBuffer());
  const settings = await json('/settings');
  const cronBefore = await json('/schedules');
  const kv = settings.bindings.find(b => b.name === 'RENDER_KV' && b.type === 'kv_namespace');
  if (!kv || kv.namespace_id !== '6650398d946c44c7abacb71a835afea8') throw Error('Missing or unexpected production RENDER_KV binding.');
  if (!settings.bindings.some(b => b.name === 'ADMIN_PASSWORD') || !settings.bindings.some(b => b.name === 'ADMIN_USERNAME')) {
    throw Error('Missing production login bindings.');
  }
  if (!cronBefore.schedules?.length) throw Error('Missing production Cron.');
  const savedSource = extractModule(raw, original.headers.get('content-type'));
  source ??= await readFile(join(root, 'src/render-manager-keepalive-hardened-index.js'), 'utf8');
  if (!source.includes('initServiceLayout') || !source.includes('createSignedSession')) throw Error('Unexpected production source.');
  if (backup) await backup({ raw, source: savedSource, etag });
  const metadata = {
    main_module: 'index.js', bindings: settings.bindings.filter(b => b.type !== 'secret_text'),
    keep_bindings: ['secret_text'], compatibility_date: settings.compatibility_date,
    compatibility_flags: settings.compatibility_flags || [], usage_model: settings.usage_model || 'standard'
  };
  if (settings.placement) metadata.placement = settings.placement;
  const body = new FormData();
  body.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }), 'metadata.json');
  body.append('index.js', new Blob([source], { type: 'application/javascript+module' }), 'index.js');
  // Cron is owned by the WebUI. Upload code only; do not run Wrangler trigger sync.
  const result = await (await call('', { method: 'PUT', headers: { 'If-Match': etag }, body })).json();
  if (!result.success) throw Error('Worker upload did not report success.');
  const after = await call('');
  if (sha(extractModule(Buffer.from(await after.arrayBuffer()), after.headers.get('content-type'))) !== sha(source)) {
    throw Error('Deployed source differs from the requested source.');
  }
  const settingsAfter = await json('/settings');
  if (fingerprint(settingsAfter.bindings) !== fingerprint(settings.bindings)) throw Error('Bindings changed during deployment.');
  const crons = data => data.schedules.map(s => s.cron).sort();
  if (JSON.stringify(crons(await json('/schedules'))) !== JSON.stringify(crons(cronBefore))) throw Error('Cron changed during deployment.');
  return { success: true, script: scriptName, deploymentId: result.result.deployment_id, sha256: sha(source), crons: crons(cronBefore), bindingsPreserved: true };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const backupDir = join(root, 'work/deploy-backups', new Date().toISOString().replace(/[:.]/g, '-'));
  deployProduction({ backup: async ({ raw, source, etag }) => {
    await mkdir(backupDir, { recursive: true });
    await writeFile(join(backupDir, 'worker.multipart'), raw);
    await writeFile(join(backupDir, 'index.js'), source);
    await writeFile(join(backupDir, 'metadata.json'), JSON.stringify({ etag, sha256: sha(source), secretsIncluded: false }));
  } }).then(result => console.log(JSON.stringify(result))).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
