const KV_KEYS = {
  STATE: "keepalive:state",
  LAST_RUN: "keepalive:last-run",
  SUCCESS_MAP: "keepalive:success-map",
  HISTORY: "keepalive:history",
  LOCK: "keepalive:lock",
  SETTINGS: "keepalive:settings",
};
const KEEPALIVE_SCOPE = {
  type: "system",
  label: "全系统",
  targetMode: "all-enabled-services",
  description: "已开启自动保活的未暂停服务",
};

const PING_TIMEOUT_MS = 8_000;
const HISTORY_RETENTION_MS = 48 * 60 * 60 * 1000;
const PRIMARY_CRON = "*/10 * * * *";
const BACKUP_CRON = "2-59/10 * * * *";

function parseTime(value, fallback) {
  const parsed = typeof value === "number" ? value : Date.parse(value || "");
  return Number.isFinite(parsed) ? parsed : fallback;
}

function isCurrentScheduleEntry(entry, run) {
  const minutes = run.intervalMinutes || 10;
  const primary = minutes === 60 ? "0 * * * *" : `*/${minutes} * * * *`;
  const backup = minutes === 60 ? "2 * * * *" : `2-59/${minutes} * * * *`;
  return entry?.source !== "manual" && (entry?.scheduleRevision || "legacy-10") === (run.scheduleRevision || "legacy-10") &&
    (entry?.triggerCron === primary || entry?.triggerCron === backup);
}

function isExpectedMinute(timestamp, intervalMinutes = 10) {
  const offset = new Date(timestamp).getUTCMinutes() % intervalMinutes;
  return offset === 0 || offset === 2;
}

function countMissedRounds(previousAt, currentAt, intervalMinutes = 10) {
  const previousMs = parseTime(previousAt, NaN);
  const currentMs = parseTime(currentAt, NaN);
  if (!Number.isFinite(previousMs) || !Number.isFinite(currentMs) || currentMs <= previousMs) return 0;
  const endMinute = Math.floor(currentMs / 60_000) * 60_000;
  let cursor = Math.floor(previousMs / 60_000) * 60_000 + 60_000;
  let count = 0;
  while (cursor < endMinute) {
    if (isExpectedMinute(cursor, intervalMinutes)) count += 1;
    cursor += 60_000;
  }
  return count;
}

async function readJson(env, key) {
  const raw = await env.RENDER_KV.get(key);
  if (!raw) return null;
  return JSON.parse(raw);
}

async function writeJson(env, key, value) {
  await env.RENDER_KV.put(key, JSON.stringify(value), { expirationTtl: 90 * 24 * 60 * 60 });
}

async function pingTarget(target) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), PING_TIMEOUT_MS);
  try {
    const response = await fetch(target.url, {
      signal: controller.signal,
      headers: { "User-Agent": "RenderManager-KeepAlive-Backup/1.0" },
    });
    const completedAt = new Date().toISOString();
    return {
      ...target,
      status: response.status,
      success: true,
      delivered: true,
      healthy: response.ok,
      warning: response.ok ? null : `HTTP ${response.status} ${response.statusText || ""}`.trim(),
      attempts: 1,
      completedAt,
      lastSuccessfulAt: completedAt,
    };
  } catch (error) {
    return {
      ...target,
      status: null,
      success: false,
      delivered: false,
      healthy: false,
      error: error?.name === "AbortError" ? "Ping timeout" : error?.message || "Ping failed",
      attempts: 1,
      completedAt: new Date().toISOString(),
      lastSuccessfulAt: target.successAt || null,
    };
  } finally {
    clearTimeout(timeout);
  }
}

function compactRun(run, previous) {
  const previousAt = previous?.scheduledAt || previous?.startedAt;
  const currentAt = run.scheduledAt || run.startedAt;
  return {
    source: run.source,
    scheduledAt: run.scheduledAt,
    startedAt: run.startedAt,
    finishedAt: run.finishedAt,
    triggerCron: run.triggerCron,
    intervalMinutes: run.intervalMinutes || 10,
    scheduleRevision: run.scheduleRevision || "legacy-10",
    status: run.status,
    targetCount: run.targetCount,
    successCount: run.successCount,
    healthyCount: run.healthyCount,
    failureCount: run.failureCount,
    previousScheduledAt: previousAt || null,
    intervalMs: previousAt ? Math.max(0, parseTime(currentAt, 0) - parseTime(previousAt, 0)) : 0,
    missedRoundsSincePrevious: previousAt ? countMissedRounds(previousAt, currentAt, run.intervalMinutes || 10) : 0,
  };
}

function buildHistory(stored, run) {
  const currentMs = parseTime(run.scheduledAt, Date.now());
  const cutoff = currentMs - HISTORY_RETENTION_MS;
  const entries = (Array.isArray(stored?.entries) ? stored.entries : []).filter((entry) => {
    const time = parseTime(entry.scheduledAt || entry.startedAt, NaN);
    return Number.isFinite(time) && time >= cutoff && time <= currentMs;
  });
  entries.sort((left, right) => parseTime(left.scheduledAt || left.startedAt, 0) - parseTime(right.scheduledAt || right.startedAt, 0));
  const key = run.scheduledAt || run.startedAt;
  const existingIndex = entries.findIndex((entry) => (entry.scheduledAt || entry.startedAt) === key);
  const previous = existingIndex > 0
    ? [...entries.slice(0, existingIndex)].reverse().find((entry) => isCurrentScheduleEntry(entry, run)) || null
    : existingIndex === -1
      ? [...entries].reverse().find((entry) => isCurrentScheduleEntry(entry, run)) || null
      : null;
  const compact = compactRun(run, previous);
  if (existingIndex >= 0) entries[existingIndex] = compact;
  else entries.push(compact);
  entries.sort((left, right) => parseTime(left.scheduledAt || left.startedAt, 0) - parseTime(right.scheduledAt || right.startedAt, 0));
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    entries: entries.slice(-1200),
  };
}

async function readState(env) {
  const state = await readJson(env, KV_KEYS.STATE);
  if (state && typeof state === "object") {
    return {
      version: Number(state.version || 1),
      lastRun: state.lastRun || null,
      lastSuccesses: state.lastSuccesses || {},
      history: state.history || { version: 1, entries: [] },
    };
  }
  const [lastRun, lastSuccesses, history] = await Promise.all([
    readJson(env, KV_KEYS.LAST_RUN),
    readJson(env, KV_KEYS.SUCCESS_MAP),
    readJson(env, KV_KEYS.HISTORY),
  ]);
  return {
    version: 1,
    lastRun,
    lastSuccesses: lastSuccesses || {},
    history: history || { version: 1, entries: [] },
  };
}

async function writeState(env, previousState, run, lastSuccesses) {
  const latestState = await readJson(env, KV_KEYS.STATE);
  const baseState = latestState && typeof latestState === "object" ? latestState : previousState;
  const mergedSuccesses = { ...(baseState?.lastSuccesses || {}) };
  for (const [id, value] of Object.entries(lastSuccesses || {})) {
    const currentAt = parseTime(mergedSuccesses[id]?.successAt, NaN);
    const incomingAt = parseTime(value?.successAt, NaN);
    if (!Number.isFinite(currentAt) || (Number.isFinite(incomingAt) && incomingAt >= currentAt)) {
      mergedSuccesses[id] = value;
    }
  }
  await writeJson(env, KV_KEYS.STATE, {
    version: 2,
    updatedAt: new Date().toISOString(),
    lastRun: run,
    lastSuccesses: mergedSuccesses,
    history: buildHistory(baseState?.history, run),
  });
}

async function runKeepalive(event, env) {
  const startedAt = new Date().toISOString();
  const scheduledAt = new Date(parseTime(event.scheduledTime, Date.now())).toISOString();
  const activeLock = await readJson(env, KV_KEYS.LOCK);
  if (activeLock && Number(activeLock.expiresAt) > Date.now()) {
    return { busy: true, lock: activeLock };
  }
  const state = await readState(env);
  const settings = await readJson(env, KV_KEYS.SETTINGS) || { intervalMinutes: 10, revision: "legacy-10" };
  const cronMatch = /^2-59\/(\d+) \* \* \* \*$/.exec(event.cron || "");
  const intervalMinutes = event.cron === "2 * * * *" ? 60 : cronMatch ? Number(cronMatch[1]) : settings.intervalMinutes;
  const previousSuccessMap = state.lastSuccesses || {};
  const candidates = Object.entries(previousSuccessMap).flatMap(([id, value]) => {
    if (!value?.url) return [];
    return [{ id, name: value.name || id, url: value.url, successAt: value.successAt || null }];
  });
  const run = {
    version: 7,
    source: "backup-worker",
    scope: KEEPALIVE_SCOPE,
    scheduledAt,
    triggerCron: event.cron || null,
    intervalMinutes,
    scheduleRevision: intervalMinutes === settings.intervalMinutes ? settings.revision : `legacy-${intervalMinutes}`,
    startedAt,
    finishedAt: null,
    status: "running",
    accountCount: 0,
    targetCount: 0,
    excludedCount: 0,
    successCount: 0,
    failureCount: 0,
    healthyCount: 0,
    unhealthyCount: 0,
    serviceFetchFailures: [],
    serviceRefreshWarnings: [],
    overdueBeforeRun: [],
    targets: [],
  };

  try {
    const preferences = await Promise.all(candidates.map(async (target) => {
      const stored = await readJson(env, `keepalive:service:${target.id}`);
      if (stored && (typeof stored.enabled !== "boolean" || typeof stored.revision !== "string")) throw new Error("Invalid service keepalive setting");
      return stored?.enabled !== false;
    }));
    const targets = candidates.filter((target, index) => preferences[index]);
    run.targetCount = targets.length;
    run.excludedCount = candidates.length - targets.length;
    if (targets.length === 0 && run.excludedCount > 0) {
      run.status = "skipped";
      run.reason = "all-targets-disabled";
      run.finishedAt = new Date().toISOString();
      await writeState(env, state, run, previousSuccessMap);
      return run;
    }
    if (targets.length === 0) throw new Error("No known keepalive targets in success map");
    const results = await Promise.all(targets.map(pingTarget));
    run.targets = results;
    run.successCount = results.filter((result) => result.success).length;
    run.failureCount = results.length - run.successCount;
    run.healthyCount = results.filter((result) => result.healthy).length;
    run.unhealthyCount = results.length - run.healthyCount;
    run.finishedAt = new Date().toISOString();
    run.status = run.failureCount === 0 ? "success" : run.successCount > 0 ? "partial_failure" : "failed";
    run.error = run.status === "success" ? null : `Backup keepalive incomplete: ${run.successCount}/${run.targetCount} targets delivered`;

    const nextSuccessMap = { ...previousSuccessMap };
    for (const result of results) {
      if (!result.success) continue;
      nextSuccessMap[result.id] = {
        successAt: result.completedAt,
        status: result.status,
        name: result.name,
        url: result.url,
      };
    }
    await writeState(env, state, run, nextSuccessMap);
    if (run.status === "failed") throw new Error(run.error);
  } catch (error) {
    if (run.status === "running") {
      run.finishedAt = new Date().toISOString();
      run.status = "failed";
      run.error = error?.message || "Backup keepalive failed";
      await writeState(env, state, run, previousSuccessMap);
    }
    throw error;
  }
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runKeepalive(event, env));
  },
};
