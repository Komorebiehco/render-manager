var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/config/constants.js
var SESSION_CONFIG, CACHE_CONFIG, API_CONFIG, RENDER_API_BASE, KV_KEYS, LOGIN_RATE_LIMIT, HTTP_STATUS, PING_CONFIG, CRON_CONFIG, VALIDATION_CONFIG;
var init_constants = __esm({
  "src/config/constants.js"() {
    SESSION_CONFIG = {
      EXPIRY: 24 * 60 * 60 * 1e3,
      // 会话过期时间: 24小时
      MIN_REFRESH_INTERVAL: 5 * 60 * 1e3
      // 滑动刷新最小间隔: 5分钟
    };
    CACHE_CONFIG = {
      SOFT_TTL: 15 * 60 * 1e3,
      // 软 TTL: 15 分钟（fresh）
      HARD_TTL: 24 * 60 * 60 * 1e3,
      // 硬 TTL: 24 小时（stale -> expired）
      KV_TTL: 48 * 60 * 60,
      // KV 存储 TTL: 48 小时（秒）
      VERSION: "v1"
      // 缓存版本（数据结构变更时递增）
    };
    API_CONFIG = {
      TIMEOUT_MS: 15e3,
      // 请求超时: 15秒
      MAX_ATTEMPTS: 3,
      // 最大重试次数
      PAGE_LIMIT: 100
      // 分页大小
    };
    RENDER_API_BASE = "https://api.render.com/v1";
    KV_KEYS = {
      ACCOUNTS: "render:accounts",
      SESSION_PREFIX: "session:",
      LOGIN_ATTEMPT_PREFIX: "login_attempt:",
      SERVICES_CACHE_PREFIX: "services:",
      KEEPALIVE_LAST_RUN: "keepalive:last-run",
      KEEPALIVE_SUCCESS_MAP: "keepalive:success-map",
      KEEPALIVE_HISTORY: "keepalive:history",
      KEEPALIVE_STATE: "keepalive:state",
      KEEPALIVE_ONCE: "keepalive:once",
      KEEPALIVE_SETTINGS: "keepalive:settings",
      KEEPALIVE_LOCK: "keepalive:lock"
    };
    LOGIN_RATE_LIMIT = {
      MAX_ATTEMPTS: 5,
      WINDOW_SECONDS: 15 * 60,
      BASE_LOCK_SECONDS: 5 * 60,
      MAX_LOCK_SECONDS: 60 * 60
    };
    HTTP_STATUS = {
      OK: 200,
      ACCEPTED: 202,
      NO_CONTENT: 204,
      FOUND: 302,
      BAD_REQUEST: 400,
      UNAUTHORIZED: 401,
      FORBIDDEN: 403,
      NOT_FOUND: 404,
      CONFLICT: 409,
      TOO_MANY_REQUESTS: 429,
      INTERNAL_SERVER_ERROR: 500
    };
    PING_CONFIG = {
      TIMEOUT_MS: 8e3,
      // 单次请求超时 8s，为 Cron 状态落盘保留时间
      MAX_RETRIES: 2,
      // 最多重试 2 次
      RETRY_DELAY_MS: 1e3,
      // 重试基础间隔 1s（使用指数退避）
      BATCH_SIZE: 10,
      // 每批并发数（提升性能）
      BATCH_INTERVAL_MS: 100
      // 批次间固定间隔 ms
    };
    CRON_CONFIG = {
      TIMEOUT_MS: 25e3
      // Cron 任务超时 25s（Workers 限制 30s）
    };
    VALIDATION_CONFIG = {
      MAX_INSTANCES: 100,
      // 最大实例数上限
      MAX_DEPLOY_LIMIT: 100,
      // 部署历史最大查询数
      MIN_LIMIT: 1,
      // 最小查询数
      API_KEY_MIN_LENGTH: 12
      // API Key 最小长度
    };
  }
});

// src/utils/response.js
function getSecurityHeaders(contentType, options = {}) {
  const headers = {
    "Content-Type": contentType,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Permissions-Policy": "geolocation=(), microphone=(), camera=()",
    "Cache-Control": "no-store",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains"
  };
  if (contentType.startsWith("text/html")) {
    const nonce = options.nonce;
    const styleSrc = nonce ? "'self' 'nonce-" + nonce + "'" : "'self'";
    const scriptSrc = nonce ? "'self' 'nonce-" + nonce + "'" : "'self'";
    headers["X-Frame-Options"] = "DENY";
    headers["Content-Security-Policy"] = [
      "default-src 'self'",
      "base-uri 'none'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "img-src 'self' data:",
      "style-src " + styleSrc,
      "style-src-attr 'unsafe-inline'",
      "script-src " + scriptSrc,
      "script-src-attr 'none'",
      "connect-src 'self'",
      "object-src 'none'"
    ].join("; ");
  }
  return headers;
}
function generateNonce() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16))).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
function applyHtmlNonce(html, nonce) {
  if (!nonce || !html) return html;
  return html.replace(/__CSP_NONCE__/g, nonce);
}
function jsonResponse(data, status = HTTP_STATUS.OK) {
  return new Response(JSON.stringify(data), {
    status,
    headers: getSecurityHeaders("application/json; charset=utf-8")
  });
}
function htmlResponse(html, status = HTTP_STATUS.OK) {
  const nonce = generateNonce();
  const safeHtml = applyHtmlNonce(html, nonce);
  return new Response(safeHtml, {
    status,
    headers: getSecurityHeaders("text/html; charset=utf-8", { nonce })
  });
}
function noContentResponse() {
  return new Response(null, { status: HTTP_STATUS.NO_CONTENT });
}
var init_response = __esm({
  "src/utils/response.js"() {
    init_constants();
    __name(getSecurityHeaders, "getSecurityHeaders");
    __name(generateNonce, "generateNonce");
    __name(applyHtmlNonce, "applyHtmlNonce");
    __name(jsonResponse, "jsonResponse");
    __name(htmlResponse, "htmlResponse");
    __name(noContentResponse, "noContentResponse");
  }
});

// src/utils/helpers.js
function generateRandomId(length = 32) {
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
function generateAccountId() {
  return `acc_${generateRandomId(8)}`;
}
function getCookieValue(cookieHeader, name) {
  return getCookieValues(cookieHeader, name)[0] || null;
}
function getCookieValues(cookieHeader, name) {
  if (!cookieHeader) return [];
  const values = [];
  const cookies = cookieHeader.split(";");
  for (const cookie of cookies) {
    const [cookieName, ...rest] = cookie.trim().split("=");
    if (cookieName === name) {
      values.push(rest.join("="));
    }
  }
  return values;
}
function escapeHtml(text) {
  if (text === null || text === void 0) return "";
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  };
  return String(text).replace(/[&<>"']/g, (m) => map[m]);
}
function generateCsrfToken() {
  return generateRandomId(32);
}
function findAccount(accounts, accountNameOrId) {
  return accounts.find(
    (acc) => acc.id === accountNameOrId || acc.name.toLowerCase() === accountNameOrId.toLowerCase()
  );
}
async function getAccountByNameOrId(env, accountNameOrId) {
  const accounts = await getAccounts(env);
  return findAccount(accounts, accountNameOrId);
}
async function withAccount(env, accountNameOrId, options, fn) {
  const { notFoundMessage, errorLogLabel, errorResponseMessage } = options;
  const account = await getAccountByNameOrId(env, accountNameOrId);
  if (!account) {
    return jsonResponse({ error: notFoundMessage }, HTTP_STATUS.NOT_FOUND);
  }
  try {
    return await fn(account);
  } catch (error) {
    console.error(errorLogLabel, error);
    const message = typeof errorResponseMessage === "string" && errorResponseMessage ? errorResponseMessage : "\u670D\u52A1\u7AEF\u9519\u8BEF";
    return jsonResponse({ error: message }, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}
async function getAccounts(env) {
  try {
    const accountsData = await env.RENDER_KV.get(KV_KEYS.ACCOUNTS);
    if (!accountsData) {
      return [];
    }
    return JSON.parse(accountsData);
  } catch (error) {
    console.error("\u83B7\u53D6\u8D26\u6237\u914D\u7F6E\u5931\u8D25:", error);
    return [];
  }
}
async function saveAccounts(accounts, env) {
  try {
    await env.RENDER_KV.put(KV_KEYS.ACCOUNTS, JSON.stringify(accounts));
  } catch (error) {
    console.error("\u4FDD\u5B58\u8D26\u6237\u914D\u7F6E\u5931\u8D25:", error);
    throw error;
  }
}
function normalizeIp(ip) {
  if (!ip) return "unknown";
  return ip.trim().toLowerCase();
}
function normalizeUsername(username) {
  if (!username) return "unknown";
  return String(username).trim().toLowerCase();
}
function getClientIp(request) {
  const cfIp = request.headers.get("CF-Connecting-IP");
  if (cfIp) return normalizeIp(cfIp);
  const forwarded = request.headers.get("X-Forwarded-For");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return normalizeIp(first);
  }
  return "unknown";
}
function getCookieSecurityAttribute(request) {
  try {
    const url = new URL(request.url);
    return url.protocol === "https:" ? "; Secure" : "";
  } catch {
    return "";
  }
}
function getLoginAttemptKey(type, value) {
  return KV_KEYS.LOGIN_ATTEMPT_PREFIX + type + ":" + value;
}
function computeLockSeconds(attempts) {
  const exponent = Math.max(0, attempts - LOGIN_RATE_LIMIT.MAX_ATTEMPTS);
  const lock = LOGIN_RATE_LIMIT.BASE_LOCK_SECONDS * Math.pow(2, exponent);
  return Math.min(lock, LOGIN_RATE_LIMIT.MAX_LOCK_SECONDS);
}
async function readLoginAttempt(env, key) {
  const raw = await env.RENDER_KV.get(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (error) {
    console.error("\u89E3\u6790\u767B\u5F55\u5C1D\u8BD5\u8BB0\u5F55\u5931\u8D25:", error);
    return null;
  }
}
async function writeLoginAttempt(env, key, data) {
  await env.RENDER_KV.put(
    key,
    JSON.stringify(data),
    { expirationTtl: LOGIN_RATE_LIMIT.WINDOW_SECONDS }
  );
}
async function clearLoginAttempt(env, key) {
  await env.RENDER_KV.delete(key);
}
async function evaluateAttemptLock(attempt) {
  if (!attempt) return { locked: false, lockedUntil: 0 };
  const lockedUntil = Number(attempt.lockedUntil || 0);
  if (!lockedUntil) return { locked: false, lockedUntil: 0 };
  const now = Date.now();
  return { locked: lockedUntil > now, lockedUntil };
}
async function checkLoginLock(env, ip, username) {
  const normalizedIp = normalizeIp(ip);
  const normalizedUser = normalizeUsername(username);
  const ipKey = getLoginAttemptKey("ip", normalizedIp);
  const userKey = getLoginAttemptKey("user", normalizedUser);
  const [ipAttempt, userAttempt] = await Promise.all([
    readLoginAttempt(env, ipKey),
    readLoginAttempt(env, userKey)
  ]);
  const ipLock = await evaluateAttemptLock(ipAttempt);
  if (ipLock.locked) return { locked: true, lockedUntil: ipLock.lockedUntil };
  const userLock = await evaluateAttemptLock(userAttempt);
  if (userLock.locked) return { locked: true, lockedUntil: userLock.lockedUntil };
  return { locked: false, lockedUntil: 0 };
}
async function recordLoginFailure(env, ip, username) {
  const normalizedIp = normalizeIp(ip);
  const normalizedUser = normalizeUsername(username);
  const ipKey = getLoginAttemptKey("ip", normalizedIp);
  const userKey = getLoginAttemptKey("user", normalizedUser);
  const [ipAttempt, userAttempt] = await Promise.all([
    readLoginAttempt(env, ipKey),
    readLoginAttempt(env, userKey)
  ]);
  const now = Date.now();
  const nextIpAttempts = (ipAttempt?.attempts || 0) + 1;
  const nextUserAttempts = (userAttempt?.attempts || 0) + 1;
  const ipLockSeconds = nextIpAttempts >= LOGIN_RATE_LIMIT.MAX_ATTEMPTS ? computeLockSeconds(nextIpAttempts) : 0;
  const userLockSeconds = nextUserAttempts >= LOGIN_RATE_LIMIT.MAX_ATTEMPTS ? computeLockSeconds(nextUserAttempts) : 0;
  const nextIpState = {
    attempts: nextIpAttempts,
    lockedUntil: ipLockSeconds ? now + ipLockSeconds * 1e3 : 0,
    updatedAt: now
  };
  const nextUserState = {
    attempts: nextUserAttempts,
    lockedUntil: userLockSeconds ? now + userLockSeconds * 1e3 : 0,
    updatedAt: now
  };
  await Promise.all([
    writeLoginAttempt(env, ipKey, nextIpState),
    writeLoginAttempt(env, userKey, nextUserState)
  ]);
  return {
    ip: nextIpState,
    user: nextUserState
  };
}
async function clearLoginFailures(env, ip, username) {
  const normalizedIp = normalizeIp(ip);
  const normalizedUser = normalizeUsername(username);
  const ipKey = getLoginAttemptKey("ip", normalizedIp);
  const userKey = getLoginAttemptKey("user", normalizedUser);
  await Promise.all([
    clearLoginAttempt(env, ipKey),
    clearLoginAttempt(env, userKey)
  ]);
}
function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") {
    return false;
  }
  const aBytes = new TextEncoder().encode(a);
  const bBytes = new TextEncoder().encode(b);
  if (aBytes.length !== bBytes.length) {
    let result2 = 1;
    const maxLen = Math.max(aBytes.length, bBytes.length);
    for (let i = 0; i < maxLen; i++) {
      result2 |= (aBytes[i % aBytes.length] || 0) ^ (bBytes[i % bBytes.length] || 0);
    }
    return false;
  }
  let result = 0;
  for (let i = 0; i < aBytes.length; i++) {
    result |= aBytes[i] ^ bBytes[i];
  }
  return result === 0;
}
function getApiKeyPreview(apiKey, minLength = 12) {
  if (!apiKey) return "";
  if (apiKey.length < minLength) {
    return "***";
  }
  return `${apiKey.substring(0, 8)}...${apiKey.substring(apiKey.length - 4)}`;
}
async function safeParseJson(request) {
  try {
    const data = await request.json();
    return { data, error: null };
  } catch (error) {
    return { data: null, error: "\u65E0\u6548\u7684 JSON \u683C\u5F0F" };
  }
}
function clampNumber(value, defaultValue, min, max) {
  const num = parseInt(value, 10);
  if (isNaN(num)) return defaultValue;
  return Math.min(Math.max(num, min), max);
}
var init_helpers = __esm({
  "src/utils/helpers.js"() {
    init_constants();
    init_response();
    __name(generateRandomId, "generateRandomId");
    __name(generateAccountId, "generateAccountId");
    __name(getCookieValue, "getCookieValue");
    __name(getCookieValues, "getCookieValues");
    __name(escapeHtml, "escapeHtml");
    __name(generateCsrfToken, "generateCsrfToken");
    __name(findAccount, "findAccount");
    __name(getAccountByNameOrId, "getAccountByNameOrId");
    __name(withAccount, "withAccount");
    __name(getAccounts, "getAccounts");
    __name(saveAccounts, "saveAccounts");
    __name(normalizeIp, "normalizeIp");
    __name(normalizeUsername, "normalizeUsername");
    __name(getClientIp, "getClientIp");
    __name(getCookieSecurityAttribute, "getCookieSecurityAttribute");
    __name(getLoginAttemptKey, "getLoginAttemptKey");
    __name(computeLockSeconds, "computeLockSeconds");
    __name(readLoginAttempt, "readLoginAttempt");
    __name(writeLoginAttempt, "writeLoginAttempt");
    __name(clearLoginAttempt, "clearLoginAttempt");
    __name(evaluateAttemptLock, "evaluateAttemptLock");
    __name(checkLoginLock, "checkLoginLock");
    __name(recordLoginFailure, "recordLoginFailure");
    __name(clearLoginFailures, "clearLoginFailures");
    __name(timingSafeEqual, "timingSafeEqual");
    __name(getApiKeyPreview, "getApiKeyPreview");
    __name(safeParseJson, "safeParseJson");
    __name(clampNumber, "clampNumber");
  }
});

// src/views/styles.js
var loginStyles, dashboardStyles;
var init_styles = __esm({
  "src/views/styles.js"() {
    loginStyles = `
:root {
  /* \u80CC\u666F\u8272 - \u6E29\u6696\u7EB8\u8D28\u8272\u8C03 */
  --bg-paper: #FCFAF8;
  --bg-surface: #FDFDFC;
  --bg-secondary: #F4F1EB;
  --bg-warm: #F5F2EB;

  /* \u6587\u5B57\u8272 - \u67D4\u548C\u5BF9\u6BD4 */
  --text-primary: #2D2D2D;
  --text-secondary: #6B6B6B;
  --text-muted: #9A9A9A;

  /* \u5F3A\u8C03\u8272 */
  --accent-terracotta: #D97757;
  --accent-dark: #3D3D3D;
  --accent-success: #5C8A5C;
  --accent-warning: #C4915C;
  --accent-danger: #C45C5C;

  /* \u8FB9\u6846\u8272 */
  --border-light: #E8E4DE;
  --border-medium: #D4CFC6;

  /* \u5B57\u4F53 */
  --font-serif: "Merriweather", "Georgia", "Times New Roman", serif;
  --font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-mono: "SF Mono", Monaco, "Consolas", monospace;

  /* \u5706\u89D2 */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;

  /* \u9634\u5F71 - \u67D4\u548C */
  --shadow-sm: 0 1px 3px rgba(45, 45, 45, 0.04);
  --shadow-md: 0 4px 12px rgba(45, 45, 45, 0.06);
  --shadow-lg: 0 8px 24px rgba(45, 45, 45, 0.08);
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: var(--font-sans);
  background: var(--bg-warm);
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  color: var(--text-primary);
  line-height: 1.6;
}

.login-container {
  background: var(--bg-surface);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  padding: 48px;
  width: 100%;
  max-width: 420px;
  transition: all 0.3s ease;
}

.login-container:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 32px rgba(45, 45, 45, 0.1);
}

.logo {
  text-align: center;
  margin-bottom: 36px;
}

.logo-icon {
  width: 56px;
  height: 56px;
  background: var(--accent-dark);
  border-radius: var(--radius-md);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}

.logo-icon svg {
  width: 28px;
  height: 28px;
  fill: white;
}

h1 {
  font-family: var(--font-serif);
  font-size: 26px;
  font-weight: 600;
  color: var(--text-primary);
  text-align: center;
  margin-bottom: 8px;
  letter-spacing: -0.02em;
}

.subtitle {
  text-align: center;
  color: var(--text-secondary);
  margin-bottom: 32px;
  font-size: 15px;
  line-height: 1.6;
}

.form-group {
  margin-bottom: 24px;
}

label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: var(--text-primary);
  font-size: 14px;
}

input {
  width: 100%;
  padding: 14px 16px;
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-md);
  font-size: 15px;
  font-weight: 400;
  transition: all 0.2s ease;
  background-color: var(--bg-surface);
  color: var(--text-primary);
}

input:focus {
  outline: none;
  border-color: var(--accent-dark);
  box-shadow: 0 0 0 3px rgba(45, 45, 45, 0.08);
}

input::placeholder {
  color: var(--text-muted);
}

button {
  width: 100%;
  padding: 14px 20px;
  background: var(--accent-dark);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 8px;
}

button:hover {
  background: var(--text-primary);
  transform: translateY(-1px);
}

button:active {
  transform: translateY(0);
}

.error-message {
  color: var(--accent-danger);
  background-color: #FDF5F5;
  border: 1px solid var(--accent-danger);
  padding: 12px 16px;
  border-radius: var(--radius-md);
  margin-bottom: 20px;
  text-align: center;
  font-size: 14px;
  font-weight: 500;
}

.footer {
  text-align: center;
  margin-top: 32px;
  color: var(--text-secondary);
  font-size: 13px;
}

.footer a {
  color: var(--accent-terracotta);
  text-decoration: none;
  font-weight: 500;
}

.footer a:hover {
  text-decoration: underline;
}
`;
    dashboardStyles = `
:root {
  /* \u80CC\u666F\u8272 - \u6E29\u6696\u7EB8\u8D28\u8272\u8C03 */
  --bg-paper: #FCFAF8;
  --bg-surface: #FDFDFC;
  --bg-secondary: #F4F1EB;
  --bg-warm: #F5F2EB;

  /* \u6587\u5B57\u8272 - \u67D4\u548C\u5BF9\u6BD4 */
  --text-primary: #2D2D2D;
  --text-secondary: #6B6B6B;
  --text-muted: #9A9A9A;

  /* \u5F3A\u8C03\u8272 */
  --accent-terracotta: #D97757;
  --accent-dark: #3D3D3D;
  --accent-success: #5C8A5C;
  --accent-warning: #C4915C;
  --accent-danger: #C45C5C;

  /* \u8FB9\u6846\u8272 */
  --border-light: #E8E4DE;
  --border-medium: #D4CFC6;

  /* \u5B57\u4F53 */
  --font-serif: "Merriweather", "Georgia", "Times New Roman", serif;
  --font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-mono: "SF Mono", Monaco, "Consolas", monospace;

  /* \u5706\u89D2 */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;

  /* \u9634\u5F71 - \u67D4\u548C */
  --shadow-sm: 0 1px 3px rgba(45, 45, 45, 0.04);
  --shadow-md: 0 4px 12px rgba(45, 45, 45, 0.06);
  --shadow-lg: 0 8px 24px rgba(45, 45, 45, 0.08);
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* \u8D26\u6237\u7BA1\u7406\u9875\u9762\u4E13\u5C5E\u6837\u5F0F */
.account-card .service-card-header {
  padding: 1.25rem 1.5rem 1rem;
}

.account-type-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--accent-success);
  color: white;
  padding: 4px 12px;
  border-radius: var(--radius-sm);
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
}

.account-owner-badge {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: var(--bg-paper);
  color: var(--text-primary);
  padding: 0.75rem 1rem;
  border-radius: var(--radius-md);
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 1.25rem;
  border: 1px solid var(--border-light);
}

.account-owner-badge svg {
  opacity: 0.9;
}

.account-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: var(--bg-paper);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-light);
}

.account-info-item {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.account-info-item.full-width {
  grid-column: 1 / -1;
}

.account-info-label {
  font-size: 11px;
  color: var(--text-secondary);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.account-info-value {
  font-size: 13px;
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-weight: 500;
}

.account-info-value.id-value {
  color: var(--accent-terracotta);
  background: #FDF5F3;
  padding: 4px 8px;
  border-radius: 4px;
  display: inline-block;
  font-size: 12px;
}

.api-key-preview {
  background: #FDF8F3;
  color: var(--accent-warning);
  padding: 4px 8px;
  border-radius: 4px;
  display: inline-block;
  font-size: 12px;
}

.api-key-field {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.api-key-field .api-key-preview {
  flex: 1 1 auto;
  min-width: 0;
  overflow-wrap: anywhere;
  word-break: break-all;
}

.api-key-toggle {
  flex: 0 0 auto;
  min-height: 30px;
  padding: 5px 10px;
  white-space: nowrap;
}

.action-btn.danger {
  background: var(--accent-danger);
  color: white;
  border: none;
}

.action-btn.danger:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(196, 92, 92, 0.25);
}

/* \u8D26\u6237\u5361\u7247\u6309\u94AE\u5E03\u5C40 - \u53EA\u6709\u7F16\u8F91\u548C\u5220\u9664\u4E24\u4E2A\u6309\u94AE */
.account-card .service-actions {
  grid-template-columns: repeat(2, 1fr);
}

/* \u8D26\u6237\u5361\u7247\u7F16\u8F91\u6309\u94AE\u6837\u5F0F */
.account-card .action-btn.secondary {
  background: var(--bg-secondary);
  color: var(--text-secondary);
  border: 1px solid var(--border-light);
}

.account-card .action-btn.secondary:hover:not(:disabled) {
  background: var(--border-light);
  color: var(--text-primary);
  border-color: var(--border-medium);
}

/* \u6A21\u6001\u6846\u8868\u5355\u6837\u5F0F */
.form-group {
  margin-bottom: 1.5rem;
}

.form-label {
  display: block;
  font-weight: 500;
  color: var(--text-primary);
  font-size: 14px;
  margin-bottom: 0.5rem;
}

.form-input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-md);
  font-size: 14px;
  transition: all 0.2s ease;
  box-sizing: border-box;
  background: var(--bg-surface);
  color: var(--text-primary);
}

.form-input:focus {
  outline: none;
  border-color: var(--accent-dark);
  box-shadow: 0 0 0 3px rgba(45, 45, 45, 0.08);
}

.form-input.api-key-input {
  font-family: var(--font-mono);
}

.form-hint {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 0.5rem;
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--border-light);
}

.test-btn-row {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
}

.test-btn-row .form-input {
  flex: 1;
}

#testResult {
  margin-top: 1rem;
}

.test-success, .test-error, .test-loading {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 1rem;
  border-radius: var(--radius-md);
}

.test-success {
  background: #F5FAF5;
  border: 1px solid var(--accent-success);
}

.test-error {
  background: #FDF5F5;
  border: 1px solid var(--accent-danger);
  color: var(--accent-danger);
}

.test-loading {
  background: var(--bg-secondary);
  color: var(--text-secondary);
}

.test-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.test-title {
  font-weight: 600;
  color: var(--accent-success);
}

.test-detail {
  font-size: 13px;
  color: var(--text-primary);
}

/* \u79FB\u52A8\u7AEF\u54CD\u5E94\u5F0F */
@media (max-width: 768px) {
  .account-card .service-card-header {
    padding: 1rem;
  }

  .account-owner-badge {
    padding: 0.625rem 0.875rem;
    font-size: 13px;
    border-radius: var(--radius-md);
    margin-bottom: 1rem;
  }

  .account-info-grid {
    grid-template-columns: 1fr;
    gap: 0.75rem;
    padding: 0.875rem;
    margin-bottom: 1rem;
  }

  .account-info-label {
    font-size: 10px;
  }

  .account-info-value {
    font-size: 12px;
  }

  .account-info-value.id-value {
    font-size: 11px;
    padding: 3px 6px;
  }

  .form-group {
    margin-bottom: 1.25rem;
  }

  .form-label {
    font-size: 13px;
  }

  .form-input {
    padding: 10px 14px;
    font-size: 14px;
  }

  .form-hint {
    font-size: 11px;
  }

  .form-actions {
    flex-direction: column;
    gap: 0.75rem;
  }

  .form-actions .action-btn {
    width: 100%;
    justify-content: center;
  }

  .test-btn-row {
    flex-direction: column;
  }

  .test-success, .test-error, .test-loading {
    padding: 0.875rem;
    font-size: 13px;
  }
}

body {
  font-family: var(--font-sans);
  background: var(--bg-paper);
  color: var(--text-primary);
  line-height: 1.7;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* \u5934\u90E8\u6837\u5F0F */
.header {
  background: rgba(252, 250, 248, 0.85);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  color: var(--text-primary);
  height: 60px;
  border-bottom: 1px solid var(--border-light);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-container {
  max-width: 1400px;
  height: 100%;
  margin: 0 auto;
  padding: 0 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: inherit;
}

.logo:hover {
  text-decoration: none;
}

.logo-icon {
  width: 36px;
  height: 36px;
  background: var(--accent-dark);
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.logo-icon svg {
  width: 20px;
  height: 20px;
  fill: currentColor;
  stroke: currentColor;
}

h1 {
  font-family: var(--font-serif);
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  letter-spacing: -0.02em;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

/* \u5934\u90E8\u6309\u94AE\u7EDF\u4E00\u6837\u5F0F */
.header-link,
.logout-btn {
  height: 34px;
  padding: 0 14px;
  background: var(--bg-paper);
  color: var(--text-primary);
  border: var(--bg-paper);
  border-radius: var(--radius-sm);
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-sizing: border-box;
  line-height: 1;
}

.header-link:hover,
.logout-btn:hover {
  background: var(--bg-secondary);
  border-color: var(--border-medium);
}

.logout-form {
  display: flex;
  margin: 0;
}

/* \u4E3B\u5BB9\u5668 */
.main-content {
  flex: 1;
}

.container {
  max-width: 1320px;
  margin: 0 auto;
  padding: 2.5rem 2rem;
}

/* \u7A7A\u72B6\u6001\u6837\u5F0F */
.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  color: var(--text-secondary);
}

.empty-state-icon {
  width: 72px;
  height: 72px;
  margin-bottom: 1.5rem;
  opacity: 0.6;
}

.empty-state h3 {
  font-family: var(--font-serif);
  font-size: 18px;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
}

.empty-state p {
  font-size: 14px;
  line-height: 1.6;
}



/* \u901A\u77E5\u6837\u5F0F */
.notification {
  position: fixed;
  top: 20px;
  right: 20px;
  background: var(--bg-surface);
  padding: 1rem 1.5rem;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--border-light);
  z-index: 1001;
  animation: slideInRight 0.3s ease-out;
}

.notification.success {
  border-left: 3px solid var(--accent-success);
}

.notification.error {
  border-left: 3px solid var(--accent-danger);
}

.notification-content {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.notification-icon {
  width: 20px;
  height: 20px;
}

.notification-text {
  font-size: 14px;
  color: var(--text-primary);
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* \u6DFB\u52A0\u8D26\u6237\u6309\u94AE */
.add-account-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: var(--accent-terracotta);
  color: white;
  padding: 10px 20px;
  border-radius: var(--radius-sm);
  font-weight: 500;
  font-size: 14px;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.add-account-btn:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}

/* \u7EDF\u8BA1\u680F */
.stats-bar {
  background: var(--bg-surface);
  border-radius: var(--radius-lg);
  padding: 1.5rem 2rem;
  margin-bottom: 2rem;
  border: 1px solid var(--border-light);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
  flex-wrap: wrap;
}

.stats-content {
  display: flex;
  align-items: center;
  gap: 3rem;
  flex: 1;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.stat-icon {
  width: 44px;
  height: 44px;
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent-terracotta);
}

.stat-info h3 {
  font-family: var(--font-serif);
  font-size: 22px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.stat-info p {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0;
}

.filters {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  min-width: 0;
}

.cache-info-wrapper {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.cache-info {
  font-size: 12px;
  color: var(--text-muted);
  white-space: nowrap;
}

.keepalive-panel {
  background: var(--bg-surface);
  border: 1px solid var(--border-light);
  border-left: 3px solid var(--accent-dark);
  border-radius: var(--radius-lg);
  padding: 1.25rem 1.5rem;
  margin-bottom: 2rem;
}

.keepalive-panel.warning { border-left-color: var(--accent-warning); }
.keepalive-panel.danger { border-left-color: var(--accent-danger); }

.keepalive-header,
.keepalive-title-wrap,
.keepalive-header-actions,
.keepalive-highlight,
.keepalive-detail-item {
  display: flex;
  align-items: center;
}

.keepalive-header { justify-content: space-between; gap: 1rem; }
.keepalive-title-wrap { gap: 0.75rem; }
.keepalive-title-wrap h2 { margin: 0; font-size: 17px; color: var(--text-primary); }
.keepalive-title-wrap p { margin: 0.25rem 0 0; color: var(--text-muted); font-size: 12px; }
.keepalive-pulse { width: 10px; height: 10px; border-radius: 50%; background: var(--accent-dark); box-shadow: 0 0 0 4px rgba(75, 132, 116, 0.12); }
.keepalive-panel.warning .keepalive-pulse { background: var(--accent-warning); box-shadow: 0 0 0 4px rgba(199, 139, 64, 0.12); }
.keepalive-panel.danger .keepalive-pulse { background: var(--accent-danger); box-shadow: 0 0 0 4px rgba(196, 92, 92, 0.12); }
.keepalive-header-actions { gap: 0.6rem; }
.keepalive-status { padding: 0.3rem 0.6rem; border-radius: 999px; font-size: 12px; font-weight: 600; background: var(--bg-secondary); color: var(--text-secondary); }
.keepalive-status.success { color: var(--accent-dark); }
.keepalive-status.warning { color: var(--accent-warning); }
.keepalive-status.danger { color: var(--accent-danger); }
.keepalive-refresh-btn { width: 32px; height: 32px; display: inline-flex; align-items: center; justify-content: center; border: 1px solid var(--border-medium); border-radius: var(--radius-sm); color: var(--text-secondary); background: var(--bg-surface); cursor: pointer; }
.keepalive-refresh-btn:hover { color: var(--accent-dark); border-color: var(--accent-dark); background: var(--bg-secondary); }
.keepalive-action-btn { min-height: 32px; display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem; padding: 0 0.75rem; border: 1px solid var(--accent-dark); border-radius: var(--radius-sm); color: white; background: var(--accent-dark); cursor: pointer; font-size: 12px; font-weight: 600; }
.keepalive-action-btn:hover { background: #386d60; border-color: #386d60; }
.keepalive-action-btn:disabled { opacity: 0.55; cursor: wait; }
.keepalive-metrics { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.75rem; margin-top: 1.1rem; }
.keepalive-metrics > div { padding: 0.75rem; background: var(--bg-secondary); border-radius: var(--radius-md); }
.keepalive-metrics strong { display: block; font-family: var(--font-serif); font-size: 21px; color: var(--text-primary); }
.keepalive-metrics span { display: block; margin-top: 0.2rem; color: var(--text-muted); font-size: 12px; }
.keepalive-history-metrics { margin-top: 0.75rem; }
.keepalive-history-metrics > div { border: 1px solid var(--border-light); background: var(--bg-surface); }
.keepalive-history-metrics strong.warning { color: var(--accent-warning); }
.keepalive-history-metrics strong.danger { color: var(--accent-danger); }
.keepalive-highlight { gap: 0.65rem; margin-top: 0.85rem; padding: 0.75rem 0.9rem; border-radius: var(--radius-md); background: #F2F8F5; color: var(--accent-dark); }
.keepalive-highlight.unconfirmed { background: #FFF8ED; color: var(--accent-warning); }
.keepalive-highlight-icon { width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center; font-weight: 700; background: currentColor; color: white; }
.keepalive-highlight b { display: block; font-size: 13px; color: var(--text-primary); }
.keepalive-highlight span { display: block; margin-top: 0.2rem; font-size: 12px; color: var(--text-secondary); }
.keepalive-details { margin-top: 0.9rem; color: var(--text-muted); font-size: 12px; }
.keepalive-detail-item { justify-content: space-between; gap: 1rem; margin-top: 0.45rem; padding: 0.5rem 0.65rem; border-radius: var(--radius-sm); background: var(--bg-secondary); }
.keepalive-detail-item b { color: var(--text-primary); font-size: 12px; }
.keepalive-detail-item em { font-style: normal; font-size: 11px; color: var(--accent-danger); text-align: right; }
.keepalive-detail-item.warning em { color: var(--accent-warning); }
.keepalive-ok { margin-top: 0.85rem; color: var(--accent-dark); font-size: 12px; }
.keepalive-error { color: var(--accent-danger); font-size: 13px; }
.keepalive-controls { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.75rem; align-items: end; margin-top: 0.9rem; padding-top: 0.9rem; border-top: 1px solid var(--border-light); }
.keepalive-schedule-form { display: flex; align-items: end; flex-wrap: wrap; gap: 0.5rem; min-width: 0; }
.keepalive-scope-note { flex-basis: 100%; display: flex; align-items: baseline; gap: 0.45rem; color: var(--text-secondary); font-size: 12px; line-height: 1.4; }
.keepalive-scope-note span { color: var(--text-muted); font-size: 11px; }
.keepalive-schedule-field { display: flex; flex-direction: column; gap: 0.25rem; min-width: 210px; }
.keepalive-schedule-field label { color: var(--text-secondary); font-size: 12px; }
.keepalive-schedule-field input, .keepalive-schedule-field select { width: 100%; min-height: 36px; padding: 0 0.55rem; border: 1px solid var(--border-medium); border-radius: var(--radius-sm); color: var(--text-primary); background: var(--bg-surface); font: inherit; font-size: 13px; }
.keepalive-schedule-field input:focus { outline: 2px solid rgba(75, 132, 116, 0.2); border-color: var(--accent-dark); }
.keepalive-schedule-note { flex-basis: 100%; color: var(--text-muted); font-size: 11px; line-height: 1.5; }
.keepalive-schedule-note.pending { color: var(--accent-warning); }
.keepalive-schedule-note.success { color: var(--accent-dark); }
.keepalive-schedule-note.danger { color: var(--accent-danger); }
.keepalive-schedule-cancel { min-height: 30px; padding: 0 0.6rem; border: 1px solid var(--border-medium); border-radius: var(--radius-sm); color: var(--text-secondary); background: var(--bg-surface); cursor: pointer; font-size: 12px; }
.keepalive-schedule-cancel:hover { border-color: var(--accent-danger); color: var(--accent-danger); }
.keepalive-missed { margin-top: 0.9rem; padding-top: 0.85rem; border-top: 1px solid var(--border-light); }
.keepalive-missed-title { display: flex; align-items: baseline; justify-content: space-between; gap: 0.75rem; color: var(--text-secondary); font-size: 12px; }
.keepalive-missed-title em { color: var(--text-muted); font-size: 11px; font-style: normal; }
.keepalive-missed-list { display: grid; gap: 0.4rem; margin-top: 0.45rem; }
.keepalive-missed-item { display: flex; justify-content: space-between; gap: 0.75rem; padding: 0.45rem 0.6rem; border-radius: var(--radius-sm); background: var(--bg-secondary); color: var(--text-secondary); font-size: 11px; }
.keepalive-missed-item b { color: var(--accent-warning); font-weight: 600; }
.keepalive-missed-item span { text-align: right; }
.keepalive-missed-empty { margin-top: 0.45rem; color: var(--accent-dark); font-size: 11px; }

.refresh-services-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  cursor: pointer;
  transition: all 0.2s ease;
  color: var(--text-secondary);
}

.refresh-services-btn:hover {
  background: var(--bg-secondary);
  border-color: var(--accent-dark);
  color: var(--accent-dark);
}

.refresh-services-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.refresh-services-btn.spinning svg {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.filters .search-box {
  width: 220px;
  max-width: 100%;
  min-width: 0;
}

.filter-box {
  width: 160px;
  max-width: 100%;
  min-width: 0;
}

.account-filter-select {
  width: 100%;
  padding: 10px 36px 10px 14px;
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-sm);
  font-size: 14px;
  transition: all 0.2s ease;
  background: var(--bg-surface);
  color: var(--text-primary);
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236B6B6B' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
}

.account-filter-select:focus {
  outline: none;
  border-color: var(--accent-dark);
  box-shadow: 0 0 0 3px rgba(45, 45, 45, 0.08);
}

.search-box {
  position: relative;
  width: 220px;
  max-width: 100%;
  min-width: 0;
}

.search-input {
  width: 100%;
  padding: 10px 36px 10px 14px;
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-sm);
  font-size: 14px;
  transition: all 0.2s ease;
  background: var(--bg-surface);
  color: var(--text-primary);
}

.search-input:focus {
  outline: none;
  border-color: var(--accent-dark);
  box-shadow: 0 0 0 3px rgba(45, 45, 45, 0.08);
}

.search-icon {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}

/* \u6DFB\u52A0\u73AF\u5883\u53D8\u91CF\u90E8\u5206 */
.add-env-var-section {
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--border-light);
}

.add-env-var-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.add-env-var-header h3 {
  font-family: var(--font-serif);
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

/* \u6DFB\u52A0\u73AF\u5883\u53D8\u91CF\u8868\u5355 */
.add-env-var-form {
  display: none;
}

.add-env-var-form.show {
  display: block !important;
}

.add-env-var-inputs {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.add-env-var-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 0 0 200px;
}

.add-env-var-field-value {
  flex: 1;
}

.add-env-var-label {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.add-env-var-input {
  padding: 10px 12px;
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-family: var(--font-mono);
  transition: all 0.2s ease;
  background: var(--bg-surface);
  color: var(--text-primary);
}

.add-env-var-input:focus {
  outline: none;
  border-color: var(--accent-dark);
  box-shadow: 0 0 0 3px rgba(45, 45, 45, 0.08);
}

.add-env-var-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

/* \u6DFB\u52A0\u73AF\u5883\u53D8\u91CF\u6309\u94AE */
.add-env-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 8px 14px;
  background: var(--accent-dark);
  color: white;
  border: none;
  border-radius: var(--radius-sm);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.add-env-btn:hover {
  opacity: 0.9;
}

.add-env-btn:active {
  transform: translateY(0);
}

/* \u8868\u5355\u6309\u94AE */
.form-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 14px;
  border: none;
  border-radius: var(--radius-sm);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.form-btn.primary {
  background: var(--accent-dark);
  color: white;
}

.form-btn.primary:hover {
  opacity: 0.9;
}

.form-btn.secondary {
  background: var(--bg-secondary);
  color: var(--text-secondary);
}

.form-btn.secondary:hover {
  background: var(--border-light);
  color: var(--text-primary);
}

/* \u670D\u52A1\u7F51\u683C */
.services-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
}

.service-card {
  background: var(--bg-surface);
  border-radius: var(--radius-lg);
  transition: all 0.2s ease;
  border: 1px solid var(--border-light);
  overflow: hidden;
}

.service-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
  border-color: var(--border-medium);
}

/* \u670D\u52A1\u5361\u7247\u5934\u90E8 */
.service-card-header {
  padding: 1.25rem 1.5rem;
  background: var(--bg-paper);
  border-bottom: 1px solid var(--border-light);
}

.service-header-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.service-name {
  font-family: var(--font-serif);
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
  word-break: break-word;
}

.service-badges {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}

/* \u670D\u52A1\u7C7B\u578B\u5FBD\u7AE0 - \u6B21\u8981\u6837\u5F0F */
.service-type {
  padding: 4px 10px;
  background: var(--bg-secondary);
  color: var(--text-secondary);
  border-radius: var(--radius-sm);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* \u8D26\u6237\u5FBD\u7AE0 - \u5F3A\u8C03\u6837\u5F0F */
.account-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  background: var(--accent-dark);
  color: white;
  border-radius: var(--radius-sm);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.service-meta {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--text-secondary);
}

.meta-item svg {
  opacity: 0.7;
}

/* \u670D\u52A1\u5361\u7247\u4E3B\u4F53 */
.service-card-body {
  padding: 1.25rem 1.5rem;
}

.service-status-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.service-status {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

.status-live {
  background: #F5FAF5;
  color: var(--accent-success);
}

.status-live .status-indicator {
  background: var(--accent-success);
}

.status-suspended {
  background: #FDF5F5;
  color: var(--accent-danger);
}

.status-suspended .status-indicator {
  background: var(--accent-danger);
  animation: none;
}

.service-url {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #F5FAF5;
  color: var(--accent-success);
  border-radius: var(--radius-sm);
  font-size: 12px;
  font-weight: 500;
  text-decoration: none;
  transition: all 0.2s ease;
}

.service-url:hover {
  opacity: 0.8;
}

/* \u670D\u52A1\u4FE1\u606F\u7F51\u683C */
.service-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
  margin-bottom: 1.25rem;
  padding: 1rem;
  background: var(--bg-paper);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-light);
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-label {
  font-size: 11px;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 500;
}

.info-value {
  font-size: 13px;
  color: var(--text-primary);
  font-weight: 500;
}

/* \u65E7\u7248\u6837\u5F0F\u517C\u5BB9 */
.service-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.service-title h3 {
  font-family: var(--font-serif);
  font-size: 17px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 4px 0;
}

.service-account {
  font-size: 13px;
  color: var(--text-secondary);
}

.status-active {
  background: #F5FAF5;
  color: var(--accent-success);
}

.service-info {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
  margin-bottom: 1rem;
  padding: 1rem;
  background: var(--bg-paper);
  border-radius: var(--radius-md);
}

.service-actions {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
}

.action-btn {
  min-width: 0;
  padding: 9px 12px;
  border: none;
  border-radius: var(--radius-sm);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.action-btn.primary {
  background: var(--accent-dark);
  color: white;
}

.action-btn.primary:hover:not(:disabled) {
  opacity: 0.9;
}

.action-btn.secondary {
  background: var(--bg-secondary);
  color: var(--text-secondary);
}

.action-btn.secondary:hover:not(:disabled) {
  background: var(--border-light);
  color: var(--text-primary);
}

/* \u670D\u52A1\u5361\u7247\u529F\u80FD\u6309\u94AE - \u7EDF\u4E00\u6837\u5F0F\u89C4\u8303 */

/* \u7B2C\u4E00\u6392\u64CD\u4F5C\u6309\u94AE: deploy/suspend/restart/env-vars - \u7EDF\u4E00\u5E26\u8FB9\u6846\u6837\u5F0F */
.action-btn.deploy-btn,
.action-btn.suspend-btn,
.action-btn.restart-btn,
.action-btn.env-vars-btn {
  background: #FDF8F3;
  color: var(--accent-warning);
  border: 1px solid var(--accent-warning);
}

.action-btn.deploy-btn:hover:not(:disabled),
.action-btn.suspend-btn:hover:not(:disabled),
.action-btn.restart-btn:hover:not(:disabled),
.action-btn.env-vars-btn:hover:not(:disabled) {
  background: var(--accent-warning);
  color: white;
}

/* resume \u6309\u94AE - \u6210\u529F\u8272 */
.action-btn.resume-btn {
  background: #F5FAF5;
  color: var(--accent-success);
  border: 1px solid var(--accent-success);
}

.action-btn.resume-btn:hover:not(:disabled) {
  background: var(--accent-success);
  color: white;
}

/* \u7B2C\u4E8C\u6392\u64CD\u4F5C\u6309\u94AE: instances/deploys/events/logs - \u6B21\u8981\u6837\u5F0F */
.action-btn.instances-btn,
.action-btn.deploys-btn,
.action-btn.events-btn,
.action-btn.logs-btn {
  background: var(--bg-secondary);
  color: var(--text-secondary);
  border: 1px solid var(--border-light);
}

.action-btn.instances-btn:hover:not(:disabled),
.action-btn.deploys-btn:hover:not(:disabled),
.action-btn.events-btn:hover:not(:disabled),
.action-btn.logs-btn:hover:not(:disabled) {
  background: var(--border-light);
  color: var(--text-primary);
  border-color: var(--border-medium);
}

/* \u52A0\u8F7D\u72B6\u6001 */
.loading {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 4rem;
  color: var(--text-secondary);
  gap: 1rem;
}

.spinner,
.loading-spinner {
  width: 36px;
  height: 36px;
  border: 2px solid var(--border-light);
  border-top-color: var(--accent-terracotta);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* \u6A21\u6001\u6846 */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(45, 45, 45, 0.4);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  opacity: 0;
  visibility: hidden;
  transition: all 0.2s ease;
}

.modal.show {
  opacity: 1;
  visibility: visible;
}

.modal-content {
  background: var(--bg-surface);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-light);
  width: 90%;
  max-width: 680px;
  max-height: 80vh;
  overflow: hidden;
  transform: scale(0.95);
  transition: all 0.2s ease;
}

.modal.show .modal-content {
  transform: scale(1);
}

.modal-header {
  padding: 1.5rem;
  border-bottom: 1px solid var(--border-light);
}

.modal-title-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.modal-title {
  font-family: var(--font-serif);
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.modal-service-info {
  font-size: 14px;
  color: var(--text-secondary);
  margin-top: 0.5rem;
}

.modal-service-info strong {
  color: var(--text-primary);
  font-weight: 500;
}

.modal-header h2 {
  font-family: var(--font-serif);
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}

.modal-close {
  width: 32px;
  height: 32px;
  border: none;
  background: var(--bg-secondary);
  border-radius: var(--radius-sm);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  color: var(--text-secondary);
}

.modal-close:hover {
  background: var(--border-light);
  color: var(--text-primary);
}

.modal-body {
  padding: 1.5rem;
  overflow-y: auto;
  max-height: calc(80vh - 130px);
}

/* \u73AF\u5883\u53D8\u91CF\u5217\u8868 */
.env-var-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.env-var-item {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  padding: 0.75rem;
  background: var(--bg-paper);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-light);
}

.env-var-key {
  flex: 0 0 150px;
  font-weight: 500;
  font-size: 13px;
  color: var(--text-primary);
  word-break: break-all;
}

.env-var-value {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid var(--border-light);
  border-radius: var(--radius-sm);
  font-size: 13px;
  font-family: var(--font-mono);
  resize: vertical;
  min-height: 36px;
  background: var(--bg-surface);
  color: var(--text-primary);
}

.env-var-btn {
  padding: 6px 10px;
  border: none;
  border-radius: var(--radius-sm);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.env-var-btn.save {
  background: var(--accent-success);
  color: white;
}

.env-var-btn.delete {
  background: var(--accent-danger);
  color: white;
}

/* \u73AF\u5883\u53D8\u91CF\u9879\u589E\u5F3A\u6837\u5F0F */
.env-var-item {
  padding: 1rem;
  background: var(--bg-paper);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-light);
  transition: all 0.2s ease;
}

.env-var-item:hover {
  border-color: var(--border-medium);
  box-shadow: var(--shadow-sm);
}

.env-var-item.editing {
  border-color: var(--accent-dark);
  box-shadow: 0 0 0 3px rgba(45, 45, 45, 0.08);
}

.env-var-grid {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
}

.env-var-key {
  flex: 0 0 160px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  color: var(--accent-terracotta);
  background: #FDF5F3;
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  word-break: break-all;
}

.env-var-value-wrapper {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.env-var-value {
  flex: 1;
  min-width: 0;
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--text-primary);
  padding: 8px 10px;
  background: var(--bg-surface);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease;
  word-break: break-all;
  overflow: hidden;
}

.env-var-value.masked {
  color: var(--text-muted);
  letter-spacing: 2px;
}

.env-var-value:hover {
  border-color: var(--accent-dark);
  background: var(--bg-paper);
}

.visibility-toggle {
  width: 32px;
  height: 32px;
  border: 1px solid var(--border-light);
  background: var(--bg-surface);
  border-radius: var(--radius-sm);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.visibility-toggle:hover {
  background: var(--bg-paper);
  border-color: var(--border-medium);
  color: var(--text-primary);
}

/* \u53EF\u89C1\u72B6\u6001\u7684\u5207\u6362\u6309\u94AE */
.visibility-toggle.visible {
  background: var(--accent-terracotta);
  border-color: var(--accent-terracotta);
  color: white;
}

.visibility-toggle.visible:hover {
  opacity: 0.9;
}

.inline-editor {
  display: none;
  flex: 1;
  min-width: 0;
}

.inline-editor.active {
  display: block;
}

.inline-editor-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--accent-dark);
  border-radius: var(--radius-sm);
  font-family: var(--font-mono);
  font-size: 13px;
  resize: vertical;
  min-height: 38px;
  box-sizing: border-box;
}

.inline-editor-input:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgba(45, 45, 45, 0.08);
}

.inline-editor-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.inline-editor-btn {
  padding: 6px 14px;
  border: none;
  border-radius: var(--radius-sm);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cancel-edit-btn {
  background: var(--bg-secondary);
  color: var(--text-secondary);
}

.cancel-edit-btn:hover {
  background: var(--border-light);
  color: var(--text-primary);
}

.save-edit-btn {
  background: var(--accent-dark);
  color: white;
}

.save-edit-btn:hover {
  opacity: 0.9;
}

.env-var-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.env-var-btn {
  height: 32px;
  padding: 0 12px;
  border: none;
  border-radius: var(--radius-sm);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.env-var-btn.copy-btn {
  background: var(--bg-secondary);
  color: var(--text-secondary);
}

.env-var-btn.copy-btn:hover {
  background: var(--border-light);
  color: var(--text-primary);
}

.env-var-btn.edit-btn {
  background: #FDF8F3;
  color: var(--accent-warning);
}

.env-var-btn.edit-btn:hover {
  background: var(--accent-warning);
  color: white;
}

.env-var-btn.delete-btn {
  background: #FDF5F5;
  color: var(--accent-danger);
}

.env-var-btn.delete-btn:hover {
  background: var(--accent-danger);
  color: white;
}

/* \u4E8B\u4EF6\u65E5\u5FD7 */
.events-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.event-item {
  padding: 1.25rem;
  background: var(--bg-paper);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-light);
  transition: all 0.2s ease;
}

.event-item:hover {
  border-color: var(--border-medium);
  box-shadow: var(--shadow-sm);
}

.event-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.event-type {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.event-type-badge {
  padding: 4px 10px;
  border-radius: var(--radius-sm);
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.event-type-deploy {
  background: var(--bg-secondary);
  color: var(--text-primary);
}

.event-type-build {
  background: #FDF8F3;
  color: var(--accent-warning);
}

.event-type-error {
  background: #FDF5F5;
  color: var(--accent-danger);
}

.event-status {
  padding: 4px 10px;
  border-radius: var(--radius-sm);
  font-size: 11px;
  font-weight: 500;
}

.event-status-started {
  background: var(--bg-secondary);
  color: var(--text-primary);
}

.event-status-succeeded {
  background: #F5FAF5;
  color: var(--accent-success);
}

.event-status-failed {
  background: #FDF5F5;
  color: var(--accent-danger);
}

.event-time {
  font-size: 12px;
  color: var(--text-secondary);
  white-space: nowrap;
}

.event-details {
  font-size: 12px;
  color: var(--text-secondary);
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

/* \u90E8\u7F72\u5386\u53F2\u5217\u8868 */
.deploys-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.deploy-item {
  padding: 1.25rem;
  background: var(--bg-paper);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-light);
  transition: all 0.2s ease;
}

.deploy-item:hover {
  border-color: var(--border-medium);
  box-shadow: var(--shadow-sm);
}

.deploy-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.deploy-info {
  flex: 1;
  min-width: 0;
}

.deploy-id {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.25rem;
}

.deploy-id .deploy-label {
  font-size: 12px;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.deploy-id code {
  font-size: 12px;
  background: var(--bg-secondary);
  padding: 2px 6px;
  border-radius: 4px;
  color: var(--text-primary);
  word-break: break-all;
}

.deploy-commit {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  font-size: 13px;
  flex-wrap: wrap;
}

.deploy-commit code {
  font-size: 11px;
  background: #FDF5F3;
  color: var(--accent-terracotta);
  padding: 2px 6px;
  border-radius: 4px;
}

.deploy-commit .commit-message {
  color: var(--text-primary);
  word-break: break-word;
}

.deploy-status {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}

.deploy-status-live {
  background: #F5FAF5;
  color: var(--accent-success);
}

.deploy-status-succeeded {
  background: #F5FAF5;
  color: var(--accent-success);
}

.deploy-status-failed {
  background: #FDF5F5;
  color: var(--accent-danger);
}

.deploy-status-canceled {
  background: #FDF8F3;
  color: var(--accent-warning);
}

.deploy-status-building {
  background: var(--bg-secondary);
  color: var(--text-primary);
}

.deploy-status-deactivated {
  background: var(--bg-secondary);
  color: var(--text-secondary);
}

.deploy-status-pending {
  background: var(--bg-secondary);
  color: var(--text-secondary);
}

.live-indicator {
  width: 8px;
  height: 8px;
  background: var(--accent-success);
  border-radius: 50%;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.deploy-meta {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 0.75rem;
}

.deploy-time {
  display: flex;
  align-items: center;
  gap: 4px;
}

.deploy-duration {
  color: var(--text-muted);
}

.deploy-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.deploy-action-btn {
  padding: 6px 12px;
  border: none;
  border-radius: var(--radius-sm);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  transition: all 0.2s ease;
}

.cancel-deploy-btn {
  background: #FDF5F5;
  color: var(--accent-danger);
  border: 1px solid var(--accent-danger);
}

.cancel-deploy-btn:hover {
  background: var(--accent-danger);
  color: white;
}

.rollback-deploy-btn {
  background: var(--bg-secondary);
  color: var(--text-primary);
  border: 1px solid var(--border-medium);
}

.rollback-deploy-btn:hover {
  background: var(--accent-dark);
  color: white;
  border-color: var(--accent-dark);
}

.current-live-badge {
  padding: 6px 12px;
  background: #F5FAF5;
  color: var(--accent-success);
  border-radius: var(--radius-sm);
  font-size: 12px;
  font-weight: 600;
}

/* \u65E5\u5FD7\u6837\u5F0F */
.logs-toolbar {
  padding: 0.75rem 1.5rem;
  background: var(--bg-paper);
  border-bottom: 1px solid var(--border-light);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.logs-filters {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.filter-label {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.filter-select {
  padding: 6px 28px 6px 10px;
  border: 1px solid var(--border-light);
  border-radius: var(--radius-sm);
  font-size: 13px;
  background: var(--bg-surface);
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236B6B6B' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px center;
  min-width: 80px;
  transition: all 0.2s ease;
}

.filter-select:hover {
  border-color: var(--border-medium);
  background-color: var(--bg-paper);
}

.filter-select:focus {
  outline: none;
  border-color: var(--accent-dark);
  box-shadow: 0 0 0 3px rgba(45, 45, 45, 0.08);
}

.refresh-btn {
  width: 36px;
  height: 36px;
  border: 1px solid var(--border-light);
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.refresh-btn:hover {
  background: var(--bg-paper);
  border-color: var(--accent-dark);
  color: var(--text-primary);
}

.refresh-btn:active {
  transform: scale(0.95);
}

.logs-filters select {
  padding: 8px 12px;
  border: 1px solid var(--border-light);
  border-radius: var(--radius-sm);
  font-size: 13px;
  background: var(--bg-surface);
  cursor: pointer;
}

.logs-filters select:focus {
  outline: none;
  border-color: var(--accent-dark);
}

.logs-body {
  padding: 0 !important;
  max-height: calc(80vh - 180px);
}

.logs-container {
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1.6;
  background: #1e1e1e;
  color: #d4d4d4;
  padding: 1rem;
  overflow-x: auto;
  overflow-y: auto;
  max-height: calc(80vh - 180px);
}

.log-entry {
  padding: 4px 8px;
  border-radius: 4px;
  margin-bottom: 2px;
  white-space: pre-wrap;
  word-break: break-all;
}

.log-entry:hover {
  background: rgba(255, 255, 255, 0.05);
}

.log-timestamp {
  color: #6a9955;
  margin-right: 8px;
}

.log-level {
  font-weight: 600;
  margin-right: 8px;
  padding: 1px 6px;
  border-radius: 3px;
  font-size: 11px;
}

.log-level-error {
  background: #f44336;
  color: white;
}

.log-level-warn {
  background: #ff9800;
  color: white;
}

.log-level-info {
  background: #2196f3;
  color: white;
}

.log-level-debug {
  background: #9e9e9e;
  color: white;
}

.log-message {
  color: #d4d4d4;
}

/* \u5B9E\u4F8B\u6837\u5F0F */
.instances-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.instance-item {
  padding: 1rem;
  background: var(--bg-paper);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-light);
}

.instance-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.instance-id {
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--text-primary);
}

.instance-status {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.instance-status-running {
  background: #F5FAF5;
  color: var(--accent-success);
}

.instance-status-starting {
  background: var(--bg-secondary);
  color: var(--text-primary);
}

.instance-status-stopped {
  background: var(--bg-secondary);
  color: var(--text-secondary);
}

.instance-meta {
  display: flex;
  gap: 1.5rem;
  font-size: 12px;
  color: var(--text-secondary);
}

.scale-section {
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 2px dashed var(--border-light);
}

.scale-section h3 {
  font-family: var(--font-serif);
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 1rem;
}

.scale-controls {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.scale-btn {
  width: 36px;
  height: 36px;
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  font-size: 18px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.scale-btn:hover {
  border-color: var(--accent-dark);
  color: var(--text-primary);
}

.scale-input {
  width: 60px;
  height: 36px;
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-sm);
  text-align: center;
  font-size: 16px;
  font-weight: 500;
}

.scale-input:focus {
  outline: none;
  border-color: var(--accent-dark);
}

/* \u9875\u811A */
.footer {
  text-align: center;
  padding: 2.5rem 2rem;
  color: var(--text-secondary);
  font-size: 13px;
  border-top: 1px solid var(--border-light);
  background: var(--bg-surface);
}

.footer a {
  color: var(--accent-terracotta);
  text-decoration: none;
  font-weight: 500;
}

/* \u54CD\u5E94\u5F0F - \u4E2D\u7B49\u5C4F\u5E55 */
@media (max-width: 1200px) {
  .services-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* \u54CD\u5E94\u5F0F - \u5C0F\u5C4F\u5E55 */
@media (max-width: 768px) {
  .services-grid {
    grid-template-columns: 1fr;
  }

  .notification {
    top: 10px;
    right: 10px;
    left: 10px;
    padding: 0.875rem 1rem;
  }

  .empty-state {
    padding: 2rem 1rem;
  }

  .empty-state-icon {
    width: 60px;
    height: 60px;
  }

  .empty-state h3 {
    font-size: 16px;
  }

  .empty-state p {
    font-size: 13px;
  }


  /* \u5934\u90E8 */
  .header-container {
    padding: 0 1rem;
  }

  .logo h1 {
    font-size: 16px;
  }

  .logo-icon {
    width: 32px;
    height: 32px;
  }

  .logo-icon svg {
    width: 18px;
    height: 18px;
  }

  .header-actions {
    gap: 0.5rem;
  }

  .header-link,
  .logout-btn {
    height: 32px;
    padding: 0 10px;
    font-size: 12px;
  }

  .header-link svg,
  .logout-btn svg {
    width: 14px;
    height: 14px;
  }

  /* \u7EDF\u8BA1\u680F */
  .stats-bar {
    flex-direction: row;
    align-items: center;
    padding: 1rem;
    gap: 1rem;
  }

  .stats-content {
    flex-direction: row;
    gap: 1rem;
    justify-content: flex-start;
    flex: 1;
    min-width: 0;
  }

  .keepalive-panel { padding: 1rem; }
  .keepalive-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .keepalive-header { align-items: flex-start; }
  .keepalive-detail-item { align-items: flex-start; flex-direction: column; gap: 0.25rem; }
  .keepalive-detail-item em { text-align: left; overflow-wrap: anywhere; }
  .keepalive-controls { grid-template-columns: 1fr; }
  .keepalive-schedule-form { align-items: stretch; }
  .keepalive-scope-note { align-items: flex-start; flex-direction: column; gap: 0.15rem; }
  .keepalive-schedule-field { min-width: 0; flex: 1 1 100%; }
  .keepalive-schedule-form .keepalive-action-btn,
  .keepalive-schedule-form .keepalive-schedule-cancel { width: 100%; }
  .keepalive-missed-item { align-items: flex-start; flex-direction: column; gap: 0.2rem; }
  .keepalive-missed-item span { text-align: left; }

  .stat-item {
    padding: 0.5rem;
    min-width: auto;
  }

  .stat-icon {
    width: 36px;
    height: 36px;
  }

  .stat-icon svg {
    width: 18px;
    height: 18px;
  }

  .stat-info h3 {
    font-size: 18px;
  }

  .stat-info p {
    font-size: 11px;
  }

  .add-account-btn {
    padding: 8px 14px;
    font-size: 13px;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .filters {
    width: 100%;
    flex-wrap: nowrap;
  }

  .filter-box {
    width: 120px;
    flex-shrink: 0;
  }

  .search-box,
  .filters .search-box {
    flex: 1;
    width: auto;
    min-width: 0;
  }

  .search-input {
    font-size: 16px;
  }

  .account-filter-select {
    padding: 10px 38px 10px 14px;
    font-size: 14px;
  }

  .search-input {
    padding: 10px 14px 10px 14px;
    font-size: 14px;
  }

  /* \u670D\u52A1\u7F51\u683C */
  .services-grid {
    gap: 1rem;
    padding: 0 0.5rem;
  }

  .service-card {
    border-radius: var(--radius-md);
  }

  .service-card-header {
    padding: 1rem;
  }

  .service-name {
    font-size: 15px;
  }

  .service-badges {
    flex-wrap: wrap;
  }

  .service-type, .account-badge {
    font-size: 10px;
    padding: 3px 6px;
  }

  .service-meta {
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .meta-item {
    font-size: 11px;
  }

  .service-card-body {
    padding: 1rem;
  }

  .service-info-grid {
    gap: 0.5rem;
  }

  /* \u670D\u52A1\u64CD\u4F5C\u6309\u94AE */
  .service-actions {
    grid-template-columns: repeat(4, 1fr);
    gap: 0.375rem;
  }

  .action-btn {
    padding: 8px 6px;
    font-size: 11px;
    border-radius: 6px;
  }

  .action-btn svg {
    width: 14px;
    height: 14px;
  }

  /* \u6A21\u6001\u6846 */
  .modal-content {
    width: 95%;
    max-width: none;
    max-height: 90vh;
    margin: 0.5rem;
    border-radius: 16px;
  }

  .modal-content.modal-large {
    max-width: none;
    max-height: 90vh;
  }

  .modal-header {
    padding: 1rem;
  }

  .modal-title {
    font-size: 18px;
  }

  .modal-close {
    width: 32px;
    height: 32px;
    font-size: 20px;
  }

  .modal-body {
    padding: 1rem;
  }

  /* \u73AF\u5883\u53D8\u91CF */
  .env-var-list {
    gap: 0.75rem;
  }

  .env-var-item {
    padding: 0.75rem;
  }

  .env-var-grid {
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .env-var-key {
    flex: 0 0 100%;
    font-size: 12px;
  }

  .env-var-value-wrapper {
    flex: 1;
    min-width: 0;
  }

  .env-var-value {
    font-size: 12px;
  }

  .env-var-actions {
    flex-shrink: 0;
  }

  .env-var-btn {
    height: 28px;
    padding: 0 8px;
    font-size: 11px;
  }

  .add-env-var-section h3 {
    font-size: 14px !important;
  }

  .add-env-var-inputs {
    flex-direction: column;
  }

  .add-env-var-field {
    flex: 1;
  }

  .add-env-var-actions {
    flex-direction: column;
  }

  .add-env-var-actions .form-btn {
    width: 100%;
    justify-content: center;
  }

  .add-env-btn {
    padding: 6px 10px;
    font-size: 12px;
  }

  /* \u65E5\u5FD7\u5DE5\u5177\u680F */
  .logs-toolbar {
    gap: 0.75rem;
    padding: 0.75rem 1rem;
  }

  .logs-filters {
    gap: 0.75rem;
  }

  .filter-label {
    font-size: 10px;
  }

  .filter-select {
    font-size: 12px;
    padding: 6px 24px 6px 8px;
    min-width: 70px;
  }

  .refresh-btn {
    width: 36px;
    height: 36px;
  }

  /* \u65E5\u5FD7\u5BB9\u5668 */
  .logs-container {
    font-size: 11px;
    padding: 0.75rem;
  }

  .log-entry {
    padding: 3px 6px;
    font-size: 11px;
  }

  .log-timestamp {
    font-size: 10px;
  }

  /* \u90E8\u7F72\u5386\u53F2 */
  .deploy-item {
    padding: 0.75rem;
  }

  .deploy-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .deploy-status {
    font-size: 11px;
  }

  .deploy-info {
    flex-direction: column;
    gap: 0.25rem;
  }

  /* \u4E8B\u4EF6\u65E5\u5FD7 */
  .event-item {
    padding: 0.75rem;
  }

  .event-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.375rem;
  }

  /* \u5B9E\u4F8B\u7BA1\u7406 */
  .instance-item {
    padding: 0.75rem;
  }

  .scale-controls {
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  /* \u4E3B\u5185\u5BB9\u533A */
  .main-content {
    padding: 1rem 0.5rem;
  }

  .container {
    padding: 0;
  }

  /* \u9875\u811A */
  .footer {
    padding: 1rem;
    font-size: 12px;
  }
}

/* \u8D85\u5C0F\u5C4F\u5E55 - 390px (iPhone 12) \u4EE5\u4E0B */
@media (max-width: 390px) {
  .header-container {
    padding: 0 0.75rem;
  }

  .logo h1 {
    font-size: 14px;
  }

  .header-link,
  .logout-btn {
    padding: 0 8px;
    font-size: 11px;
  }

  .service-actions {
    grid-template-columns: repeat(2, 1fr);
  }
}
`;
  }
});

// src/views/sharedScript.js
var modernStyles = `
:root {
  --bg-paper: #f7f8fa; --bg-surface: #ffffff; --bg-secondary: #f0f2f4; --bg-warm: #f7f8fa;
  --text-primary: #202629; --text-secondary: #586369; --text-muted: #6c787f;
  --accent-dark: #15715c; --accent-terracotta: #15715c; --accent-success: #187346;
  --accent-warning: #9c620a; --accent-danger: #c23548; --border-light: #e2e7e8; --border-medium: #c7d0d3;
  --font-serif: var(--font-sans); --radius-sm: 6px; --radius-md: 8px; --radius-lg: 8px;
  --shadow-sm: 0 1px 2px #20262908; --shadow-md: 0 4px 16px #2026290a; --shadow-lg: 0 16px 48px #20262914;
}
*, *::before, *::after { letter-spacing: 0 !important; }
body { font-size: 14px; line-height: 1.55; }
button, input, select, textarea { font-family: var(--font-sans); }
button, .header-link, .service-url, .add-account-btn {
  touch-action: manipulation;
  transition: transform 430ms cubic-bezier(.22,1.7,.36,1), background-color 160ms ease, border-color 160ms ease, box-shadow 160ms ease !important;
  transform-origin: center; -webkit-tap-highlight-color: transparent;
}
button:not(:disabled):active, a.header-link:active, a.service-url:active, a.add-account-btn:active {
  transform: scale(.95) translateY(1px) !important; transition-duration: 80ms !important;
}
button:disabled { cursor: not-allowed; }
button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible {
  outline: 3px solid #189c8280 !important; outline-offset: 3px;
}
button svg, a svg { flex-shrink: 0; }
.header { height: 68px; background: #ffffff; backdrop-filter: none; }
.header-container, .container { max-width: 1440px; padding-left: 40px; padding-right: 40px; }
.container { padding-top: 28px; padding-bottom: 40px; }
.logo h1 { font-size: 19px; font-weight: 700; }
.logo-icon { background: #15715c; border-radius: 8px; }
.header-link, .logout-btn { background: transparent; border: 1px solid transparent; min-height: 36px; }
.header-link { color: #15715c; background: #edf7f3; }
.page-heading { display: flex; align-items: end; justify-content: space-between; margin-bottom: 20px; gap: 16px; }
.page-heading h2 { font-size: 24px; font-weight: 650; }
.page-heading p { color: var(--text-muted); font-size: 12px; margin-top: 4px; }
.page-heading > span { color: var(--accent-dark); font-size: 12px; border-left: 2px solid var(--accent-dark); padding-left: 10px; }
.stats-bar { border: 0; border-radius: 0; background: transparent; padding: 0 0 20px; margin-bottom: 0; gap: 20px; }
.stats-content { gap: 28px; flex: 0 1 auto; }
.stat-item { gap: 10px; }
.stat-icon { width: 36px; height: 36px; border-radius: 6px; color: #15715c; background: #e7f1ed; }
.stat-item:nth-child(2) .stat-icon { color: #306aab; background: #eaf1fa; }
.stat-item:nth-child(3) .stat-icon { color: #88600c; background: #faf3df; }
.stat-info h3 { font-size: 22px; line-height: 1.1; font-variant-numeric: tabular-nums; }
.stat-info p { font-size: 11px; margin-top: 4px; }
.filters { margin-left: auto; gap: 8px; }
.filters input, .filters select { min-height: 36px; padding-top: 7px; padding-bottom: 7px; font-size: 12px; }
.keepalive-panel, .keepalive-panel.warning, .keepalive-panel.danger {
  padding: 24px 0; border: 0; border-top: 1px solid var(--border-medium); border-bottom: 1px solid var(--border-medium);
  border-radius: 0; margin-bottom: 28px; background: transparent;
}
.keepalive-title-wrap h2 { font-size: 16px; font-weight: 650; }
.keepalive-title-wrap p { font-size: 11px; }
.keepalive-status { border-radius: 4px; background: #eaf6ee; }
.keepalive-status.warning { background: #fff1d7; }
.keepalive-status.danger { background: #fdecef; }
.keepalive-metrics { gap: 0; margin-top: 24px; }
.keepalive-metrics > div { background: transparent; border: 0; border-left: 1px solid var(--border-light); border-radius: 0; padding: 0 20px; }
.keepalive-metrics > div:first-child { border-left: 0; padding-left: 0; }
.keepalive-metrics strong { font-size: 28px; line-height: 1.2; font-weight: 650; font-variant-numeric: tabular-nums; }
.keepalive-metrics > div:nth-child(2) strong { color: #306aab; }
.keepalive-metrics > div:nth-child(3) strong { color: var(--accent-success); }
.keepalive-metrics > div:nth-child(4) strong { color: var(--accent-danger); }
.keepalive-history-metrics { padding-top: 18px; margin-top: 18px; border-top: 1px solid var(--border-light); }
.keepalive-history-metrics strong { font-size: 20px; color: var(--text-primary) !important; }
.keepalive-history-metrics strong.warning { color: var(--accent-warning) !important; }
.keepalive-history-metrics strong.danger { color: var(--accent-danger) !important; }
.keepalive-workspace { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(300px, 1fr); gap: 32px; margin-top: 24px; }
.keepalive-targets { min-width: 0; }
.keepalive-highlight { margin: 0 0 16px; padding: 10px 12px; border-radius: 4px; background: #eaf6ee; }
.keepalive-highlight.unconfirmed { background: #fff3df; }
.keepalive-highlight-icon { background: #187346; color: white; flex-shrink: 0; }
.keepalive-highlight.unconfirmed .keepalive-highlight-icon { background: #9c620a; }
.keepalive-highlight span { font-size: 11px; }
.keepalive-details { margin: 0; }
.keepalive-section-label { display: flex; justify-content: space-between; align-items: center; color: var(--text-secondary); margin-bottom: 8px; font-size: 12px; font-weight: 600; }
.keepalive-section-label span { font-weight: 400; color: var(--text-muted); }
.keepalive-detail-item { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 10px; margin: 0; padding: 12px 0; border-radius: 0; border-top: 1px solid var(--border-light); background: transparent; }
.keepalive-detail-copy { min-width: 0; }
.keepalive-detail-item b { display: block; font-size: 13px; overflow-wrap: anywhere; }
.keepalive-detail-item em { display: block; text-align: left; margin-top: 3px; overflow-wrap: anywhere; }
.keepalive-detail-item.success em { color: var(--accent-success); }
.target-retry-note { display: block; margin-top: 3px; font-size: 11px; color: var(--text-muted); overflow-wrap: anywhere; }
.target-retry-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 34px; min-width: 110px; padding: 6px 10px; border: 1px solid var(--border-medium); border-radius: 6px; background: white; color: var(--text-primary); font-size: 12px; font-weight: 550; white-space: nowrap; }
.target-retry-btn { cursor: pointer; }
.target-retry-btn:hover { border-color: #15715c; background: #edf7f3; color: #15715c; }
.target-retry-history { margin-top: 16px; border-top: 1px solid var(--border-light); padding-top: 12px; }
.target-retry-history summary { cursor: pointer; color: var(--text-secondary); font-size: 12px; }
.target-retry-history p { font-size: 11px; color: var(--text-secondary); padding-top: 6px; overflow-wrap: anywhere; }
.target-retry-btn:disabled { opacity: .65; }
.target-retry-btn[aria-busy="true"] svg { animation: spin 1s linear infinite; }
.keepalive-controls { display: flex; flex-direction: column; align-items: stretch; justify-content: flex-start; gap: 16px; margin: 0; padding: 0 0 0 28px; border-top: 0; border-left: 1px solid var(--border-light); }
.keepalive-schedule-form { gap: 10px; }
.keepalive-scope-note { flex-direction: column; align-items: start; gap: 4px; margin-bottom: 6px; }
.keepalive-scope-note b { font-size: 14px; color: var(--text-primary); }
.keepalive-schedule-field { flex: 1; min-width: 140px; }
.keepalive-schedule-field select { min-height: 38px; }
.keepalive-action-btn { min-height: 38px; gap: 6px; font-size: 12px; }
#keepaliveRunBtn { align-self: start; color: #15715c; background: #edf7f3; border-color: #bcd9ce; }
#keepaliveRunBtn:hover { background: #deefe7; }
.keepalive-missed { margin-top: 24px; padding-top: 16px; }
.keepalive-missed-empty { color: var(--text-muted); }
.service-section-title { margin-bottom: 14px; font-size: 16px; font-weight: 650; }
.services-grid { gap: 16px; grid-template-columns: repeat(3, minmax(0, 1fr)); }
.service-card { border-radius: 8px; box-shadow: var(--shadow-sm); }
.service-card:hover { transform: none; box-shadow: var(--shadow-md); }
.service-card-header, .account-card .service-card-header { padding: 16px; background: white; }
.service-card-body { padding: 16px; }
.service-header-top { flex-wrap: wrap; gap: 8px; }
.service-name { font-size: 15px; }
.service-badges { flex-wrap: wrap; min-width: 0; }
.service-type, .account-badge, .account-type-badge { border-radius: 4px; padding: 3px 6px; font-size: 10px; }
.account-badge { background: #edf4f2; color: #366b5c; overflow-wrap: anywhere; }
.service-account-email { display: flex; align-items: flex-start; gap: 7px; margin-top: 10px; color: var(--text-secondary); font-size: 12px; }
.service-account-email svg { flex: 0 0 14px; margin-top: 2px; }
.service-account-email span { min-width: 0; overflow-wrap: anywhere; user-select: text; }
.service-status { border-radius: 4px; padding: 4px 8px; font-size: 11px; }
.service-info-grid, .account-info-grid { padding: 12px 0; background: transparent; border: 0; border-top: 1px solid var(--border-light); border-bottom: 1px solid var(--border-light); border-radius: 0; gap: 10px; margin-bottom: 12px; }
.info-value, .account-info-value, .account-owner-badge { overflow-wrap: anywhere; min-width: 0; }
.account-owner-badge { border: 0; border-radius: 0; padding: 0; background: transparent; font-size: 12px; }
.account-info-value.id-value, .api-key-preview { background: transparent; padding: 0; }
.service-actions { gap: 6px; }
.action-btn { min-height: 34px; border-radius: 6px; font-size: 11px; }
.action-btn:not(.danger):not(.primary):not(.deploy-btn), .account-card .action-btn.secondary { background: #f7f9fa; color: #46575e; border: 1px solid #dfe5e7; box-shadow: none; }
.action-btn.danger, .action-btn.suspend-btn { background: #fff4f5; color: #b62d42; border: 1px solid #f0d0d5; }
.action-btn.deploy-btn, .action-btn.primary { background: #15715c; color: white; }
.modal-content { border-radius: 8px; border: 1px solid var(--border-light); box-shadow: var(--shadow-lg); }
.modal-header { background: #f7f9fa; }
.modal-title { font-size: 18px; }
.modal-close { min-width: 32px; min-height: 32px; }
.footer { border-top: 1px solid var(--border-light); background: transparent; font-size: 11px; color: var(--text-muted); }
.login-container { padding: 36px; border-radius: 8px; box-shadow: var(--shadow-md); }
.login-container:hover { transform: none; box-shadow: var(--shadow-md); }
.login-container h1 { font-size: 24px; }
.login-container input { border-radius: 6px; }
.login-container button { background: #15715c; border-radius: 6px; }
.notification { max-width: min(420px, calc(100vw - 32px)); border-radius: 6px; }
@media (max-width: 1100px) {
  .services-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .filters { margin-left: 0; }
  .keepalive-workspace { gap: 24px; grid-template-columns: minmax(0, 1.3fr) minmax(280px, 1fr); }
  .keepalive-controls { padding-left: 20px; }
}
@media (max-width: 760px) {
  .header { height: 60px; } .header-container { padding: 0 16px; }
  .logo { gap: 8px; } .logo h1 { font-size: 15px; } .logo-icon { width: 30px; height: 30px; }
  .header-link, .logout-btn { padding: 0 8px; font-size: 11px; } .header-actions { gap: 2px; }
  .main-content { padding: 0; } .container { padding: 22px 16px 32px; }
  .page-heading { align-items: start; } .page-heading h2 { font-size: 21px; } .page-heading > span { display: none; }
  .stats-bar { flex-direction: column; align-items: stretch; gap: 18px; padding-bottom: 18px; }
  .stats-content { justify-content: space-between; gap: 8px; } .stat-item { gap: 7px; }
  .stat-icon { width: 30px; height: 30px; } .stat-icon svg { width: 18px; height: 18px; }
  .stat-info h3 { font-size: 20px; } .filters { width: 100%; gap: 8px; flex-wrap: wrap; }
  .cache-info-wrapper { width: 100%; justify-content: space-between; } .filter-box { width: 130px; }
  .filters .search-box { flex: 1; width: auto; min-width: 100px; }
  .keepalive-panel { padding: 20px 0 !important; }
  .keepalive-header { flex-wrap: wrap; gap: 12px; } .keepalive-header-actions { margin-left: 20px; }
  .keepalive-metrics { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .keepalive-metrics > div { padding: 0 8px; } .keepalive-metrics strong { font-size: 24px; }
  .keepalive-metrics span { font-size: 10px; } .keepalive-history-metrics strong { font-size: 19px; }
  .keepalive-workspace { grid-template-columns: minmax(0, 1fr); gap: 22px; }
  .keepalive-controls { padding: 20px 0 0; border-left: 0; border-top: 1px solid var(--border-light); }
  .keepalive-schedule-field { flex: 1; min-width: 120px; }
  .keepalive-schedule-form .keepalive-action-btn { width: auto; }
  .keepalive-scope-note { flex-basis: 100%; } #keepaliveRunBtn { width: 100%; }
  .keepalive-missed-title { flex-wrap: wrap; gap: 4px; }
  .services-grid { grid-template-columns: minmax(0, 1fr); }
  .service-actions { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .modal-content { width: calc(100% - 24px); max-height: calc(100dvh - 32px); }
  .login-container { padding: 28px 24px; }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
  html button, html a.header-link, html a.service-url, html a.add-account-btn { transition: none !important; }
  html button:not(:disabled):active, html a.header-link:active, html a.service-url:active, html a.add-account-btn:active { transform: none !important; }
}
`;
modernStyles += `
:root {
  --bg-paper: #fafafa; --bg-warm: #fafafa; --bg-secondary: #f4f4f5;
  --text-primary: #18181b; --text-secondary: #52525b; --text-muted: #71717a;
  --accent-dark: #18181b; --accent-terracotta: #18181b;
  --border-light: #e4e4e7; --border-medium: #d4d4d8;
}
body { background: #fafafa; }
.header { background: #fff; border-color: #e4e4e7; }
.logo-icon, .login-container button { background: #18181b; }
.header-link { background: #f4f4f5; color: #27272a; }
.header-link:hover { background: #e4e4e7; color: #18181b; }
.page-heading > span { color: #71717a; border-color: #d4d4d8; }
.page-heading h2 { font-size: 24px; }
.keepalive-panel { background: transparent; }
.keepalive-title-wrap h2 { font-size: 17px; }
.keepalive-pulse { background: #18181b; box-shadow: none; animation: none; }
.keepalive-metrics { margin-top: 22px; }
.keepalive-metrics strong { font-size: 26px; }
.keepalive-history-metrics strong { font-size: 18px; }
.keepalive-workspace { display: flex; flex-direction: column; gap: 0; margin-top: 24px; }
.keepalive-controls { display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: center; gap: 20px; border: 0; border-top: 1px solid var(--border-light); border-bottom: 1px solid var(--border-light); padding: 18px 0; }
.keepalive-schedule-form { display: grid; grid-template-columns: minmax(180px,1fr) minmax(150px,220px) auto; gap: 8px 12px; align-items: center; }
.keepalive-scope-note { margin: 0; gap: 3px; }
.keepalive-scope-note span { font-size: 11px; }
.keepalive-schedule-field { min-width: 0; }
.keepalive-schedule-field label { font-size: 11px; margin-bottom: 4px; }
.keepalive-schedule-field select { background: white; border-color: #d4d4d8; }
.keepalive-schedule-note { grid-column: 1 / -1; margin: 0; font-size: 11px; }
.keepalive-schedule-note[hidden] { display: none !important; }
.keepalive-action-btn { border-radius: 999px; background: #18181b; border-color: #18181b; color: white; padding: 9px 16px; }
.keepalive-action-btn:hover { background: #303036; }
#keepaliveScheduleBtn { align-self: end; }
#keepaliveRunBtn { align-self: center; color: white; background: #18181b; border-color: #18181b; }
#keepaliveRunBtn:hover { background: #303036; }
.keepalive-list-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 20px 0 12px; }
.keepalive-list-header h3 { font-size: 14px; font-weight: 650; }
.keepalive-tabs { display: flex; flex-wrap: wrap; gap: 4px; }
.keepalive-tabs button { display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 6px 12px; border-radius: 999px; border: 1px solid transparent; color: #71717a; background: transparent; cursor: pointer; font-size: 12px; }
.keepalive-tabs button[aria-pressed="true"] { color: white; background: #18181b; box-shadow: 0 2px 3px #18181b1a; }
.keepalive-tabs button span { font-variant-numeric: tabular-nums; opacity: .7; font-size: 11px; }
.keepalive-details { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); column-gap: 28px; }
.keepalive-detail-item { padding: 16px 0; gap: 16px; min-width: 0; align-items: start; }
.keepalive-detail-item.muted { color: var(--text-muted); }
.target-title { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; margin-bottom: 6px; }
.target-title b { font-size: 13px; }
.target-actions { display: flex; align-items: end; flex-direction: column; gap: 9px; }
.target-retry-note { line-height: 1.5; }
.target-retry-btn { min-width: 104px; min-height: 32px; padding: 6px 12px; font-size: 11px; border-radius: 999px; background: #fff; color: #27272a; border: 1px solid #dedee3; box-shadow: 0 1px 2px #00000007; }
.target-retry-btn:hover { color: #18181b; background: #f4f4f5; border-color: #a1a1aa; }
.morph-badge, .keepalive-status.morph-badge { display: inline-flex; align-items: center; gap: 7px; max-width: 100%; padding: 5px 11px; border-radius: 999px; background: #18181b; color: #fafafa; font-size: 11px; font-weight: 550; line-height: 1.3; box-shadow: inset 0 1px 0 #ffffff17, 0 2px 3px #00000016; overflow-wrap: anywhere; transition: box-shadow .3s, transform .4s cubic-bezier(.22,1.6,.36,1); }
.morph-badge i { display: block; width: 6px; height: 6px; flex: 0 0 6px; border-radius: 50%; background: #a1a1aa; }
.morph-badge.success i { background: #34d399; box-shadow: 0 0 8px #34d39966; }
.morph-badge.warning i { background: #fbbf24; box-shadow: 0 0 8px #fbbf244d; }
.morph-badge.danger i { background: #fb7185; box-shadow: 0 0 8px #fb71854d; }
.morph-badge.loading i { width: 10px; height: 10px; flex-basis: 10px; border: 1.5px solid #ffffff55; border-top-color: #93c5fd; background: transparent; animation: spin .8s linear infinite; }
.morph-badge:hover { transform: scale(1.035); }
.auto-keepalive-control { display: inline-flex; align-items: center; gap: 8px; flex-shrink: 0; min-height: 26px; color: #71717a; font-size: 11px; }
.auto-keepalive-switch { position: relative; display: inline-block; width: 38px; height: 22px; flex: 0 0 38px; padding: 2px; border: 1px solid #d4d4d8; border-radius: 999px; background: #e4e4e7; cursor: pointer; }
.auto-keepalive-switch span { display: block; width: 16px; height: 16px; border-radius: 50%; background: white; box-shadow: 0 1px 3px #00000025; transform: translateX(0); transition: transform 350ms cubic-bezier(.22,1.5,.36,1); }
.auto-keepalive-switch[aria-checked="true"] { background: #18181b; border-color: #18181b; }
.auto-keepalive-switch[aria-checked="true"] span { transform: translateX(16px); }
.auto-keepalive-switch[aria-busy="true"] { opacity: .5; }
.service-keepalive-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 0; border-top: 1px solid var(--border-light); }
.service-keepalive-label { font-size: 12px; color: #52525b; }
.service-keepalive-label small { display: block; color: #71717a; font-size: 10px; }
.service-keepalive-row .auto-keepalive-control > span { font-size: 0; }
.service-keepalive-row .auto-keepalive-control > span::after { content: '已开启'; font-size: 11px; }
.service-keepalive-row .auto-keepalive-control:has([aria-checked="false"]) > span::after { content: '已关闭'; }
.service-keepalive-row .auto-keepalive-control:has([aria-busy="true"]) > span::after { content: '保存中'; }
.service-info-grid { margin-top: 0; }
.action-btn.deploy-btn, .action-btn.primary { background: #18181b; border-color: #18181b; }
.action-btn:not(.danger):not(.primary):not(.deploy-btn), .account-card .action-btn.secondary { background: #fafafa; color: #52525b; border-color: #e4e4e7; }
.action-btn:not(.danger):not(.primary):not(.deploy-btn):enabled:focus-visible,
.account-card .action-btn.secondary:enabled:focus-visible { background: #f4f4f5; color: #18181b; border-color: #a1a1aa; }
@media (hover: hover) and (pointer: fine) {
  .action-btn:not(.danger):not(.primary):not(.deploy-btn):enabled:hover,
  .account-card .action-btn.secondary:enabled:hover { background: #f4f4f5; color: #18181b; border-color: #a1a1aa; }
  .action-btn:enabled:hover { transform: translateY(-2px); box-shadow: 0 3px 7px #18181b18; }
}
@media (prefers-reduced-motion: reduce) {
  .action-btn:enabled:hover { transform: none; }
}
.account-badge { color: #52525b; background: #f4f4f5; }
.service-name { min-width: 0; max-width: 100%; overflow-wrap: anywhere; white-space: normal; }
.service-badges { max-width: 100%; }
.account-badge { min-width: 0; max-width: 100%; white-space: normal; }
.service-status { border-radius: 999px; }
.service-url { background: #f4f4f5; color: #3f3f46; }
.keepalive-missed { margin-top: 20px; padding-top: 16px; }
button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible { outline-color: #60a5fa !important; }
@media(max-width:1100px) {
  .keepalive-controls { grid-template-columns: minmax(0,1fr); gap: 12px; }
  #keepaliveRunBtn { justify-self: start; }
  .keepalive-details { grid-template-columns: minmax(0,1fr); }
  .target-actions { flex-direction: row; align-items: center; gap: 18px; }
}
@media(max-width:760px) {
  .keepalive-controls { padding: 16px 0; }
  .keepalive-schedule-form { grid-template-columns: minmax(0,1fr) auto; }
  .keepalive-scope-note { grid-column: 1 / -1; margin-bottom: 4px; }
  #keepaliveRunBtn { width: auto; }
  .keepalive-list-header { flex-wrap: wrap; }
  .keepalive-tabs { width: 100%; }
  .keepalive-tabs button { flex: 1; justify-content: center; padding: 6px 10px; }
  .keepalive-detail-item { grid-template-columns: minmax(0,1fr); gap: 12px; }
  .target-actions { justify-content: space-between; }
  .keepalive-metrics { grid-template-columns: repeat(4,minmax(0,1fr)); }
  .keepalive-metrics > div { padding: 0 7px; }
  .keepalive-metrics > div:first-child { padding-left: 0; }
  .keepalive-metrics strong { font-size: 22px; }
  .keepalive-history-metrics strong { font-size: 18px; }
  .keepalive-header-actions { margin-left: 0; }
  .keepalive-title-wrap p { max-width: 270px; }
}
@media(prefers-reduced-motion:reduce) {
  .auto-keepalive-switch span, .morph-badge { transition: none !important; animation: none !important; }
  .morph-badge:hover { transform: none; }
}
`;
modernStyles += `
/* Layout refinement: preserve the existing palette, buttons, badges and motion. */
.header-container, .container { max-width: 1600px; }
.container { padding-top: 32px; }
.header-container { min-height: 68px; }
.page-heading { margin-bottom: 24px; }
.stats-bar { align-items: center; gap: 28px; padding-bottom: 24px; }
.stats-content { gap: 36px; }
.filters { align-items: center; flex-wrap: wrap; }
.filters .search-box { min-width: 220px; }
.keepalive-panel { margin-bottom: 32px; }
.keepalive-metrics { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.keepalive-workspace { margin-top: 20px; }
.keepalive-schedule-form { grid-template-columns: minmax(210px, 1fr) minmax(170px, 240px) auto; }
.keepalive-details { column-gap: 40px; }
.service-list-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 16px; }
.service-list-header .service-section-title { margin: 0; }
.service-layout-control { display: inline-flex; align-items: center; gap: 8px; color: var(--text-secondary); font-size: 12px; }
.service-layout-select { width: 96px; min-height: 34px; padding: 6px 10px; border: 1px solid var(--border-light); border-radius: 6px; background: white; color: var(--text-primary); font-size: 12px; cursor: pointer; }
#accountsList { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
#services-container { --service-columns: 3; --service-column-limit: 4; grid-template-columns: repeat(min(var(--service-columns), var(--service-column-limit)), minmax(0, 1fr)); gap: 16px; }
#services-container[data-columns="2"] { --service-columns: 2; }
#services-container[data-columns="3"] { --service-columns: 3; }
#services-container[data-columns="4"] { --service-columns: 4; }
#services-container .service-info-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
#services-container .info-item { min-width: 0; }
#services-container .action-btn { padding: 8px 6px; gap: 4px; white-space: nowrap; }
#services-container .action-btn svg { width: 14px; height: 14px; }
@media (min-width: 1440px) {
  #services-container:not([data-columns]), #services-container[data-columns="auto"] { --service-columns: 4; }
}
@media (max-width: 1279px) {
  #services-container { --service-column-limit: 3; }
}
.service-card { min-width: 0; }
.account-card .service-card-header { padding: 18px 20px 14px; }
.account-card .service-card-body { padding: 16px 20px 20px; }
.account-card .account-info-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 20px; padding: 16px 0; margin: 14px 0; }
.account-card .account-info-item { min-width: 0; }
.account-card .account-info-item.full-width { grid-column: 1 / -1; }
.account-card .service-actions { justify-content: flex-end; gap: 10px; }
.account-card .service-actions .action-btn { min-width: 100px; }
.modal-content { width: min(640px, calc(100% - 40px)); }
.modal-body { padding: 24px; }
.footer { padding: 18px 24px; }
@media (max-width: 1100px) {
  .header-container, .container { padding-left: 28px; padding-right: 28px; }
  .stats-bar { gap: 20px; }
  .stats-content { gap: 24px; }
  .keepalive-schedule-form { grid-template-columns: minmax(180px, 1fr) minmax(150px, 220px) auto; }
  #services-container, #accountsList { gap: 16px; }
  #services-container { --service-column-limit: 2; }
}
@media (max-width: 760px) {
  .header-container, .container { padding-left: 16px; padding-right: 16px; }
  .container { padding-top: 24px; }
  .page-heading { margin-bottom: 18px; }
  .stats-bar { gap: 16px; padding-bottom: 18px; }
  .stats-content { gap: 8px; }
  .filters .search-box { min-width: 0; }
  .keepalive-panel { margin-bottom: 24px; }
  .keepalive-schedule-form { grid-template-columns: minmax(0, 1fr) auto; }
  .keepalive-details { column-gap: 0; }
  #services-container, #accountsList { grid-template-columns: minmax(0, 1fr); gap: 14px; }
  .account-card .service-card-header { padding: 16px; }
  .account-card .service-card-body { padding: 14px 16px 16px; }
  .account-card .account-info-grid { gap: 12px; }
  .footer { padding: 16px; }
}
@media (max-width: 480px) {
  .container { padding-top: 18px; }
  .page-heading { margin-bottom: 12px; }
  .stats-bar { gap: 10px; padding-bottom: 14px; }
  .cache-info-wrapper { width: 100%; }
  .keepalive-panel { display: flex; flex-direction: column; }
  .keepalive-panel { padding: 12px 0 !important; }
  .keepalive-metrics:not(.keepalive-history-metrics) { order: 1; }
  .keepalive-workspace { display: contents; margin: 0; }
  .keepalive-controls { order: 2; margin-top: 12px; }
  .keepalive-history-metrics { order: 3; }
  .keepalive-targets { order: 4; margin-top: 12px; }
  .keepalive-missed { order: 5; }
  .keepalive-header { align-items: center; gap: 8px; }
  .keepalive-title-wrap { flex: 1 1 210px; }
  .keepalive-title-wrap p { max-width: none; line-height: 1.4; }
  .keepalive-header-actions { flex: 0 0 auto; gap: 6px; }
  .keepalive-metrics { margin-top: 10px; }
  .keepalive-history-metrics { margin-top: 10px; padding-top: 10px; }
  .keepalive-workspace { margin-top: 14px; }
  .keepalive-controls { padding: 12px 0; gap: 10px; }
  .stats-content { justify-content: space-between; }
  .keepalive-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); row-gap: 10px; }
  .keepalive-metrics > div:nth-child(odd) { padding-left: 0; border-left: 0; }
  .keepalive-metrics > div:nth-child(even) { padding-right: 0; }
  .keepalive-metrics strong { font-size: 22px; }
  .keepalive-metrics span { font-size: 11px; }
  .keepalive-history-metrics { padding-top: 14px; margin-top: 16px; }
  .keepalive-schedule-form { grid-template-columns: minmax(0, 1fr) auto; gap: 8px; }
  .keepalive-scope-note, .keepalive-schedule-note { grid-column: 1 / -1; }
  #keepaliveScheduleBtn { width: auto; justify-self: end; }
  #keepaliveRunBtn { width: 100%; justify-self: stretch; }
  .account-card .account-info-grid { grid-template-columns: minmax(0, 1fr); }
  .account-card .account-info-item.full-width { grid-column: auto; }
  .account-card .service-actions .action-btn { flex: 1; }
  .filters .filter-box { width: 120px; flex: 0 0 120px; }
  .filters .search-box { min-width: 120px; flex: 1 1 120px; }
}
@media (max-width: 360px) {
  .header-container { gap: 4px; padding-left: 10px; padding-right: 10px; }
  .logo { flex: 0 0 auto; gap: 6px; }
  .logo-icon { width: 26px; height: 26px; }
  .logo h1 { font-size: 12px; white-space: nowrap; }
  .header-actions { flex: 0 0 auto; gap: 0; }
  .header-link, .logout-btn { padding-left: 4px; padding-right: 4px; font-size: 10px; white-space: nowrap; gap: 4px; }
  .header-link svg, .logout-btn svg { width: 13px; height: 13px; }
}
`;
modernStyles += `
/* Looetaa-inspired dark glass theme: keep the existing controls and state semantics. */
:root {
  --bg-paper: #07090d;
  --bg-warm: #07090d;
  --bg-surface: rgba(15, 18, 27, 0.82);
  --bg-secondary: rgba(24, 28, 40, 0.82);
  --text-primary: #eef1f7;
  --text-secondary: #a7aec0;
  --text-muted: #737d94;
  --border-light: rgba(163, 174, 204, 0.16);
  --border-medium: rgba(163, 174, 204, 0.28);
  --accent-dark: #8b7cff;
  --accent-terracotta: #8b7cff;
  --accent-primary: #8b7cff;
  --accent-secondary: #3ddc97;
  --accent-gradient: linear-gradient(135deg, #8b7cff 0%, #3ddc97 100%);
  --shadow-sm: 0 10px 28px rgba(0, 0, 0, 0.2);
  --shadow-md: 0 16px 44px rgba(0, 0, 0, 0.28);
  --shadow-lg: 0 24px 70px rgba(0, 0, 0, 0.42);
}

html { background: #07090d; }
body {
  position: relative;
  isolation: isolate;
  overflow-x: hidden;
  background-color: #07090d;
  background-image: radial-gradient(circle at 1px 1px, rgba(139, 124, 255, 0.16) 1px, transparent 0);
  background-size: 28px 28px;
  color: var(--text-primary);
}
body::before {
  content: '';
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background:
    linear-gradient(180deg, rgba(7, 9, 13, 0.06), rgba(7, 9, 13, 0.74) 82%),
    radial-gradient(circle at 15% 0%, rgba(139, 124, 255, 0.08), transparent 34%),
    radial-gradient(circle at 86% 100%, rgba(61, 220, 151, 0.06), transparent 30%);
}
body::after {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  z-index: 101;
  pointer-events: none;
  background: var(--accent-gradient);
  opacity: 0.9;
}
body > .header, body > .main-content, body > .footer, body > .login-container { position: relative; z-index: 1; }

.header {
  background: rgba(9, 12, 18, 0.76);
  border-bottom: 1px solid var(--border-light);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.18);
  backdrop-filter: blur(18px) saturate(1.25);
  -webkit-backdrop-filter: blur(18px) saturate(1.25);
}
.header-container, .container { position: relative; }
.logo { color: var(--text-primary); }
.logo h1 { color: var(--text-primary); }
.logo-icon {
  background: var(--accent-gradient);
  box-shadow: 0 8px 22px rgba(139, 124, 255, 0.28);
}
.header-link, .logout-btn {
  color: var(--text-secondary);
  background: rgba(18, 22, 32, 0.72);
  border-color: var(--border-light);
}
.header-link:hover, .logout-btn:hover {
  color: var(--text-primary);
  border-color: rgba(139, 124, 255, 0.54);
  background: rgba(139, 124, 255, 0.13);
}
.page-heading h2, .service-section-title, .keepalive-title-wrap h2, .modal-title { color: var(--text-primary); }
.page-heading p, .page-heading > span, .stat-info p, .keepalive-title-wrap p, .service-account-email,
.service-url, .footer, .account-search-summary { color: var(--text-secondary); }
.page-heading > span { border-color: var(--accent-primary); }

.stats-bar, .keepalive-panel, .service-card, .account-card, .modal-content, .login-container {
  border: 1px solid var(--border-light);
  border-radius: 8px;
  background: linear-gradient(145deg, rgba(18, 22, 32, 0.88), rgba(10, 13, 20, 0.78));
  box-shadow: var(--shadow-sm);
  backdrop-filter: blur(16px) saturate(1.18);
  -webkit-backdrop-filter: blur(16px) saturate(1.18);
}
.stats-bar { padding: 18px 20px 20px; margin-bottom: 18px; }
.stat-icon { background: rgba(139, 124, 255, 0.14); color: #b6adff; }
.stat-item:nth-child(2) .stat-icon { background: rgba(61, 220, 151, 0.13); color: #71e9b7; }
.stat-item:nth-child(3) .stat-icon { background: rgba(251, 191, 36, 0.14); color: #f6ca69; }
.stat-info h3, .keepalive-metrics strong, .keepalive-history-metrics strong { color: var(--text-primary); }

.filters input, .filters select, .service-layout-select, .account-search-input,
.login-container input, input, select, textarea {
  color: var(--text-primary);
  background: rgba(9, 12, 18, 0.74);
  border-color: var(--border-medium);
}
.filters input::placeholder, .account-search-input::placeholder, input::placeholder, textarea::placeholder { color: var(--text-muted); }
.filters input:focus, .filters select:focus, .service-layout-select:focus, .account-search-input:focus,
.login-container input:focus, input:focus, select:focus, textarea:focus {
  border-color: rgba(139, 124, 255, 0.8);
  box-shadow: 0 0 0 3px rgba(139, 124, 255, 0.16);
}

.keepalive-panel { padding: 20px; margin-bottom: 22px; border-color: rgba(139, 124, 255, 0.22); }
.keepalive-panel.warning { border-color: rgba(251, 191, 36, 0.36); }
.keepalive-panel.danger { border-color: rgba(251, 113, 133, 0.4); }
.keepalive-status { background: rgba(61, 220, 151, 0.14); color: #8df0c5; }
.keepalive-status.warning { background: rgba(251, 191, 36, 0.14); color: #f7d27c; }
.keepalive-status.danger { background: rgba(251, 113, 133, 0.14); color: #ff9bad; }
.keepalive-metrics > div, .keepalive-history-metrics { border-color: var(--border-light); }
.keepalive-metrics > div:nth-child(2) strong { color: #a9a0ff; }
.keepalive-metrics > div:nth-child(3) strong { color: #72e8b5; }
.keepalive-metrics > div:nth-child(4) strong { color: #ff8fa0; }
.keepalive-controls { border-color: var(--border-light); }
.keepalive-schedule-field select { background: rgba(9, 12, 18, 0.74); color: var(--text-primary); }
.keepalive-highlight { background: rgba(61, 220, 151, 0.12); border: 1px solid rgba(61, 220, 151, 0.22); }
.keepalive-highlight.unconfirmed { background: rgba(251, 191, 36, 0.12); border-color: rgba(251, 191, 36, 0.24); }
.keepalive-highlight-icon { background: #3ddc97; color: #07100d; }
.keepalive-highlight.unconfirmed .keepalive-highlight-icon { background: #fbbf24; color: #1b1606; }
.keepalive-detail-item, .service-info-grid, .account-info-grid, .service-keepalive-row, .target-retry-history { border-color: var(--border-light); }
.keepalive-detail-item b, .service-name, .account-name, .account-info-value, .info-value { color: var(--text-primary); }
.keepalive-detail-item em, .target-retry-note, .keepalive-section-label, .service-keepalive-label, .account-owner-badge { color: var(--text-secondary); }

.service-card:hover, .account-card:hover { border-color: rgba(139, 124, 255, 0.44); box-shadow: var(--shadow-md); transform: translateY(-2px); }
.service-card-header, .account-card .service-card-header, .service-card-body, .account-card .service-card-body { background: transparent; }
.service-type, .account-type-badge, .account-badge { background: rgba(139, 124, 255, 0.13); color: #c4bdff; border-color: rgba(139, 124, 255, 0.22); }
.service-status { background: rgba(139, 124, 255, 0.14); color: #c4bdff; }
.service-url { background: rgba(255, 255, 255, 0.055); border-color: var(--border-light); }
.service-url:hover { color: #d6d1ff; background: rgba(139, 124, 255, 0.12); }
.service-keepalive-label small { color: var(--text-muted); }
.auto-keepalive-switch { background: rgba(255, 255, 255, 0.1); border-color: var(--border-medium); }
.auto-keepalive-switch span { background: #eef1f7; }
.auto-keepalive-switch[aria-checked="true"] { background: var(--accent-gradient); border-color: transparent; box-shadow: 0 5px 16px rgba(139, 124, 255, 0.2); }

.action-btn:not(.danger):not(.primary):not(.deploy-btn), .account-card .action-btn.secondary, .target-retry-btn {
  color: var(--text-secondary);
  background: rgba(255, 255, 255, 0.055);
  border-color: var(--border-medium);
}
.action-btn:not(.danger):not(.primary):not(.deploy-btn):enabled:hover, .account-card .action-btn.secondary:enabled:hover,
.target-retry-btn:hover { color: var(--text-primary); background: rgba(139, 124, 255, 0.13); border-color: rgba(139, 124, 255, 0.56); }
.action-btn.deploy-btn, .action-btn.primary, .keepalive-action-btn, #keepaliveRunBtn, .login-container button {
  color: #08100d;
  background: var(--accent-gradient);
  border-color: transparent;
  box-shadow: 0 8px 22px rgba(139, 124, 255, 0.24);
}
.action-btn.deploy-btn:hover, .action-btn.primary:hover, .keepalive-action-btn:hover, #keepaliveRunBtn:hover, .login-container button:hover {
  color: #07100d;
  filter: saturate(1.12) brightness(1.08);
  box-shadow: 0 11px 26px rgba(61, 220, 151, 0.2);
}
.action-btn.danger, .action-btn.suspend-btn { background: rgba(251, 113, 133, 0.12); color: #ff9bad; border-color: rgba(251, 113, 133, 0.32); }
.action-btn.danger:hover, .action-btn.suspend-btn:hover { background: rgba(251, 113, 133, 0.2); border-color: rgba(251, 113, 133, 0.58); }
.morph-badge, .keepalive-status.morph-badge { background: rgba(12, 15, 23, 0.92); border: 1px solid var(--border-light); }

.modal { background: rgba(3, 5, 8, 0.72); backdrop-filter: blur(7px); -webkit-backdrop-filter: blur(7px); }
.modal-content { background: linear-gradient(145deg, rgba(20, 24, 35, 0.97), rgba(10, 13, 20, 0.96)); border-color: rgba(163, 174, 204, 0.24); box-shadow: var(--shadow-lg); }
.modal-header { background: rgba(255, 255, 255, 0.035); border-color: var(--border-light); }
.modal-body, .modal-service-info, .form-group label { color: var(--text-secondary); }
.modal-close { color: var(--text-secondary); background: rgba(255, 255, 255, 0.05); border-color: var(--border-light); }
.modal-close:hover { color: var(--text-primary); background: rgba(139, 124, 255, 0.14); border-color: rgba(139, 124, 255, 0.4); }
.account-search-input { background: rgba(15, 18, 27, 0.84); }
.account-search-clear:hover { background: rgba(139, 124, 255, 0.14); }
.api-key-confirm-icon { background: rgba(139, 124, 255, 0.14); color: #b6adff; }
.api-key-confirm-note, .api-key-confirm-account { color: var(--text-secondary); }
.empty-state { color: var(--text-secondary); }
.footer { border-color: var(--border-light); background: transparent; }

.login-container { max-width: 440px; padding: 42px; }
.login-container h1 { color: var(--text-primary); }
.login-container .subtitle { color: var(--text-secondary); }
.login-container .logo-icon { width: 64px; height: 64px; border-radius: 8px; }
.login-container .error-message { color: #ff9bad; background: rgba(251, 113, 133, 0.12); border-color: rgba(251, 113, 133, 0.36); }
.login-container .footer, .login-container .footer a { color: var(--text-secondary); }
.login-container .footer a:hover { color: #b6adff; }

button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible { outline-color: #8b7cff !important; }
@media (max-width: 760px) {
  .stats-bar, .keepalive-panel { padding: 16px; }
  .service-card:hover, .account-card:hover { transform: none; }
  .login-container { padding: 30px 24px; }
}
@media (prefers-reduced-motion: reduce) {
  body::before, body::after { transition: none !important; }
  .service-card:hover, .account-card:hover { transform: none; }
  .action-btn.deploy-btn:hover, .action-btn.primary:hover, .keepalive-action-btn:hover, #keepaliveRunBtn:hover, .login-container button:hover { filter: none; }
}
`;
var sharedScript;
var init_sharedScript = __esm({
  "src/views/sharedScript.js"() {
    sharedScript = `
// \u83B7\u53D6 CSRF Token
function getCsrfToken() {
  const match = document.cookie.match(/csrf_token=([^;]+)/);
  return match ? match[1] : '';
}

async function csrfFetch(url, options, allowRetry = true) {
  const opts = options || {};
  const method = (opts.method || 'GET').toUpperCase();
  const response = await fetch(url, opts);
  if (!allowRetry || !['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) || response.status !== 403) {
    return response;
  }

  let isCsrfFailure = false;
  try {
    const payload = await response.clone().json();
    isCsrfFailure = payload && payload.error === 'CSRF validation failed';
  } catch (e) {
    // ignore non-JSON 403 responses
  }
  if (!isCsrfFailure) return response;

  const retryHeaders = new Headers(opts.headers || {});
  retryHeaders.set('X-CSRF-Token', response.headers.get('X-CSRF-Token') || getCsrfToken());
  return csrfFetch(url, { ...opts, headers: retryHeaders }, false);
}

function initCsrfForms() {
  const token = getCsrfToken();
  if (!token) return;

  document.querySelectorAll('form[data-csrf-form]').forEach(function(form) {
    const input = form.querySelector('input[name="csrf_token"]');
    if (!input) return;
    input.value = token;
  });
}

function initButtonFeedback() {
  const selector = 'button, a.header-link, a.service-url, a.add-account-btn';
  const release = (event) => {
    const button = event.target.closest?.(selector);
    if (!button || button.disabled || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    button.animate([
      { transform: 'scale(.95) translateY(1px)' },
      { transform: 'scale(1.025) translateY(-1px)', offset: .48 },
      { transform: 'scale(.995)', offset: .76 },
      { transform: 'scale(1)' }
    ], { duration: 380, easing: 'ease-out' });
  };
  document.addEventListener('pointerup', release);
  document.addEventListener('keyup', (event) => { if (event.key === 'Enter' || event.key === ' ') release(event); });
}

// \u521B\u5EFA\u5E26\u6709 CSRF Token \u7684\u8BF7\u6C42\u5934
function createHeaders(contentType = 'application/json') {
  const headers = {
    'X-CSRF-Token': getCsrfToken()
  };
  if (contentType) {
    headers['Content-Type'] = contentType;
  }
  return headers;
}

// HTML \u8F6C\u4E49
function escapeHtml(text) {
  if (text === null || text === undefined) return '';
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return String(text).replace(/[&<>"']/g, function(m) { return map[m]; });
}

// HTML \u5C5E\u6027\u503C\u8F6C\u4E49\uFF08\u4E0E escapeHtml \u4E00\u81F4\uFF0C\u663E\u5F0F\u533A\u5206\u4E0A\u4E0B\u6587\uFF09
function escapeAttribute(text) {
  return escapeHtml(text);
}

// \u4EC5\u5141\u8BB8 http/https\uFF08\u963B\u65AD javascript:, data: \u7B49\uFF09
function sanitizeUrl(url) {
  if (!url) return '';

  try {
    const parsed = new URL(String(url), window.location.origin);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch (e) {
    // ignore
  }

  return '';
}

async function readResponseErrorMessage(response) {
  try {
    const contentType = response.headers.get('Content-Type') || '';
    if (contentType.includes('application/json')) {
      const data = await response.json();
      if (data && typeof data.error === 'string' && data.error) {
        return data.error;
      }
    }

    const text = await response.text();
    if (text) return text;
  } catch (e) {
    // ignore
  }

  return '\u8BF7\u6C42\u5931\u8D25: ' + response.status + ' ' + response.statusText;
}

// \u7EDF\u4E00\u7684 JSON \u8BF7\u6C42\u5C01\u88C5\uFF1A\u5931\u8D25\u65F6\u629B\u51FA Error(message)
async function apiJson(url, options) {
  const opts = options || {};
  const method = (opts.method || 'GET').toUpperCase();
  const body = opts.body;
  const contentType = Object.prototype.hasOwnProperty.call(opts, 'contentType')
    ? opts.contentType
    : 'application/json';

  const headers = new Headers(opts.headers || {});

  // \u5199\u8BF7\u6C42\u9ED8\u8BA4\u5E26 CSRF
  if (!['GET', 'HEAD'].includes(method) && !headers.has('X-CSRF-Token')) {
    headers.set('X-CSRF-Token', getCsrfToken());
  }

  let finalBody;
  if (body !== undefined) {
    if (body === null) {
      finalBody = null;
    } else if (body instanceof FormData) {
      finalBody = body;
    } else {
      if (contentType !== null && contentType !== undefined && !headers.has('Content-Type')) {
        headers.set('Content-Type', contentType);
      }
      finalBody = typeof body === 'string' ? body : JSON.stringify(body);
    }
  }

  const response = await csrfFetch(url, {
    method: method,
    headers: headers,
    body: finalBody
  });

  if (response.status === 204) {
    return null;
  }

  if (!response.ok) {
    throw new Error(await readResponseErrorMessage(response));
  }

  // \u517C\u5BB9\u975E JSON \u54CD\u5E94
  const responseContentType = response.headers.get('Content-Type') || '';
  if (responseContentType.includes('application/json')) {
    return await response.json();
  }

  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch (e) {
    return text;
  }
}

// \u663E\u793A\u901A\u77E5\uFF08\u907F\u514D\u628A message \u6CE8\u5165\u5230 innerHTML\uFF09
function showNotification(message, type) {
  const kind = type || 'success';

  const existingNotifications = document.querySelectorAll('.notification');
  existingNotifications.forEach(function(notification) { notification.remove(); });

  const notification = document.createElement('div');
  notification.className = 'notification ' + kind;

  const icon = kind === 'success'
    ? '<svg class="notification-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 16.17L4.83 12L3.41 13.41L9 19L21 7L19.59 5.59L9 16.17Z" fill="#10b981"/></svg>'
    : '<svg class="notification-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM13 17H11V15H13V17ZM13 13H11V7H13V13Z" fill="#ef4444"/></svg>';

  const content = document.createElement('div');
  content.className = 'notification-content';

  const iconWrapper = document.createElement('div');
  iconWrapper.innerHTML = icon;
  const iconElement = iconWrapper.firstElementChild;
  if (iconElement) {
    content.appendChild(iconElement);
  }

  const text = document.createElement('div');
  text.className = 'notification-text';
  text.textContent = message;
  content.appendChild(text);

  notification.replaceChildren(content);
  document.body.appendChild(notification);

  setTimeout(function() {
    notification.style.animation = 'slideInRight 0.3s ease-out reverse';
    setTimeout(function() { notification.remove(); }, 300);
  }, 4000);
}

document.addEventListener('DOMContentLoaded', function() {
  initCsrfForms();
  initButtonFeedback();
});
`;
  }
});

// src/views/login.js
var login_exports = {};
__export(login_exports, {
  renderLoginPage: () => renderLoginPage
});
function renderLoginPage(error = "") {
  const html = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Render Service Management - Login</title>
  <style nonce="__CSP_NONCE__">${loginStyles}${modernStyles}</style>
</head>
<body>
  <div class="login-container">
    <div class="logo">
      <div class="logo-icon">
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2L2 7V12C2 16.5 4.23 20.68 7.62 23.15L12 25L16.38 23.15C19.77 20.68 22 16.5 22 12V7L12 2M12 4.18L19.25 7.8V12C19.25 15.58 17.58 18.85 15 20.75V13.25H9V20.75C6.42 18.85 4.75 15.58 4.75 12V7.8L12 4.18Z" />
        </svg>
      </div>
      <h1>Render Manager</h1>
      <p class="subtitle">\u767B\u5F55\u60A8\u7684\u8D26\u6237</p>
    </div>

    ${error ? `<div class="error-message">${escapeHtml(error)}</div>` : ""}

    <form method="post" action="/login">
      <input type="hidden" name="csrf_token" value="__CSRF_TOKEN__">
      <div class="form-group">
        <label for="username">\u7528\u6237\u540D</label>
        <input type="text" id="username" name="username" required placeholder="\u8F93\u5165\u60A8\u7684\u7528\u6237\u540D" autocomplete="username">
      </div>
      <div class="form-group">
        <label for="password">\u5BC6\u7801</label>
        <input type="password" id="password" name="password" required placeholder="\u8F93\u5165\u60A8\u7684\u5BC6\u7801" autocomplete="current-password">
      </div>
      <button type="submit">\u767B\u5F55</button>
    </form>

    <div class="footer">
      <p>\xA9 2025 Render Service Manager | <a href="https://github.com/ssfun/render-service-manager" target="_blank" rel="noopener noreferrer">@sfun</a></p>
    </div>
  </div>
  <script nonce="__CSP_NONCE__">${sharedScript}<\/script>
</body>
</html>
  `;
  return htmlResponse(html);
}
var init_login = __esm({
  "src/views/login.js"() {
    init_response();
    init_styles();
    init_helpers();
    init_sharedScript();
    __name(renderLoginPage, "renderLoginPage");
  }
});

// src/services/session.js
init_constants();
init_helpers();
function encodeSessionPart(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
__name(encodeSessionPart, "encodeSessionPart");
function decodeSessionPart(value) {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) throw new Error("Invalid session encoding");
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  const decoded = new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
  if (encodeSessionPart(decoded) !== value) throw new Error("Non-canonical session encoding");
  return decoded;
}
__name(decodeSessionPart, "decodeSessionPart");
async function getSessionSigningKey(env) {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(String(env.ADMIN_PASSWORD || "")),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}
__name(getSessionSigningKey, "getSessionSigningKey");
async function createSignedSession(username, env) {
  const payload = encodeSessionPart(JSON.stringify({
    username,
    createdAt: Date.now(),
    expiresAt: Date.now() + SESSION_CONFIG.EXPIRY,
    nonce: generateRandomId(8)
  }));
  const signature = await crypto.subtle.sign(
    "HMAC",
    await getSessionSigningKey(env),
    new TextEncoder().encode(payload)
  );
  const signaturePart = encodeSessionPart(String.fromCharCode(...new Uint8Array(signature)));
  return `v1.${payload}.${signaturePart}`;
}
__name(createSignedSession, "createSignedSession");
async function verifySignedSession(sessionId, env) {
  if (!sessionId.startsWith("v1.")) return null;
  try {
    const parts = sessionId.split(".");
    if (parts.length !== 3) return null;
    const signatureBinary = decodeSessionPart(parts[2]);
    const signature = Uint8Array.from(signatureBinary, (char) => char.charCodeAt(0));
    const valid = await crypto.subtle.verify(
      "HMAC",
      await getSessionSigningKey(env),
      signature,
      new TextEncoder().encode(parts[1])
    );
    if (!valid) return null;
    const session = JSON.parse(decodeSessionPart(parts[1]));
    if (!session.username || !Number.isFinite(session.expiresAt) || session.expiresAt < Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}
__name(verifySignedSession, "verifySignedSession");
async function createSession(username, env) {
  const sessionId = generateRandomId(32);
  const sessionData = {
    username,
    createdAt: Date.now(),
    expiresAt: Date.now() + SESSION_CONFIG.EXPIRY
  };
  const key = `${KV_KEYS.SESSION_PREFIX}${sessionId}`;
  try {
    const ttlSeconds = Math.floor(SESSION_CONFIG.EXPIRY / 1e3);
    await env.RENDER_KV.put(key, JSON.stringify(sessionData), { expirationTtl: ttlSeconds });
  } catch (error) {
    console.warn("\u4FDD\u5B58\u4F1A\u8BDD\u5230 KV \u5931\u8D25\uFF0C\u4F7F\u7528\u7B7E\u540D\u4F1A\u8BDD:", error.message);
    return await createSignedSession(username, env);
  }
  return sessionId;
}
__name(createSession, "createSession");
async function verifySession(request, env, options = {}) {
  const cookieHeader = request.headers.get("Cookie") || "";
  const sessionId = getCookieValue(cookieHeader, "session");
  if (!sessionId) {
    return { session: null, setCookie: null };
  }
  const signedSession = await verifySignedSession(sessionId, env);
  if (signedSession) {
    return { session: signedSession, setCookie: null };
  }
  try {
    const key = `${KV_KEYS.SESSION_PREFIX}${sessionId}`;
    const sessionData = await env.RENDER_KV.get(key);
    if (!sessionData) {
      return { session: null, setCookie: null };
    }
    const session = JSON.parse(sessionData);
    const now = Date.now();
    if (session.expiresAt < now) {
      await env.RENDER_KV.delete(key);
      return { session: null, setCookie: null };
    }
    if (options.sliding) {
      const newExpiresAt = now + SESSION_CONFIG.EXPIRY;
      const shouldRefresh = typeof session.expiresAt !== "number" || newExpiresAt - session.expiresAt >= SESSION_CONFIG.MIN_REFRESH_INTERVAL;
      if (shouldRefresh) {
        session.expiresAt = newExpiresAt;
        session.lastSeenAt = now;
        const ttlSeconds = Math.floor(SESSION_CONFIG.EXPIRY / 1e3);
        try {
          await env.RENDER_KV.put(key, JSON.stringify(session), { expirationTtl: ttlSeconds });
        } catch (error) {
          console.warn("\u4F1A\u8BDD\u7EED\u671F\u5199\u5165\u5931\u8D25\uFF0C\u4FDD\u7559\u5F53\u524D\u4F1A\u8BDD:", error.message);
          return { session, setCookie: null };
        }
        const maxAgeSeconds = Math.floor(SESSION_CONFIG.EXPIRY / 1e3);
        const secureAttr = getCookieSecurityAttribute(request);
        const setCookie = `session=${sessionId}; Path=/${secureAttr}; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSeconds}`;
        return { session, setCookie };
      }
    }
    return { session, setCookie: null };
  } catch (error) {
    console.error("\u4F1A\u8BDD\u9A8C\u8BC1\u9519\u8BEF:", error);
    return { session: null, setCookie: null };
  }
}
__name(verifySession, "verifySession");
async function destroySession(sessionId, env) {
  if (sessionId.startsWith("v1.")) return;
  const key = `${KV_KEYS.SESSION_PREFIX}${sessionId}`;
  await env.RENDER_KV.delete(key);
}
__name(destroySession, "destroySession");

// src/handlers/auth.js
init_response();
init_constants();
init_helpers();
async function handleAuth(request, env) {
  try {
    const formData = await request.formData();
    const username = formData.get("username");
    const password = formData.get("password");
    const clientIp = getClientIp(request);
    const lockStatus = await checkLoginLock(env, clientIp, username);
    if (lockStatus.locked) {
      const { renderLoginPage: renderLoginPage2 } = await Promise.resolve().then(() => (init_login(), login_exports));
      return renderLoginPage2("\u5C1D\u8BD5\u6B21\u6570\u8FC7\u591A\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5");
    }
    if (timingSafeEqual(username, env.ADMIN_USERNAME) && timingSafeEqual(password, env.ADMIN_PASSWORD)) {
      const sessionId = await createSession(username, env);
      try {
        await clearLoginFailures(env, clientIp, username);
      } catch (error) {
        console.warn("\u6E05\u7406\u767B\u5F55\u5931\u8D25\u8BB0\u5F55\u5931\u8D25:", error.message);
      }
      const secureAttr = getCookieSecurityAttribute(request);
      const headers = new Headers();
      headers.set("Set-Cookie", `session=${sessionId}; Path=/${secureAttr}; HttpOnly; SameSite=Strict; Max-Age=86400`);
      headers.set("Location", "/");
      return new Response(null, { status: HTTP_STATUS.FOUND, headers });
    } else {
      await recordLoginFailure(env, clientIp, username);
      const { renderLoginPage: renderLoginPage2 } = await Promise.resolve().then(() => (init_login(), login_exports));
      return renderLoginPage2("\u7528\u6237\u540D\u6216\u5BC6\u7801\u65E0\u6548");
    }
  } catch (error) {
    console.error("\u767B\u5F55\u9519\u8BEF:", error);
    const { renderLoginPage: renderLoginPage2 } = await Promise.resolve().then(() => (init_login(), login_exports));
    return renderLoginPage2("\u767B\u5F55\u8FC7\u7A0B\u4E2D\u53D1\u751F\u9519\u8BEF");
  }
}
__name(handleAuth, "handleAuth");
async function handleLogout(request, env) {
  const cookieHeader = request.headers.get("Cookie") || "";
  const sessionId = getCookieValue(cookieHeader, "session");
  if (sessionId) {
    try {
      await destroySession(sessionId, env);
    } catch (error) {
      console.error("\u9500\u6BC1\u4F1A\u8BDD\u5931\u8D25:", error);
    }
  }
  const secureAttr = getCookieSecurityAttribute(request);
  const headers = new Headers();
  headers.append("Set-Cookie", `session=; Path=/${secureAttr}; HttpOnly; SameSite=Strict; Max-Age=0`);
  headers.append("Set-Cookie", `csrf_token=; Path=/${secureAttr}; SameSite=Strict; Max-Age=0`);
  headers.set("Location", "/login");
  return new Response(null, { status: HTTP_STATUS.FOUND, headers });
}
__name(handleLogout, "handleLogout");

// src/services/renderApi.js
init_constants();
function createHeaders(apiKey) {
  return {
    "accept": "application/json",
    "authorization": `Bearer ${apiKey}`,
    "content-type": "application/json"
  };
}
__name(createHeaders, "createHeaders");
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
__name(sleep, "sleep");
function getRetryDelayMs(response, attempt) {
  const retryAfter = response.headers.get("Retry-After");
  if (retryAfter) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds)) {
      return seconds * 1e3;
    }
  }
  return 500 * attempt;
}
__name(getRetryDelayMs, "getRetryDelayMs");
async function fetchWithRetry(url, options, { timeoutMs = API_CONFIG.TIMEOUT_MS, maxAttempts = API_CONFIG.MAX_ATTEMPTS } = {}) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, { ...options, signal: controller.signal });
      if ((response.status === 429 || response.status >= 500) && attempt < maxAttempts) {
        await response.text().catch(() => {
        });
        await sleep(getRetryDelayMs(response, attempt));
        continue;
      }
      if (!response.ok) {
        const text2 = await response.text();
        throw new Error(`API \u8BF7\u6C42\u5931\u8D25 (${response.status}): ${text2 || response.statusText}`);
      }
      if (response.status === 204) {
        return null;
      }
      const text = await response.text();
      if (!text || text.trim() === "") {
        return null;
      }
      return JSON.parse(text);
    } catch (error) {
      if (error?.name === "AbortError" && attempt < maxAttempts) {
        await sleep(500 * attempt);
        continue;
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }
  throw new Error("\u8BF7\u6C42\u5931\u8D25: \u8D85\u51FA\u91CD\u8BD5\u6B21\u6570");
}
__name(fetchWithRetry, "fetchWithRetry");
async function getServicesForAccount(account) {
  const allItems = [];
  const seenCursors = /* @__PURE__ */ new Set();
  let cursor = null;
  while (true) {
    const params = new URLSearchParams();
    params.set("includePreviews", "true");
    params.set("limit", API_CONFIG.PAGE_LIMIT.toString());
    if (cursor) {
      params.set("cursor", cursor);
    }
    const url = `${RENDER_API_BASE}/services?${params.toString()}`;
    const page = await fetchWithRetry(url, {
      headers: createHeaders(account.apiKey)
    });
    if (!page) {
      break;
    }
    if (!Array.isArray(page)) {
      throw new Error("API \u8FD4\u56DE\u6570\u636E\u683C\u5F0F\u9519\u8BEF");
    }
    if (page.length === 0) {
      break;
    }
    allItems.push(...page);
    const nextCursor = page[page.length - 1]?.cursor;
    if (!nextCursor || typeof nextCursor !== "string") {
      break;
    }
    if (seenCursors.has(nextCursor)) {
      break;
    }
    seenCursors.add(nextCursor);
    cursor = nextCursor;
  }
  return allItems.filter((item) => item && item.service).map((item) => {
    const service = item.service;
    return {
      id: service.id,
      name: service.name,
      type: service.type,
      autoDeploy: service.autoDeploy,
      autoDeployTrigger: service.autoDeployTrigger,
      createdAt: service.createdAt,
      updatedAt: service.updatedAt,
      suspended: service.suspended,
      dashboardUrl: service.dashboardUrl,
      url: service.serviceDetails?.url,
      region: service.serviceDetails?.region,
      plan: service.serviceDetails?.plan,
      env: service.serviceDetails?.env,
      imagePath: service.imagePath,
      ownerId: service.ownerId
    };
  });
}
__name(getServicesForAccount, "getServicesForAccount");
async function triggerDeployment(account, serviceId) {
  const url = `${RENDER_API_BASE}/services/${encodeURIComponent(serviceId)}/deploys`;
  return await fetchWithRetry(url, {
    method: "POST",
    headers: createHeaders(account.apiKey),
    body: JSON.stringify({ clearCache: "do_not_clear" })
  });
}
__name(triggerDeployment, "triggerDeployment");
async function getEventsForService(account, serviceId, limit = 5) {
  const url = `${RENDER_API_BASE}/services/${encodeURIComponent(serviceId)}/events?limit=${limit}`;
  return await fetchWithRetry(url, {
    headers: createHeaders(account.apiKey)
  });
}
__name(getEventsForService, "getEventsForService");
async function getEnvVarsForService(account, serviceId) {
  const allItems = [];
  const seenCursors = /* @__PURE__ */ new Set();
  let cursor = null;
  while (true) {
    const params = new URLSearchParams();
    params.set("limit", API_CONFIG.PAGE_LIMIT.toString());
    if (cursor) {
      params.set("cursor", cursor);
    }
    const url = `${RENDER_API_BASE}/services/${encodeURIComponent(serviceId)}/env-vars?${params.toString()}`;
    const page = await fetchWithRetry(url, {
      headers: createHeaders(account.apiKey)
    });
    if (!page) {
      break;
    }
    if (!Array.isArray(page)) {
      throw new Error("API \u8FD4\u56DE\u6570\u636E\u683C\u5F0F\u9519\u8BEF");
    }
    if (page.length === 0) {
      break;
    }
    allItems.push(...page);
    const nextCursor = page[page.length - 1]?.cursor;
    if (!nextCursor || typeof nextCursor !== "string") {
      break;
    }
    if (seenCursors.has(nextCursor)) {
      break;
    }
    seenCursors.add(nextCursor);
    cursor = nextCursor;
  }
  return allItems;
}
__name(getEnvVarsForService, "getEnvVarsForService");
async function updateAllEnvVarsForService(account, serviceId, envVars) {
  const url = `${RENDER_API_BASE}/services/${encodeURIComponent(serviceId)}/env-vars`;
  return await fetchWithRetry(url, {
    method: "PUT",
    headers: createHeaders(account.apiKey),
    body: JSON.stringify(envVars)
  });
}
__name(updateAllEnvVarsForService, "updateAllEnvVarsForService");
async function updateSingleEnvVarForService(account, serviceId, envVarKey, value) {
  const url = `${RENDER_API_BASE}/services/${encodeURIComponent(serviceId)}/env-vars/${encodeURIComponent(envVarKey)}`;
  return await fetchWithRetry(url, {
    method: "PUT",
    headers: createHeaders(account.apiKey),
    body: JSON.stringify({ value })
  });
}
__name(updateSingleEnvVarForService, "updateSingleEnvVarForService");
async function deleteEnvVarForService(account, serviceId, envVarKey) {
  const url = `${RENDER_API_BASE}/services/${encodeURIComponent(serviceId)}/env-vars/${encodeURIComponent(envVarKey)}`;
  await fetchWithRetry(url, {
    method: "DELETE",
    headers: createHeaders(account.apiKey)
  });
}
__name(deleteEnvVarForService, "deleteEnvVarForService");
async function getServiceDetails(account, serviceId) {
  const url = `${RENDER_API_BASE}/services/${encodeURIComponent(serviceId)}`;
  return await fetchWithRetry(url, {
    headers: createHeaders(account.apiKey)
  });
}
__name(getServiceDetails, "getServiceDetails");
async function suspendService(account, serviceId) {
  const url = `${RENDER_API_BASE}/services/${encodeURIComponent(serviceId)}/suspend`;
  return await fetchWithRetry(url, {
    method: "POST",
    headers: createHeaders(account.apiKey)
  });
}
__name(suspendService, "suspendService");
async function resumeService(account, serviceId) {
  const url = `${RENDER_API_BASE}/services/${encodeURIComponent(serviceId)}/resume`;
  return await fetchWithRetry(url, {
    method: "POST",
    headers: createHeaders(account.apiKey)
  });
}
__name(resumeService, "resumeService");
async function restartService(account, serviceId) {
  const url = `${RENDER_API_BASE}/services/${encodeURIComponent(serviceId)}/restart`;
  return await fetchWithRetry(url, {
    method: "POST",
    headers: createHeaders(account.apiKey)
  });
}
__name(restartService, "restartService");
async function getDeploysForService(account, serviceId, limit = 10) {
  const url = `${RENDER_API_BASE}/services/${encodeURIComponent(serviceId)}/deploys?limit=${limit}`;
  return await fetchWithRetry(url, {
    headers: createHeaders(account.apiKey)
  });
}
__name(getDeploysForService, "getDeploysForService");
async function cancelDeploy(account, deployId) {
  const url = `${RENDER_API_BASE}/deploys/${encodeURIComponent(deployId)}/cancel`;
  return await fetchWithRetry(url, {
    method: "POST",
    headers: createHeaders(account.apiKey)
  });
}
__name(cancelDeploy, "cancelDeploy");
async function rollbackDeploy(account, deployId) {
  const url = `${RENDER_API_BASE}/deploys/${encodeURIComponent(deployId)}/rollback`;
  return await fetchWithRetry(url, {
    method: "POST",
    headers: createHeaders(account.apiKey)
  });
}
__name(rollbackDeploy, "rollbackDeploy");
async function getServiceInstances(account, serviceId) {
  const url = `${RENDER_API_BASE}/services/${encodeURIComponent(serviceId)}/instances`;
  return await fetchWithRetry(url, {
    headers: createHeaders(account.apiKey)
  });
}
__name(getServiceInstances, "getServiceInstances");
async function getServiceLogs(account, serviceId, options = {}) {
  const params = new URLSearchParams();
  params.append("ownerId", account.ownerId);
  params.append("resource", serviceId);
  params.append("direction", "backward");
  if (options.limit) params.append("limit", options.limit.toString());
  if (options.startTime) params.append("startTime", options.startTime);
  if (options.endTime) params.append("endTime", options.endTime);
  const url = `${RENDER_API_BASE}/logs?${params.toString()}`;
  return await fetchWithRetry(url, {
    headers: createHeaders(account.apiKey)
  });
}
__name(getServiceLogs, "getServiceLogs");
async function scaleServiceInstances(account, serviceId, numInstances) {
  const url = `${RENDER_API_BASE}/services/${encodeURIComponent(serviceId)}/scale`;
  return await fetchWithRetry(url, {
    method: "POST",
    headers: createHeaders(account.apiKey),
    body: JSON.stringify({ numInstances })
  });
}
__name(scaleServiceInstances, "scaleServiceInstances");
async function testRenderApiKey(apiKey) {
  const url = `${RENDER_API_BASE}/owners?limit=1`;
  const data = await fetchWithRetry(url, {
    headers: createHeaders(apiKey)
  });
  if (!data || !Array.isArray(data) || data.length === 0) {
    throw new Error("API \u8FD4\u56DE\u6570\u636E\u683C\u5F0F\u9519\u8BEF");
  }
  const ownerWrapper = data[0];
  if (!ownerWrapper || typeof ownerWrapper !== "object" || !ownerWrapper.owner) {
    throw new Error("API \u8FD4\u56DE\u6570\u636E\u683C\u5F0F\u9519\u8BEF: \u7F3A\u5C11 owner \u5B57\u6BB5");
  }
  const owner = ownerWrapper.owner;
  if (!owner.id || !owner.email) {
    throw new Error("API \u8FD4\u56DE\u6570\u636E\u683C\u5F0F\u9519\u8BEF: owner \u7F3A\u5C11\u5FC5\u8981\u5B57\u6BB5");
  }
  return {
    ownerId: owner.id,
    ownerEmail: owner.email,
    ownerName: owner.name || owner.email,
    ownerType: owner.type || "user"
  };
}
__name(testRenderApiKey, "testRenderApiKey");

// src/handlers/services.js
init_response();
init_helpers();
init_constants();

// src/services/cache.js
init_constants();
function getCacheKey(accountId) {
  return `${KV_KEYS.SERVICES_CACHE_PREFIX}${CACHE_CONFIG.VERSION}:${accountId}`;
}
__name(getCacheKey, "getCacheKey");
async function getServicesCache(env, accountId) {
  try {
    const key = getCacheKey(accountId);
    const cached = await env.RENDER_KV.get(key, "json");
    if (!cached) {
      return null;
    }
    const now = Date.now();
    const age = now - cached.cachedAt;
    if (age < CACHE_CONFIG.SOFT_TTL) {
      return { ...cached, status: "fresh" };
    } else if (age < CACHE_CONFIG.HARD_TTL) {
      return { ...cached, status: "stale" };
    } else {
      return null;
    }
  } catch (error) {
    console.error("\u8BFB\u53D6\u7F13\u5B58\u51FA\u9519:", error);
    return null;
  }
}
__name(getServicesCache, "getServicesCache");
async function setServicesCache(env, accountId, services) {
  try {
    const key = getCacheKey(accountId);
    const data = {
      services,
      cachedAt: Date.now()
    };
    await env.RENDER_KV.put(key, JSON.stringify(data), {
      expirationTtl: CACHE_CONFIG.KV_TTL
    });
  } catch (error) {
    console.error("\u5199\u5165\u7F13\u5B58\u51FA\u9519:", error);
  }
}
__name(setServicesCache, "setServicesCache");
async function invalidateServicesCache(env, accountId) {
  try {
    const key = getCacheKey(accountId);
    await env.RENDER_KV.delete(key);
  } catch (error) {
    console.error("\u5220\u9664\u7F13\u5B58\u51FA\u9519:", error);
  }
}
__name(invalidateServicesCache, "invalidateServicesCache");
async function getAllServicesCaches(env, accounts) {
  const results = await Promise.all(
    accounts.map(async (account) => ({
      accountId: account.id,
      account,
      cache: await getServicesCache(env, account.id)
    }))
  );
  return results;
}
__name(getAllServicesCaches, "getAllServicesCaches");

// src/handlers/services.js
async function refreshAccountServices(env, account) {
  const services = await getServicesForAccount(account);
  const servicesWithAccount = services.map((service) => ({
    ...service,
    accountId: account.id,
    accountName: account.name
  }));
  await setServicesCache(env, account.id, servicesWithAccount);
  return servicesWithAccount;
}
__name(refreshAccountServices, "refreshAccountServices");
async function handleGetServices(request, env, ctx) {
  try {
    const url = new URL(request.url);
    const forceRefresh = url.searchParams.get("refresh") === "true";
    const accounts = await getAccounts(env);
    if (accounts.length === 0) {
      return jsonResponse({
        services: [],
        cachedAt: null
      });
    }
    const cacheResults = await getAllServicesCaches(env, accounts);
    let allServices = [];
    const refreshPromises = [];
    const cacheTimes = [];
    const needsSyncRefresh = [];
    for (const { accountId, account, cache } of cacheResults) {
      if (forceRefresh || !cache) {
        needsSyncRefresh.push({ accountId, account });
      } else if (cache.status === "stale") {
        allServices.push(...cache.services);
        cacheTimes.push(cache.cachedAt);
        refreshPromises.push(refreshAccountServices(env, account));
      } else {
        allServices.push(...cache.services);
        cacheTimes.push(cache.cachedAt);
      }
    }
    if (needsSyncRefresh.length > 0) {
      const refreshResults = await Promise.allSettled(
        needsSyncRefresh.map(({ account }) => refreshAccountServices(env, account))
      );
      refreshResults.forEach((result, index) => {
        if (result.status === "fulfilled") {
          allServices.push(...result.value);
          cacheTimes.push(Date.now());
        } else {
          console.error(`\u5237\u65B0\u8D26\u6237 ${needsSyncRefresh[index].account.name} \u5931\u8D25:`, result.reason);
        }
      });
    }
    if (refreshPromises.length > 0 && ctx && ctx.waitUntil) {
      ctx.waitUntil(
        Promise.allSettled(refreshPromises).then((results) => {
          results.forEach((result, index) => {
            if (result.status === "rejected") {
              console.error("\u540E\u53F0\u5237\u65B0\u5931\u8D25:", result.reason);
            }
          });
        })
      );
    }
    let oldestCacheTime = Date.now();
    if (cacheTimes.length > 0) {
      oldestCacheTime = Math.min(...cacheTimes);
    }
    const serviceSettings = await readServiceKeepaliveSettings(env, allServices.map((service) => service.id));
    const accountsById = new Map(accounts.map((account) => [account.id, account]));
    allServices = allServices.map((service) => ({
      ...service,
      accountEmail: accountsById.get(service.accountId)?.email || "",
      keepalive: serviceSettings[service.id]
    }));
    allServices.sort((a, b) => {
      const accountA = (a.accountName || "").toLowerCase();
      const accountB = (b.accountName || "").toLowerCase();
      if (accountA !== accountB) return accountA < accountB ? -1 : 1;
      const nameA = (a.name || "").toLowerCase();
      const nameB = (b.name || "").toLowerCase();
      if (nameA !== nameB) return nameA < nameB ? -1 : 1;
      const idA = a.id || "";
      const idB = b.id || "";
      if (idA !== idB) return idA < idB ? -1 : 1;
      return 0;
    });
    return jsonResponse({
      services: allServices,
      cachedAt: oldestCacheTime
    });
  } catch (error) {
    console.error("\u83B7\u53D6\u670D\u52A1\u51FA\u9519:", error);
    return jsonResponse({ error: "\u83B7\u53D6\u670D\u52A1\u5931\u8D25" }, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}
__name(handleGetServices, "handleGetServices");
async function handleDeploy(request, env) {
  try {
    const { data, error: parseError } = await safeParseJson(request);
    if (parseError) {
      return jsonResponse({ error: parseError }, HTTP_STATUS.BAD_REQUEST);
    }
    const { accountId, serviceId } = data || {};
    if (!accountId || !serviceId) {
      return jsonResponse({ error: "\u7F3A\u5C11\u5FC5\u9700\u53C2\u6570: accountId \u548C serviceId" }, HTTP_STATUS.BAD_REQUEST);
    }
    return withAccount(
      env,
      accountId,
      { notFoundMessage: "\u627E\u4E0D\u5230\u8D26\u6237", errorLogLabel: "\u89E6\u53D1\u90E8\u7F72\u51FA\u9519:", errorResponseMessage: "\u89E6\u53D1\u90E8\u7F72\u5931\u8D25" },
      async (account) => {
        const deployResult = await triggerDeployment(account, serviceId);
        await invalidateServicesCache(env, account.id);
        return jsonResponse(deployResult);
      }
    );
  } catch (error) {
    console.error("\u89E6\u53D1\u90E8\u7F72\u51FA\u9519:", error);
    return jsonResponse({ error: "\u89E6\u53D1\u90E8\u7F72\u5931\u8D25" }, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}
__name(handleDeploy, "handleDeploy");

// src/handlers/events.js
init_response();
init_helpers();
async function handleGetEvents(request, match, env) {
  const accountNameOrId = match[1];
  const serviceId = match[2];
  return withAccount(
    env,
    accountNameOrId,
    { notFoundMessage: "\u627E\u4E0D\u5230\u8D26\u6237", errorLogLabel: "\u83B7\u53D6\u4E8B\u4EF6\u65E5\u5FD7\u51FA\u9519:", errorResponseMessage: "\u83B7\u53D6\u4E8B\u4EF6\u65E5\u5FD7\u5931\u8D25" },
    async (account) => {
      const events = await getEventsForService(account, serviceId);
      return jsonResponse(events);
    }
  );
}
__name(handleGetEvents, "handleGetEvents");

// src/handlers/envVars.js
init_response();
init_helpers();
init_constants();
async function handleGetEnvVars(request, match, env) {
  const accountNameOrId = match[1];
  const serviceId = match[2];
  return withAccount(
    env,
    accountNameOrId,
    { notFoundMessage: "\u627E\u4E0D\u5230\u8D26\u6237", errorLogLabel: "\u83B7\u53D6\u73AF\u5883\u53D8\u91CF\u51FA\u9519:", errorResponseMessage: "\u83B7\u53D6\u73AF\u5883\u53D8\u91CF\u5931\u8D25" },
    async (account) => {
      const envVars = await getEnvVarsForService(account, serviceId);
      return jsonResponse(envVars);
    }
  );
}
__name(handleGetEnvVars, "handleGetEnvVars");
async function handleUpdateAllEnvVars(request, match, env) {
  const accountNameOrId = match[1];
  const serviceId = match[2];
  return withAccount(
    env,
    accountNameOrId,
    { notFoundMessage: "\u627E\u4E0D\u5230\u8D26\u6237", errorLogLabel: "\u66F4\u65B0\u73AF\u5883\u53D8\u91CF\u51FA\u9519:", errorResponseMessage: "\u66F4\u65B0\u73AF\u5883\u53D8\u91CF\u5931\u8D25" },
    async (account) => {
      const { data: envVars, error: parseError } = await safeParseJson(request);
      if (parseError) {
        return jsonResponse({ error: parseError }, HTTP_STATUS.BAD_REQUEST);
      }
      if (!Array.isArray(envVars)) {
        return jsonResponse({ error: "\u73AF\u5883\u53D8\u91CF\u5FC5\u987B\u662F\u6570\u7EC4\u683C\u5F0F" }, HTTP_STATUS.BAD_REQUEST);
      }
      const result = await updateAllEnvVarsForService(account, serviceId, envVars);
      return jsonResponse(result);
    }
  );
}
__name(handleUpdateAllEnvVars, "handleUpdateAllEnvVars");
async function handleUpdateSingleEnvVar(request, match, env) {
  const accountNameOrId = match[1];
  const serviceId = match[2];
  const envVarKey = match[3];
  return withAccount(
    env,
    accountNameOrId,
    { notFoundMessage: "\u627E\u4E0D\u5230\u8D26\u6237", errorLogLabel: "\u66F4\u65B0\u73AF\u5883\u53D8\u91CF\u51FA\u9519:", errorResponseMessage: "\u66F4\u65B0\u73AF\u5883\u53D8\u91CF\u5931\u8D25" },
    async (account) => {
      const { data, error: parseError } = await safeParseJson(request);
      if (parseError) {
        return jsonResponse({ error: parseError }, HTTP_STATUS.BAD_REQUEST);
      }
      const { value } = data || {};
      if (value === void 0) {
        return jsonResponse({ error: "\u7F3A\u5C11\u5FC5\u9700\u53C2\u6570: value" }, HTTP_STATUS.BAD_REQUEST);
      }
      const result = await updateSingleEnvVarForService(account, serviceId, envVarKey, value);
      return jsonResponse(result);
    }
  );
}
__name(handleUpdateSingleEnvVar, "handleUpdateSingleEnvVar");
async function handleDeleteEnvVar(request, match, env) {
  const accountNameOrId = match[1];
  const serviceId = match[2];
  const envVarKey = match[3];
  return withAccount(
    env,
    accountNameOrId,
    { notFoundMessage: "\u627E\u4E0D\u5230\u8D26\u6237", errorLogLabel: "\u5220\u9664\u73AF\u5883\u53D8\u91CF\u51FA\u9519:", errorResponseMessage: "\u5220\u9664\u73AF\u5883\u53D8\u91CF\u5931\u8D25" },
    async (account) => {
      await deleteEnvVarForService(account, serviceId, envVarKey);
      return noContentResponse();
    }
  );
}
__name(handleDeleteEnvVar, "handleDeleteEnvVar");

// src/handlers/serviceControl.js
init_response();
init_helpers();
init_constants();
function createServiceControlHandler(apiFn, errorLogLabel, successMessage, invalidateCache = true) {
  return async (request, match, env) => {
    const [, accountId, serviceId] = match;
    return withAccount(
      env,
      accountId,
      { notFoundMessage: "\u8D26\u6237\u4E0D\u5B58\u5728", errorLogLabel, errorResponseMessage: null },
      async (account) => {
        const result = await apiFn(account, serviceId);
        if (invalidateCache) {
          await invalidateServicesCache(env, account.id);
        }
        return jsonResponse({ success: true, message: successMessage, data: result });
      }
    );
  };
}
__name(createServiceControlHandler, "createServiceControlHandler");
function createDeployControlHandler(apiFn, errorLogLabel, successMessage) {
  return async (request, match, env) => {
    const [, accountId, deployId] = match;
    return withAccount(
      env,
      accountId,
      { notFoundMessage: "\u8D26\u6237\u4E0D\u5B58\u5728", errorLogLabel, errorResponseMessage: null },
      async (account) => {
        const result = await apiFn(account, deployId);
        await invalidateServicesCache(env, account.id);
        return jsonResponse({ success: true, message: successMessage, data: result });
      }
    );
  };
}
__name(createDeployControlHandler, "createDeployControlHandler");
async function handleGetServiceDetails(request, match, env) {
  const [, accountId, serviceId] = match;
  return withAccount(
    env,
    accountId,
    { notFoundMessage: "\u8D26\u6237\u4E0D\u5B58\u5728", errorLogLabel: "\u83B7\u53D6\u670D\u52A1\u8BE6\u60C5\u5931\u8D25:", errorResponseMessage: null },
    async (account) => {
      const service = await getServiceDetails(account, serviceId);
      return jsonResponse(service);
    }
  );
}
__name(handleGetServiceDetails, "handleGetServiceDetails");
var handleSuspendService = createServiceControlHandler(
  suspendService,
  "\u6682\u505C\u670D\u52A1\u5931\u8D25:",
  "\u670D\u52A1\u5DF2\u6682\u505C"
);
var handleResumeService = createServiceControlHandler(
  resumeService,
  "\u6062\u590D\u670D\u52A1\u5931\u8D25:",
  "\u670D\u52A1\u5DF2\u6062\u590D"
);
var handleRestartService = createServiceControlHandler(
  restartService,
  "\u91CD\u542F\u670D\u52A1\u5931\u8D25:",
  "\u670D\u52A1\u5DF2\u91CD\u542F"
);
async function handleGetDeploys(request, match, env) {
  const [, accountId, serviceId] = match;
  return withAccount(
    env,
    accountId,
    { notFoundMessage: "\u8D26\u6237\u4E0D\u5B58\u5728", errorLogLabel: "\u83B7\u53D6\u90E8\u7F72\u5217\u8868\u5931\u8D25:", errorResponseMessage: null },
    async (account) => {
      const url = new URL(request.url);
      const limit = clampNumber(url.searchParams.get("limit"), 10, VALIDATION_CONFIG.MIN_LIMIT, VALIDATION_CONFIG.MAX_DEPLOY_LIMIT);
      const deploys = await getDeploysForService(account, serviceId, limit);
      return jsonResponse(deploys);
    }
  );
}
__name(handleGetDeploys, "handleGetDeploys");
var handleCancelDeploy = createDeployControlHandler(
  cancelDeploy,
  "\u53D6\u6D88\u90E8\u7F72\u5931\u8D25:",
  "\u90E8\u7F72\u5DF2\u53D6\u6D88"
);
var handleRollbackDeploy = createDeployControlHandler(
  rollbackDeploy,
  "\u56DE\u6EDA\u90E8\u7F72\u5931\u8D25:",
  "\u5DF2\u56DE\u6EDA\u5230\u6B64\u90E8\u7F72"
);

// src/handlers/monitoring.js
init_response();
init_helpers();
init_constants();
async function handleGetInstances(request, match, env) {
  const [, accountId, serviceId] = match;
  return withAccount(
    env,
    accountId,
    { notFoundMessage: "\u8D26\u6237\u4E0D\u5B58\u5728", errorLogLabel: "\u83B7\u53D6\u5B9E\u4F8B\u5217\u8868\u5931\u8D25:", errorResponseMessage: null },
    async (account) => {
      const instances = await getServiceInstances(account, serviceId);
      return jsonResponse(instances);
    }
  );
}
__name(handleGetInstances, "handleGetInstances");
async function handleGetLogs(request, match, env) {
  const [, accountId, serviceId] = match;
  return withAccount(
    env,
    accountId,
    { notFoundMessage: "\u8D26\u6237\u4E0D\u5B58\u5728", errorLogLabel: "\u83B7\u53D6\u65E5\u5FD7\u5931\u8D25:", errorResponseMessage: null },
    async (account) => {
      const url = new URL(request.url);
      const levelFilter = url.searchParams.get("level") || void 0;
      const options = {
        startTime: url.searchParams.get("startTime") || void 0,
        endTime: url.searchParams.get("endTime") || void 0,
        limit: clampNumber(url.searchParams.get("limit"), 20, VALIDATION_CONFIG.MIN_LIMIT, VALIDATION_CONFIG.MAX_DEPLOY_LIMIT)
      };
      const data = await getServiceLogs(account, serviceId, options);
      let logs = data.logs || [];
      if (levelFilter) {
        logs = logs.filter((log) => {
          const levelLabel = log.labels?.find((l) => l.name === "level");
          const logLevel = (levelLabel?.value || "").toLowerCase();
          return logLevel === levelFilter.toLowerCase();
        });
      }
      const formattedLogs = logs.map((log) => {
        const levelLabel = log.labels?.find((l) => l.name === "level");
        const level = levelLabel?.value || "info";
        let message;
        if (typeof log.message === "object") {
          message = log.message.message || JSON.stringify(log.message);
        } else {
          message = log.message || "";
        }
        return {
          id: log.id,
          timestamp: log.timestamp,
          level,
          message
        };
      });
      return jsonResponse({
        logs: formattedLogs,
        hasMore: data.hasMore,
        nextStartTime: data.nextStartTime,
        nextEndTime: data.nextEndTime
      });
    }
  );
}
__name(handleGetLogs, "handleGetLogs");
async function handleScaleService(request, match, env) {
  const [, accountId, serviceId] = match;
  return withAccount(
    env,
    accountId,
    { notFoundMessage: "\u8D26\u6237\u4E0D\u5B58\u5728", errorLogLabel: "\u6269\u7F29\u5BB9\u670D\u52A1\u5931\u8D25:", errorResponseMessage: null },
    async (account) => {
      const { data, error: parseError } = await safeParseJson(request);
      if (parseError) {
        return jsonResponse({ error: parseError }, HTTP_STATUS.BAD_REQUEST);
      }
      const numInstances = parseInt(data?.numInstances, 10);
      if (isNaN(numInstances) || numInstances < 0) {
        return jsonResponse({ error: "\u65E0\u6548\u7684\u5B9E\u4F8B\u6570\u91CF" }, HTTP_STATUS.BAD_REQUEST);
      }
      if (numInstances > VALIDATION_CONFIG.MAX_INSTANCES) {
        return jsonResponse({ error: `\u5B9E\u4F8B\u6570\u91CF\u4E0D\u80FD\u8D85\u8FC7 ${VALIDATION_CONFIG.MAX_INSTANCES}` }, HTTP_STATUS.BAD_REQUEST);
      }
      const result = await scaleServiceInstances(account, serviceId, numInstances);
      await invalidateServicesCache(env, account.id);
      return jsonResponse({ success: true, message: `\u670D\u52A1\u5DF2\u6269\u7F29\u5BB9\u81F3 ${numInstances} \u4E2A\u5B9E\u4F8B`, data: result });
    }
  );
}
__name(handleScaleService, "handleScaleService");

// src/handlers/accounts.js
init_response();
init_helpers();
init_constants();
async function handleGetAccounts(request, env) {
  try {
    const accounts = await getAccounts(env);
    const safeAccounts = accounts.map((acc) => ({
      id: acc.id,
      name: acc.name,
      email: acc.email || "",
      ownerName: acc.ownerName || acc.name,
      apiKeyPreview: getApiKeyPreview(acc.apiKey),
      createdAt: acc.createdAt || (/* @__PURE__ */ new Date()).toISOString(),
      updatedAt: acc.updatedAt
    }));
    return jsonResponse(safeAccounts);
  } catch (error) {
    console.error("\u83B7\u53D6\u8D26\u6237\u5217\u8868\u51FA\u9519:", error);
    return jsonResponse({ error: "\u83B7\u53D6\u8D26\u6237\u5217\u8868\u5931\u8D25" }, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}
__name(handleGetAccounts, "handleGetAccounts");
async function handleRevealAccountApiKey(request, match, env) {
  try {
    const accountId = match[1];
    const { data, error: parseError } = await safeParseJson(request);
    if (parseError) {
      return jsonResponse({ error: parseError }, HTTP_STATUS.BAD_REQUEST);
    }
    if (data?.confirm !== true || Object.keys(data || {}).some((key) => key !== "confirm")) {
      return jsonResponse({ error: "请确认查看 API Key" }, HTTP_STATUS.BAD_REQUEST);
    }
    const accounts = await getAccounts(env);
    const account = accounts.find((item) => item.id === accountId);
    if (!account) {
      return jsonResponse({ error: "账户不存在" }, HTTP_STATUS.NOT_FOUND);
    }
    if (typeof account.apiKey !== "string" || !account.apiKey.trim()) {
      return jsonResponse({ error: "该账户没有可用的 API Key" }, HTTP_STATUS.NOT_FOUND);
    }
    return jsonResponse({
      id: account.id,
      apiKey: account.apiKey,
      expiresInSeconds: 30,
      revealedAt: (/* @__PURE__ */ new Date()).toISOString()
    });
  } catch (error) {
    console.error("获取账户 API Key 失败:", error);
    return jsonResponse({ error: "获取 API Key 失败" }, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}
__name(handleRevealAccountApiKey, "handleRevealAccountApiKey");
async function handleAddAccount(request, env) {
  try {
    const { data, error: parseError } = await safeParseJson(request);
    if (parseError) {
      return jsonResponse({ error: parseError }, HTTP_STATUS.BAD_REQUEST);
    }
    const { name, apiKey } = data || {};
    if (!name || !name.trim()) {
      return jsonResponse({ error: "\u8D26\u6237\u540D\u79F0\u4E0D\u80FD\u4E3A\u7A7A" }, HTTP_STATUS.BAD_REQUEST);
    }
    if (!apiKey || !apiKey.trim()) {
      return jsonResponse({ error: "API Key \u4E0D\u80FD\u4E3A\u7A7A" }, HTTP_STATUS.BAD_REQUEST);
    }
    let ownerInfo;
    try {
      ownerInfo = await testRenderApiKey(apiKey.trim());
    } catch (error) {
      return jsonResponse({
        error: "API Key \u65E0\u6548\u6216\u65E0\u6CD5\u8FDE\u63A5\u5230 Render API"
      }, HTTP_STATUS.BAD_REQUEST);
    }
    const accounts = await getAccounts(env);
    if (accounts.some((acc) => acc.name.toLowerCase() === name.trim().toLowerCase())) {
      return jsonResponse({ error: "\u8D26\u6237\u540D\u79F0\u5DF2\u5B58\u5728" }, HTTP_STATUS.BAD_REQUEST);
    }
    if (accounts.some((acc) => acc.email === ownerInfo.ownerEmail)) {
      return jsonResponse({ error: "\u8BE5 Render \u8D26\u6237\u5DF2\u6DFB\u52A0" }, HTTP_STATUS.BAD_REQUEST);
    }
    const newAccount = {
      id: generateAccountId(),
      name: name.trim(),
      apiKey: apiKey.trim(),
      email: ownerInfo.ownerEmail,
      ownerName: ownerInfo.ownerName,
      ownerId: ownerInfo.ownerId,
      ownerType: ownerInfo.ownerType,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    accounts.push(newAccount);
    await saveAccounts(accounts, env);
    return jsonResponse({
      id: newAccount.id,
      name: newAccount.name,
      email: newAccount.email,
      ownerName: newAccount.ownerName,
      apiKeyPreview: getApiKeyPreview(newAccount.apiKey),
      createdAt: newAccount.createdAt
    });
  } catch (error) {
    console.error("\u6DFB\u52A0\u8D26\u6237\u51FA\u9519:", error);
    return jsonResponse({ error: "\u6DFB\u52A0\u8D26\u6237\u5931\u8D25" }, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}
__name(handleAddAccount, "handleAddAccount");
async function handleUpdateAccount(request, match, env) {
  try {
    const accountId = match[1];
    const { data, error: parseError } = await safeParseJson(request);
    if (parseError) {
      return jsonResponse({ error: parseError }, HTTP_STATUS.BAD_REQUEST);
    }
    const { name, apiKey } = data || {};
    const accounts = await getAccounts(env);
    const accountIndex = accounts.findIndex((acc) => acc.id === accountId);
    if (accountIndex === -1) {
      return jsonResponse({ error: "\u8D26\u6237\u4E0D\u5B58\u5728" }, HTTP_STATUS.NOT_FOUND);
    }
    let needsSave = false;
    if (name && name.trim()) {
      const nameExists = accounts.some(
        (acc, idx) => idx !== accountIndex && acc.name.toLowerCase() === name.trim().toLowerCase()
      );
      if (nameExists) {
        return jsonResponse({ error: "\u8D26\u6237\u540D\u79F0\u5DF2\u5B58\u5728" }, HTTP_STATUS.BAD_REQUEST);
      }
      accounts[accountIndex].name = name.trim();
      needsSave = true;
    }
    if (apiKey && apiKey.trim()) {
      let ownerInfo;
      try {
        ownerInfo = await testRenderApiKey(apiKey.trim());
      } catch (error) {
        return jsonResponse({
          error: "API Key \u65E0\u6548\u6216\u65E0\u6CD5\u8FDE\u63A5\u5230 Render API"
        }, HTTP_STATUS.BAD_REQUEST);
      }
      const emailExists = accounts.some(
        (acc, idx) => idx !== accountIndex && acc.email === ownerInfo.ownerEmail
      );
      if (emailExists) {
        return jsonResponse({ error: "\u8BE5 Render \u8D26\u6237\u5DF2\u88AB\u5176\u4ED6\u8D26\u6237\u4F7F\u7528" }, HTTP_STATUS.BAD_REQUEST);
      }
      accounts[accountIndex].apiKey = apiKey.trim();
      accounts[accountIndex].email = ownerInfo.ownerEmail;
      accounts[accountIndex].ownerName = ownerInfo.ownerName;
      accounts[accountIndex].ownerId = ownerInfo.ownerId;
      accounts[accountIndex].ownerType = ownerInfo.ownerType;
      needsSave = true;
    }
    if (!needsSave) {
      return jsonResponse({ error: "\u6CA1\u6709\u8981\u66F4\u65B0\u7684\u5185\u5BB9" }, HTTP_STATUS.BAD_REQUEST);
    }
    accounts[accountIndex].updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    await saveAccounts(accounts, env);
    const updatedAccount = accounts[accountIndex];
    return jsonResponse({
      id: updatedAccount.id,
      name: updatedAccount.name,
      email: updatedAccount.email,
      ownerName: updatedAccount.ownerName,
      apiKeyPreview: getApiKeyPreview(updatedAccount.apiKey),
      updatedAt: updatedAccount.updatedAt
    });
  } catch (error) {
    console.error("\u66F4\u65B0\u8D26\u6237\u51FA\u9519:", error);
    return jsonResponse({ error: "\u66F4\u65B0\u8D26\u6237\u5931\u8D25" }, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}
__name(handleUpdateAccount, "handleUpdateAccount");
async function handleDeleteAccount(request, match, env) {
  try {
    const accountId = match[1];
    const accounts = await getAccounts(env);
    const filteredAccounts = accounts.filter((acc) => acc.id !== accountId);
    if (filteredAccounts.length === accounts.length) {
      return jsonResponse({ error: "\u8D26\u6237\u4E0D\u5B58\u5728" }, HTTP_STATUS.NOT_FOUND);
    }
    await saveAccounts(filteredAccounts, env);
    return new Response(null, { status: HTTP_STATUS.NO_CONTENT });
  } catch (error) {
    console.error("\u5220\u9664\u8D26\u6237\u51FA\u9519:", error);
    return jsonResponse({ error: "\u5220\u9664\u8D26\u6237\u5931\u8D25" }, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}
__name(handleDeleteAccount, "handleDeleteAccount");
async function handleTestAccount(request, env) {
  try {
    const { data, error: parseError } = await safeParseJson(request);
    if (parseError) {
      return jsonResponse({ error: parseError }, HTTP_STATUS.BAD_REQUEST);
    }
    const { apiKey } = data || {};
    if (!apiKey || !apiKey.trim()) {
      return jsonResponse({ error: "API Key \u4E0D\u80FD\u4E3A\u7A7A" }, HTTP_STATUS.BAD_REQUEST);
    }
    try {
      const ownerInfo = await testRenderApiKey(apiKey.trim());
      return jsonResponse({
        success: true,
        message: "API Key \u6709\u6548",
        ownerName: ownerInfo.ownerName,
        ownerEmail: ownerInfo.ownerEmail,
        ownerType: ownerInfo.ownerType
      });
    } catch (error) {
      return jsonResponse({
        success: false,
        error: "API Key \u65E0\u6548\u6216\u65E0\u6CD5\u8FDE\u63A5\u5230 Render API"
      }, HTTP_STATUS.BAD_REQUEST);
    }
  } catch (error) {
    console.error("\u6D4B\u8BD5\u8D26\u6237\u8FDE\u63A5\u51FA\u9519:", error);
    return jsonResponse({
      error: "\u6D4B\u8BD5\u8FDE\u63A5\u5931\u8D25"
    }, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}
__name(handleTestAccount, "handleTestAccount");

// src/handlers/pages.js
init_login();

// src/views/dashboard.js
init_response();
init_styles();
init_sharedScript();

// src/views/dashboardScript.js
var dashboardScript = `
let currentServiceId = '';
let currentAccountId = '';
let currentServiceName = '';
let allEnvVars = [];
let allServices = [];
let isFormVisible = false;
let editingKey = null;
let lastCachedAt = null;
let lastKeepaliveStatus = null;

// \u7981\u6B62/\u6062\u590D body \u6EDA\u52A8
function lockBodyScroll() {
  document.body.style.overflow = 'hidden';
}

function unlockBodyScroll() {
  document.body.style.overflow = '';
}

// \u683C\u5F0F\u5316\u7F13\u5B58\u65F6\u95F4
function formatCacheTime(cachedAt) {
  if (!cachedAt) return '';

  const now = Date.now();
  const diffMs = now - cachedAt;
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);

  if (diffMinutes < 1) {
    return '\u521A\u521A';
  } else if (diffMinutes < 60) {
    return diffMinutes + ' \u5206\u949F\u524D';
  } else {
    const date = new Date(cachedAt);
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  }
}

// \u66F4\u65B0\u7F13\u5B58\u4FE1\u606F\u663E\u793A
function updateCacheInfo(cachedAt) {
  lastCachedAt = cachedAt;
  const cacheInfo = document.getElementById('cacheInfo');
  if (cacheInfo && cachedAt) {
    cacheInfo.textContent = '\u66F4\u65B0\u4E8E ' + formatCacheTime(cachedAt);
  }
}

// \u5B9A\u671F\u66F4\u65B0\u7F13\u5B58\u663E\u793A\u65F6\u95F4
setInterval(function() {
  if (lastCachedAt) {
    updateCacheInfo(lastCachedAt);
  }
}, 30000);

function formatKeepaliveTime(value) {
  if (!value) return '暂无记录';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '无效时间';
  return date.toLocaleString('zh-CN', { hour12: false });
}

function formatKeepaliveInputTime(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (number) => String(number).padStart(2, '0');
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()) + 'T' + pad(date.getHours()) + ':' + pad(date.getMinutes());
}

function keepaliveStatusMeta(status, metrics, run) {
  if (status === 'skipped') return { label: '自动保活已关闭', className: 'muted' };
  if (metrics?.criticalStale) return { label: '心跳超时', className: 'danger' };
  if (metrics?.currentStale) return { label: '心跳延迟', className: 'warning' };
  if (Number(run?.unhealthyCount || 0) > 0) return { label: '服务异常', className: 'warning' };
  if (Number(metrics?.riskIntervals15m24h || 0) > 0) return { label: '近期有超时', className: 'warning' };
  if (Number(metrics?.missedRounds24h || 0) > 0) return { label: '近期有漏轮', className: 'warning' };
  if (status === 'success') return { label: '全部正常', className: 'success' };
  if (status === 'partial_failure') return { label: '部分异常', className: 'warning' };
  if (status === 'failed') return { label: '执行失败', className: 'danger' };
  return { label: '执行中', className: 'muted' };
}

let keepaliveIntervalDraft = null;
let keepaliveSettingsBusy = false;
const targetRetryBusy = new Set();
const localTargetRetries = new Map();
const targetRetryErrors = new Map();
const serviceSettingsBusy = new Set();
const localServiceSettings = new Map();
let keepaliveView = 'attention';
function serviceSetting(service, payload = lastKeepaliveStatus) {
  const candidates = [service?.keepalive, payload?.serviceSettings?.[service?.id], localServiceSettings.get(service?.id)].filter(Boolean);
  candidates.sort((a, b) => Date.parse(b.updatedAt || '1970-01-01') - Date.parse(a.updatedAt || '1970-01-01'));
  return candidates[0] || { enabled: true, revision: 'default', updatedAt: null };
}
function autoKeepaliveControl(service) {
  const setting = serviceSetting(service);
  const busy = serviceSettingsBusy.has(service.id);
  return '<div class="auto-keepalive-control"><span>' + (busy ? '保存中' : setting.enabled ? '自动保活' : '已关闭') + '</span><button type="button" role="switch" class="auto-keepalive-switch" data-auto-service="' + escapeAttribute(service.id) + '" aria-label="自动保活 ' + escapeAttribute(service.name || service.id) + '" aria-checked="' + setting.enabled + '" aria-busy="' + busy + '" ' + (busy ? 'disabled' : '') + '><span aria-hidden="true"></span></button></div>';
}
function redrawKeepaliveControls() {
  renderKeepaliveStatus(lastKeepaliveStatus);
  renderServices(allServices);
  applyFilters();
}
async function toggleServiceKeepalive(id) {
  const service = allServices.find((item) => item.id === id);
  if (!service || serviceSettingsBusy.has(id)) return;
  const previous = serviceSetting(service);
  const fromPanel = !!document.activeElement?.closest('#keepalivePanel');
  serviceSettingsBusy.add(id);
  redrawKeepaliveControls();
  try {
    const result = await apiJson('/api/keepalive/service', { method: 'PUT', body: {
      accountId: service.accountId, serviceId: id, enabled: !previous.enabled, revision: previous.revision
    } });
    localServiceSettings.set(id, result.setting);
    service.keepalive = result.setting;
    showNotification(service.name + (result.setting.enabled ? '：已开启自动保活' : '：已关闭自动保活'), 'success');
  } catch (error) {
    showNotification('保存未确认：' + (error?.message || String(error)), 'error');
    await fetchServices(false);
  } finally {
    serviceSettingsBusy.delete(id);
    redrawKeepaliveControls();
    const updated = serviceSetting(service);
    if (updated.enabled !== previous.enabled && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelectorAll('[data-auto-service]').forEach((button) => {
        if (button.dataset.autoService !== id) return;
        button.querySelector('span').animate([
          { transform: 'translateX(' + (previous.enabled ? 16 : 0) + 'px)' },
          { transform: 'translateX(' + (updated.enabled ? 18 : -2) + 'px)', offset: .65 },
          { transform: 'translateX(' + (updated.enabled ? 16 : 0) + 'px)' }
        ], { duration: 350, easing: 'ease-out' });
      });
    }
    const focus = [...document.querySelectorAll((fromPanel ? '#keepalivePanel ' : '#services-container ') + '[data-auto-service]')].find((button) => button.dataset.autoService === id) || document.querySelector('[data-keepalive-view="' + keepaliveView + '"]');
    focus?.focus({ preventScroll: true });
  }
}
// Lucide refresh-cw, ISC license: https://lucide.dev/license
const retryIcon = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>';
function latestTargetRetry(id, payload) {
  const remote = payload?.targetRetries?.[id];
  const local = localTargetRetries.get(id);
  return Date.parse(local?.completedAt || 0) > Date.parse(remote?.completedAt || remote?.startedAt || 0) ? local : remote || local;
}
function renderKeepaliveTarget(item, payload) {
  if (!item.target) return '<div class="keepalive-detail-item ' + item.className + '"><div class="keepalive-detail-copy"><b>' + item.name + '</b><em>' + item.detail + '</em></div></div>';
  const target = item.target;
  const service = allServices.find((service) => service.id === target.id);
  const enabled = serviceSetting(service || target, payload).enabled;
  const retry = latestTargetRetry(target.id, payload);
  const fresh = retry && Date.parse(retry.completedAt || retry.startedAt) >= Date.parse(target.completedAt || payload?.lastRun?.startedAt || 0);
  const running = targetRetryBusy.has(target.id) || (retry?.state === 'running' && Date.now() - Date.parse(retry.startedAt) < 90000);
  const result = fresh && retry.state === 'completed' ? retry : target;
  const tone = !enabled ? 'muted' : result.healthy ? 'success' : result.success ? 'warning' : result.completedAt ? 'danger' : 'muted';
  const description = result.status ? 'HTTP ' + result.status + (result.healthy ? ' · 正常' : ' · 异常') : result.error || '等待首轮';
  const note = targetRetryErrors.get(target.id) || (fresh ? (retry.state === 'running' ? (running ? '手动保活正在执行' : '上次执行结果未确认，可再次重试') : '手动保活 · ' + formatKeepaliveTime(retry.completedAt)) : '最近一轮 · ' + formatKeepaliveTime(target.completedAt));
  return '<div class="keepalive-detail-item ' + tone + '" data-target-id="' + escapeAttribute(target.id) + '"><div class="keepalive-detail-copy"><div class="target-title"><b>' + escapeHtml(target.name || target.id) + '</b><span class="morph-badge ' + (running ? 'loading' : tone) + '"><i aria-hidden="true"></i>' + escapeHtml(running ? '执行中' : description) + '</span></div><span class="target-retry-note">' + escapeHtml(service?.accountName || '') + (service?.accountEmail ? ' · ' + escapeHtml(service.accountEmail) : '') + '</span><span class="target-retry-note">' + escapeHtml(!enabled ? '已退出自动保活 · 历史结果保留' : note) + '</span></div><div class="target-actions">' + (service ? autoKeepaliveControl(service) : '') + '<button type="button" class="target-retry-btn" data-retry-target="' + escapeAttribute(target.id) + '" aria-label="重试保活 ' + escapeAttribute(target.name || target.id) + '" aria-busy="' + running + '" ' + (running || service?.suspended === 'suspended' ? 'disabled' : '') + '>' + retryIcon + '<span>' + (running ? '执行中…' : '重试保活') + '</span></button></div></div>';
}
async function retryKeepaliveTarget(id) {
  if (targetRetryBusy.has(id)) return;
  targetRetryBusy.add(id);
  targetRetryErrors.delete(id);
  renderKeepaliveStatus(lastKeepaliveStatus);
  document.querySelectorAll('[data-retry-target]').forEach((button) => {
    if (button.dataset.retryTarget !== id) return;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.querySelector('span').textContent = '执行中…';
  });
  try {
    const response = await apiJson('/api/keepalive/target', { method: 'POST', body: { serviceId: id } });
    localTargetRetries.set(id, response.result);
    if (!response.persisted) targetRetryErrors.set(id, response.warning);
    const result = response.result;
    showNotification(result.name + '：' + (result.healthy ? '保活成功，HTTP ' + result.status : result.status ? '已收到 HTTP ' + result.status + '，服务仍异常' : '保活失败，' + (result.error || '未收到响应')), result.healthy ? 'success' : 'error');
  } catch (error) {
    targetRetryErrors.set(id, error?.message || '保活请求失败');
    showNotification('单服务保活失败：' + (error?.message || String(error)), 'error');
  } finally {
    targetRetryBusy.delete(id);
    renderKeepaliveStatus(lastKeepaliveStatus);
  }
}
function renderKeepaliveStatus(payload) {
  lastKeepaliveStatus = payload;
  const panel = document.getElementById('keepalivePanel');
  if (!panel) return;
  const previousBadges = new Map([...panel.querySelectorAll('[data-target-id]')].map((row) => [row.dataset.targetId, row.querySelector('.morph-badge')?.textContent]));
  const run = payload?.lastRun;
  const metrics = payload?.metrics || {};
  const systemScope = payload?.scope || { label: '全系统', description: '已开启自动保活的未暂停服务' };
  const currentRun = payload?.currentRun || null;
  const scheduleMinutes = Number(payload?.schedule?.intervalMinutes || 10);
  const meta = keepaliveStatusMeta(run?.status, metrics, run);
  const recordedTargets = Array.isArray(run?.targets) ? run.targets : [];
  const targets = allServices.length ? allServices.filter((service) => service.url).map((service) => recordedTargets.find((target) => target.id === service.id) || service) : recordedTargets;
  const attention = targets.filter((target) => {
    const retry = latestTargetRetry(target.id, payload);
    const service = allServices.find((item) => item.id === target.id) || target;
    return service.suspended !== 'suspended' && serviceSetting(service, payload).enabled && (!target.healthy || (retry && Date.parse(retry.completedAt || retry.startedAt) >= Date.parse(target.completedAt || run?.startedAt || 0)));
  });
  const disabledTargets = targets.filter((target) => !serviceSetting(allServices.find((item) => item.id === target.id) || target, payload).enabled);
  const recentRetries = targets.map((target) => latestTargetRetry(target.id, payload)).filter((retry) => retry?.completedAt).sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt)).slice(0, 6);
  const detailItems = (keepaliveView === 'all' ? targets : keepaliveView === 'disabled' ? disabledTargets : attention).map((target) => ({ target }));
  const missedRounds = Number(metrics.missedRounds24h || 0);
  const riskIntervals = Number(metrics.riskIntervals15m24h || 0);
  const maxInterval = Number(metrics.maxIntervalMinutes24h || 0);
  const currentAgeValue = Number(metrics.lastRunAgeMinutes);
  const currentAge = Number.isFinite(currentAgeValue) ? currentAgeValue : null;
  const recentMissedRuns = Array.isArray(metrics.recentMissedRuns) ? metrics.recentMissedRuns : [];
  const selectedInterval = keepaliveIntervalDraft ?? scheduleMinutes;
  const intervalOptions = (payload?.schedule?.allowedIntervals || [5, 6, 10, 12, 15, 20, 30, 60]).map((minutes) =>
    '<option value="' + minutes + '"' + (minutes === selectedInterval ? ' selected' : '') + '>每 ' + minutes + ' 分钟</option>'
  ).join('');
  const scheduleNote = payload?.schedule?.syncError
    ? { text: payload.schedule.syncError, className: 'danger' }
    : !payload?.schedule?.canEdit
      ? { text: '后台尚未配置调度修改权限', className: 'danger' }
      : { text: '当前每 ' + scheduleMinutes + ' 分钟；备用保活错峰 2 分钟。' +
          (payload?.schedule?.pending ? '设置保存中。' : payload?.schedule?.confirmed ? '主备新轮次已确认。' : '等待主备新轮次确认，调度变更最多约 15 分钟传播。'), className: '' };
  const missedRunsHtml = recentMissedRuns.length
    ? recentMissedRuns.slice(0, 8).map((item) => {
      const missed = Number(item.missedRounds || 0);
      const interval = Number(item.intervalMinutes || 0);
      return '<div class="keepalive-missed-item"><b>' + escapeHtml(formatKeepaliveTime(item.scheduledAt)) + '</b><span>漏 ' + missed + ' 轮 · 与上一轮间隔 ' + interval.toFixed(1) + ' 分钟</span></div>';
    }).join('')
    : '<div class="keepalive-missed-empty">最近 24 小时没有检测到漏轮</div>';
  if (metrics.currentStale) {
    detailItems.unshift({
      name: '调度心跳',
      detail: currentAge === null ? '暂无有效执行记录' : '已 ' + currentAge.toFixed(1) + ' 分钟没有新轮次',
      className: metrics.criticalStale ? 'danger' : 'warning'
    });
  }
  panel.className = \`keepalive-panel \${meta.className}\`;
  panel.innerHTML = \`
    <div class="keepalive-header">
      <div class="keepalive-title-wrap">
        <span class="keepalive-pulse" aria-hidden="true"></span>
        <div>
          <h2>\${escapeHtml(systemScope.label || '全系统')}保活监控</h2>
          <p>最近一轮：\${formatKeepaliveTime(run?.finishedAt || run?.startedAt)} · 已关闭自动保活 \${disabledTargets.length} 项</p>
        </div>
      </div>
      <div class="keepalive-header-actions">
        <span class="keepalive-status morph-badge \${meta.className}"><i aria-hidden="true"></i>\${meta.label}</span>
        <button type="button" class="keepalive-refresh-btn" id="keepaliveRefreshBtn" title="刷新保活状态" aria-label="刷新保活状态">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
        </button>
      </div>
    </div>
    <div class="keepalive-metrics">
      <div><strong>\${run?.targetCount ?? 0}</strong><span>保活目标</span></div>
      <div><strong>\${run?.successCount ?? 0}</strong><span>已收到响应</span></div>
      <div><strong>\${run?.healthyCount ?? 0}</strong><span>2xx 健康</span></div>
      <div><strong>\${run?.failureCount ?? 0}</strong><span>超时/失败</span></div>
    </div>
    <div class="keepalive-metrics keepalive-history-metrics">
      <div><strong>\${metrics.observedRuns24h ?? 0}</strong><span>24h 已执行</span></div>
      <div><strong class="\${missedRounds ? 'warning' : ''}">\${missedRounds}</strong><span>24h 推算漏轮</span></div>
      <div><strong class="\${maxInterval >= 15 ? 'danger' : maxInterval >= 12 ? 'warning' : ''}">\${maxInterval.toFixed(1)}</strong><span>最长间隔/分钟</span></div>
      <div><strong class="\${riskIntervals ? 'danger' : ''}">\${riskIntervals}</strong><span>达到 15 分钟</span></div>
    </div>
    <div class="keepalive-workspace">
    <div class="keepalive-controls">
      <div class="keepalive-schedule-form">
        <div class="keepalive-scope-note"><b>自动保活设置</b><span>仅保活已开启的未暂停服务</span></div>
        <div class="keepalive-schedule-field">
          <label for="keepaliveInterval">自动保活间隔</label>
          <select id="keepaliveInterval" aria-describedby="keepaliveIntervalWarning" \${keepaliveSettingsBusy ? 'disabled' : ''}>\${intervalOptions}</select>
        </div>
        <button type="button" class="keepalive-action-btn" id="keepaliveScheduleBtn" \${keepaliveSettingsBusy || !payload?.schedule?.canEdit ? 'disabled' : ''}>\${keepaliveSettingsBusy ? '保存中…' : '保存间隔'}</button>
        <div class="keepalive-schedule-note \${scheduleNote.className}">\${escapeHtml(scheduleNote.text)} 服务开关保存后随下一轮生效，跨节点同步可能延迟。</div>
        <div class="keepalive-schedule-note danger" id="keepaliveIntervalWarning" \${selectedInterval < 15 ? 'hidden' : ''}>间隔达到 15 分钟，Render 免费服务可能休眠。</div>
      </div>
      <button type="button" class="keepalive-action-btn" id="keepaliveRunBtn" \${currentRun ? 'disabled' : ''}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 4v16l15-8z"/></svg>
        \${currentRun ? '全系统执行中…' : '立即保活全系统'}
      </button>
    </div>
    <div class="keepalive-targets">
      <div class="keepalive-list-header"><h3>服务保活</h3><div class="keepalive-tabs" role="group" aria-label="保活服务筛选">\${[['attention','需关注',attention.length],['all','全部',targets.length],['disabled','已关闭',disabledTargets.length]].map(([value,label,count]) => '<button type="button" data-keepalive-view="' + value + '" aria-pressed="' + (keepaliveView === value) + '">' + label + '<span>' + count + '</span></button>').join('')}</div></div>
      \${detailItems.length ? '<div class="keepalive-details">' + detailItems.map((item) => renderKeepaliveTarget(item, payload)).join('') + '</div>' : '<div class="keepalive-ok">' + (keepaliveView === 'disabled' ? '暂无关闭自动保活的服务' : keepaliveView === 'all' ? '暂无可保活的服务' : '当前没有需要关注的服务') + '</div>'}
      \${recentRetries.length ? '<details class="target-retry-history"><summary>最近手动保活 · ' + recentRetries.length + ' 项</summary>' + recentRetries.map((retry) => '<p>' + escapeHtml(retry.name) + ' · ' + escapeHtml(retry.status ? 'HTTP ' + retry.status + (retry.healthy ? ' 正常' : ' 异常') : retry.error || '未收到响应') + ' · ' + escapeHtml(formatKeepaliveTime(retry.completedAt)) + '</p>').join('') + '</details>' : ''}
    </div>
    </div>
    <div class="keepalive-missed">
      <div class="keepalive-missed-title"><span>漏轮明细</span><em>当前间隔 · 近 24 小时 · 共 \${missedRounds} 轮</em></div>
      <div class="keepalive-missed-list">\${missedRunsHtml}</div>
    </div>
  \`;
  document.getElementById('keepaliveRefreshBtn')?.addEventListener('click', fetchKeepaliveStatus);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    panel.querySelectorAll('[data-target-id]').forEach((row) => {
      const badge = row.querySelector('.morph-badge');
      if (badge && previousBadges.has(row.dataset.targetId) && previousBadges.get(row.dataset.targetId) !== badge.textContent) {
        badge.animate([{ transform: 'scale(.93)', opacity: .5 }, { transform: 'scale(1.035)', opacity: 1, offset: .7 }, { transform: 'scale(1)', opacity: 1 }], { duration: 340, easing: 'ease-out' });
      }
    });
  }
  panel.querySelectorAll('[data-keepalive-view]').forEach((button) => button.addEventListener('click', () => {
    keepaliveView = button.dataset.keepaliveView;
    renderKeepaliveStatus(lastKeepaliveStatus);
    panel.querySelector('[data-keepalive-view="' + keepaliveView + '"]')?.focus({ preventScroll: true });
  }));
  panel.querySelectorAll('[data-retry-target]').forEach((button) => {
    button.addEventListener('click', () => retryKeepaliveTarget(button.dataset.retryTarget));
  });
  document.getElementById('keepaliveRunBtn')?.addEventListener('click', async (event) => {
    const button = event.currentTarget;
    if (button.disabled) return;
    button.disabled = true;
    button.textContent = '执行中…';
    try {
      const result = await apiJson('/api/keepalive/run', { method: 'POST', body: {} });
      showNotification(result?.accepted ? '已提交全系统保活，请稍候查看结果' : '全系统保活请求已发送', 'success');
      await fetchKeepaliveStatus();
    } catch (error) {
      button.disabled = false;
      button.textContent = '立即保活全系统';
      showNotification('全系统手动保活失败：' + (error?.message || String(error)), 'error');
    }
  });
  document.getElementById('keepaliveInterval')?.addEventListener('change', (event) => {
    keepaliveIntervalDraft = Number(event.target.value);
    document.getElementById('keepaliveIntervalWarning').hidden = keepaliveIntervalDraft < 15;
  });
  document.getElementById('keepaliveScheduleBtn')?.addEventListener('click', async () => {
    if (keepaliveSettingsBusy) return;
    const intervalMinutes = Number(document.getElementById('keepaliveInterval').value);
    keepaliveIntervalDraft = intervalMinutes;
    keepaliveSettingsBusy = true;
    renderKeepaliveStatus(lastKeepaliveStatus);
    try {
      const result = await apiJson('/api/keepalive/settings', { method: 'PUT', body: { intervalMinutes, revision: payload.schedule.revision } });
      keepaliveIntervalDraft = null;
      lastKeepaliveStatus = { ...lastKeepaliveStatus, schedule: result.schedule };
      showNotification('全系统自动保活间隔已保存：每 ' + intervalMinutes + ' 分钟', 'success');
    } catch (error) {
      keepaliveIntervalDraft = null;
      showNotification('保存间隔失败：' + (error?.message || String(error)), 'error');
      await fetchKeepaliveStatus();
    } finally {
      keepaliveSettingsBusy = false;
      renderKeepaliveStatus(lastKeepaliveStatus);
    }
  });
}

async function fetchKeepaliveStatus() {
  const panel = document.getElementById('keepalivePanel');
  try {
    const payload = await apiJson('/api/keepalive/status');
    renderKeepaliveStatus(payload);
  } catch (error) {
    if (lastKeepaliveStatus) {
      showNotification('状态刷新失败，当前显示上次记录：' + (error?.message || String(error)), 'error');
    } else if (panel) {
      panel.innerHTML = '<div class="keepalive-error">无法读取保活状态：' + escapeHtml(error?.message || String(error)) + '</div><button type="button" class="target-retry-btn" id="keepaliveLoadRetry">重新加载</button>';
      document.getElementById('keepaliveLoadRetry')?.addEventListener('click', fetchKeepaliveStatus);
    }
  }
}

setInterval(fetchKeepaliveStatus, 60000);

// \u4ECEAPI\u83B7\u53D6\u670D\u52A1
async function fetchServices(forceRefresh) {
  const refreshBtn = document.getElementById('refreshBtn');
  if (refreshBtn) {
    refreshBtn.disabled = true;
    refreshBtn.classList.add('spinning');
  }

  try {
    const url = forceRefresh ? '/api/services?refresh=true' : '/api/services';
    const response = await apiJson(url);

    // \u5904\u7406\u65B0\u7684\u54CD\u5E94\u683C\u5F0F
    if (response && typeof response === 'object' && Array.isArray(response.services)) {
      allServices = response.services;
      updateCacheInfo(response.cachedAt);
    } else if (Array.isArray(response)) {
      // \u517C\u5BB9\u65E7\u683C\u5F0F
      allServices = response;
    }

    populateAccountFilter(allServices);
    renderServices(allServices);
    applyFilters();
    updateStats();
    fetchKeepaliveStatus();

    document.getElementById('loading').style.display = 'none';
    document.getElementById('services-container').style.display = 'grid';

    if (forceRefresh) {
      showNotification('\u6570\u636E\u5DF2\u5237\u65B0', 'success');
    }
  } catch (error) {
    console.error('\u83B7\u53D6\u670D\u52A1\u51FA\u9519:', error);
    document.getElementById('loading').style.display = 'none';
    showNotification('\u52A0\u8F7D\u670D\u52A1\u51FA\u9519: ' + (error?.message || String(error)), 'error');
  } finally {
    if (refreshBtn) {
      refreshBtn.disabled = false;
      refreshBtn.classList.remove('spinning');
    }
  }
}

// \u5728UI\u4E2D\u6E32\u67D3\u670D\u52A1
function renderServices(services) {
  const container = document.getElementById('services-container');
  container.innerHTML = '';

  if (services.length === 0) {
    container.innerHTML = \`
      <div class="empty-state" style="grid-column: 1 / -1;">
        <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M20 7L12 3L4 7M20 7L12 11M20 7V17L12 21M12 11L4 7M12 11V21M4 7V17L12 21" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <h3>\u672A\u627E\u5230\u670D\u52A1</h3>
        <p>\u8BF7\u5148\u524D\u5F80<a href="/accounts" style="color: #3b82f6; text-decoration: underline;">\u8D26\u6237\u7BA1\u7406</a>\u6DFB\u52A0\u60A8\u7684 Render \u8D26\u6237\u3002</p>
      </div>
    \`;
    return;
  }

  services.forEach(service => {
    const serviceCard = createServiceCard(service);
    container.appendChild(serviceCard);
  });
}

// \u521B\u5EFA\u670D\u52A1\u5361\u7247\u5143\u7D20
function createServiceCard(service) {
  const card = document.createElement('div');
  card.className = 'service-card';
  card.setAttribute('data-name', (service?.name || '').toLowerCase());
  card.setAttribute('data-account', (service?.accountName || '').toLowerCase());
  card.setAttribute('data-account-name', service?.accountName || '');

  const statusClass = service?.suspended === 'suspended' ? 'status-suspended' : 'status-live';
  const statusText = service?.suspended === 'suspended' ? '\u5DF2\u6682\u505C' : '\u8FD0\u884C\u4E2D';

  const updatedDate = service?.updatedAt ? new Date(service.updatedAt).toLocaleDateString() : 'N/A';

  const header = document.createElement('div');
  header.className = 'service-card-header';

  const headerTop = document.createElement('div');
  headerTop.className = 'service-header-top';

  const nameEl = document.createElement('h3');
  nameEl.className = 'service-name';
  nameEl.textContent = service?.name || '';

  const badges = document.createElement('div');
  badges.className = 'service-badges';

  const typeBadge = document.createElement('span');
  typeBadge.className = 'service-type';
  typeBadge.textContent = service?.type || '';

  const accountBadge = document.createElement('span');
  accountBadge.className = 'account-badge';
  accountBadge.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 4C14.21 4 16 5.79 16 8C16 10.21 14.21 12 12 12C9.79 12 8 10.21 8 8C8 5.79 9.79 4 12 4M12 14C16.42 14 20 15.79 20 18V20H4V18C4 15.79 7.58 14 12 14Z" fill="currentColor"/></svg> ';
  accountBadge.appendChild(document.createTextNode(service?.accountName || ''));

  badges.appendChild(typeBadge);
  badges.appendChild(accountBadge);

  headerTop.appendChild(nameEl);
  headerTop.appendChild(badges);

  const meta = document.createElement('div');
  meta.className = 'service-meta';

  const updatedItem = document.createElement('div');
  updatedItem.className = 'meta-item';
  updatedItem.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C6.48 2 2 6.48 2 12S6.48 22 12 22 22 17.52 22 12 17.52 2 12 2ZM16.2 16.2L11 13V7H12.5V12.2L17 14.9L16.2 16.2Z" fill="currentColor"/></svg> ';
  updatedItem.appendChild(document.createTextNode('\u66F4\u65B0\u4E8E ' + updatedDate));

  const regionItem = document.createElement('div');
  regionItem.className = 'meta-item';
  regionItem.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C15.31 2 18 4.66 18 7.95C18 12.41 12 19 12 19S6 12.41 6 7.95C6 4.66 8.69 2 12 2M12 6C10.9 6 10 6.9 10 8C10 9.1 10.9 10 12 10C13.1 10 14 9.1 14 8C14 6.9 13.1 6 12 6Z" fill="currentColor"/></svg> ';
  regionItem.appendChild(document.createTextNode(service?.region || 'N/A'));

  meta.appendChild(updatedItem);
  meta.appendChild(regionItem);

  header.appendChild(headerTop);
  header.appendChild(meta);

  const accountEmail = document.createElement('div');
  accountEmail.className = 'service-account-email';
  accountEmail.title = '所属账号邮箱';
  accountEmail.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>';
  const emailText = document.createElement('span');
  emailText.textContent = service?.accountEmail || '未提供账号邮箱';
  accountEmail.appendChild(emailText);
  header.appendChild(accountEmail);

  const body = document.createElement('div');
  body.className = 'service-card-body';

  const statusRow = document.createElement('div');
  statusRow.className = 'service-status-row';

  const status = document.createElement('div');
  status.className = 'service-status ' + statusClass;

  const indicator = document.createElement('div');
  indicator.className = 'status-indicator';

  status.appendChild(indicator);
  status.appendChild(document.createTextNode(statusText));
  statusRow.appendChild(status);

  if (service?.url) {
    const safeUrl = sanitizeUrl(service.url);

    const link = document.createElement('a');
    link.className = 'service-url';
    link.href = safeUrl || '#';

    if (safeUrl) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    } else {
      link.classList.add('disabled-link');
    }

    link.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18 13V19C18 20.1 17.1 21 16 21H5C3.9 21 3 20.1 3 19V8C3 6.9 3.9 6 5 6H11M15 3H21M21 3V9M21 3L10 14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> ';
    link.appendChild(document.createTextNode('\u8BBF\u95EE\u670D\u52A1'));

    statusRow.appendChild(link);
  }

  const infoGrid = document.createElement('div');
  infoGrid.className = 'service-info-grid';

  function appendInfo(label, value) {
    const item = document.createElement('div');
    item.className = 'info-item';

    const labelEl = document.createElement('span');
    labelEl.className = 'info-label';
    labelEl.textContent = label;

    const valueEl = document.createElement('span');
    valueEl.className = 'info-value';
    valueEl.textContent = value;

    item.appendChild(labelEl);
    item.appendChild(valueEl);
    infoGrid.appendChild(item);
  }

  appendInfo('\u5957\u9910', service?.plan || 'N/A');
  appendInfo('\u73AF\u5883', service?.env || 'N/A');
  appendInfo('\u81EA\u52A8\u90E8\u7F72', service?.autoDeploy === 'yes' ? '\u5DF2\u542F\u7528' : '\u5DF2\u7981\u7528');

  const idItem = document.createElement('div');
  idItem.className = 'info-item';

  const idLabel = document.createElement('span');
  idLabel.className = 'info-label';
  idLabel.textContent = '\u670D\u52A1ID';

  const idValue = document.createElement('span');
  idValue.className = 'info-value';
  idValue.style.fontSize = '12px';
  idValue.style.fontFamily = 'monospace';
  idValue.textContent = service?.id || '';

  idItem.appendChild(idLabel);
  idItem.appendChild(idValue);
  infoGrid.appendChild(idItem);

  const actions = document.createElement('div');
  actions.className = 'service-actions';

  function makeActionButton(className, action, label, svgHtml, disabled) {
    const btn = document.createElement('button');
    btn.className = className;
    btn.dataset.action = action;
    btn.dataset.accountId = String(service?.accountId || '');
    btn.dataset.serviceId = String(service?.id || '');
    btn.dataset.serviceName = String(service?.name || '');
    btn.innerHTML = svgHtml + ' ';
    btn.appendChild(document.createTextNode(label));
    if (disabled) btn.disabled = true;
    return btn;
  }

  actions.appendChild(
    makeActionButton(
      'action-btn deploy-btn',
      'deploy',
      '\u90E8\u7F72',
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L13.09 8.26L18 7L16.74 12L22 13.09L15.74 14L17 19L12 17.74L7 19L8.26 14L2 13.09L8.26 12L7 7L12 8.26V2Z" fill="currentColor"/></svg>',
      service?.suspended === 'suspended'
    )
  );

  if (service?.suspended === 'suspended') {
    actions.appendChild(
      makeActionButton(
        'action-btn resume-btn',
        'resume',
        '\u6062\u590D',
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 5V19L19 12L8 5Z" fill="currentColor"/></svg>',
        false
      )
    );
  } else {
    actions.appendChild(
      makeActionButton(
        'action-btn suspend-btn',
        'suspend',
        '\u6682\u505C',
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 19H10V5H6V19ZM14 5V19H18V5H14Z" fill="currentColor"/></svg>',
        false
      )
    );
  }

  actions.appendChild(
    makeActionButton(
      'action-btn restart-btn',
      'restart',
      '\u91CD\u542F',
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17.65 6.35C16.2 4.9 14.21 4 12 4C7.58 4 4.01 7.58 4.01 12C4.01 16.42 7.58 20 12 20C15.73 20 18.84 17.45 19.73 14H17.65C16.83 16.33 14.61 18 12 18C8.69 18 6 15.31 6 12C6 8.69 8.69 6 12 6C13.66 6 15.14 6.69 16.22 7.78L13 11H20V4L17.65 6.35Z" fill="currentColor"/></svg>',
      service?.suspended === 'suspended'
    )
  );

  actions.appendChild(
    makeActionButton(
      'action-btn env-vars-btn',
      'env',
      '\u73AF\u5883',
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 6H2V20C2 21.1 2.9 22 4 22H18V20H4V6ZM20 2H8C6.9 2 6 2.9 6 4V16C6 17.1 6.9 18 8 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2ZM19 11H15V15H13V11H9V9H13V5H15V9H19V11Z" fill="currentColor"/></svg>',
      false
    )
  );

  // \u7B2C\u4E8C\u6392\u6309\u94AE\u987A\u5E8F: instances, deploys, events, logs
  actions.appendChild(
    makeActionButton(
      'action-btn instances-btn',
      'instances',
      '\u5B9E\u4F8B',
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 8H8V4H4V8ZM10 20H14V16H10V20ZM4 20H8V16H4V20ZM4 14H8V10H4V14ZM10 14H14V10H10V14ZM16 4V8H20V4H16ZM10 8H14V4H10V8ZM16 14H20V10H16V14ZM16 20H20V16H16V20Z" fill="currentColor"/></svg>',
      false
    )
  );

  actions.appendChild(
    makeActionButton(
      'action-btn deploys-btn',
      'deploys',
      '\u5386\u53F2',
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13 3C8.03 3 4 7.03 4 12H1L4.89 15.89L4.96 16.03L9 12H6C6 8.13 9.13 5 13 5S20 8.13 20 12S16.87 19 13 19C11.07 19 9.32 18.21 8.06 16.94L6.64 18.36C8.27 19.99 10.51 21 13 21C17.97 21 22 16.97 22 12S17.97 3 13 3ZM12 8V13L16.28 15.54L17 14.33L13.5 12.25V8H12Z" fill="currentColor"/></svg>',
      false
    )
  );

  actions.appendChild(
    makeActionButton(
      'action-btn events-btn',
      'events',
      '\u4E8B\u4EF6',
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 8V12L15 15M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      false
    )
  );

  actions.appendChild(
    makeActionButton(
      'action-btn logs-btn',
      'logs',
      '\u65E5\u5FD7',
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 3H21V21H3V3ZM5 5V19H19V5H5ZM7 7H17V9H7V7ZM7 11H17V13H7V11ZM7 15H13V17H7V15Z" fill="currentColor"/></svg>',
      false
    )
  );

  body.appendChild(statusRow);
  const keepaliveControl = document.createElement('div');
  keepaliveControl.className = 'service-keepalive-row';
  keepaliveControl.innerHTML = '<span class="service-keepalive-label">自动保活' + (service.suspended === 'suspended' ? '<small>服务已暂停</small>' : !service.url ? '<small>无公开地址</small>' : '') + '</span>' + autoKeepaliveControl(service);
  body.appendChild(keepaliveControl);
  body.appendChild(infoGrid);
  body.appendChild(actions);

  card.appendChild(header);
  card.appendChild(body);

  return card;
}

// \u66F4\u65B0\u7EDF\u8BA1\u4FE1\u606F
function updateStats() {
  const totalServices = allServices.length;
  const liveServices = allServices.filter(s => s.suspended !== 'suspended').length;
  const accounts = [...new Set(allServices.map(s => s.accountName))];

  document.getElementById('totalServices').textContent = totalServices;
  document.getElementById('liveServices').textContent = liveServices;
  document.getElementById('totalAccounts').textContent = accounts.length;
}

function populateAccountFilter(services) {
  const select = document.getElementById('accountFilter');
  if (!select) return;

  const selectedValue = select.value;

  const accounts = Array.from(
    new Set((services || []).map(s => s.accountName).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b, 'zh-CN'));

  select.innerHTML = '<option value="">\u5168\u90E8\u8D26\u6237</option>';

  accounts.forEach((name) => {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    select.appendChild(option);
  });

  select.value = accounts.includes(selectedValue) ? selectedValue : '';
}

function applyFilters() {
  const searchTerm = (document.getElementById('serviceSearch')?.value || '').toLowerCase();
  const selectedAccount = document.getElementById('accountFilter')?.value || '';

  const serviceCards = document.querySelectorAll('.service-card');

  serviceCards.forEach(card => {
    const name = card.getAttribute('data-name') || '';
    const account = card.getAttribute('data-account') || '';
    const rawAccountName = card.getAttribute('data-account-name') || '';

    const matchesAccount = !selectedAccount || rawAccountName === selectedAccount;
    const matchesSearch = name.includes(searchTerm) || account.includes(searchTerm);

    card.style.display = matchesAccount && matchesSearch ? 'block' : 'none';
  });
}

function initServiceLayout() {
  const select = document.getElementById('serviceColumns');
  const grid = document.getElementById('services-container');
  if (!select || !grid) return;
  const storageKey = 'render-manager:service-columns';
  const validValues = ['auto', '2', '3', '4'];
  const apply = (value) => {
    const columns = validValues.includes(value) ? value : 'auto';
    select.value = columns;
    grid.dataset.columns = columns;
  };
  let saved = 'auto';
  try { saved = localStorage.getItem(storageKey); } catch { /* Storage may be blocked. */ }
  apply(saved);
  select.addEventListener('change', () => {
    apply(select.value);
    try { localStorage.setItem(storageKey, select.value); } catch { /* Keep the in-page choice. */ }
  });
  window.addEventListener('storage', (event) => {
    if (event.key === storageKey || event.key === null) apply(event.newValue);
  });
}

// \u90E8\u7F72\u670D\u52A1
async function deployService(accountId, serviceId, serviceName) {
  if (!confirm(\`\u786E\u5B9A\u8981\u90E8\u7F72 \${serviceName}?\`)) {
    return;
  }

  try {
    const result = await apiJson('/api/deploy', {
      method: 'POST',
      body: {
        accountId: accountId,
        serviceId: serviceId
      }
    });

    const deployId = result && typeof result.id === 'string' ? result.id : '';
    showNotification(
      deployId
        ? \`\u5DF2\u6210\u529F\u89E6\u53D1 \${serviceName} \u7684\u90E8\u7F72\u3002\u90E8\u7F72ID: \${deployId}\`
        : \`\u5DF2\u6210\u529F\u89E6\u53D1 \${serviceName} \u7684\u90E8\u7F72\u3002\`,
      'success'
    );

    setTimeout(fetchServices, 2000);
  } catch (error) {
    console.error('\u90E8\u7F72\u670D\u52A1\u51FA\u9519:', error);
    showNotification('\u90E8\u7F72\u670D\u52A1\u51FA\u9519: ' + (error?.message || String(error)), 'error');
  }
}

// \u6682\u505C\u670D\u52A1
async function suspendService(accountId, serviceId, serviceName) {
  if (!confirm(\`\u786E\u5B9A\u8981\u6682\u505C \${serviceName}?\\n\\n\u6682\u505C\u540E\u670D\u52A1\u5C06\u505C\u6B62\u8FD0\u884C\uFF0C\u4F46\u914D\u7F6E\u4F1A\u4FDD\u7559\u3002\`)) {
    return;
  }

  try {
    await apiJson(\`/api/services/\${accountId}/\${serviceId}/suspend\`, {
      method: 'POST'
    });

    showNotification(\`\u5DF2\u6210\u529F\u6682\u505C \${serviceName}\`, 'success');
    setTimeout(fetchServices, 2000);
  } catch (error) {
    console.error('\u6682\u505C\u670D\u52A1\u51FA\u9519:', error);
    showNotification('\u6682\u505C\u670D\u52A1\u51FA\u9519: ' + (error?.message || String(error)), 'error');
  }
}

// \u6062\u590D\u670D\u52A1
async function resumeService(accountId, serviceId, serviceName) {
  if (!confirm(\`\u786E\u5B9A\u8981\u6062\u590D \${serviceName}?\`)) {
    return;
  }

  try {
    await apiJson(\`/api/services/\${accountId}/\${serviceId}/resume\`, {
      method: 'POST'
    });

    showNotification(\`\u5DF2\u6210\u529F\u6062\u590D \${serviceName}\`, 'success');
    setTimeout(fetchServices, 2000);
  } catch (error) {
    console.error('\u6062\u590D\u670D\u52A1\u51FA\u9519:', error);
    showNotification('\u6062\u590D\u670D\u52A1\u51FA\u9519: ' + (error?.message || String(error)), 'error');
  }
}

// \u91CD\u542F\u670D\u52A1
async function restartService(accountId, serviceId, serviceName) {
  if (!confirm(\`\u786E\u5B9A\u8981\u91CD\u542F \${serviceName}?\\n\\n\u91CD\u542F\u5C06\u5BFC\u81F4\u670D\u52A1\u77ED\u6682\u4E0D\u53EF\u7528\u3002\`)) {
    return;
  }

  try {
    await apiJson(\`/api/services/\${accountId}/\${serviceId}/restart\`, {
      method: 'POST'
    });

    showNotification(\`\u5DF2\u6210\u529F\u91CD\u542F \${serviceName}\`, 'success');
    setTimeout(fetchServices, 2000);
  } catch (error) {
    console.error('\u91CD\u542F\u670D\u52A1\u51FA\u9519:', error);
    showNotification('\u91CD\u542F\u670D\u52A1\u51FA\u9519: ' + (error?.message || String(error)), 'error');
  }
}

// \u5F53\u524D\u90E8\u7F72\u6A21\u6001\u6846\u7684\u4E0A\u4E0B\u6587
let currentDeployAccountId = '';
let currentDeployServiceId = '';
let currentDeployServiceName = '';

// \u6253\u5F00\u90E8\u7F72\u5386\u53F2\u6A21\u6001\u6846
async function openDeploysModal(accountId, serviceId, serviceName) {
  lockBodyScroll();
  const modal = document.getElementById('deploysModal');
  const container = document.getElementById('deploysContainer');
  const serviceInfo = document.getElementById('deploysModalServiceInfo');

  currentDeployAccountId = accountId;
  currentDeployServiceId = serviceId;
  currentDeployServiceName = serviceName;

  const accountName = allServices.find(s => s.id === serviceId && s.accountId === accountId)?.accountName || accountId;
  serviceInfo.replaceChildren(
    document.createTextNode('\u67E5\u770B '),
    (() => {
      const strong = document.createElement('strong');
      strong.textContent = serviceName;
      return strong;
    })(),
    document.createTextNode(' (' + accountName + ') \u7684\u90E8\u7F72\u5386\u53F2')
  );

  container.innerHTML = '<div class="loading" style="padding: 2rem;"><div class="loading-spinner"></div><p>\u52A0\u8F7D\u90E8\u7F72\u5386\u53F2\u4E2D...</p></div>';

  modal.classList.add('show');

  try {
    const deploys = await apiJson(\`/api/deploys/\${accountId}/\${serviceId}\`);
    renderDeploys(deploys);
  } catch (error) {
    console.error('\u83B7\u53D6\u90E8\u7F72\u5386\u53F2\u51FA\u9519:', error);
    container.innerHTML = \`
      <div class="empty-state">
        <h3>\u52A0\u8F7D\u90E8\u7F72\u5386\u53F2\u51FA\u9519</h3>
        <p>\${escapeHtml(error?.message || String(error))}</p>
      </div>
    \`;
  }
}

// \u6E32\u67D3\u90E8\u7F72\u5386\u53F2
function renderDeploys(deploys) {
  const container = document.getElementById('deploysContainer');

  if (!deploys || deploys.length === 0) {
    container.innerHTML = \`
      <div class="empty-state">
        <h3>\u6CA1\u6709\u90E8\u7F72\u8BB0\u5F55</h3>
        <p>\u6B64\u670D\u52A1\u6682\u65E0\u90E8\u7F72\u5386\u53F2\u3002</p>
      </div>
    \`;
    return;
  }

  container.innerHTML = '';

  deploys.forEach((item, index) => {
    const deploy = item.deploy || item;
    const deployItem = document.createElement('div');
    deployItem.className = 'deploy-item';

    const deployTime = new Date(deploy.createdAt).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

    let statusClass = 'deploy-status-pending';
    let statusText = deploy.status || 'unknown';

    switch (deploy.status) {
      case 'live':
        statusClass = 'deploy-status-live';
        statusText = '\u8FD0\u884C\u4E2D';
        break;
      case 'build_succeeded':
        statusClass = 'deploy-status-succeeded';
        statusText = '\u6784\u5EFA\u6210\u529F';
        break;
      case 'build_failed':
        statusClass = 'deploy-status-failed';
        statusText = '\u6784\u5EFA\u5931\u8D25';
        break;
      case 'update_failed':
        statusClass = 'deploy-status-failed';
        statusText = '\u66F4\u65B0\u5931\u8D25';
        break;
      case 'canceled':
        statusClass = 'deploy-status-canceled';
        statusText = '\u5DF2\u53D6\u6D88';
        break;
      case 'build_in_progress':
        statusClass = 'deploy-status-building';
        statusText = '\u6784\u5EFA\u4E2D';
        break;
      case 'update_in_progress':
        statusClass = 'deploy-status-building';
        statusText = '\u66F4\u65B0\u4E2D';
        break;
      case 'pre_deploy_in_progress':
        statusClass = 'deploy-status-building';
        statusText = '\u9884\u90E8\u7F72\u4E2D';
        break;
      case 'pre_deploy_failed':
        statusClass = 'deploy-status-failed';
        statusText = '\u9884\u90E8\u7F72\u5931\u8D25';
        break;
      case 'deactivated':
        statusClass = 'deploy-status-deactivated';
        statusText = '\u5DF2\u505C\u7528';
        break;
      default:
        statusText = deploy.status?.replace(/_/g, ' ') || '\u672A\u77E5';
    }

    // \u5224\u65AD\u662F\u5426\u53EF\u4EE5\u64CD\u4F5C
    const canCancel = ['build_in_progress', 'update_in_progress', 'pre_deploy_in_progress'].includes(deploy.status);
    const canRollback = deploy.status === 'deactivated' || (deploy.status === 'live' && index > 0);
    const isCurrentLive = deploy.status === 'live';

    deployItem.innerHTML = \`
      <div class="deploy-header">
        <div class="deploy-info">
          <div class="deploy-id" title="\${escapeHtml(deploy.id)}">
            <span class="deploy-label">\u90E8\u7F72 ID:</span>
            <code>\${escapeHtml(deploy.id)}</code>
          </div>
          <div class="deploy-commit" title="\${escapeHtml(deploy.commit?.message || '')}">
            \${deploy.commit?.id ? \`<code>\${escapeHtml(deploy.commit.id.substring(0, 7))}</code>\` : ''}
            \${deploy.commit?.message ? \`<span class="commit-message">\${escapeHtml(deploy.commit.message)}</span>\` : ''}
          </div>
        </div>
        <div class="deploy-status \${statusClass}">
          \${isCurrentLive ? '<span class="live-indicator"></span>' : ''}
          \${statusText}
        </div>
      </div>
      <div class="deploy-meta">
        <span class="deploy-time">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2C6.48 2 2 6.48 2 12S6.48 22 12 22 22 17.52 22 12 17.52 2 12 2ZM16.2 16.2L11 13V7H12.5V12.2L17 14.9L16.2 16.2Z" fill="currentColor"/>
          </svg>
          \${deployTime}
        </span>
        \${deploy.finishedAt ? \`<span class="deploy-duration">\u8017\u65F6: \${formatDuration(deploy.createdAt, deploy.finishedAt)}</span>\` : ''}
      </div>
      <div class="deploy-actions">
        \${canCancel ? \`
          <button class="deploy-action-btn cancel-deploy-btn" data-action="cancel-deploy" data-deploy-id="\${escapeHtml(deploy.id)}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z" fill="currentColor"/>
            </svg>
            \u53D6\u6D88
          </button>
        \` : ''}
        \${canRollback && !isCurrentLive ? \`
          <button class="deploy-action-btn rollback-deploy-btn" data-action="rollback-deploy" data-deploy-id="\${escapeHtml(deploy.id)}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12.5 8C9.85 8 7.45 9 5.6 10.6L2 7V16H11L7.38 12.38C8.77 11.22 10.54 10.5 12.5 10.5C16.04 10.5 19.05 12.81 20.1 16L22.47 15.22C21.08 11.03 17.15 8 12.5 8Z" fill="currentColor"/>
            </svg>
            \u56DE\u6EDA\u5230\u6B64\u7248\u672C
          </button>
        \` : ''}
        \${isCurrentLive ? '<span class="current-live-badge">\u5F53\u524D\u8FD0\u884C\u7248\u672C</span>' : ''}
      </div>
    \`;

    container.appendChild(deployItem);
  });
}

// \u683C\u5F0F\u5316\u90E8\u7F72\u8017\u65F6
function formatDuration(startTime, endTime) {
  const start = new Date(startTime);
  const end = new Date(endTime);
  const diffMs = end - start;

  const seconds = Math.floor(diffMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return \`\${hours}\u5C0F\u65F6\${minutes % 60}\u5206\u949F\`;
  } else if (minutes > 0) {
    return \`\${minutes}\u5206\u949F\${seconds % 60}\u79D2\`;
  } else {
    return \`\${seconds}\u79D2\`;
  }
}

// \u53D6\u6D88\u90E8\u7F72
async function cancelDeploy(deployId) {
  if (!confirm('\u786E\u5B9A\u8981\u53D6\u6D88\u6B64\u90E8\u7F72\uFF1F')) {
    return;
  }

  try {
    await apiJson(\`/api/deploys/\${currentDeployAccountId}/\${deployId}/cancel\`, {
      method: 'POST'
    });

    showNotification('\u90E8\u7F72\u5DF2\u53D6\u6D88', 'success');

    // \u5237\u65B0\u90E8\u7F72\u5217\u8868
    setTimeout(() => {
      openDeploysModal(currentDeployAccountId, currentDeployServiceId, currentDeployServiceName);
    }, 1000);
  } catch (error) {
    console.error('\u53D6\u6D88\u90E8\u7F72\u51FA\u9519:', error);
    showNotification('\u53D6\u6D88\u90E8\u7F72\u51FA\u9519: ' + (error?.message || String(error)), 'error');
  }
}

// \u56DE\u6EDA\u90E8\u7F72
async function rollbackDeploy(deployId) {
  if (!confirm('\u786E\u5B9A\u8981\u56DE\u6EDA\u5230\u6B64\u90E8\u7F72\u7248\u672C\uFF1F\\n\\n\u8FD9\u5C06\u91CD\u65B0\u90E8\u7F72\u6B64\u7248\u672C\u7684\u4EE3\u7801\u3002')) {
    return;
  }

  try {
    await apiJson(\`/api/deploys/\${currentDeployAccountId}/\${deployId}/rollback\`, {
      method: 'POST'
    });

    showNotification('\u5DF2\u5F00\u59CB\u56DE\u6EDA\u90E8\u7F72', 'success');

    // \u5173\u95ED\u6A21\u6001\u6846\u5E76\u5237\u65B0\u670D\u52A1\u5217\u8868
    closeDeploysModal();
    setTimeout(fetchServices, 2000);
  } catch (error) {
    console.error('\u56DE\u6EDA\u90E8\u7F72\u51FA\u9519:', error);
    showNotification('\u56DE\u6EDA\u90E8\u7F72\u51FA\u9519: ' + (error?.message || String(error)), 'error');
  }
}

// \u5173\u95ED\u90E8\u7F72\u5386\u53F2\u6A21\u6001\u6846
function closeDeploysModal() {
  unlockBodyScroll();
  const modal = document.getElementById('deploysModal');
  modal.classList.remove('show');

  currentDeployAccountId = '';
  currentDeployServiceId = '';
  currentDeployServiceName = '';
}

// \u65E5\u5FD7\u6A21\u6001\u6846\u4E0A\u4E0B\u6587
let currentLogsAccountId = '';
let currentLogsServiceId = '';
let currentLogsServiceName = '';

// \u6253\u5F00\u65E5\u5FD7\u6A21\u6001\u6846
async function openLogsModal(accountId, serviceId, serviceName) {
  lockBodyScroll();
  const modal = document.getElementById('logsModal');
  const container = document.getElementById('logsContainer');
  const serviceInfo = document.getElementById('logsModalServiceInfo');

  currentLogsAccountId = accountId;
  currentLogsServiceId = serviceId;
  currentLogsServiceName = serviceName;

  const accountName = allServices.find(s => s.id === serviceId && s.accountId === accountId)?.accountName || accountId;
  serviceInfo.replaceChildren(
    document.createTextNode('\u67E5\u770B '),
    (() => {
      const strong = document.createElement('strong');
      strong.textContent = serviceName;
      return strong;
    })(),
    document.createTextNode(' (' + accountName + ') \u7684\u670D\u52A1\u65E5\u5FD7')
  );

  container.innerHTML = '<div class="loading" style="padding: 2rem; color: white;"><div class="loading-spinner"></div><p>\u52A0\u8F7D\u65E5\u5FD7\u4E2D...</p></div>';

  modal.classList.add('show');

  await fetchLogs();
}

// \u83B7\u53D6\u65E5\u5FD7
async function fetchLogs() {
  const container = document.getElementById('logsContainer');
  const levelFilter = document.getElementById('logLevelFilter').value;
  const limitFilter = document.getElementById('logLimitFilter').value;

  try {
    let url = \`/api/logs/\${currentLogsAccountId}/\${currentLogsServiceId}?limit=\${limitFilter}\`;
    if (levelFilter) {
      url += \`&level=\${levelFilter}\`;
    }

    const data = await apiJson(url);
    renderLogs(data);
  } catch (error) {
    console.error('\u83B7\u53D6\u65E5\u5FD7\u51FA\u9519:', error);
    container.innerHTML = \`
      <div class="empty-state" style="color: white;">
        <h3>\u52A0\u8F7D\u65E5\u5FD7\u51FA\u9519</h3>
        <p>\${escapeHtml(error?.message || String(error))}</p>
      </div>
    \`;
  }
}

// \u5237\u65B0\u65E5\u5FD7
function refreshLogs() {
  if (currentLogsServiceId) {
    fetchLogs();
  }
}

// \u6E32\u67D3\u65E5\u5FD7
function renderLogs(data) {
  const container = document.getElementById('logsContainer');
  const logs = data.logs || data || [];

  if (!logs || logs.length === 0) {
    container.innerHTML = \`
      <div class="empty-state" style="color: white; padding: 2rem;">
        <h3>\u6682\u65E0\u65E5\u5FD7</h3>
        <p>\u6B64\u670D\u52A1\u6682\u65E0\u65E5\u5FD7\u8BB0\u5F55\uFF0C\u6216\u6240\u9009\u7EA7\u522B\u6CA1\u6709\u65E5\u5FD7\u3002</p>
      </div>
    \`;
    return;
  }

  container.innerHTML = '';

  logs.forEach(log => {
    const logEntry = document.createElement('div');
    logEntry.className = 'log-entry';

    const timestamp = log.timestamp ? new Date(log.timestamp).toLocaleString('zh-CN') : '';
    const level = log.level || 'info';
    const message = log.message || log.text || JSON.stringify(log);

    let levelClass = 'log-level-info';
    switch (level.toLowerCase()) {
      case 'error':
        levelClass = 'log-level-error';
        break;
      case 'warn':
      case 'warning':
        levelClass = 'log-level-warn';
        break;
      case 'debug':
        levelClass = 'log-level-debug';
        break;
    }

    logEntry.innerHTML = \`
      <span class="log-timestamp">\${escapeHtml(timestamp)}</span>
      <span class="log-level \${levelClass}">\${escapeHtml(level.toUpperCase())}</span>
      <span class="log-message">\${escapeHtml(message)}</span>
    \`;

    container.appendChild(logEntry);
  });
}

// \u5173\u95ED\u65E5\u5FD7\u6A21\u6001\u6846
function closeLogsModal() {
  unlockBodyScroll();
  const modal = document.getElementById('logsModal');
  modal.classList.remove('show');

  currentLogsAccountId = '';
  currentLogsServiceId = '';
  currentLogsServiceName = '';
}

// \u5B9E\u4F8B\u7BA1\u7406\u4E0A\u4E0B\u6587
let currentInstancesAccountId = '';
let currentInstancesServiceId = '';
let currentInstancesServiceName = '';
let currentInstanceCount = 0;

// \u6253\u5F00\u5B9E\u4F8B\u7BA1\u7406\u6A21\u6001\u6846
async function openInstancesModal(accountId, serviceId, serviceName) {
  lockBodyScroll();
  const modal = document.getElementById('instancesModal');
  const container = document.getElementById('instancesContainer');
  const serviceInfo = document.getElementById('instancesModalServiceInfo');
  const scaleSection = document.getElementById('scaleSection');

  currentInstancesAccountId = accountId;
  currentInstancesServiceId = serviceId;
  currentInstancesServiceName = serviceName;

  const accountName = allServices.find(s => s.id === serviceId && s.accountId === accountId)?.accountName || accountId;
  serviceInfo.replaceChildren(
    document.createTextNode('\u7BA1\u7406 '),
    (() => {
      const strong = document.createElement('strong');
      strong.textContent = serviceName;
      return strong;
    })(),
    document.createTextNode(' (' + accountName + ') \u7684\u5B9E\u4F8B')
  );

  container.innerHTML = '<div class="loading" style="padding: 2rem;"><div class="loading-spinner"></div><p>\u52A0\u8F7D\u5B9E\u4F8B\u4FE1\u606F\u4E2D...</p></div>';
  scaleSection.style.display = 'none';

  modal.classList.add('show');

  try {
    const instances = await apiJson(\`/api/instances/\${accountId}/\${serviceId}\`);
    renderInstances(instances);
  } catch (error) {
    console.error('\u83B7\u53D6\u5B9E\u4F8B\u4FE1\u606F\u51FA\u9519:', error);
    container.innerHTML = \`
      <div class="empty-state">
        <h3>\u52A0\u8F7D\u5B9E\u4F8B\u4FE1\u606F\u51FA\u9519</h3>
        <p>\${escapeHtml(error?.message || String(error))}</p>
      </div>
    \`;
  }
}

// \u6E32\u67D3\u5B9E\u4F8B\u5217\u8868
function renderInstances(instances) {
  const container = document.getElementById('instancesContainer');
  const scaleSection = document.getElementById('scaleSection');
  const scaleInput = document.getElementById('scaleInput');

  const instanceList = instances || [];
  currentInstanceCount = instanceList.length;
  scaleInput.value = currentInstanceCount;

  if (instanceList.length === 0) {
    container.innerHTML = \`
      <div class="empty-state">
        <h3>\u6CA1\u6709\u8FD0\u884C\u4E2D\u7684\u5B9E\u4F8B</h3>
        <p>\u6B64\u670D\u52A1\u5F53\u524D\u6CA1\u6709\u8FD0\u884C\u4E2D\u7684\u5B9E\u4F8B\u3002</p>
      </div>
    \`;
    scaleSection.style.display = 'block';
    return;
  }

  container.innerHTML = '';

  instanceList.forEach((item, index) => {
    const instance = item.instance || item;
    const instanceItem = document.createElement('div');
    instanceItem.className = 'instance-item';

    let statusClass = 'instance-status-running';
    let statusText = instance.status || '\u8FD0\u884C\u4E2D';

    switch (instance.status?.toLowerCase()) {
      case 'running':
        statusClass = 'instance-status-running';
        statusText = '\u8FD0\u884C\u4E2D';
        break;
      case 'starting':
        statusClass = 'instance-status-starting';
        statusText = '\u542F\u52A8\u4E2D';
        break;
      case 'stopped':
        statusClass = 'instance-status-stopped';
        statusText = '\u5DF2\u505C\u6B62';
        break;
    }

    const createdAt = instance.createdAt ? new Date(instance.createdAt).toLocaleString('zh-CN') : 'N/A';

    instanceItem.innerHTML = \`
      <div class="instance-header">
        <div class="instance-id">\u5B9E\u4F8B #\${index + 1} - \${escapeHtml(instance.id?.substring(0, 12) || 'N/A')}...</div>
        <div class="instance-status \${statusClass}">\${statusText}</div>
      </div>
      <div class="instance-meta">
        <span>\u521B\u5EFA\u65F6\u95F4: \${createdAt}</span>
        \${instance.region ? \`<span>\u533A\u57DF: \${escapeHtml(instance.region)}</span>\` : ''}
      </div>
    \`;

    container.appendChild(instanceItem);
  });

  scaleSection.style.display = 'block';
}

// \u8C03\u6574\u5B9E\u4F8B\u6570\u91CF
function adjustScale(delta) {
  const scaleInput = document.getElementById('scaleInput');
  let value = parseInt(scaleInput.value, 10) || 0;
  value = Math.max(0, Math.min(10, value + delta));
  scaleInput.value = value;
}

// \u5E94\u7528\u6269\u7F29\u5BB9
async function applyScale() {
  const scaleInput = document.getElementById('scaleInput');
  const numInstances = parseInt(scaleInput.value, 10);

  if (isNaN(numInstances) || numInstances < 0) {
    showNotification('\u8BF7\u8F93\u5165\u6709\u6548\u7684\u5B9E\u4F8B\u6570\u91CF', 'error');
    return;
  }

  if (numInstances === currentInstanceCount) {
    showNotification('\u5B9E\u4F8B\u6570\u91CF\u672A\u6539\u53D8', 'error');
    return;
  }

  if (!confirm(\`\u786E\u5B9A\u8981\u5C06\u5B9E\u4F8B\u6570\u91CF\u4ECE \${currentInstanceCount} \u8C03\u6574\u4E3A \${numInstances}\uFF1F\`)) {
    return;
  }

  try {
    await apiJson(\`/api/services/\${currentInstancesAccountId}/\${currentInstancesServiceId}/scale\`, {
      method: 'POST',
      body: { numInstances }
    });

    showNotification(\`\u670D\u52A1\u5DF2\u6269\u7F29\u5BB9\u81F3 \${numInstances} \u4E2A\u5B9E\u4F8B\`, 'success');

    // \u5237\u65B0\u5B9E\u4F8B\u5217\u8868
    setTimeout(() => {
      openInstancesModal(currentInstancesAccountId, currentInstancesServiceId, currentInstancesServiceName);
    }, 2000);
  } catch (error) {
    console.error('\u6269\u7F29\u5BB9\u51FA\u9519:', error);
    showNotification('\u6269\u7F29\u5BB9\u51FA\u9519: ' + (error?.message || String(error)), 'error');
  }
}

// \u5173\u95ED\u5B9E\u4F8B\u7BA1\u7406\u6A21\u6001\u6846
function closeInstancesModal() {
  unlockBodyScroll();
  const modal = document.getElementById('instancesModal');
  modal.classList.remove('show');

  currentInstancesAccountId = '';
  currentInstancesServiceId = '';
  currentInstancesServiceName = '';
  currentInstanceCount = 0;
}

// \u6253\u5F00\u4E8B\u4EF6\u65E5\u5FD7\u6A21\u6001\u6846
async function openEventsModal(accountId, serviceId, serviceName) {
  lockBodyScroll();
  const modal = document.getElementById('eventsModal');
  const container = document.getElementById('eventsContainer');
  const serviceInfo = document.getElementById('eventsModalServiceInfo');

  const accountName = allServices.find(s => s.id === serviceId && s.accountId === accountId)?.accountName || accountId;
  serviceInfo.replaceChildren(
    document.createTextNode('\u67E5\u770B '),
    (() => {
      const strong = document.createElement('strong');
      strong.textContent = serviceName;
      return strong;
    })(),
    document.createTextNode(' (' + accountName + ') \u7684\u6700\u8FD1\u4E8B\u4EF6')
  );

  container.innerHTML = '<div class="loading" style="padding: 2rem;"><div class="loading-spinner"></div><p>\u52A0\u8F7D\u4E8B\u4EF6\u65E5\u5FD7\u4E2D...</p></div>';

  modal.classList.add('show');

  try {
    const events = await apiJson(\`/api/events/\${accountId}/\${serviceId}\`);
    renderEvents(events);
  } catch (error) {
    console.error('\u83B7\u53D6\u4E8B\u4EF6\u65E5\u5FD7\u51FA\u9519:', error);
    container.innerHTML = \`
      <div class="empty-state">
        <h3>\u52A0\u8F7D\u4E8B\u4EF6\u65E5\u5FD7\u51FA\u9519</h3>
        <p>\${escapeHtml(error?.message || String(error))}</p>
      </div>
    \`;
  }
}

// \u6E32\u67D3\u4E8B\u4EF6\u65E5\u5FD7
function renderEvents(events) {
  const container = document.getElementById('eventsContainer');

  if (!events || !Array.isArray(events) || events.length === 0) {
    container.innerHTML = \`
      <div class="empty-state">
        <h3>\u6CA1\u6709\u4E8B\u4EF6\u65E5\u5FD7</h3>
        <p>\u6B64\u670D\u52A1\u6682\u65E0\u4E8B\u4EF6\u8BB0\u5F55\u3002</p>
      </div>
    \`;
    return;
  }

  container.innerHTML = '';

  events.forEach(item => {
    const event = item.event;
    const eventItem = document.createElement('div');
    eventItem.className = 'event-item';

    const eventTime = new Date(event.timestamp).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

    const rawEventType = typeof event.type === 'string' ? event.type : '';
    let eventTypeText = escapeHtml(rawEventType.replace(/_/g, ' ').toUpperCase());
    let eventTypeBadgeClass = 'event-type-deploy';
    let statusHtml = '';

    if (rawEventType.includes('deploy')) {
      eventTypeBadgeClass = 'event-type-deploy';

      if (event.details && event.details.deployStatus) {
        const status = event.details.deployStatus;
        let statusClass = 'event-status-started';
        let statusText = status.toUpperCase();

        if (status === 'succeeded') {
          statusClass = 'event-status-succeeded';
          statusText = '\u6210\u529F';
        } else if (status === 'failed') {
          statusClass = 'event-status-failed';
          statusText = '\u5931\u8D25';
        } else if (status === 'started') {
          statusClass = 'event-status-started';
          statusText = '\u5F00\u59CB';
        }

        statusHtml = \`<div class="event-status \${statusClass}">\${statusText}</div>\`;
      }
    } else if (rawEventType.includes('build')) {
      eventTypeBadgeClass = 'event-type-build';
    } else if (rawEventType.includes('error') || rawEventType.includes('fail')) {
      eventTypeBadgeClass = 'event-type-error';
    }

    eventItem.innerHTML = \`
      <div class="event-header">
        <div class="event-type">
          <span class="event-type-badge \${eventTypeBadgeClass}">\${eventTypeText}</span>
          \${statusHtml}
        </div>
        <div class="event-time">\${eventTime}</div>
      </div>
      <div class="event-details">
        <div>\u4E8B\u4EF6ID: \${escapeHtml(event.id)}</div>
        \${event.details && event.details.deployId ? \`<div>\u90E8\u7F72ID: \${escapeHtml(event.details.deployId)}</div>\` : ''}
      </div>
    \`;

    container.appendChild(eventItem);
  });
}

// \u5173\u95ED\u4E8B\u4EF6\u65E5\u5FD7\u6A21\u6001\u6846
function closeEventsModal() {
  unlockBodyScroll();
  const modal = document.getElementById('eventsModal');
  modal.classList.remove('show');
}

// \u6253\u5F00\u73AF\u5883\u53D8\u91CF\u6A21\u6001\u6846
async function openEnvVarsModal(accountId, serviceId, serviceName) {
  lockBodyScroll();
  currentServiceId = serviceId;
  currentServiceName = serviceName;
  currentAccountId = accountId;

  const modal = document.getElementById('envVarsModal');
  const container = document.getElementById('envVarsContainer');
  const serviceInfo = document.getElementById('modalServiceInfo');

  const accountName = allServices.find(s => s.id === serviceId && s.accountId === accountId)?.accountName || accountId;
  serviceInfo.replaceChildren(
    document.createTextNode('\u7BA1\u7406 '),
    (() => {
      const strong = document.createElement('strong');
      strong.textContent = serviceName;
      return strong;
    })(),
    document.createTextNode(' (' + accountName + ') \u7684\u53D8\u91CF')
  );

  container.innerHTML = '<div class="loading" style="padding: 2rem;"><div class="loading-spinner"></div><p>\u52A0\u8F7D\u73AF\u5883\u53D8\u91CF\u4E2D...</p></div>';
  resetAddForm();

  modal.classList.add('show');

  try {
    const envVars = await apiJson(\`/api/env-vars/\${currentAccountId}/\${currentServiceId}\`);
    allEnvVars = envVars;
    renderEnvVars(envVars);
  } catch (error) {
    console.error('\u83B7\u53D6\u73AF\u5883\u53D8\u91CF\u51FA\u9519:', error);
    container.innerHTML = \`
      <div class="empty-state">
        <h3>\u52A0\u8F7D\u53D8\u91CF\u51FA\u9519</h3>
        <p>\${escapeHtml(error?.message || String(error))}</p>
      </div>
    \`;
  }
}

// \u6E32\u67D3\u73AF\u5883\u53D8\u91CF
function renderEnvVars(envVars) {
  const container = document.getElementById('envVarsContainer');

  if (envVars.length === 0) {
    container.innerHTML = \`
      <div class="empty-state">
        <h3>\u6CA1\u6709\u73AF\u5883\u53D8\u91CF</h3>
        <p>\u6B64\u670D\u52A1\u5C1A\u672A\u8BBE\u7F6E\u4EFB\u4F55\u73AF\u5883\u53D8\u91CF\u3002<br>\u70B9\u51FB"\u6DFB\u52A0\u53D8\u91CF"\u521B\u5EFA\u60A8\u7684\u7B2C\u4E00\u4E2A\u73AF\u5883\u53D8\u91CF\u3002</p>
      </div>
    \`;
    return;
  }

  container.innerHTML = '';

  envVars.forEach(item => {
    const envVar = item.envVar;
    const envVarItem = document.createElement('div');
    envVarItem.className = 'env-var-item';
    envVarItem.dataset.key = envVar.key;

    envVarItem.innerHTML = \`
      <div class="env-var-grid">
        <div class="env-var-key">\${escapeHtml(envVar.key)}</div>
        <div class="env-var-value-wrapper">
          <div class="env-var-value masked" data-role="value" data-action="start-inline-edit" title="\u70B9\u51FB\u7F16\u8F91">\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022</div>
          <button class="visibility-toggle" data-action="toggle-visibility" title="\u5207\u6362\u53EF\u89C1\u6027">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 12S5 4 12 4S23 12 23 12S19 20 12 20S1 12 1 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <div class="inline-editor" data-role="editor">
            <textarea class="inline-editor-input" data-role="input">\${escapeHtml(envVar.value)}</textarea>
            <div class="inline-editor-actions">
              <button class="inline-editor-btn cancel-edit-btn" data-action="cancel-inline-edit">\u53D6\u6D88</button>
              <button class="inline-editor-btn save-edit-btn" data-action="save-inline-edit">\u4FDD\u5B58</button>
            </div>
          </div>
        </div>
        <div class="env-var-actions">
          <button class="env-var-btn copy-btn" data-action="copy-value" title="\u590D\u5236\u503C">\u590D\u5236</button>
          <button class="env-var-btn delete-btn" data-action="delete-env-var">\u5220\u9664</button>
        </div>
      </div>
    \`;

    container.appendChild(envVarItem);
  });
}

// \u5207\u6362\u503C\u7684\u53EF\u89C1\u6027
function toggleValueVisibility(key) {
  const item = document.querySelector('.env-var-item[data-key="' + CSS.escape(key) + '"]');
  if (!item) return;

  const valueElement = item.querySelector('[data-role="value"]');
  const toggleBtn = item.querySelector('.visibility-toggle');
  if (!valueElement) return;

  const isCurrentlyMasked = valueElement.classList.contains('masked');

  if (isCurrentlyMasked) {
    const envVar = allEnvVars.find(item => item.envVar.key === key);
    if (envVar) {
      valueElement.textContent = envVar.envVar.value;
      valueElement.classList.remove('masked');
      toggleBtn?.classList.add('visible');
    }
  } else {
    valueElement.textContent = '\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022';
    valueElement.classList.add('masked');
    toggleBtn?.classList.remove('visible');
  }
}

// \u5F00\u59CB\u5185\u8054\u7F16\u8F91
function startInlineEdit(key) {
  if (editingKey && editingKey !== key) {
    cancelInlineEdit(editingKey);
  }

  editingKey = key;
  const item = document.querySelector('.env-var-item[data-key="' + CSS.escape(key) + '"]');
  if (!item) return;

  const valueWrapper = item.querySelector('.env-var-value-wrapper');
  const valueDiv = item.querySelector('[data-role="value"]');
  const editor = item.querySelector('[data-role="editor"]');
  const input = item.querySelector('[data-role="input"]');
  const visibilityToggle = valueWrapper?.querySelector('.visibility-toggle');

  if (!valueWrapper || !valueDiv || !editor || !input || !visibilityToggle) return;

  item.classList.add('editing');

  valueDiv.style.display = 'none';
  visibilityToggle.style.display = 'none';
  editor.classList.add('active');

  input.focus();
  input.select();

  autoResizeTextarea(input);
}

// \u53D6\u6D88\u5185\u8054\u7F16\u8F91
function cancelInlineEdit(key) {
  editingKey = null;
  const item = document.querySelector('.env-var-item[data-key="' + CSS.escape(key) + '"]');
  if (!item) return;

  const valueWrapper = item.querySelector('.env-var-value-wrapper');
  const valueDiv = item.querySelector('[data-role="value"]');
  const editor = item.querySelector('[data-role="editor"]');
  const input = item.querySelector('[data-role="input"]');
  const visibilityToggle = valueWrapper?.querySelector('.visibility-toggle');

  if (!valueWrapper || !valueDiv || !editor || !input || !visibilityToggle) return;

  item.classList.remove('editing');

  const originalValue = allEnvVars.find(item => item.envVar.key === key)?.envVar.value || '';
  input.value = originalValue;

  valueDiv.style.display = 'block';
  visibilityToggle.style.display = 'flex';
  editor.classList.remove('active');

  if (valueDiv.classList.contains('masked')) {
    valueDiv.textContent = '\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022';
  }
}

// \u4FDD\u5B58\u5185\u8054\u7F16\u8F91
async function saveInlineEdit(key) {
  const item = document.querySelector('.env-var-item[data-key="' + CSS.escape(key) + '"]');
  const input = item?.querySelector('[data-role="input"]');
  const newValue = input?.value.trim();

  if (newValue === '') {
    showNotification('\u503C\u4E0D\u80FD\u4E3A\u7A7A\u3002', 'error');
    return;
  }

  const originalValue = allEnvVars.find(item => item.envVar.key === key)?.envVar.value || '';
  if (newValue === originalValue) {
    cancelInlineEdit(key);
    return;
  }

  try {
    await apiJson(\`/api/env-vars/\${currentAccountId}/\${currentServiceId}/\${encodeURIComponent(key)}\`, {
      method: 'PUT',
      body: {
        value: newValue
      }
    });

    const envVarIndex = allEnvVars.findIndex(item => item.envVar.key === key);
    if (envVarIndex !== -1) {
      allEnvVars[envVarIndex].envVar.value = newValue;
    }

    const item = document.querySelector('.env-var-item[data-key="' + CSS.escape(key) + '"]');
    const valueDiv = item?.querySelector('[data-role="value"]');
    if (valueDiv) {
      valueDiv.textContent = '\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022';
      valueDiv.classList.add('masked');
    }

    cancelInlineEdit(key);

    showNotification(\`\u73AF\u5883\u53D8\u91CF '\${key}' \u66F4\u65B0\u6210\u529F\u3002\`, 'success');

  } catch (error) {
    console.error('\u66F4\u65B0\u73AF\u5883\u53D8\u91CF\u51FA\u9519:', error);
    showNotification('\u66F4\u65B0\u73AF\u5883\u53D8\u91CF\u51FA\u9519: ' + (error?.message || String(error)), 'error');
  }
}

// \u5220\u9664\u73AF\u5883\u53D8\u91CF
async function deleteEnvVar(key) {
  if (!confirm(\`\u786E\u5B9A\u8981\u5220\u9664\u73AF\u5883\u53D8\u91CF '\${key}'?\\n\\n\u6B64\u64CD\u4F5C\u65E0\u6CD5\u64A4\u9500\u3002\`)) {
    return;
  }

  try {
    await apiJson(\`/api/env-vars/\${currentAccountId}/\${currentServiceId}/\${encodeURIComponent(key)}\`, {
      method: 'DELETE',
      contentType: null
    });

    allEnvVars = allEnvVars.filter(item => item.envVar.key !== key);
    renderEnvVars(allEnvVars);

    showNotification(\`\u73AF\u5883\u53D8\u91CF '\${key}' \u5220\u9664\u6210\u529F\u3002\`, 'success');

  } catch (error) {
    console.error('\u5220\u9664\u73AF\u5883\u53D8\u91CF\u51FA\u9519:', error);
    showNotification('\u5220\u9664\u73AF\u5883\u53D8\u91CF\u51FA\u9519: ' + (error?.message || String(error)), 'error');
  }
}

// \u590D\u5236\u503C\u5230\u526A\u8D34\u677F
async function copyValue(key) {
  const envVar = allEnvVars.find(item => item.envVar.key === key);
  if (!envVar) return;

  const value = envVar.envVar.value;

  try {
    await navigator.clipboard.writeText(value);
    showNotification(\`\u5DF2\u590D\u5236 \${key} \u7684\u503C\u5230\u526A\u8D34\u677F\`, 'success');
  } catch (err) {
    console.error('\u590D\u5236\u5931\u8D25: ', err);
    const textArea = document.createElement('textarea');
    textArea.value = value;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    showNotification(\`\u5DF2\u590D\u5236 \${key} \u7684\u503C\u5230\u526A\u8D34\u677F\`, 'success');
  }
}

// \u5207\u6362\u6DFB\u52A0\u8868\u5355\u53EF\u89C1\u6027
function toggleAddForm() {
  const form = document.getElementById('addEnvVarForm');
  const toggleText = document.getElementById('toggleFormText');

  isFormVisible = !isFormVisible;

  if (isFormVisible) {
    form.classList.add('show');
    toggleText.textContent = '\u53D6\u6D88';
    setTimeout(() => {
      document.getElementById('newEnvVarKey').focus();
    }, 300);
  } else {
    form.classList.remove('show');
    toggleText.textContent = '\u6DFB\u52A0\u53D8\u91CF';
    resetAddForm();
  }
}

// \u91CD\u7F6E\u6DFB\u52A0\u8868\u5355
function resetAddForm() {
  document.getElementById('newEnvVarKey').value = '';
  document.getElementById('newEnvVarValue').value = '';
  isFormVisible = false;
  const form = document.getElementById('addEnvVarForm');
  const toggleText = document.getElementById('toggleFormText');
  form.classList.remove('show');
  toggleText.textContent = '\u6DFB\u52A0\u53D8\u91CF';
}


// \u5904\u7406\u7F16\u8F91\u5668\u4E2D\u7684\u952E\u76D8\u5FEB\u6377\u952E
function handleEditorKeyDown(event, key) {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    saveInlineEdit(key);
  } else if (event.key === 'Escape') {
    event.preventDefault();
    cancelInlineEdit(key);
  }

  setTimeout(() => autoResizeTextarea(event.target), 0);
}

function getServiceActionPayloadFromButton(button) {
  if (!button) return null;

  const accountId = button.dataset.accountId;
  const serviceId = button.dataset.serviceId;
  const serviceName = button.dataset.serviceName;
  const action = button.dataset.action;

  if (!accountId || !serviceId || !serviceName || !action) return null;
  return { accountId, serviceId, serviceName, action };
}

function getEnvVarKeyFromEventTarget(target) {
  const envVarItem = target?.closest?.('.env-var-item');
  const key = envVarItem?.dataset?.key;
  return key || null;
}

function initEventDelegation() {
  document.addEventListener('click', (event) => {
    const toggle = event.target.closest('[data-auto-service]');
    if (toggle && !toggle.disabled) toggleServiceKeepalive(toggle.dataset.autoService);
  });
  const servicesContainer = document.getElementById('services-container');
  servicesContainer?.addEventListener('click', async (event) => {
    const button = event.target.closest('button');
    const payload = getServiceActionPayloadFromButton(button);
    if (!payload) return;

    switch (payload.action) {
      case 'deploy':
        await deployService(payload.accountId, payload.serviceId, payload.serviceName);
        break;
      case 'resume':
        await resumeService(payload.accountId, payload.serviceId, payload.serviceName);
        break;
      case 'suspend':
        await suspendService(payload.accountId, payload.serviceId, payload.serviceName);
        break;
      case 'restart':
        await restartService(payload.accountId, payload.serviceId, payload.serviceName);
        break;
      case 'env':
        await openEnvVarsModal(payload.accountId, payload.serviceId, payload.serviceName);
        break;
      case 'deploys':
        await openDeploysModal(payload.accountId, payload.serviceId, payload.serviceName);
        break;
      case 'logs':
        await openLogsModal(payload.accountId, payload.serviceId, payload.serviceName);
        break;
      case 'instances':
        await openInstancesModal(payload.accountId, payload.serviceId, payload.serviceName);
        break;
      case 'events':
        await openEventsModal(payload.accountId, payload.serviceId, payload.serviceName);
        break;
      default:
        break;
    }
  });

  const envVarsModal = document.getElementById('envVarsModal');
  envVarsModal?.addEventListener('click', async (event) => {
    const actionElement = event.target.closest('[data-action]');
    if (!actionElement) return;

    const action = actionElement.dataset.action;

    if (action === 'cancel-deploy' || action === 'rollback-deploy') {
      const deployId = actionElement.dataset.deployId;
      if (!deployId) return;

      if (action === 'cancel-deploy') {
        await cancelDeploy(deployId);
      } else {
        await rollbackDeploy(deployId);
      }
      return;
    }

    if (action === 'toggle-add-form') {
      toggleAddForm();
      return;
    }

    if (action === 'add-env-var') {
      await addEnvVar();
      return;
    }

    const key = getEnvVarKeyFromEventTarget(actionElement);
    if (!key) return;

    switch (action) {
      case 'toggle-visibility':
        toggleValueVisibility(key);
        break;
      case 'start-inline-edit':
        startInlineEdit(key);
        break;
      case 'cancel-inline-edit':
        cancelInlineEdit(key);
        break;
      case 'save-inline-edit':
        await saveInlineEdit(key);
        break;
      case 'copy-value':
        await copyValue(key);
        break;
      case 'delete-env-var':
        await deleteEnvVar(key);
        break;
      default:
        break;
    }
  });

  envVarsModal?.addEventListener('keydown', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLTextAreaElement)) return;
    if (target.dataset.role !== 'input') return;

    const key = getEnvVarKeyFromEventTarget(target);
    if (!key) return;

    handleEditorKeyDown(event, key);
  });

  const closeHandlers = {
    'close-env-vars-modal': closeEnvVarsModal,
    'close-events-modal': closeEventsModal,
    'close-deploys-modal': closeDeploysModal,
    'close-logs-modal': closeLogsModal,
    'close-instances-modal': closeInstancesModal,
  };

  document.addEventListener('click', async (event) => {
    const actionElement = event.target.closest('[data-action]');
    if (!actionElement) return;

    const action = actionElement.dataset.action;

    if (action === 'refresh-logs') {
      refreshLogs();
      return;
    }

    if (action === 'adjust-scale') {
      const delta = parseInt(actionElement.dataset.delta || '0', 10);
      adjustScale(delta);
      return;
    }

    if (action === 'apply-scale') {
      await applyScale();
      return;
    }

    const closeHandler = closeHandlers[action];
    if (closeHandler) {
      closeHandler();
    }
  });

  const accountFilter = document.getElementById('accountFilter');
  accountFilter?.addEventListener('change', () => {
    applyFilters();
  });

  const searchInput = document.getElementById('serviceSearch');
  searchInput?.addEventListener('input', () => {
    applyFilters();
  });

  const logLevelFilter = document.getElementById('logLevelFilter');
  logLevelFilter?.addEventListener('change', () => {
    refreshLogs();
  });

  const logLimitFilter = document.getElementById('logLimitFilter');
  logLimitFilter?.addEventListener('change', () => {
    refreshLogs();
  });

  const envVarKeyInput = document.getElementById('newEnvVarKey');
  const envVarValueInput = document.getElementById('newEnvVarValue');

  function handleEnvVarFormKeydown(event) {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      addEnvVar();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      toggleAddForm();
    }
  }

  envVarKeyInput?.addEventListener('keydown', handleEnvVarFormKeydown);
  envVarValueInput?.addEventListener('keydown', handleEnvVarFormKeydown);
}

// \u81EA\u52A8\u8C03\u6574\u6587\u672C\u533A\u57DF\u5927\u5C0F
function autoResizeTextarea(textarea) {
  textarea.style.height = 'auto';
  textarea.style.height = Math.max(38, textarea.scrollHeight) + 'px';
}

// \u6DFB\u52A0\u73AF\u5883\u53D8\u91CF
async function addEnvVar() {
  const key = document.getElementById('newEnvVarKey').value.trim();
  const value = document.getElementById('newEnvVarValue').value.trim();

  if (!key || !value) {
    showNotification('\u8BF7\u8F93\u5165\u73AF\u5883\u53D8\u91CF\u7684\u952E\u548C\u503C\u3002', 'error');
    return;
  }

  const existingVar = allEnvVars.find(item => item.envVar.key === key);
  if (existingVar) {
    if (!confirm(\`\u73AF\u5883\u53D8\u91CF '\${key}' \u5DF2\u5B58\u5728\u3002\u662F\u5426\u8981\u66F4\u65B0\u5B83\uFF1F\`)) {
      return;
    }
  }

  try {
    const result = await apiJson(\`/api/env-vars/\${currentAccountId}/\${currentServiceId}/\${encodeURIComponent(key)}\`, {
      method: 'PUT',
      body: {
        value: value
      }
    });

    // \u76F4\u63A5\u4F7F\u7528\u8FD4\u56DE\u7ED3\u679C\u66F4\u65B0\u672C\u5730\u6570\u636E\uFF0C\u907F\u514D\u91CD\u590D\u8BF7\u6C42
    // API \u8FD4\u56DE\u683C\u5F0F\u662F { key, value }\uFF0C\u9700\u8981\u5305\u88C5\u6210 { envVar: { key, value } }
    const wrappedResult = { envVar: result };
    if (existingVar) {
      // \u66F4\u65B0\u5DF2\u5B58\u5728\u7684\u53D8\u91CF
      const envVarIndex = allEnvVars.findIndex(item => item.envVar.key === key);
      if (envVarIndex !== -1) {
        allEnvVars[envVarIndex] = wrappedResult;
      }
    } else {
      // \u6DFB\u52A0\u65B0\u53D8\u91CF
      allEnvVars.push(wrappedResult);
    }
    renderEnvVars(allEnvVars);

    resetAddForm();

    showNotification(\`\u73AF\u5883\u53D8\u91CF '\${key}' \${existingVar ? '\u66F4\u65B0' : '\u6DFB\u52A0'}\u6210\u529F\u3002\`, 'success');

  } catch (error) {
    console.error('\u6DFB\u52A0\u73AF\u5883\u53D8\u91CF\u51FA\u9519:', error);
    showNotification('\u6DFB\u52A0\u73AF\u5883\u53D8\u91CF\u51FA\u9519: ' + (error?.message || String(error)), 'error');
  }
}

// \u5173\u95ED\u73AF\u5883\u53D8\u91CF\u6A21\u6001\u6846
function closeEnvVarsModal() {
  unlockBodyScroll();
  if (editingKey) {
    cancelInlineEdit(editingKey);
  }

  const modal = document.getElementById('envVarsModal');
  modal.classList.remove('show');

  resetAddForm();

  currentServiceId = '';
  currentAccountId = '';
  currentServiceName = '';
  allEnvVars = [];
}


// \u5904\u7406Escape\u952E
document.addEventListener('keydown', function(event) {
  if (event.key !== 'Escape') return;

  const envVarsModal = document.getElementById('envVarsModal');
  const eventsModal = document.getElementById('eventsModal');
  const deploysModal = document.getElementById('deploysModal');
  const logsModal = document.getElementById('logsModal');
  const instancesModal = document.getElementById('instancesModal');

  if (envVarsModal.classList.contains('show')) {
    if (editingKey) {
      cancelInlineEdit(editingKey);
    } else {
      closeEnvVarsModal();
    }
  } else if (eventsModal.classList.contains('show')) {
    closeEventsModal();
  } else if (deploysModal.classList.contains('show')) {
    closeDeploysModal();
  } else if (logsModal.classList.contains('show')) {
    closeLogsModal();
  } else if (instancesModal.classList.contains('show')) {
    closeInstancesModal();
  }
});

// \u70B9\u51FB modal \u906E\u7F69\u5173\u95ED\uFF08\u907F\u514D\u4F9D\u8D56 inline onclick\uFF09
document.addEventListener('click', function(event) {
  const envVarsModal = document.getElementById('envVarsModal');
  const eventsModal = document.getElementById('eventsModal');
  const deploysModal = document.getElementById('deploysModal');
  const logsModal = document.getElementById('logsModal');
  const instancesModal = document.getElementById('instancesModal');

  if (event.target === envVarsModal) {
    closeEnvVarsModal();
  } else if (event.target === eventsModal) {
    closeEventsModal();
  } else if (event.target === deploysModal) {
    closeDeploysModal();
  } else if (event.target === logsModal) {
    closeLogsModal();
  } else if (event.target === instancesModal) {
    closeInstancesModal();
  }
});

// \u521D\u59CB\u5316\u9875\u9762
document.addEventListener('DOMContentLoaded', () => {
  initEventDelegation();
  initServiceLayout();
  fetchServices();
  fetchKeepaliveStatus();

  // \u5237\u65B0\u6309\u94AE\u4E8B\u4EF6
  const refreshBtn = document.getElementById('refreshBtn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      fetchServices(true);
    });
  }
});
`;

// src/views/dashboard.js
function renderDashboard() {
  const html = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Render Service Management</title>
  <style nonce="__CSP_NONCE__">${dashboardStyles}${modernStyles}</style>
</head>
<body>
  <header class="header">
    <div class="header-container">
      <a href="/" class="logo">
        <div class="logo-icon">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
            <path d="M12 2L2 7V12C2 16.5 4.23 20.68 7.62 23.15L12 25L16.38 23.15C19.77 20.68 22 16.5 22 12V7L12 2M12 4.18L19.25 7.8V12C19.25 15.58 17.58 18.85 15 20.75V13.25H9V20.75C6.42 18.85 4.75 15.58 4.75 12V7.8L12 4.18Z" />
          </svg>
        </div>
        <h1>Render Manager</h1>
      </a>
      <div class="header-actions">
        <a href="/accounts" class="header-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
          </svg>
          \u8D26\u6237\u7BA1\u7406
        </a>
        <form action="/logout" method="POST" class="logout-form" data-csrf-form>
          <input type="hidden" name="csrf_token" value="">
          <button type="submit" class="logout-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 21H5C3.89543 21 3 20.1046 3 19V5C3 3.89543 3.89543 3 5 3H9M16 17L21 12M21 12L16 7M21 12H9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            \u767B\u51FA
          </button>
        </form>
      </div>
    </div>
  </header>

  <div class="main-content">
    <div class="container">
      <div class="page-heading"><div><h2>服务总览</h2><p>Render Manager / 运行与保活</p></div><span>全系统控制台</span></div>
      <div class="stats-bar">
        <div class="stats-content">
          <div class="stat-item">
            <div class="stat-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 7L12 3L4 7M20 7L12 11M20 7V17L12 21M12 11L4 7M12 11V21M4 7V17L12 21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <div class="stat-info">
              <h3 id="totalServices">0</h3>
              <p>\u670D\u52A1\u6570</p>
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="3" fill="currentColor"/>
                <path d="M12 2V4M12 20V22M4.93 4.93L6.34 6.34M17.66 17.66L19.07 19.07M2 12H4M20 12H22M4.93 19.07L6.34 17.66M17.66 6.34L19.07 4.93" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </div>
            <div class="stat-info">
              <h3 id="liveServices">0</h3>
              <p>\u8FD0\u884C\u4E2D</p>
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
              </svg>
            </div>
            <div class="stat-info">
              <h3 id="totalAccounts">0</h3>
              <p>\u8D26\u6237\u6570</p>
            </div>
          </div>
        </div>
        <div class="filters">
          <div class="cache-info-wrapper">
            <span id="cacheInfo" class="cache-info"></span>
            <button type="button" id="refreshBtn" class="refresh-services-btn" title="\u5237\u65B0\u6570\u636E">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M23 4v6h-6"/><path d="M1 20v-6h6"/>
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
              </svg>
            </button>
          </div>
          <div class="filter-box">
            <select id="accountFilter" class="account-filter-select">
              <option value="">\u5168\u90E8\u8D26\u6237</option>
            </select>
          </div>
          <div class="search-box">
            <input
              type="text"
              id="serviceSearch"
              class="search-input"
              placeholder="\u641C\u7D22\u670D\u52A1..."
            >
            <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
        </div>
      </div>

      <section id="keepalivePanel" class="keepalive-panel" aria-live="polite">
        <div class="keepalive-error">正在读取保活状态…</div>
      </section>

      <div id="loading" class="loading">
        <div class="spinner"></div>
        <p>\u52A0\u8F7D\u670D\u52A1\u4E2D...</p>
      </div>

      <div class="service-list-header">
        <h2 class="service-section-title">服务列表</h2>
        <label class="service-layout-control" for="serviceColumns">
          显示列数
          <select id="serviceColumns" class="service-layout-select" aria-controls="services-container" title="服务列表列数，窄屏自动适配">
            <option value="auto">自动</option>
            <option value="2">2 列</option>
            <option value="3">3 列</option>
            <option value="4">4 列</option>
          </select>
        </label>
      </div>
      <div id="services-container" class="services-grid" style="display: none;">
        <!-- \u670D\u52A1\u5C06\u5728\u8FD9\u91CC\u52A8\u6001\u52A0\u8F7D -->
      </div>
    </div>
  </div>

  <footer class="footer">
    <p>\xA9 2025 Render Service Manager | <a href="https://github.com/ssfun/render-service-manager" target="_blank" rel="noopener noreferrer">@sfun</a></p>
  </footer>

  <!-- \u73AF\u5883\u53D8\u91CF\u6A21\u6001\u6846 -->
  <div id="envVarsModal" class="modal">
    <div class="modal-content">
      <div class="modal-header">
        <div>
          <div class="modal-title-section">
            <h2 class="modal-title">\u73AF\u5883\u53D8\u91CF</h2>
            <button class="modal-close" data-action="close-env-vars-modal" type="button">\xD7</button>
          </div>
          <div class="modal-service-info" id="modalServiceInfo">
            <!-- \u670D\u52A1\u4FE1\u606F\u5C06\u5728\u8FD9\u91CC\u63D2\u5165 -->
          </div>
        </div>
      </div>
      <div class="modal-body">
        <div id="envVarsContainer" class="env-var-list">
          <!-- \u73AF\u5883\u53D8\u91CF\u5C06\u5728\u8FD9\u91CC\u52A0\u8F7D -->
        </div>

        <!-- \u6DFB\u52A0\u65B0\u73AF\u5883\u53D8\u91CF\u90E8\u5206 -->
        <div class="add-env-var-section">
          <div class="add-env-var-header">
            <h3>\u6DFB\u52A0\u65B0\u53D8\u91CF</h3>
            <button class="add-env-btn" data-action="toggle-add-form" type="button">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 5V19M5 12H19" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <span id="toggleFormText">\u6DFB\u52A0</span>
            </button>
          </div>
          <div class="add-env-var-form" id="addEnvVarForm">
            <div class="add-env-var-inputs">
              <div class="add-env-var-field">
                <label class="add-env-var-label">\u952E</label>
                <input
                  type="text"
                  id="newEnvVarKey"
                  class="add-env-var-input"
                  placeholder="VARIABLE_NAME"
                >
              </div>
              <div class="add-env-var-field add-env-var-field-value">
                <label class="add-env-var-label">\u503C</label>
                <input
                  type="text"
                  id="newEnvVarValue"
                  class="add-env-var-input"
                  placeholder="variable_value"
                >
              </div>
            </div>
            <div class="add-env-var-actions">
              <button class="form-btn secondary" data-action="toggle-add-form" type="button">\u53D6\u6D88</button>
              <button class="form-btn primary" data-action="add-env-var" type="button">\u4FDD\u5B58</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- \u4E8B\u4EF6\u65E5\u5FD7\u6A21\u6001\u6846 -->
  <div id="eventsModal" class="modal">
    <div class="modal-content">
      <div class="modal-header">
        <div>
          <div class="modal-title-section">
            <h2 class="modal-title">\u4E8B\u4EF6\u65E5\u5FD7</h2>
            <button class="modal-close" data-action="close-events-modal" type="button">\xD7</button>
          </div>
          <div class="modal-service-info" id="eventsModalServiceInfo">
            <!-- \u670D\u52A1\u4FE1\u606F\u5C06\u5728\u8FD9\u91CC\u63D2\u5165 -->
          </div>
        </div>
      </div>
      <div class="modal-body">
        <div id="eventsContainer" class="events-list">
          <!-- \u4E8B\u4EF6\u65E5\u5FD7\u5C06\u5728\u8FD9\u91CC\u52A0\u8F7D -->
        </div>
      </div>
    </div>
  </div>

  <!-- \u90E8\u7F72\u5386\u53F2\u6A21\u6001\u6846 -->
  <div id="deploysModal" class="modal">
    <div class="modal-content">
      <div class="modal-header">
        <div>
          <div class="modal-title-section">
            <h2 class="modal-title">\u90E8\u7F72\u5386\u53F2</h2>
            <button class="modal-close" data-action="close-deploys-modal" type="button">\xD7</button>
          </div>
          <div class="modal-service-info" id="deploysModalServiceInfo">
            <!-- \u670D\u52A1\u4FE1\u606F\u5C06\u5728\u8FD9\u91CC\u63D2\u5165 -->
          </div>
        </div>
      </div>
      <div class="modal-body">
        <div id="deploysContainer" class="deploys-list">
          <!-- \u90E8\u7F72\u5386\u53F2\u5C06\u5728\u8FD9\u91CC\u52A0\u8F7D -->
        </div>
      </div>
    </div>
  </div>

  <!-- \u65E5\u5FD7\u67E5\u770B\u6A21\u6001\u6846 -->
  <div id="logsModal" class="modal">
    <div class="modal-content">
      <div class="modal-header">
        <div>
          <div class="modal-title-section">
            <h2 class="modal-title">\u670D\u52A1\u65E5\u5FD7</h2>
            <button class="modal-close" data-action="close-logs-modal" type="button">\xD7</button>
          </div>
          <div class="modal-service-info" id="logsModalServiceInfo">
            <!-- \u670D\u52A1\u4FE1\u606F\u5C06\u5728\u8FD9\u91CC\u63D2\u5165 -->
          </div>
        </div>
      </div>
      <div class="logs-toolbar">
        <div class="logs-filters">
          <div class="filter-group">
            <label class="filter-label">\u7EA7\u522B</label>
            <select id="logLevelFilter" class="filter-select">
              <option value="">\u5168\u90E8</option>
              <option value="error">\u9519\u8BEF</option>
              <option value="warn">\u8B66\u544A</option>
              <option value="info">\u4FE1\u606F</option>
              <option value="debug">\u8C03\u8BD5</option>
            </select>
          </div>
          <div class="filter-group">
            <label class="filter-label">\u6570\u91CF</label>
            <select id="logLimitFilter" class="filter-select">
              <option value="20" selected>20 \u6761</option>
              <option value="50">50 \u6761</option>
              <option value="100">100 \u6761</option>
              <option value="200">200 \u6761</option>
            </select>
          </div>
        </div>
        <button class="refresh-btn" data-action="refresh-logs" type="button" title="\u5237\u65B0\u65E5\u5FD7">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4C7.58 4 4.01 7.58 4.01 12C4.01 16.42 7.58 20 12 20C15.73 20 18.84 17.45 19.73 14H17.65C16.83 16.33 14.61 18 12 18C8.69 18 6 15.31 6 12C6 8.69 8.69 6 12 6C13.66 6 15.14 6.69 16.22 7.78L13 11H20V4L17.65 6.35Z" fill="currentColor"/>
          </svg>
        </button>
      </div>
      <div class="modal-body logs-body">
        <div id="logsContainer" class="logs-container">
          <!-- \u65E5\u5FD7\u5C06\u5728\u8FD9\u91CC\u52A0\u8F7D -->
        </div>
      </div>
    </div>
  </div>

  <!-- \u5B9E\u4F8B\u7BA1\u7406\u6A21\u6001\u6846 -->
  <div id="instancesModal" class="modal">
    <div class="modal-content">
      <div class="modal-header">
        <div>
          <div class="modal-title-section">
            <h2 class="modal-title">\u5B9E\u4F8B\u7BA1\u7406</h2>
            <button class="modal-close" data-action="close-instances-modal" type="button">\xD7</button>
          </div>
          <div class="modal-service-info" id="instancesModalServiceInfo">
            <!-- \u670D\u52A1\u4FE1\u606F\u5C06\u5728\u8FD9\u91CC\u63D2\u5165 -->
          </div>
        </div>
      </div>
      <div class="modal-body">
        <div id="instancesContainer" class="instances-container">
          <!-- \u5B9E\u4F8B\u4FE1\u606F\u5C06\u5728\u8FD9\u91CC\u52A0\u8F7D -->
        </div>
        <div class="scale-section" id="scaleSection" style="display: none;">
          <h3>\u6269\u7F29\u5BB9</h3>
          <div class="scale-controls">
            <button class="scale-btn" data-action="adjust-scale" data-delta="-1" type="button">-</button>
            <input type="number" id="scaleInput" min="0" max="10" value="1" class="scale-input">
            <button class="scale-btn" data-action="adjust-scale" data-delta="1" type="button">+</button>
            <button class="action-btn primary" data-action="apply-scale" type="button">\u5E94\u7528</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <script nonce="__CSP_NONCE__">${sharedScript}
${dashboardScript}<\/script>
</body>
</html>
  `;
  return htmlResponse(html);
}
__name(renderDashboard, "renderDashboard");

// src/views/accounts.js
init_response();
init_styles();
init_sharedScript();
var accountsScript = `
let accounts = [];
let editingAccountId = null;
const revealedApiKeys = new Map();
const revealTimers = new Map();
const revealBusyAccounts = new Set();
let pendingApiKeyRevealAccountId = null;
let apiKeyRevealReturnFocus = null;


// \u683C\u5F0F\u5316\u65E5\u671F
function formatDate(dateString) {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// \u83B7\u53D6\u8D26\u6237\u5217\u8868
async function fetchAccounts() {
  const loading = document.getElementById('loading');
  const container = document.getElementById('accounts-container');

  loading.style.display = 'flex';
  container.style.display = 'none';

  try {
    const response = await fetch('/api/accounts');
    if (!response.ok) {
      throw new Error('\u83B7\u53D6\u8D26\u6237\u5217\u8868\u5931\u8D25');
    }

    accounts = await response.json();
    revealedApiKeys.clear();
    revealTimers.forEach(timer => clearTimeout(timer));
    revealTimers.clear();
    renderAccounts();
  } catch (error) {
    console.error('\u83B7\u53D6\u8D26\u6237\u5931\u8D25:', error);
    showNotification(error.message, 'error');
  } finally {
    loading.style.display = 'none';
    container.style.display = 'block';
  }
}

function openApiKeyRevealConfirm(accountId) {
  const account = accounts.find(item => item.id === accountId);
  const modal = document.getElementById('apiKeyRevealConfirmModal');
  if (!account || !modal || pendingApiKeyRevealAccountId !== null) return;

  pendingApiKeyRevealAccountId = accountId;
  apiKeyRevealReturnFocus = document.activeElement;
  const accountLabel = document.getElementById('apiKeyConfirmAccount');
  if (accountLabel) {
    accountLabel.textContent = account.email ? account.name + ' · ' + account.email : account.name;
  }
  modal.setAttribute('aria-hidden', 'false');
  modal.classList.add('show');
  document.getElementById('cancelApiKeyReveal')?.focus();
}

function closeApiKeyRevealConfirm() {
  const modal = document.getElementById('apiKeyRevealConfirmModal');
  modal?.classList.remove('show');
  modal?.setAttribute('aria-hidden', 'true');
  pendingApiKeyRevealAccountId = null;

  const returnFocus = apiKeyRevealReturnFocus;
  apiKeyRevealReturnFocus = null;
  if (returnFocus?.isConnected) returnFocus.focus();
}

function hideApiKey(accountId) {
  revealedApiKeys.delete(accountId);
  const timer = revealTimers.get(accountId);
  if (timer) clearTimeout(timer);
  revealTimers.delete(accountId);
}

async function toggleApiKey(accountId, confirmed = false) {
  const account = accounts.find(item => item.id === accountId);
  if (!account || revealBusyAccounts.has(accountId)) return;
  if (revealedApiKeys.has(accountId)) {
    hideApiKey(accountId);
    renderAccounts();
    return;
  }
  if (!confirmed) {
    openApiKeyRevealConfirm(accountId);
    return;
  }
  revealBusyAccounts.add(accountId);
  renderAccounts();
  try {
    const response = await csrfFetch('/api/accounts/' + encodeURIComponent(accountId) + '/api-key/reveal', {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify({ confirm: true })
    });
    const result = await response.json();
    if (!response.ok || !result.apiKey) {
      throw new Error(result.error || '获取 API Key 失败');
    }
    revealedApiKeys.set(accountId, result.apiKey);
    const timer = setTimeout(function() {
      hideApiKey(accountId);
      renderAccounts();
    }, Math.max(1, Number(result.expiresInSeconds) || 30) * 1000);
    revealTimers.set(accountId, timer);
    showNotification('API Key 已显示 30 秒', 'success');
  } catch (error) {
    showNotification(error.message || '获取 API Key 失败', 'error');
  } finally {
    revealBusyAccounts.delete(accountId);
    renderAccounts();
  }
}

function confirmApiKeyReveal() {
  const accountId = pendingApiKeyRevealAccountId;
  if (accountId === null) return;
  closeApiKeyRevealConfirm();
  toggleApiKey(accountId, true);
}

// \u6E32\u67D3\u8D26\u6237\u5217\u8868
function renderAccounts() {
  const container = document.getElementById('accountsList');
  const totalAccounts = document.getElementById('totalAccounts');
  const searchInput = document.getElementById('accountSearch');
  const clearSearchButton = document.getElementById('clearAccountSearch');
  const searchSummary = document.getElementById('accountSearchSummary');
  const searchTerm = String(searchInput?.value || '').trim().toLocaleLowerCase();
  const matchingAccounts = searchTerm ? accounts.filter(account => {
    const searchableFields = [account.name, account.email, account.ownerName, account.id];
    return searchableFields.some(value => String(value || '').toLocaleLowerCase().includes(searchTerm));
  }) : accounts;

  totalAccounts.textContent = accounts.length;
  if (clearSearchButton) clearSearchButton.hidden = !searchTerm;
  if (searchSummary) {
    searchSummary.textContent = searchTerm
      ? matchingAccounts.length + ' / ' + accounts.length + ' 个账号'
      : '共 ' + accounts.length + ' 个账号';
  }

  if (accounts.length === 0) {
    container.innerHTML = \`
      <div class="empty-state">
        <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5">
          <path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/>
        </svg>
        <h3>\u6682\u65E0\u8D26\u6237</h3>
        <p>\u6DFB\u52A0\u60A8\u7684\u7B2C\u4E00\u4E2A Render \u8D26\u6237\u5F00\u59CB\u7BA1\u7406\u670D\u52A1</p>
        <button class="add-account-btn" type="button" data-action="open-add-modal" style="margin-top: 1.5rem;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 5v14M5 12h14"/>
          </svg>
          \u6DFB\u52A0\u8D26\u6237
        </button>
      </div>
    \`;
    return;
  }

  if (matchingAccounts.length === 0) {
    container.innerHTML = '<div class="empty-state account-search-empty"><svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><h3>没有找到匹配的账号</h3><p>试试账号名称、邮箱、所有者或账号 ID</p></div>';
    return;
  }

  container.innerHTML = matchingAccounts.map(account => \`
    <div class="service-card account-card">
      <div class="service-card-header">
        <div class="service-header-top">
          <h3 class="service-name">\${escapeHtml(account.name)}</h3>
          <div class="service-badges">
            <span class="account-type-badge">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z"/>
              </svg>
              \${account.ownerType === 'team' ? '\u56E2\u961F' : '\u4E2A\u4EBA'}
            </span>
          </div>
        </div>
        <div class="service-meta">
          <div class="meta-item">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            \u521B\u5EFA\u4E8E \${formatDate(account.createdAt)}
          </div>
          \${account.updatedAt ? \`
          <div class="meta-item">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 4v6h6M23 20v-6h-6M20.49 9A9 9 0 105.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15"/>
            </svg>
            \u66F4\u65B0\u4E8E \${formatDate(account.updatedAt)}
          </div>
          \` : ''}
        </div>
      </div>
      <div class="service-card-body">
        <div class="account-owner-badge">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
          </svg>
          <span>\${escapeHtml(account.email)}</span>
        </div>
        <div class="account-info-grid">
          <div class="account-info-item">
            <span class="account-info-label">\u8D26\u6237 ID</span>
            <span class="account-info-value id-value">\${escapeHtml(account.id)}</span>
          </div>
          <div class="account-info-item">
            <span class="account-info-label">API Key</span>
            <div class="api-key-field">
              <span class="account-info-value api-key-preview">\${escapeHtml(revealedApiKeys.get(account.id) || account.apiKeyPreview)}</span>
              <button class="action-btn secondary api-key-toggle" type="button" data-action="toggle-api-key" data-account-id="\${escapeHtml(account.id)}" aria-pressed="\${revealedApiKeys.has(account.id)}" \${revealBusyAccounts.has(account.id) ? 'disabled' : ''}>
                \${revealBusyAccounts.has(account.id) ? '\u8BFB\u53D6\u4E2D…' : revealedApiKeys.has(account.id) ? '\u9690\u85CF' : '\u67E5\u770B'}
              </button>
            </div>
          </div>
          <div class="account-info-item full-width">
            <span class="account-info-label">\u6240\u6709\u8005</span>
            <span class="account-info-value">\${escapeHtml(account.ownerName || '')}</span>
          </div>
        </div>
        <div class="service-actions">
          <button class="action-btn secondary" type="button" data-action="open-edit-modal" data-account-id="\${escapeHtml(account.id)}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
            \u7F16\u8F91
          </button>
          <button class="action-btn danger" type="button" data-action="delete-account" data-account-id="\${escapeHtml(account.id)}" data-account-name="\${escapeHtml(account.name)}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
            </svg>
            \u5220\u9664
          </button>
        </div>
      </div>
    </div>
  \`).join('');
}

// \u6253\u5F00\u6DFB\u52A0\u8D26\u6237\u6A21\u6001\u6846
function openAddModal() {
  editingAccountId = null;
  document.getElementById('modalTitle').textContent = '\u6DFB\u52A0\u8D26\u6237';
  document.getElementById('accountName').value = '';
  document.getElementById('accountApiKey').value = '';
  document.getElementById('apiKeyHint').style.display = 'none';
  document.getElementById('testResult').innerHTML = '';
  document.getElementById('accountModal').classList.add('show');
}

// \u6253\u5F00\u7F16\u8F91\u8D26\u6237\u6A21\u6001\u6846
function openEditModal(accountId) {
  const account = accounts.find(a => a.id === accountId);
  if (!account) return;

  editingAccountId = accountId;
  document.getElementById('modalTitle').textContent = '\u7F16\u8F91\u8D26\u6237';
  document.getElementById('accountName').value = account.name;
  document.getElementById('accountApiKey').value = '';
  document.getElementById('apiKeyHint').style.display = 'block';
  document.getElementById('testResult').innerHTML = '';
  document.getElementById('accountModal').classList.add('show');
}

// \u5173\u95ED\u6A21\u6001\u6846
function closeAccountModal() {
  document.getElementById('accountModal').classList.remove('show');
  editingAccountId = null;
}

// \u6D4B\u8BD5 API Key \u8FDE\u63A5
async function testConnection() {
  const apiKey = document.getElementById('accountApiKey').value.trim();
  const testBtn = document.getElementById('testBtn');
  const testResult = document.getElementById('testResult');

  if (!apiKey) {
    showNotification('\u8BF7\u5148\u8F93\u5165 API Key', 'error');
    return;
  }

  testBtn.disabled = true;
  testBtn.textContent = '\u6D4B\u8BD5\u4E2D...';
  testResult.innerHTML = '<div class="test-loading">\u6B63\u5728\u9A8C\u8BC1...</div>';

  try {
    const response = await csrfFetch('/api/accounts/test', {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify({ apiKey })
    });

    const result = await response.json();

    if (result.success) {
      testResult.innerHTML = \`
        <div class="test-success">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#10b981">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
          <div class="test-info">
            <div class="test-title">\u8FDE\u63A5\u6210\u529F!</div>
            <div class="test-detail">\u7528\u6237: \${escapeHtml(result.ownerName)}</div>
            <div class="test-detail">\u90AE\u7BB1: \${escapeHtml(result.ownerEmail)}</div>
            <div class="test-detail">\u7C7B\u578B: \${result.ownerType === 'user' ? '\u4E2A\u4EBA\u8D26\u6237' : '\u56E2\u961F\u8D26\u6237'}</div>
          </div>
        </div>
      \`;
    } else {
      testResult.innerHTML = \`
        <div class="test-error">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#ef4444">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
          </svg>
          <span>\${escapeHtml(result.error || '\u8FDE\u63A5\u5931\u8D25')}</span>
        </div>
      \`;
    }
  } catch (error) {
    console.error('\u6D4B\u8BD5\u8FDE\u63A5\u5931\u8D25:', error);
    testResult.innerHTML = \`
      <div class="test-error">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#ef4444">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
        </svg>
        <span>\u6D4B\u8BD5\u8FDE\u63A5\u51FA\u9519</span>
      </div>
    \`;
  } finally {
    testBtn.disabled = false;
    testBtn.textContent = '\u6D4B\u8BD5\u8FDE\u63A5';
  }
}

// \u4FDD\u5B58\u8D26\u6237
async function saveAccount(event) {
  event.preventDefault();

  const name = document.getElementById('accountName').value.trim();
  const apiKey = document.getElementById('accountApiKey').value.trim();
  const submitBtn = document.getElementById('submitBtn');

  if (!name) {
    showNotification('\u8BF7\u8F93\u5165\u8D26\u6237\u540D\u79F0', 'error');
    return;
  }

  if (!editingAccountId && !apiKey) {
    showNotification('\u8BF7\u8F93\u5165 API Key', 'error');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = '\u4FDD\u5B58\u4E2D...';

  try {
    let response;

    if (editingAccountId) {
      // \u66F4\u65B0\u8D26\u6237
      const updateData = { name };
      if (apiKey) {
        updateData.apiKey = apiKey;
      }

      response = await csrfFetch('/api/accounts/' + editingAccountId, {
        method: 'PUT',
        headers: createHeaders(),
        body: JSON.stringify(updateData)
      });
    } else {
      // \u6DFB\u52A0\u8D26\u6237
      response = await csrfFetch('/api/accounts', {
        method: 'POST',
        headers: createHeaders(),
        body: JSON.stringify({ name, apiKey })
      });
    }

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || '\u64CD\u4F5C\u5931\u8D25');
    }

    const result = await response.json();
    showNotification('\u8D26\u6237 "' + result.name + '" ' + (editingAccountId ? '\u66F4\u65B0' : '\u6DFB\u52A0') + '\u6210\u529F', 'success');
    closeAccountModal();
    await fetchAccounts();
  } catch (error) {
    console.error('\u4FDD\u5B58\u8D26\u6237\u5931\u8D25:', error);
    showNotification(error.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = '\u4FDD\u5B58\u8D26\u6237';
  }
}

// \u5220\u9664\u8D26\u6237
async function deleteAccount(accountId, accountName) {
  if (!confirm('\u786E\u5B9A\u8981\u5220\u9664\u8D26\u6237 "' + accountName + '" \u5417\uFF1F\\n\\n\u6B64\u64CD\u4F5C\u4E0D\u53EF\u64A4\u9500\uFF0C\u5220\u9664\u540E\u8BE5\u8D26\u6237\u4E0B\u7684\u6240\u6709\u670D\u52A1\u5C06\u4E0D\u518D\u663E\u793A\u5728\u7BA1\u7406\u754C\u9762\u4E2D\u3002')) {
    return;
  }

  try {
    const response = await csrfFetch('/api/accounts/' + accountId, {
      method: 'DELETE',
      headers: createHeaders(null)
    });

    if (!response.ok && response.status !== 204) {
      const error = await response.json();
      throw new Error(error.error || '\u5220\u9664\u5931\u8D25');
    }

    showNotification('\u8D26\u6237 "' + accountName + '" \u5DF2\u5220\u9664', 'success');
    await fetchAccounts();
  } catch (error) {
    console.error('\u5220\u9664\u8D26\u6237\u5931\u8D25:', error);
    showNotification(error.message, 'error');
  }
}

// \u5904\u7406\u6A21\u6001\u6846\u5916\u7684\u70B9\u51FB
document.addEventListener('click', function(event) {
  const revealModal = document.getElementById('apiKeyRevealConfirmModal');
  if (event.target === revealModal) {
    closeApiKeyRevealConfirm();
    return;
  }
  const modal = document.getElementById('accountModal');
  if (event.target === modal) {
    closeAccountModal();
  }
});

// \u5904\u7406 Escape \u952E
document.addEventListener('keydown', function(event) {
  if (event.key === 'Escape') {
    const revealModal = document.getElementById('apiKeyRevealConfirmModal');
    if (revealModal?.classList.contains('show')) {
      closeApiKeyRevealConfirm();
      return;
    }
    const modal = document.getElementById('accountModal');
    if (modal.classList.contains('show')) {
      closeAccountModal();
    }
  }
});

function initEventDelegation() {
  document.addEventListener('click', function(event) {
    const actionElement = event.target.closest('[data-action]');
    if (!actionElement) return;

    const action = actionElement.dataset.action;

    switch (action) {
      case 'open-add-modal':
        openAddModal();
        break;
      case 'open-edit-modal': {
        const accountId = actionElement.dataset.accountId;
        if (!accountId) return;
        openEditModal(accountId);
        break;
      }
      case 'delete-account': {
        const accountId = actionElement.dataset.accountId;
        const accountName = actionElement.dataset.accountName;
        if (!accountId || !accountName) return;
        deleteAccount(accountId, accountName);
        break;
      }
      case 'toggle-api-key': {
        const accountId = actionElement.dataset.accountId;
        if (!accountId) return;
        toggleApiKey(accountId);
        break;
      }
      case 'clear-account-search': {
        const searchInput = document.getElementById('accountSearch');
        if (!searchInput) return;
        searchInput.value = '';
        searchInput.focus();
        renderAccounts();
        break;
      }
      case 'confirm-api-key-reveal':
        confirmApiKeyReveal();
        break;
      case 'close-api-key-reveal-confirm':
        closeApiKeyRevealConfirm();
        break;
      case 'close-account-modal':
        closeAccountModal();
        break;
      case 'test-connection':
        testConnection();
        break;
      default:
        break;
    }
  });

  const accountForm = document.getElementById('accountForm');
  accountForm?.addEventListener('submit', function(event) {
    saveAccount(event);
  });

  const accountSearch = document.getElementById('accountSearch');
  accountSearch?.addEventListener('input', renderAccounts);
}

// \u521D\u59CB\u5316\u9875\u9762
document.addEventListener('DOMContentLoaded', function() {
  initEventDelegation();
  fetchAccounts();
});
`;
const accountPageStyles = `
.account-search-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin: 10px 0 18px; }
.account-search-field { position: relative; display: block; width: min(100%, 420px); min-width: 0; }
.account-search-icon { position: absolute; left: 13px; top: 50%; transform: translateY(-50%); color: var(--text-muted); pointer-events: none; }
.account-search-input { width: 100%; height: 42px; padding: 0 42px 0 40px; border: 1px solid var(--border-medium); border-radius: var(--radius-sm); background: var(--bg-surface); color: var(--text-primary); font-size: 14px; transition: border-color 0.2s ease, box-shadow 0.2s ease; }
.account-search-input:focus { outline: none; border-color: var(--accent-dark); box-shadow: 0 0 0 3px rgba(45, 45, 45, 0.08); }
.account-search-clear { position: absolute; right: 5px; top: 50%; display: grid; width: 30px; height: 30px; place-items: center; transform: translateY(-50%); border: 0; border-radius: 6px; background: transparent; color: var(--text-muted); cursor: pointer; transition: background-color 0.18s ease, transform 0.18s ease; }
.account-search-clear:hover { background: var(--bg-muted); transform: translateY(-50%) scale(1.06); }
.account-search-clear:active { transform: translateY(-50%) scale(0.94); }
.account-search-clear[hidden] { display: none; }
.account-search-summary { margin: 0; color: var(--text-muted); font-size: 12px; white-space: nowrap; }
.account-search-empty { grid-column: 1 / -1; min-height: 220px; }
.api-key-confirm-content { width: min(460px, calc(100% - 32px)); max-width: 460px; max-height: calc(100vh - 32px); }
.api-key-confirm-body { padding: 20px; }
.api-key-confirm-message { display: flex; align-items: flex-start; gap: 13px; margin-bottom: 18px; }
.api-key-confirm-icon { flex: 0 0 38px; display: grid; width: 38px; height: 38px; place-items: center; border-radius: 8px; background: #edf4f2; color: #15715c; }
.api-key-confirm-copy { min-width: 0; }
.api-key-confirm-account { margin: 1px 0 6px; color: var(--text-primary); font-size: 14px; font-weight: 600; overflow-wrap: anywhere; }
.api-key-confirm-note { margin: 0; color: var(--text-secondary); font-size: 13px; line-height: 1.55; }
.api-key-confirm-actions { display: flex; justify-content: flex-end; gap: 8px; }
@media (max-width: 760px) {
  .account-search-toolbar { align-items: stretch; flex-direction: column; gap: 8px; }
  .account-search-field { width: 100%; }
  .api-key-confirm-actions > .action-btn { flex: 1 1 0; }
}
@media (prefers-reduced-motion: reduce) {
  .account-search-input, .account-search-clear { transition: none; }
}
`;
function renderAccountsPage() {
  const html = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>\u8D26\u6237\u7BA1\u7406 - Render Service Manager</title>
  <style nonce="__CSP_NONCE__">${dashboardStyles}${modernStyles}${accountPageStyles}</style>
</head>
<body>
  <header class="header">
    <div class="header-container">
      <a href="/" class="logo">
        <div class="logo-icon">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
            <path d="M12 2L2 7V12C2 16.5 4.23 20.68 7.62 23.15L12 25L16.38 23.15C19.77 20.68 22 16.5 22 12V7L12 2M12 4.18L19.25 7.8V12C19.25 15.58 17.58 18.85 15 20.75V13.25H9V20.75C6.42 18.85 4.75 15.58 4.75 12V7.8L12 4.18Z" />
          </svg>
        </div>
        <h1>Render Manager</h1>
      </a>
      <div class="header-actions">
        <a href="/" class="header-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
            <polyline points="9,22 9,12 15,12 15,22"/>
          </svg>
          \u4EEA\u8868\u76D8
        </a>
        <form action="/logout" method="POST" class="logout-form" data-csrf-form>
          <input type="hidden" name="csrf_token" value="">
          <button type="submit" class="logout-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 21H5C3.89543 21 3 20.1046 3 19V5C3 3.89543 3.89543 3 5 3H9M16 17L21 12M21 12L16 7M21 12H9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            \u767B\u51FA
          </button>
        </form>
      </div>
    </div>
  </header>

  <div class="main-content">
    <div class="container">
      <div class="page-heading"><div><h2>账号管理</h2><p>Render Manager / 账户与 API 凭据</p></div></div>
      <div class="stats-bar">
        <div class="stats-content">
          <div class="stat-item">
            <div class="stat-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
              </svg>
            </div>
            <div class="stat-info">
              <h3 id="totalAccounts">0</h3>
              <p>\u8D26\u6237\u6570</p>
            </div>
          </div>
        </div>
        <button class="add-account-btn" type="button" data-action="open-add-modal">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 5v14M5 12h14"/>
          </svg>
          \u6DFB\u52A0\u8D26\u6237
        </button>
      </div>

      <div id="loading" class="loading">
        <div class="spinner"></div>
        <p>\u52A0\u8F7D\u8D26\u6237\u4E2D...</p>
      </div>

      <h2 class="service-section-title">已接入账号</h2>
      <div class="account-search-toolbar" role="search">
        <label class="account-search-field">
          <svg class="account-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>
          </svg>
          <input type="search" id="accountSearch" class="account-search-input" placeholder="搜索名称、邮箱、所有者或账号 ID" aria-label="搜索账号名称、邮箱、所有者或账号 ID" aria-controls="accountsList" autocomplete="off">
          <button class="account-search-clear" id="clearAccountSearch" type="button" data-action="clear-account-search" aria-label="清空账号搜索" title="清空搜索" hidden>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="m18 6-12 12M6 6l12 12"/>
            </svg>
          </button>
        </label>
        <p class="account-search-summary" id="accountSearchSummary" aria-live="polite">共 0 个账号</p>
      </div>
      <div id="accounts-container" style="display: none;">
        <div class="services-grid" id="accountsList">
          <!-- \u8D26\u6237\u5C06\u5728\u8FD9\u91CC\u52A8\u6001\u52A0\u8F7D -->
        </div>
      </div>
    </div>
  </div>

  <footer class="footer">
    <p>\xA9 2025 Render Service Manager | <a href="https://github.com/ssfun/render-service-manager" target="_blank" rel="noopener noreferrer">@sfun</a></p>
  </footer>

  <!-- \u6DFB\u52A0/\u7F16\u8F91\u8D26\u6237\u6A21\u6001\u6846 -->
  <div id="accountModal" class="modal">
    <div class="modal-content">
      <div class="modal-header">
        <div class="modal-title-section">
          <h2 class="modal-title" id="modalTitle">\u6DFB\u52A0\u8D26\u6237</h2>
          <button class="modal-close" type="button" data-action="close-account-modal">\xD7</button>
        </div>
      </div>
      <div class="modal-body">
        <form id="accountForm">
          <div class="form-group">
            <label class="form-label" for="accountName">\u8D26\u6237\u540D\u79F0</label>
            <input type="text" id="accountName" class="form-input" placeholder="\u4E3A\u6B64\u8D26\u6237\u8D77\u4E00\u4E2A\u6613\u4E8E\u8BC6\u522B\u7684\u540D\u79F0" required>
          </div>

          <div class="form-group">
            <label class="form-label" for="accountApiKey">Render API Key</label>
            <div class="test-btn-row">
              <input type="text" id="accountApiKey" class="form-input api-key-input" placeholder="rnd_xxxxxxxxxx">
              <button type="button" id="testBtn" class="action-btn secondary" data-action="test-connection">
                \u6D4B\u8BD5\u8FDE\u63A5
              </button>
            </div>
            <p class="form-hint" id="apiKeyHint" style="display: none;">\u7559\u7A7A\u8868\u793A\u4E0D\u4FEE\u6539 API Key</p>
            <div id="testResult"></div>
          </div>

          <div class="form-actions">
            <button type="button" class="action-btn secondary" data-action="close-account-modal">\u53D6\u6D88</button>
            <button type="submit" id="submitBtn" class="action-btn primary">\u4FDD\u5B58\u8D26\u6237</button>
          </div>
        </form>
      </div>
    </div>
  </div>

  <div id="apiKeyRevealConfirmModal" class="modal" aria-hidden="true">
    <div class="modal-content api-key-confirm-content" role="dialog" aria-modal="true" aria-labelledby="apiKeyConfirmTitle" aria-describedby="apiKeyConfirmDescription">
      <div class="modal-header">
        <div class="modal-title-section">
          <h2 class="modal-title" id="apiKeyConfirmTitle">确认查看 API Key</h2>
          <button class="modal-close" type="button" data-action="close-api-key-reveal-confirm" aria-label="关闭确认弹窗" title="关闭">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="m18 6-12 12M6 6l12 12"/>
            </svg>
          </button>
        </div>
      </div>
      <div class="modal-body api-key-confirm-body">
        <div class="api-key-confirm-message">
          <span class="api-key-confirm-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4M12 16v2"/>
            </svg>
          </span>
          <div class="api-key-confirm-copy">
            <p class="api-key-confirm-account" id="apiKeyConfirmAccount"></p>
            <p class="api-key-confirm-note" id="apiKeyConfirmDescription">完整 API Key 将在账号卡片中临时显示 30 秒。请确认当前屏幕适合查看。</p>
          </div>
        </div>
        <div class="api-key-confirm-actions">
          <button class="action-btn secondary" id="cancelApiKeyReveal" type="button" data-action="close-api-key-reveal-confirm">取消</button>
          <button class="action-btn primary" type="button" data-action="confirm-api-key-reveal">确认查看</button>
        </div>
      </div>
    </div>
  </div>

  <script nonce="__CSP_NONCE__">${sharedScript}
${accountsScript}<\/script>
</body>
</html>
  `;
  return htmlResponse(html);
}
__name(renderAccountsPage, "renderAccountsPage");

// src/handlers/pages.js
async function handleMainPage(request, env, isLoginPage = false) {
  if (isLoginPage) {
    return renderLoginPage();
  }
  const { session } = await verifySession(request, env);
  if (!session) {
    return renderLoginPage();
  }
  return renderDashboard();
}
__name(handleMainPage, "handleMainPage");
async function handleAccountsPage(request, env) {
  return renderAccountsPage();
}
__name(handleAccountsPage, "handleAccountsPage");

// src/handlers/cron.js
init_helpers();
init_constants();
function createAbortError() {
  const error = new Error("Cron task aborted");
  error.name = "AbortError";
  return error;
}
__name(createAbortError, "createAbortError");
function throwIfAborted(signal) {
  if (signal?.aborted) {
    throw createAbortError();
  }
}
__name(throwIfAborted, "throwIfAborted");
function delay(ms, signal) {
  if (!signal) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  throwIfAborted(signal);
  return new Promise((resolve, reject) => {
    let timeoutId;
    const cleanup = () => {
      clearTimeout(timeoutId);
      signal.removeEventListener("abort", onAbort);
    };
    const onAbort = () => {
      cleanup();
      reject(createAbortError());
    };
    timeoutId = setTimeout(() => {
      cleanup();
      resolve();
    }, ms);
    signal.addEventListener("abort", onAbort, { once: true });
  });
}
__name(delay, "delay");
async function pingService(url, signal, retries = PING_CONFIG.MAX_RETRIES) {
  let lastError = null;
  let lastStatus = null;
  const maxAttempts = retries + 1;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    throwIfAborted(signal);
    const controller = new AbortController();
    const abortFromParent = () => controller.abort();
    signal?.addEventListener("abort", abortFromParent, { once: true });
    const timeoutId = setTimeout(() => controller.abort(), PING_CONFIG.TIMEOUT_MS);
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { "User-Agent": "RenderManager-KeepAlive/2.0" }
      });
      lastStatus = response.status;
      return {
        url,
        status: response.status,
        success: true,
        delivered: true,
        healthy: response.ok,
        warning: response.ok ? null : `HTTP ${response.status} ${response.statusText || ""}`.trim(),
        attempts: attempt,
        completedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
    } catch (error) {
      if (signal?.aborted) {
        throw createAbortError();
      }
      lastError = error;
      if (attempt < maxAttempts) {
        await delay(PING_CONFIG.RETRY_DELAY_MS * Math.pow(2, attempt - 1), signal);
      }
    } finally {
      clearTimeout(timeoutId);
      signal?.removeEventListener("abort", abortFromParent);
    }
  }
  return {
    url,
    status: lastStatus,
    error: lastError?.message || "Ping failed",
    success: false,
    delivered: false,
    healthy: false,
    attempts: maxAttempts,
    completedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
}
__name(pingService, "pingService");
async function pingAllServicesInBatches(services, signal) {
  throwIfAborted(signal);
  const batchResults = await Promise.allSettled(
    services.map((s) => pingService(s.url, signal, 1))
  );
  return batchResults.map((result, idx) => {
    const service = services[idx];
    if (result.status === "fulfilled") {
      return { id: service.id, name: service.name, ...result.value };
    }
    return {
      id: service.id,
      name: service.name,
      url: service.url,
      success: false,
      delivered: false,
      healthy: false,
      error: result.reason?.message || "Ping failed",
      completedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
  });
}
__name(pingAllServicesInBatches, "pingAllServicesInBatches");
async function getServicesWithCache(env, account) {
  const cached = await getServicesCache(env, account.id);
  if (cached && Array.isArray(cached.services) && cached.services.length > 0) {
    return {
      services: cached.services,
      source: `${cached.status}-cache`,
      cachedAt: cached.cachedAt
    };
  }
  const services = await getServicesForAccount(account);
  const servicesWithAccount = services.map((service) => ({
    ...service,
    accountId: account.id,
    accountName: account.name
  }));
  await setServicesCache(env, account.id, servicesWithAccount);
  return { services: servicesWithAccount, source: "render-api", cachedAt: Date.now() };
}
__name(getServicesWithCache, "getServicesWithCache");
async function readKeepaliveJson(env, key) {
  const raw = await env.RENDER_KV.get(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new Error(`Invalid keepalive state for ${key}: ${error.message}`);
  }
}
__name(readKeepaliveJson, "readKeepaliveJson");
async function writeKeepaliveJson(env, key, value) {
  await env.RENDER_KV.put(key, JSON.stringify(value), {
    expirationTtl: 90 * 24 * 60 * 60
  });
}
__name(writeKeepaliveJson, "writeKeepaliveJson");
async function getAccountsForKeepalive(env) {
  const raw = await env.RENDER_KV.get(KV_KEYS.ACCOUNTS);
  if (!raw) {
    throw new Error("No Render accounts configured");
  }
  let accounts;
  try {
    accounts = JSON.parse(raw);
  } catch (error) {
    throw new Error(`Invalid Render accounts configuration: ${error.message}`);
  }
  if (!Array.isArray(accounts) || accounts.length === 0) {
    throw new Error("No Render accounts configured");
  }
  return accounts;
}
__name(getAccountsForKeepalive, "getAccountsForKeepalive");
function findOverdueTargets(targets, successMap, now) {
  const threshold = now - 12 * 60 * 1e3;
  return targets.flatMap((service) => {
    const previous = successMap?.[service.id];
    const previousAt = Date.parse(previous?.successAt || "");
    if (!Number.isFinite(previousAt) || previousAt < threshold) {
      return [{
        id: service.id,
        name: service.name,
        url: service.url,
        lastSuccessfulAt: Number.isFinite(previousAt) ? previous.successAt : null
      }];
    }
    return [];
  });
}
__name(findOverdueTargets, "findOverdueTargets");
function updateSuccessMap(previousMap, results, targetIds) {
  const nextMap = {};
  for (const id of targetIds) {
    if (previousMap?.[id]) {
      nextMap[id] = previousMap[id];
    }
  }
  for (const result of results) {
    if (result.success) {
      nextMap[result.id] = {
        successAt: result.completedAt,
        status: result.status,
        name: result.name,
        url: result.url
      };
    }
  }
  return nextMap;
}
__name(updateSuccessMap, "updateSuccessMap");
var KEEPALIVE_HISTORY_RETENTION_MS = 48 * 60 * 60 * 1e3;
var KEEPALIVE_METRICS_WINDOW_MS = 24 * 60 * 60 * 1e3;
var KEEPALIVE_STALE_MS = 12 * 60 * 1e3;
var KEEPALIVE_CRITICAL_MS = 15 * 60 * 1e3;
 var KEEPALIVE_INTERVAL_MINUTES = 10;
 var KEEPALIVE_SCOPE = {
   type: "system",
   label: "全系统",
   targetMode: "all-enabled-services",
   description: "已开启自动保活的未暂停服务"
 };
var KEEPALIVE_LOCK_TTL_SECONDS = 120;
var KEEPALIVE_PRIMARY_CRON = "*/10 * * * *";
var KEEPALIVE_BACKUP_CRON = "2-59/10 * * * *";
var KEEPALIVE_INTERVAL_OPTIONS = [5, 6, 10, 12, 15, 20, 30, 60];
var keepaliveSettingsSaving = false;
function keepaliveCrons(intervalMinutes) {
  return {
    primaryCron: intervalMinutes === 60 ? "0 * * * *" : `*/${intervalMinutes} * * * *`,
    backupCron: intervalMinutes === 60 ? "2 * * * *" : `2-59/${intervalMinutes} * * * *`
  };
}
function keepaliveIntervalFromCron(cron, fallback = 10) {
  if (cron === "0 * * * *" || cron === "2 * * * *") return 60;
  const match = /^(?:\*|2-59)\/(\d+) \* \* \* \*$/.exec(cron || "");
  return match ? Number(match[1]) : fallback;
}
function defaultKeepaliveSettings() {
  return { intervalMinutes: 10, ...keepaliveCrons(10), revision: "legacy-10", updatedAt: null };
}
async function readKeepaliveSettings(env) {
  const raw = await env.RENDER_KV.get(KV_KEYS.KEEPALIVE_SETTINGS);
  if (!raw) return defaultKeepaliveSettings();
  const stored = JSON.parse(raw);
  if (!KEEPALIVE_INTERVAL_OPTIONS.includes(stored.intervalMinutes)) throw new Error("保活间隔配置无效");
  return { ...stored, ...keepaliveCrons(stored.intervalMinutes) };
}
function publicKeepaliveSettings(settings, env) {
  return {
    scope: KEEPALIVE_SCOPE,
    intervalMinutes: settings.intervalMinutes,
    primaryCron: settings.primaryCron,
    backupCron: settings.backupCron,
    revision: settings.revision,
    updatedAt: settings.updatedAt,
    allowedIntervals: KEEPALIVE_INTERVAL_OPTIONS,
    canEdit: Boolean(env.KEEPALIVE_CF_TOKEN && env.KEEPALIVE_CF_ACCOUNT_ID),
    pending: Boolean(settings.pending),
    syncError: settings.syncError || null
  };
}
async function cloudflareKeepaliveSchedules(env, script, schedules) {
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(env.KEEPALIVE_CF_ACCOUNT_ID)}/workers/scripts/${script}/schedules`, {
    method: schedules ? "PUT" : "GET",
    headers: { Authorization: `Bearer ${env.KEEPALIVE_CF_TOKEN}`, "Content-Type": "application/json" },
    body: schedules ? JSON.stringify(schedules.map((cron) => ({ cron }))) : undefined,
    signal: AbortSignal.timeout(6000)
  });
  const payload = await response.json();
  if (!response.ok || payload.success !== true) throw new Error(`Cloudflare 调度接口失败（HTTP ${response.status}）`);
  return (payload.result?.schedules || []).map((item) => item.cron);
}
async function handleKeepaliveSettings(request, env) {
  const current = await readKeepaliveSettings(env);
  if (request.method === "GET") return jsonResponse({ schedule: publicKeepaliveSettings(current, env) });
  let body;
  try { body = await request.json(); } catch { return jsonResponse({ error: "请求体必须是有效 JSON" }, 400); }
  if (!KEEPALIVE_INTERVAL_OPTIONS.includes(body?.intervalMinutes)) {
    return jsonResponse({ error: "保活间隔请选择 5、6、10、12、15、20、30 或 60 分钟" }, 400);
  }
  if (!env.KEEPALIVE_CF_TOKEN || !env.KEEPALIVE_CF_ACCOUNT_ID) {
    return jsonResponse({ error: "后台尚未配置调度修改权限" }, 503);
  }
  if (body.revision !== current.revision) return jsonResponse({ error: "设置已更新，请刷新后重试" }, 409);
  if (keepaliveSettingsSaving || (current.pending && Date.now() - Date.parse(current.pending.startedAt) < 90000)) {
    return jsonResponse({ error: "正在保存保活设置，请稍后重试" }, 409);
  }
  keepaliveSettingsSaving = true;
  const scripts = ["render-manager", "render-manager-keepalive-backup"];
  const before = [];
  const attempted = [];
  let staged = false;
  try {
    for (const script of scripts) before.push(await cloudflareKeepaliveSchedules(env, script));
    if (before.some((crons) => crons.length > 1)) throw new Error("检测到额外调度规则，请先核对 Cloudflare 配置");
    const desired = keepaliveCrons(body.intervalMinutes);
    if (!current.syncError && !current.pending && body.intervalMinutes === current.intervalMinutes &&
        before[0][0] === desired.primaryCron && before[1][0] === desired.backupCron) {
      return jsonResponse({ ok: true, unchanged: true, schedule: publicKeepaliveSettings(current, env) });
    }
    // Keep a recoverable intent before changing either remote schedule.
    await env.RENDER_KV.put(KV_KEYS.KEEPALIVE_SETTINGS, JSON.stringify({
      ...current, pending: { intervalMinutes: body.intervalMinutes, startedAt: new Date().toISOString(), before }
    }));
    staged = true;
    const desiredCrons = [desired.primaryCron, desired.backupCron];
    for (const index of [1, 0]) {
      attempted.push(index);
      await cloudflareKeepaliveSchedules(env, scripts[index], [desiredCrons[index]]);
    }
    for (let index = 0; index < scripts.length; index++) {
      const actual = await cloudflareKeepaliveSchedules(env, scripts[index]);
      if (actual.length !== 1 || actual[0] !== desiredCrons[index]) throw new Error("调度保存后回读不一致");
    }
    const saved = { intervalMinutes: body.intervalMinutes, ...desired, revision: createKeepaliveId("schedule"), updatedAt: new Date().toISOString() };
    await env.RENDER_KV.put(KV_KEYS.KEEPALIVE_SETTINGS, JSON.stringify(saved));
    return jsonResponse({ ok: true, schedule: publicKeepaliveSettings(saved, env) });
  } catch (error) {
    let restored = true;
    for (const index of attempted.reverse()) {
      try { await cloudflareKeepaliveSchedules(env, scripts[index], before[index]); } catch { restored = false; }
    }
    if (staged) {
      const recovered = { ...current, pending: null, syncError: restored ? current.syncError || null : "调度同步异常，请重新保存间隔" };
      try { await env.RENDER_KV.put(KV_KEYS.KEEPALIVE_SETTINGS, JSON.stringify(recovered)); } catch { restored = false; }
    }
    return jsonResponse({ error: restored ? "保活间隔未保存，原调度已保留，请重试" : "调度同步异常，请刷新并重新保存间隔", saved: false }, 502);
  } finally {
    keepaliveSettingsSaving = false;
  }
}
function isCurrentKeepaliveEntry(entry, settings = defaultKeepaliveSettings()) {
  if (!entry || entry.source === "manual") return false;
  if ((entry.scheduleRevision || "legacy-10") !== settings.revision) return false;
  return entry.triggerCron === settings.primaryCron || entry.triggerCron === settings.backupCron;
}
__name(isCurrentKeepaliveEntry, "isCurrentKeepaliveEntry");
function keepaliveScheduleTime(value, fallback) {
  const parsed = typeof value === "number" ? value : Date.parse(value || "");
  return Number.isFinite(parsed) ? parsed : fallback;
}
__name(keepaliveScheduleTime, "keepaliveScheduleTime");
function isExpectedKeepaliveMinute(timestamp, intervalMinutes = 10) {
  const offset = new Date(timestamp).getUTCMinutes() % intervalMinutes;
  return offset === 0 || offset === 2;
}
__name(isExpectedKeepaliveMinute, "isExpectedKeepaliveMinute");
function countExpectedScheduleSlotsBetween(previousAt, currentAt, intervalMinutes = 10) {
  const previousMs = keepaliveScheduleTime(previousAt, NaN);
  const currentMs = keepaliveScheduleTime(currentAt, NaN);
  if (!Number.isFinite(previousMs) || !Number.isFinite(currentMs) || currentMs <= previousMs) return 0;
  const endMinute = Math.floor(currentMs / 6e4) * 6e4;
  let cursor = Math.floor(previousMs / 6e4) * 6e4 + 6e4;
  let count = 0;
  while (cursor < endMinute) {
    if (isExpectedKeepaliveMinute(cursor, intervalMinutes)) count++;
    cursor += 6e4;
  }
  return count;
}
__name(countExpectedScheduleSlotsBetween, "countExpectedScheduleSlotsBetween");
function compactKeepaliveRun(run, previousEntry) {
  const scheduledAt = run.scheduledAt || run.startedAt;
  const previousAt = previousEntry?.scheduledAt || previousEntry?.startedAt;
  const currentMs = keepaliveScheduleTime(scheduledAt, 0);
  const previousMs = keepaliveScheduleTime(previousAt, 0);
  return {
    source: run.source || "primary-worker",
    scheduledAt,
    startedAt: run.startedAt,
    finishedAt: run.finishedAt,
    triggerCron: run.triggerCron || null,
    intervalMinutes: run.intervalMinutes || 10,
    scheduleRevision: run.scheduleRevision || "legacy-10",
    status: run.status,
    runId: run.runId || null,
    targetCount: run.targetCount,
    successCount: run.successCount,
    healthyCount: run.healthyCount,
    failureCount: run.failureCount,
    oneTimeScheduleId: run.oneTimeScheduleId || null,
    requestedRunAt: run.requestedRunAt || null,
    previousScheduledAt: previousAt || null,
    intervalMs: previousAt ? Math.max(0, currentMs - previousMs) : 0,
    missedRoundsSincePrevious: previousAt ? countExpectedScheduleSlotsBetween(previousAt, scheduledAt, run.intervalMinutes || 10) : 0
  };
}
__name(compactKeepaliveRun, "compactKeepaliveRun");
function buildKeepaliveHistory(stored, run) {
  const currentMs = keepaliveScheduleTime(run.scheduledAt || run.startedAt, Date.now());
  const cutoff = currentMs - KEEPALIVE_HISTORY_RETENTION_MS;
  const entries = (Array.isArray(stored?.entries) ? stored.entries : []).filter((entry) => {
    const entryMs = keepaliveScheduleTime(entry.scheduledAt || entry.startedAt, NaN);
    return Number.isFinite(entryMs) && entryMs >= cutoff && entryMs <= currentMs;
  });
  entries.sort((left, right) => keepaliveScheduleTime(left.scheduledAt || left.startedAt, 0) - keepaliveScheduleTime(right.scheduledAt || right.startedAt, 0));
  const runKey = run.scheduledAt || run.startedAt;
  const existingIndex = entries.findIndex((entry) => (entry.scheduledAt || entry.startedAt) === runKey);
  const sameSchedule = (entry) => isCurrentKeepaliveEntry(entry, { ...keepaliveCrons(run.intervalMinutes || 10), revision: run.scheduleRevision || "legacy-10" });
  const previousEntry = run.source === "manual"
    ? null
    : (existingIndex > 0
      ? [...entries.slice(0, existingIndex)].reverse().find(sameSchedule) || null
      : existingIndex === -1
        ? [...entries].reverse().find(sameSchedule) || null
        : null);
  const compact = compactKeepaliveRun(run, previousEntry);
  if (existingIndex >= 0) entries[existingIndex] = compact;
  else entries.push(compact);
  entries.sort((left, right) => keepaliveScheduleTime(left.scheduledAt || left.startedAt, 0) - keepaliveScheduleTime(right.scheduledAt || right.startedAt, 0));
  const history = {
    version: 1,
    updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    entries: entries.slice(-1200)
  };
  return history;
}
__name(buildKeepaliveHistory, "buildKeepaliveHistory");
async function readKeepaliveState(env) {
  const state = await readKeepaliveJson(env, KV_KEYS.KEEPALIVE_STATE);
  if (state && typeof state === "object") {
    return {
      version: Number(state.version || 1),
      lastRun: state.lastRun || null,
      lastSuccesses: state.lastSuccesses || {},
      history: state.history || { version: 1, entries: [] }
    };
  }
  const [lastRun, lastSuccesses, history] = await Promise.all([
    readKeepaliveJson(env, KV_KEYS.KEEPALIVE_LAST_RUN),
    readKeepaliveJson(env, KV_KEYS.KEEPALIVE_SUCCESS_MAP),
    readKeepaliveJson(env, KV_KEYS.KEEPALIVE_HISTORY)
  ]);
  return {
    version: 1,
    lastRun,
    lastSuccesses: lastSuccesses || {},
    history: history || { version: 1, entries: [] }
  };
}
__name(readKeepaliveState, "readKeepaliveState");
async function writeKeepaliveState(env, previousState, run, lastSuccesses) {
  const latestState = await readKeepaliveJson(env, KV_KEYS.KEEPALIVE_STATE);
  const baseState = latestState && typeof latestState === "object" ? latestState : previousState;
  const mergedSuccesses = { ...(baseState?.lastSuccesses || {}) };
  for (const [id, value] of Object.entries(lastSuccesses || {})) {
    const currentAt = keepaliveScheduleTime(mergedSuccesses[id]?.successAt, NaN);
    const incomingAt = keepaliveScheduleTime(value?.successAt, NaN);
    if (!Number.isFinite(currentAt) || (Number.isFinite(incomingAt) && incomingAt >= currentAt)) {
      mergedSuccesses[id] = value;
    }
  }
  const state = {
    version: 2,
    updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    lastRun: run,
    lastSuccesses: mergedSuccesses,
    history: buildKeepaliveHistory(baseState?.history, run)
  };
  await writeKeepaliveJson(env, KV_KEYS.KEEPALIVE_STATE, state);
  return state;
}
__name(writeKeepaliveState, "writeKeepaliveState");
function calculateKeepaliveMetrics(lastRun, lastSuccesses, history, now = Date.now(), settings = defaultKeepaliveSettings()) {
  const cutoff = now - KEEPALIVE_METRICS_WINDOW_MS;
  const entries = (Array.isArray(history?.entries) ? history.entries : []).filter((entry) => {
    const entryMs = keepaliveScheduleTime(entry.scheduledAt || entry.startedAt, NaN);
    return Number.isFinite(entryMs) && entryMs >= cutoff && entryMs <= now && isCurrentKeepaliveEntry(entry, settings);
  });
  const lastRunAt = keepaliveScheduleTime(lastRun?.finishedAt || lastRun?.startedAt, NaN);
  const lastRunAgeMs = Number.isFinite(lastRunAt) ? Math.max(0, now - lastRunAt) : Infinity;
  const staleTargets = Object.entries(lastSuccesses || {}).flatMap(([id, value]) => {
    const successAt = keepaliveScheduleTime(value?.successAt, NaN);
    if (Number.isFinite(successAt) && now - successAt < KEEPALIVE_STALE_MS) return [];
    return [{
      id,
      name: value?.name || id,
      successAt: value?.successAt || null,
      ageMinutes: Number.isFinite(successAt) ? (now - successAt) / 6e4 : null
    }];
  });
  const intervals = entries.map((entry) => Number(entry.intervalMs || 0)).filter((value) => value > 0);
  const recentMissedRuns = entries.filter((entry) => Number(entry.missedRoundsSincePrevious || 0) > 0).slice(-8).reverse().map((entry) => ({
    scheduledAt: entry.scheduledAt || entry.startedAt || null,
    previousScheduledAt: entry.previousScheduledAt || null,
    missedRounds: Number(entry.missedRoundsSincePrevious || 0),
    intervalMinutes: Number(entry.intervalMs || 0) / 6e4,
    source: entry.source || "primary-worker"
  }));
  return {
    observedRuns24h: entries.length,
    successfulRuns24h: entries.filter((entry) => entry.status === "success").length,
    failedRuns24h: entries.filter((entry) => entry.status === "failed").length,
    missedRounds24h: entries.reduce((total, entry) => total + Number(entry.missedRoundsSincePrevious || 0), 0),
    maxIntervalMinutes24h: intervals.length ? Math.max(...intervals) / 6e4 : 0,
    riskIntervals15m24h: intervals.filter((value) => value >= KEEPALIVE_CRITICAL_MS).length,
    recentMissedRuns,
    lastRunAgeMinutes: Number.isFinite(lastRunAgeMs) ? lastRunAgeMs / 6e4 : null,
    currentStale: !Number.isFinite(lastRunAgeMs) || lastRunAgeMs >= KEEPALIVE_STALE_MS,
    criticalStale: !Number.isFinite(lastRunAgeMs) || lastRunAgeMs >= KEEPALIVE_CRITICAL_MS,
    staleTargets
  };
}
__name(calculateKeepaliveMetrics, "calculateKeepaliveMetrics");
function createKeepaliveId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}
__name(createKeepaliveId, "createKeepaliveId");
async function readKeepaliveOnce(env) {
  const schedule = await readKeepaliveJson(env, KV_KEYS.KEEPALIVE_ONCE);
  return schedule && typeof schedule === "object" ? schedule : null;
}
__name(readKeepaliveOnce, "readKeepaliveOnce");
async function writeKeepaliveOnce(env, schedule) {
  if (schedule) {
    await writeKeepaliveJson(env, KV_KEYS.KEEPALIVE_ONCE, schedule);
    return schedule;
  }
  if (typeof env.RENDER_KV.delete === "function") {
    await env.RENDER_KV.delete(KV_KEYS.KEEPALIVE_ONCE);
  }
  return null;
}
__name(writeKeepaliveOnce, "writeKeepaliveOnce");
async function readKeepaliveLock(env) {
  const lock = await readKeepaliveJson(env, KV_KEYS.KEEPALIVE_LOCK);
  if (!lock || !Number.isFinite(Number(lock.expiresAt)) || Number(lock.expiresAt) <= Date.now()) return null;
  return lock;
}
__name(readKeepaliveLock, "readKeepaliveLock");
async function acquireKeepaliveLock(env, source, runId) {
  const active = await readKeepaliveLock(env);
  if (active) return null;
  const lock = {
    token: createKeepaliveId("lock"),
    runId: runId || createKeepaliveId("run"),
    source: source || "manual",
    startedAt: (/* @__PURE__ */ new Date()).toISOString(),
    expiresAt: Date.now() + KEEPALIVE_LOCK_TTL_SECONDS * 1e3
  };
  await env.RENDER_KV.put(KV_KEYS.KEEPALIVE_LOCK, JSON.stringify(lock), {
    expirationTtl: KEEPALIVE_LOCK_TTL_SECONDS
  });
  return lock;
}
__name(acquireKeepaliveLock, "acquireKeepaliveLock");
async function releaseKeepaliveLock(env, token) {
  if (!token || typeof env.RENDER_KV.delete !== "function") return;
  const active = await readKeepaliveJson(env, KV_KEYS.KEEPALIVE_LOCK);
  if (active?.token === token) {
    await env.RENDER_KV.delete(KV_KEYS.KEEPALIVE_LOCK);
  }
}
__name(releaseKeepaliveLock, "releaseKeepaliveLock");
async function finalizeKeepaliveOnce(env, schedule, run) {
  if (!schedule?.id || !run || run.status === "running") return;
  const current = await readKeepaliveOnce(env);
  if (!current || current.id !== schedule.id || current.status !== "scheduled") return;
  await writeKeepaliveOnce(env, {
    ...current,
    status: run.status === "failed" ? "failed" : "completed",
    finishedAt: run.finishedAt || (/* @__PURE__ */ new Date()).toISOString(),
    runId: run.runId || null,
    error: run.status === "failed" ? run.error || "一次性保活执行失败" : null
  });
}
__name(finalizeKeepaliveOnce, "finalizeKeepaliveOnce");
async function handleGetKeepaliveStatus(request, env) {
  const state = await readKeepaliveState(env);
  const successes = state.lastSuccesses || {};
  const serviceSettings = await readServiceKeepaliveSettings(env, [
    ...Object.keys(successes), ...(state.lastRun?.targets || []).map((target) => target.id)
  ]);
  const enabledSuccesses = Object.fromEntries(Object.entries(successes).filter(([id]) => serviceSettings[id]?.enabled !== false));
  const retryIds = [...new Set((state.lastRun?.targets || []).map((target) => target.id))].filter(validKeepaliveTargetId);
  const retryRecords = await Promise.all(retryIds.map(async (id) => {
    const [result, running] = await Promise.all([
      readKeepaliveJson(env, keepaliveTargetKey(id)),
      readKeepaliveJson(env, keepaliveTargetKey(id) + ":running")
    ]);
    return running && Date.parse(running.startedAt) > Date.parse(result?.completedAt || "1970-01-01") ? running : result;
  }));
  const targetRetries = Object.fromEntries(retryRecords.filter(Boolean).map((record) => [record.id, record]));
  const [storedOnceSchedule, lock, settings] = await Promise.all([
    readKeepaliveOnce(env),
    readKeepaliveLock(env),
    readKeepaliveSettings(env)
  ]);
  const onceSchedule = storedOnceSchedule ? {
    ...storedOnceSchedule,
    scope: storedOnceSchedule.scope || KEEPALIVE_SCOPE
  } : null;
  return jsonResponse({
    scope: KEEPALIVE_SCOPE,
    lastRun: state.lastRun,
    serviceSettings,
    targetRetries,
    lastSuccesses: successes,
    metrics: calculateKeepaliveMetrics(state.lastRun, enabledSuccesses, state.history, Date.now(), settings),
    recentHistory: (Array.isArray(state.history?.entries) ? state.history.entries : []).slice(-24).reverse(),
    onceSchedule,
    currentRun: lock ? {
      runId: lock.runId || null,
      source: lock.source || "manual",
      startedAt: lock.startedAt || null,
      expiresAt: lock.expiresAt || null
    } : null,
    schedule: {
      ...publicKeepaliveSettings(settings, env),
      confirmed: ["primary-worker", "backup-worker"].every((source) =>
        (state.history?.entries || []).some((entry) => entry.source === source && isCurrentKeepaliveEntry(entry, settings)))
    }
  });
}
__name(handleGetKeepaliveStatus, "handleGetKeepaliveStatus");
async function handleScheduled(env, signal, scheduledTime, triggerCron, source = "primary-worker", options = {}) {
  const startTime = Date.now();
  if (source === "primary-worker") {
    const activeLock = await readKeepaliveLock(env);
    if (activeLock) {
      console.warn(`[Cron] Keepalive skipped because ${activeLock.source || "manual"} run ${activeLock.runId || "unknown"} is active`);
      return { busy: true, lock: activeLock };
    }
  }
  const checkTimeout = /* @__PURE__ */ __name(() => {
    if (signal?.aborted) {
      throw new Error("Cron \u4EFB\u52A1\u5DF2\u8D85\u65F6");
    }
    if (Date.now() - startTime > CRON_CONFIG.TIMEOUT_MS) {
      throw new Error("Cron \u4EFB\u52A1\u6267\u884C\u8D85\u65F6");
    }
  }, "checkTimeout");
  const run = {
    version: 7,
    runId: options.runId || createKeepaliveId("run"),
    source,
    scope: KEEPALIVE_SCOPE,
    scheduledAt: new Date(keepaliveScheduleTime(scheduledTime, startTime)).toISOString(),
    triggerCron: triggerCron || null,
    startedAt: (/* @__PURE__ */ new Date()).toISOString(),
    finishedAt: null,
    status: "running",
    accountCount: 0,
    targetCount: 0,
    successCount: 0,
    failureCount: 0,
    healthyCount: 0,
    unhealthyCount: 0,
    serviceFetchFailures: [],
    serviceRefreshWarnings: [],
    overdueBeforeRun: [],
    targets: [],
    oneTimeScheduleId: null,
    requestedRunAt: null
  };
  let runPersistenceComplete = false;
  let keepaliveState = null;
  let dueOnceSchedule = null;
  try {
    keepaliveState = await readKeepaliveState(env);
    const settings = await readKeepaliveSettings(env);
    run.intervalMinutes = keepaliveIntervalFromCron(triggerCron, settings.intervalMinutes);
    run.scheduleRevision = run.intervalMinutes === settings.intervalMinutes ? settings.revision : `legacy-${run.intervalMinutes}`;
    if (source === "primary-worker") {
      const onceSchedule = await readKeepaliveOnce(env);
      const onceRunAt = keepaliveScheduleTime(onceSchedule?.runAt, NaN);
      if (onceSchedule?.status === "scheduled" && Number.isFinite(onceRunAt) && onceRunAt <= Date.now()) {
        dueOnceSchedule = onceSchedule;
        run.oneTimeScheduleId = onceSchedule.id || null;
        run.requestedRunAt = onceSchedule.runAt || null;
      }
    }
    const accounts = await getAccountsForKeepalive(env);
    run.accountCount = accounts.length;
    checkTimeout();
    const serviceResults = await Promise.allSettled(
      accounts.map((account) => getServicesWithCache(env, account))
    );
    const allServices = [];
    serviceResults.forEach((result, index) => {
      if (result.status === "fulfilled") {
        allServices.push(...result.value.services);
        if (result.value.source === "stale-cache") {
          run.serviceRefreshWarnings.push({
            accountId: accounts[index].id,
            accountName: accounts[index].name,
            source: result.value.source,
            cachedAt: result.value.cachedAt,
            warning: "Using stale service cache for keepalive"
          });
        }
      } else {
        run.serviceFetchFailures.push({
          accountId: accounts[index].id,
          accountName: accounts[index].name,
          error: result.reason?.message || "Service list request failed"
        });
      }
    });
    checkTimeout();
    const candidates = allServices.filter((s) => s.url && s.suspended !== "suspended");
    const preferences = await readServiceKeepaliveSettings(env, candidates.map((target) => target.id));
    const pingTargets = candidates.filter((target) => preferences[target.id].enabled);
    run.excludedCount = candidates.length - pingTargets.length;
    run.targetCount = pingTargets.length;
    if (pingTargets.length === 0) {
      if (run.excludedCount > 0 && run.serviceFetchFailures.length === 0) {
        run.status = "skipped";
        run.reason = "all-targets-disabled";
        run.finishedAt = new Date().toISOString();
        await writeKeepaliveState(env, keepaliveState, run, keepaliveState.lastSuccesses);
        runPersistenceComplete = true;
        return run;
      }
      throw new Error("No keepalive targets resolved");
    }
    const previousSuccessMap = keepaliveState.lastSuccesses || {};
    run.overdueBeforeRun = findOverdueTargets(pingTargets, previousSuccessMap, Date.now());
    const results = await pingAllServicesInBatches(pingTargets, signal);
    const successCount = results.filter((r) => r.success).length;
    const failCount = results.length - successCount;
    const healthyCount = results.filter((r) => r.healthy).length;
    run.successCount = successCount;
    run.failureCount = failCount;
    run.healthyCount = healthyCount;
    run.unhealthyCount = results.length - healthyCount;
    run.targets = results.map((result) => ({
      ...result,
      lastSuccessfulAt: result.success ? result.completedAt : previousSuccessMap[result.id]?.successAt || null
    }));
    run.finishedAt = (/* @__PURE__ */ new Date()).toISOString();
    const failureSummary = `Keepalive incomplete: ${successCount}/${results.length} targets delivered; ${run.serviceFetchFailures.length} account service lists failed`;
    run.status = run.serviceFetchFailures.length === 0 && failCount === 0 ? "success" : successCount > 0 ? "partial_failure" : "failed";
    run.error = run.status === "success" ? null : failureSummary;
    await writeKeepaliveState(
      env,
      keepaliveState,
      run,
      updateSuccessMap(previousSuccessMap, run.targets, pingTargets.map((target) => target.id))
    );
    runPersistenceComplete = true;
    if (run.status === "failed") {
      throw new Error(failureSummary);
    }
    const log = run.status === "success" ? console.log : console.warn;
    log(`[Cron] Keepalive ${run.status}: ${successCount}/${results.length} targets delivered in ${Date.now() - startTime}ms`);
  } catch (error) {
    if (!runPersistenceComplete) {
      run.finishedAt = (/* @__PURE__ */ new Date()).toISOString();
      run.status = "failed";
      run.error = error.message || "Keepalive task failed";
      try {
        if (!keepaliveState) keepaliveState = await readKeepaliveState(env);
        await writeKeepaliveState(env, keepaliveState, run, keepaliveState.lastSuccesses);
        runPersistenceComplete = true;
      } catch (writeError) {
        console.error("[Cron] Failed to persist keepalive failure:", writeError.message);
      }
    }
    console.error(`[Cron] Keepalive task failed after ${Date.now() - startTime}ms:`, error.message);
    throw error;
  } finally {
    if (runPersistenceComplete && dueOnceSchedule) {
      try {
        await finalizeKeepaliveOnce(env, dueOnceSchedule, run);
      } catch (error) {
        console.error("[Cron] Failed to finalize one-time keepalive schedule:", error.message);
      }
    }
  }
}
__name(handleScheduled, "handleScheduled");
async function handleScheduleKeepalive(request, env) {
  const current = await readKeepaliveOnce(env);
  if (request.method === "DELETE") {
    if (!current || current.status !== "scheduled") {
      return jsonResponse({ ok: true, scope: KEEPALIVE_SCOPE, onceSchedule: current || null });
    }
    const cancelled = {
      ...current,
      scope: current.scope || KEEPALIVE_SCOPE,
      status: "cancelled",
      cancelledAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    await writeKeepaliveOnce(env, cancelled);
    return jsonResponse({ ok: true, scope: KEEPALIVE_SCOPE, onceSchedule: cancelled });
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "请求体必须是有效 JSON" }, HTTP_STATUS.BAD_REQUEST);
  }
  const runAtMs = keepaliveScheduleTime(body?.runAt || body?.scheduledAt || body?.time, NaN);
  const now = Date.now();
  if (!Number.isFinite(runAtMs)) {
    return jsonResponse({ error: "runAt 必须是有效时间" }, HTTP_STATUS.BAD_REQUEST);
  }
  if (runAtMs <= now + 30 * 1e3) {
    return jsonResponse({ error: "一次性保活时间必须至少在 30 秒之后" }, HTTP_STATUS.BAD_REQUEST);
  }
  if (runAtMs > now + 30 * 24 * 60 * 60 * 1e3) {
    return jsonResponse({ error: "一次性保活时间不能超过 30 天" }, HTTP_STATUS.BAD_REQUEST);
  }
  const schedule = {
    id: createKeepaliveId("once"),
    scope: KEEPALIVE_SCOPE,
    runAt: new Date(runAtMs).toISOString(),
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    status: "scheduled"
  };
  await writeKeepaliveOnce(env, schedule);
  return jsonResponse({
    ok: true,
    scope: KEEPALIVE_SCOPE,
    replacedId: current?.status === "scheduled" ? current.id || null : null,
    onceSchedule: schedule
  });
}
__name(handleScheduleKeepalive, "handleScheduleKeepalive");
async function handleRunKeepalive(request, env, ctx) {
  const runId = createKeepaliveId("manual");
  const lock = await acquireKeepaliveLock(env, "manual", runId);
  if (!lock) {
    const active = await readKeepaliveLock(env);
    return jsonResponse({
      accepted: false,
      error: "已有保活任务正在执行",
      currentRun: active ? {
        runId: active.runId || null,
        source: active.source || "manual",
        startedAt: active.startedAt || null,
        expiresAt: active.expiresAt || null
      } : null
    }, HTTP_STATUS.CONFLICT);
  }
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), CRON_CONFIG.TIMEOUT_MS);
  const task = handleScheduled(env, controller.signal, Date.now(), "manual", "manual", { runId }).catch((error) => {
    console.error("[Manual] Keepalive task failed:", error.message);
  }).finally(async () => {
    clearTimeout(timeoutId);
    try {
      await releaseKeepaliveLock(env, lock.token);
    } catch (error) {
      console.error("[Manual] Failed to release keepalive lock:", error.message);
    }
  });
  if (ctx?.waitUntil) ctx.waitUntil(task);
  return jsonResponse({
    accepted: true,
    source: "manual",
    scope: KEEPALIVE_SCOPE,
    runId,
    scheduledAt: new Date().toISOString()
  }, HTTP_STATUS.ACCEPTED);
}
__name(handleRunKeepalive, "handleRunKeepalive");

// Individual retries use separate keys: they must never replace a system run or its history.
var activeTargetRetries = new Set();
var activeServiceSettings = new Set();
function serviceKeepaliveKey(id) {
  return `keepalive:service:${id}`;
}
async function readServiceKeepaliveSettings(env, ids) {
  const entries = await Promise.all([...new Set(ids)].filter(validKeepaliveTargetId).map(async (id) => {
    const stored = await readKeepaliveJson(env, serviceKeepaliveKey(id));
    if (stored && (typeof stored.enabled !== "boolean" || typeof stored.revision !== "string")) {
      throw new Error("Invalid service keepalive setting");
    }
    return [id, stored ? { enabled: stored.enabled, revision: stored.revision, updatedAt: stored.updatedAt || null } : { enabled: true, revision: "default", updatedAt: null }];
  }));
  return Object.fromEntries(entries);
}
async function handleServiceKeepaliveSettings(request, env) {
  const { data, error } = await safeParseJson(request);
  if (error) return jsonResponse({ error }, 400);
  const { accountId, serviceId, enabled, revision } = data || {};
  if (!validKeepaliveTargetId(serviceId) || typeof accountId !== "string" || typeof enabled !== "boolean" || typeof revision !== "string" ||
      Object.keys(data || {}).some((key) => !["accountId", "serviceId", "enabled", "revision"].includes(key))) {
    return jsonResponse({ error: "服务保活设置无效" }, 400);
  }
  if (activeServiceSettings.has(serviceId)) return jsonResponse({ error: "该服务设置正在保存" }, 409);
  activeServiceSettings.add(serviceId);
  try {
    const account = (await getAccounts(env)).find((item) => item.id === accountId);
    if (!account) return jsonResponse({ error: "未找到所属账号" }, 404);
    const { services } = await getServicesWithCache(env, account);
    if (!services.some((service) => service.id === serviceId)) return jsonResponse({ error: "未找到该账号下的服务" }, 404);
    const previous = (await readServiceKeepaliveSettings(env, [serviceId]))[serviceId];
    if (previous.revision !== revision) return jsonResponse({ error: "设置已变化，请刷新后重试", setting: previous }, 409);
    if (previous.enabled === enabled) return jsonResponse({ serviceId, setting: previous });
    const setting = { enabled, revision: crypto.randomUUID(), updatedAt: new Date().toISOString() };
    // A key per service avoids overwriting another service's preference. No TTL: opting out is permanent.
    await env.RENDER_KV.put(serviceKeepaliveKey(serviceId), JSON.stringify(setting));
    return jsonResponse({ serviceId, setting });
  } catch (error) {
    console.error("[Service keepalive] Save failed:", error.message);
    return jsonResponse({ error: "设置保存未确认，请刷新后核对" }, 503);
  } finally {
    activeServiceSettings.delete(serviceId);
  }
}
function validKeepaliveTargetId(id) {
  return typeof id === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(id);
}
function keepaliveTargetKey(id) {
  return `keepalive:target-retry:${id}`;
}
async function handleRetryKeepaliveTarget(request, env) {
  const { data: body, error } = await safeParseJson(request);
  if (error) return jsonResponse({ error }, 400);
  const id = body?.serviceId;
  if (!validKeepaliveTargetId(id) || Object.keys(body || {}).some((key) => key !== "serviceId")) {
    return jsonResponse({ error: "请选择已配置的服务，不接受自定义地址" }, 400);
  }
  if (activeTargetRetries.has(id)) return jsonResponse({ error: "该服务正在保活，请稍候" }, 409);
  activeTargetRetries.add(id);
  try {
    const [previous, running] = await Promise.all([
      readKeepaliveJson(env, keepaliveTargetKey(id)),
      readKeepaliveJson(env, keepaliveTargetKey(id) + ":running")
    ]);
    if ((running && Date.now() - Date.parse(running.startedAt) < 90000 && Date.parse(running.startedAt) > Date.parse(previous?.completedAt || "1970-01-01")) ||
        (previous?.completedAt && Date.now() - Date.parse(previous.completedAt) < 10000)) {
      return jsonResponse({ error: "该服务刚刚触发保活，请稍候再试", retry: previous }, 409);
    }
    const accounts = await getAccountsForKeepalive(env);
    const caches = await Promise.all(accounts.map((account) => getServicesCache(env, account.id)));
    let target = caches.flatMap((cache) => cache?.services || []).find((service) => service.id === id);
    if (!target) {
      const results = await Promise.allSettled(accounts.map((account) => getServicesWithCache(env, account)));
      target = results.flatMap((result) => result.status === "fulfilled" ? result.value.services : []).find((service) => service.id === id);
      if (!target && results.some((result) => result.status === "rejected")) {
        return jsonResponse({ error: "暂时无法核实服务，请刷新服务列表后重试" }, 503);
      }
    }
    if (!target) return jsonResponse({ error: "未找到该服务，请刷新服务列表" }, 404);
    if (target.suspended === "suspended" || !target.url) {
      return jsonResponse({ error: "该服务已暂停或没有保活地址" }, 409);
    }
    let url;
    try { url = new URL(target.url); } catch { return jsonResponse({ error: "服务地址无效" }, 400); }
    if (!["https:", "http:"].includes(url.protocol)) return jsonResponse({ error: "服务地址协议无效" }, 400);
    const record = { id, name: target.name || id, source: "manual-target", state: "running", startedAt: new Date().toISOString() };
    await env.RENDER_KV.put(keepaliveTargetKey(id) + ":running", JSON.stringify(record), { expirationTtl: 90 });
    const result = { ...record, ...await pingService(url.href, undefined, 1), state: "completed" };
    try {
      await env.RENDER_KV.put(keepaliveTargetKey(id), JSON.stringify(result), { expirationTtl: 48 * 60 * 60 });
      return jsonResponse({ result, persisted: true });
    } catch (error) {
      console.error("[Target retry] Failed to save result:", error.message);
      return jsonResponse({ result, persisted: false, warning: "保活已执行，但结果未保存；刷新后可能仍显示旧记录" });
    }
  } catch (error) {
    console.error("[Target retry] Failed:", error.message);
    return jsonResponse({ error: "暂时无法执行保活，请稍后重试" }, 503);
  } finally {
    activeTargetRetries.delete(id);
  }
}

// src/index.js
init_response();
init_helpers();
init_constants();
var routes = [
  { path: "/login", method: "POST", handler: handleAuth, csrf: true },
  { path: "/login", method: "GET", handler: /* @__PURE__ */ __name((req, env) => handleMainPage(req, env, true), "handler") },
  { path: "/logout", method: "POST", handler: handleLogout, auth: true },
  { path: "/api/services", method: "GET", handler: handleGetServices, auth: true },
  { path: "/api/keepalive/status", method: "GET", handler: handleGetKeepaliveStatus, auth: true },
  { path: "/api/keepalive/service", method: "PUT", handler: handleServiceKeepaliveSettings, auth: true },
  { path: "/api/keepalive/run", method: "POST", handler: handleRunKeepalive, auth: true },
  { path: "/api/keepalive/target", method: "POST", handler: (request, env, ctx) => {
    const task = handleRetryKeepaliveTarget(request, env);
    if (ctx?.waitUntil) ctx.waitUntil(task.then(() => {}));
    return task;
  }, auth: true },
  { path: "/favicon.ico", method: "GET", handler: noContentResponse },
  { path: "/api/keepalive/settings", method: "GET", handler: handleKeepaliveSettings, auth: true },
  { path: "/api/keepalive/settings", method: "PUT", handler: handleKeepaliveSettings, auth: true },
  { path: "/api/keepalive/schedule", method: "POST", handler: handleScheduleKeepalive, auth: true },
  { path: "/api/keepalive/schedule", method: "DELETE", handler: handleScheduleKeepalive, auth: true },
  { path: "/api/deploy", method: "POST", handler: handleDeploy, auth: true },
  { path: "/api/accounts", method: "GET", handler: handleGetAccounts, auth: true },
  { path: "/api/accounts", method: "POST", handler: handleAddAccount, auth: true },
  { path: "/api/accounts/test", method: "POST", handler: handleTestAccount, auth: true },
  { path: "/accounts", method: "GET", handler: handleAccountsPage, auth: true },
  { path: "/", method: "GET", handler: /* @__PURE__ */ __name((req, env) => handleMainPage(req, env), "handler") }
];
var dynamicRoutes = [
  // 账户管理路由
  { pattern: /^\/api\/accounts\/([^\/]+)\/api-key\/reveal$/, method: "POST", handler: handleRevealAccountApiKey, auth: true },
  { pattern: /^\/api\/accounts\/([^\/]+)$/, method: "PUT", handler: handleUpdateAccount, auth: true },
  { pattern: /^\/api\/accounts\/([^\/]+)$/, method: "DELETE", handler: handleDeleteAccount, auth: true },
  // 事件和环境变量路由
  { pattern: /^\/api\/events\/([^\/]+)\/([^\/]+)$/, method: "GET", handler: handleGetEvents, auth: true },
  { pattern: /^\/api\/env-vars\/([^\/]+)\/([^\/]+)$/, method: "GET", handler: handleGetEnvVars, auth: true },
  { pattern: /^\/api\/env-vars\/([^\/]+)\/([^\/]+)$/, method: "PUT", handler: handleUpdateAllEnvVars, auth: true },
  { pattern: /^\/api\/env-vars\/([^\/]+)\/([^\/]+)\/(.+)$/, method: "PUT", handler: handleUpdateSingleEnvVar, auth: true },
  { pattern: /^\/api\/env-vars\/([^\/]+)\/([^\/]+)\/(.+)$/, method: "DELETE", handler: handleDeleteEnvVar, auth: true },
  // 服务控制路由
  { pattern: /^\/api\/services\/([^\/]+)\/([^\/]+)$/, method: "GET", handler: handleGetServiceDetails, auth: true },
  { pattern: /^\/api\/services\/([^\/]+)\/([^\/]+)\/suspend$/, method: "POST", handler: handleSuspendService, auth: true },
  { pattern: /^\/api\/services\/([^\/]+)\/([^\/]+)\/resume$/, method: "POST", handler: handleResumeService, auth: true },
  { pattern: /^\/api\/services\/([^\/]+)\/([^\/]+)\/restart$/, method: "POST", handler: handleRestartService, auth: true },
  // 部署管理路由
  { pattern: /^\/api\/deploys\/([^\/]+)\/([^\/]+)$/, method: "GET", handler: handleGetDeploys, auth: true },
  { pattern: /^\/api\/deploys\/([^\/]+)\/([^\/]+)\/cancel$/, method: "POST", handler: handleCancelDeploy, auth: true },
  { pattern: /^\/api\/deploys\/([^\/]+)\/([^\/]+)\/rollback$/, method: "POST", handler: handleRollbackDeploy, auth: true },
  // 监控路由
  { pattern: /^\/api\/instances\/([^\/]+)\/([^\/]+)$/, method: "GET", handler: handleGetInstances, auth: true },
  { pattern: /^\/api\/logs\/([^\/]+)\/([^\/]+)$/, method: "GET", handler: handleGetLogs, auth: true },
  { pattern: /^\/api\/services\/([^\/]+)\/([^\/]+)\/scale$/, method: "POST", handler: handleScaleService, auth: true }
];
function shouldCheckCsrf(request) {
  const method = request.method.toUpperCase();
  return ["POST", "PUT", "PATCH", "DELETE"].includes(method);
}
__name(shouldCheckCsrf, "shouldCheckCsrf");
function isSameOrigin(request) {
  const requestUrl = new URL(request.url);
  const origin = request.headers.get("Origin");
  if (origin && origin !== "null") {
    try {
      const originUrl = new URL(origin);
      return originUrl.origin === requestUrl.origin;
    } catch {
      return false;
    }
  }
  const referer = request.headers.get("Referer");
  if (referer) {
    try {
      const refererUrl = new URL(referer);
      return refererUrl.origin === requestUrl.origin;
    } catch {
      return false;
    }
  }
  return false;
}
__name(isSameOrigin, "isSameOrigin");
async function getRequestCsrfToken(request) {
  const headerToken = request.headers.get("X-CSRF-Token");
  if (headerToken) return headerToken;
  const contentType = request.headers.get("Content-Type") || "";
  const isForm = contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data");
  if (!isForm) return null;
  try {
    const formData = await request.clone().formData();
    const bodyToken = formData.get("csrf_token");
    if (typeof bodyToken === "string" && bodyToken) {
      return bodyToken;
    }
  } catch {
  }
  try {
    const bodyText = await request.clone().text();
    if (bodyText) {
      const params = new URLSearchParams(bodyText);
      const bodyToken = params.get("csrf_token");
      if (bodyToken) {
        return bodyToken;
      }
    }
  } catch {
  }
  return null;
}
__name(getRequestCsrfToken, "getRequestCsrfToken");
async function verifyCsrf(request) {
  if (!shouldCheckCsrf(request)) return true;
  const origin = request.headers.get("Origin");
  const referer = request.headers.get("Referer");
  const effectiveOrigin = origin === "null" ? null : origin;
  if ((effectiveOrigin || referer) && !isSameOrigin(request)) return false;
  const cookieHeader = request.headers.get("Cookie") || "";
  const cookieTokens = getCookieValues(cookieHeader, "csrf_token");
  const requestToken = await getRequestCsrfToken(request);
  if (cookieTokens.length === 0 || !requestToken) return false;
  return cookieTokens.some((cookieToken) => cookieToken === requestToken);
}
__name(verifyCsrf, "verifyCsrf");
function createCsrfCookie(request, token) {
  const secureAttr = getCookieSecurityAttribute(request);
  return `csrf_token=${token}; Path=/${secureAttr}; SameSite=Strict; Max-Age=86400`;
}
__name(createCsrfCookie, "createCsrfCookie");
function getOrCreateCsrfCookie(request) {
  const cookieHeader = request.headers.get("Cookie") || "";
  const csrfToken = getCookieValue(cookieHeader, "csrf_token");
  if (csrfToken) {
    return { token: csrfToken, setCookie: createCsrfCookie(request, csrfToken) };
  }
  const newToken = generateCsrfToken();
  return {
    token: newToken,
    setCookie: createCsrfCookie(request, newToken)
  };
}
__name(getOrCreateCsrfCookie, "getOrCreateCsrfCookie");
function csrfValidationFailedResponse(request) {
  const token = generateCsrfToken();
  const response = jsonResponse({ error: "CSRF validation failed" }, HTTP_STATUS.FORBIDDEN);
  const headers = new Headers(response.headers);
  headers.append("Set-Cookie", createCsrfCookie(request, token));
  headers.set("X-CSRF-Token", token);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}
__name(csrfValidationFailedResponse, "csrfValidationFailedResponse");
async function withCsrfCookie(request, response) {
  const contentType = response.headers.get("Content-Type") || "";
  const isHtml = contentType.startsWith("text/html");
  const { token, setCookie } = getOrCreateCsrfCookie(request);
  const headers = new Headers(response.headers);
  headers.append("Set-Cookie", setCookie);
  if (response.body && response.headers.get("Content-Type")?.startsWith("text/html")) {
    const originalText = await response.text();
    const patchedText = originalText.replace(/__CSRF_TOKEN__/g, token || "");
    return new Response(patchedText, {
      status: response.status,
      statusText: response.statusText,
      headers
    });
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}
__name(withCsrfCookie, "withCsrfCookie");
async function handleRequest(request, env, ctx) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;
  for (const route of routes) {
    if (route.path === path && route.method === method) {
      let sessionSetCookie = null;
      if (route.auth) {
        const { session, setCookie } = await verifySession(request, env, { sliding: true });
        if (!session) {
          return jsonResponse({ error: "Unauthorized" }, HTTP_STATUS.UNAUTHORIZED);
        }
        const shouldVerifyCsrf = route.csrf !== false;
        if (shouldVerifyCsrf && !await verifyCsrf(request)) {
          return csrfValidationFailedResponse(request);
        }
        sessionSetCookie = setCookie;
      } else if (route.csrf === true) {
        if (!await verifyCsrf(request)) {
          return csrfValidationFailedResponse(request);
        }
      }
      let response = await route.handler(request, env, ctx);
      if (sessionSetCookie) {
        const headers = new Headers(response.headers);
        headers.append("Set-Cookie", sessionSetCookie);
        response = new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers
        });
      }
      return await withCsrfCookie(request, response);
    }
  }
  for (const route of dynamicRoutes) {
    const match = path.match(route.pattern);
    if (match && route.method === method) {
      let sessionSetCookie = null;
      if (route.auth) {
        const { session, setCookie } = await verifySession(request, env, { sliding: true });
        if (!session) {
          return jsonResponse({ error: "Unauthorized" }, HTTP_STATUS.UNAUTHORIZED);
        }
        const shouldVerifyCsrf = route.csrf !== false;
        if (shouldVerifyCsrf && !await verifyCsrf(request)) {
          return csrfValidationFailedResponse(request);
        }
        sessionSetCookie = setCookie;
      }
      let response = await route.handler(request, match, env);
      if (sessionSetCookie) {
        const headers = new Headers(response.headers);
        headers.append("Set-Cookie", sessionSetCookie);
        response = new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers
        });
      }
      return await withCsrfCookie(request, response);
    }
  }
  return new Response("Not Found", { status: 404 });
}
__name(handleRequest, "handleRequest");
var index_default = {
  async fetch(request, env, ctx) {
    try {
      return await handleRequest(request, env, ctx);
    } catch (error) {
      console.error("\u5168\u5C40\u9519\u8BEF:", error);
      return new Response("Internal Server Error", { status: 500 });
    }
  },
  // 定时任务入口（带超时控制）
  async scheduled(event, env, ctx) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), CRON_CONFIG.TIMEOUT_MS);
    ctx.waitUntil(
      handleScheduled(env, controller.signal, event.scheduledTime, event.cron).finally(() => clearTimeout(timeoutId))
    );
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map
