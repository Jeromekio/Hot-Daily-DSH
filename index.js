import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const serverPath = require.resolve('./backend/server.js');
// A local plugin is hot-reloaded while its backend stays CommonJS. Drop the
// cached copy so edits to summary handling also reach the running Host.
delete require.cache[serverPath];
const hotlist = require(serverPath);

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SNAPSHOT = path.join(HERE, 'backend', 'index.html');
const CHANNEL = '/hot-index';
const HOT_TTL = 5 * 60 * 1000;
const ENTRY_LOCATIONS = ['header', 'sidebar', 'settings'];
const DEFAULT_ENTRY = 'header';
const SOURCE_KEYS = [
  'weibo', 'douyin', 'baidu', 'zhihu', 'bilibili',
  'toutiao', 'xiaohongshu', 'kuaishou', 'tencent', 'zhihudaily',
];

function failure(code, message) {
  return { ok: false, error: { code, message, details: {} } };
}

function normalizeEntry(value) {
  return ENTRY_LOCATIONS.includes(value) ? value : undefined;
}

function entryPreferencePath() {
  const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh');
  return path.join(home, 'hot-daily', 'preferences.json');
}

function readEntryLocation() {
  try {
    const parsed = JSON.parse(fs.readFileSync(entryPreferencePath(), 'utf8'));
    return normalizeEntry(parsed.entry) || DEFAULT_ENTRY;
  } catch (error) {
    return DEFAULT_ENTRY;
  }
}

function writeEntryLocation(next) {
  const file = entryPreferencePath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = file + '.' + process.pid + '.tmp';
  fs.writeFileSync(temporary, JSON.stringify({ entry: next }, null, 2) + '\n', 'utf8');
  try {
    fs.renameSync(temporary, file);
  } catch (error) {
    try { fs.unlinkSync(temporary); } catch (ignore) { /* best effort */ }
    throw error;
  }
}

/**
 * The original hotlist server is reused in-process: no extra port, process,
 * or npm dependency is needed. Its seedFromPage also restores last-good data
 * for sources that fail during a refresh.
 */
export function apply(ctx) {
  hotlist.seedFromPage();
  let entryLocation = readEntryLocation();

  let cache;
  try {
    const html = fs.readFileSync(SNAPSHOT, 'utf8');
    const match = html.match(/^var DATA = (\{.*\});\s*$/m);
    if (match) {
      const data = JSON.parse(match[1]);
      cache = { data, fetchedAt: fs.statSync(SNAPSHOT).mtimeMs, origin: 'snapshot' };
    }
  } catch (error) {
    console.warn('[hot-index] snapshot unavailable:', error && error.message ? error.message : error);
  }

  let refreshInFlight;

  function payload(warning) {
    const data = cache ? cache.data : {};
    const stale = Array.isArray(data._stale) ? [...data._stale] : [];
    const unavailable = SOURCE_KEYS.filter(key => {
      const items = data[key];
      return (!Array.isArray(items) || items.length === 0) && !stale.includes(key);
    });
    const fresh = SOURCE_KEYS.filter(key => {
      const items = data[key];
      return Array.isArray(items) && items.length > 0 && !stale.includes(key);
    });
    return {
      data,
      fetchedAt: cache ? cache.fetchedAt : 0,
      origin: cache ? cache.origin : 'empty',
      stale,
      unavailable,
      fresh,
      ...(warning ? { warning } : {}),
    };
  }

  function refresh() {
    if (refreshInFlight) return refreshInFlight;
    refreshInFlight = (async () => {
      const data = await hotlist.buildHot();
      const stale = Array.isArray(data._stale) ? data._stale : [];
      const fresh = SOURCE_KEYS.some(key => Array.isArray(data[key]) && data[key].length > 0 && !stale.includes(key));
      // An all-stale refresh is a failure: keep the old "updated" timestamp so
      // the header does not imply that new data arrived.
      cache = { data, fetchedAt: fresh || !cache ? Date.now() : cache.fetchedAt, origin: 'live' };
      return cache;
    })().finally(() => { refreshInFlight = undefined; });
    return refreshInFlight;
  }

  async function getHot(force) {
    if (force) {
      try {
        await refresh();
      } catch (error) {
        const warning = error && error.message ? error.message : String(error);
        console.warn('[hot-index] refresh failed:', warning);
        return payload(warning);
      }
      const current = payload();
      if (current.fresh.length === 0) return payload('No source returned fresh data.');
      return current;
    }
    // Return the last snapshot instantly. The client asks for a forced refresh
    // when needsRefresh is true, so a slow upstream never blocks first paint.
    return { ...payload(), needsRefresh: !cache || Date.now() - cache.fetchedAt > HOT_TTL };
  }

  function findHotItem(url) {
    if (!cache || typeof url !== 'string' || url.length > 4096) return undefined;
    for (const key of SOURCE_KEYS) {
      const items = cache.data[key];
      if (!Array.isArray(items)) continue;
      const found = items.find(item => item && (item.u === url || (item.direct && Object.values(item.direct).includes(url))));
      if (found) return found;
    }
    return undefined;
  }

  async function handler(endpoint, request, signal, peer) {
    if (!peer || !peer.principal || peer.principal.kind !== 'owner') {
      return failure('hot-index/forbidden', 'Hot Daily is available to the local owner only.');
    }
    try {
      if (signal && signal.aborted) throw new Error('Request aborted');
      if (endpoint === 'entry.get') {
        return { ok: true, value: { entry: entryLocation } };
      }
      if (endpoint === 'entry.set') {
        const next = normalizeEntry(request && request.entry);
        if (!next) return failure('hot-index/invalid-entry', 'Entry must be header, sidebar, or settings.');
        try {
          writeEntryLocation(next);
          entryLocation = next;
          return { ok: true, value: { entry: entryLocation } };
        } catch (error) {
          return failure('hot-index/save-failed', error && error.message ? error.message : String(error));
        }
      }
      if (endpoint === 'hot') {
        const force = Boolean(request && request.force === true);
        return { ok: true, value: await getHot(force) };
      }
      if (endpoint === 'summary') {
        const url = request && typeof request.u === 'string' ? request.u : '';
        const item = findHotItem(url);
        if (!item) return failure('hot-index/not-found', 'The requested link is not in the current Hot Daily lists.');
        let parsed;
        try { parsed = new URL(url); } catch { parsed = undefined; }
        if (!parsed || (parsed.protocol !== 'http:' && parsed.protocol !== 'https:')) {
          return failure('hot-index/invalid-url', 'Only http(s) links can be summarized.');
        }
        const summary = await hotlist.summaryOf(url, item.t);
        return { ok: true, value: { d: summary || '' } };
      }
      return failure('hot-index/not-found', 'Unknown Hot Daily endpoint.');
    } catch (error) {
      if (signal && signal.aborted) throw error;
      return failure(
        'hot-index/request-failed',
        error && error.message ? error.message : String(error),
      );
    }
  }

  // connection.rpc.handle() mounts the channel on webServer, so both services
  // must be active first. Without webServer the child fiber fails on cold start
  // and the route is never registered, which surfaces as HTTP 405 in the panel.
  ctx.inject(['connection', 'webServer'], scope => {
    scope.connection.rpc.handle(CHANNEL, handler);
  });
}
