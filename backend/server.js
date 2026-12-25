// 低调热点索引 · 本地服务
// 用法: node server.js  然后打开 http://localhost:8791
// 提供: 页面静态文件、/api/hot（刷新榜单）、/api/summary?u=（按需抓简介）
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 8791;
const ROOT = __dirname;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
const SLUGS = ['weibo', 'douyin', 'baidu', 'zhihu', 'bilibili', 'toutiao', 'xiaohongshu', 'kuaishou'];
const HOT_TTL = 5 * 60 * 1000;
const PROVIDER_MAX_AGE_MS = 30 * 60 * 1000;
const TUNBANG_MAX_AGE_MS = 6 * 60 * 60 * 1000;
const TRENDING_SHORTLINK = /^https?:\/\/trending\.cn\/go\/[A-Za-z0-9_-]+\/?$/i;

let hotCache = { t: 0, d: null };
const sumCache = new Map();
const shortlinkCache = new Map();

async function getText(url, timeout = 9000) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeout);
  try {
    const r = await fetch(url, {
      redirect: 'follow',
      signal: ac.signal,
      headers: { 'User-Agent': UA, 'Accept-Language': 'zh-CN,zh;q=0.9' }
    });
    return await r.text();
  } finally {
    clearTimeout(timer);
  }
}

async function getJSON(url) {
  return JSON.parse(await getText(url));
}

function clean(s) {
  if (!s) return '';
  return String(s)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&(?:ensp|emsp|thinsp);/g, ' ')
    .replace(/&hellip;/g, '…')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&ldquo;/g, '“')
    .replace(/&rdquo;/g, '”')
    .replace(/&lsquo;|&rsquo;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, function (m, n) { return String.fromCharCode(Number(n)); })
    .replace(/&#x([0-9a-f]+);/gi, function (m, n) { return String.fromCharCode(parseInt(n, 16)); })
    .replace(/\s+/g, ' ')
    .trim();
}

// ---------- 榜单 ----------
function normalizeUrl(value) {
  if (typeof value !== 'string') return '';
  try {
    const u = new URL(value);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
    u.hash = '';
    u.hostname = u.hostname.toLowerCase();
    for (const key of [...u.searchParams.keys()]) {
      if (/^utm_/i.test(key) || /^(spm|from|ref|share_token|share_source|is_from_webapp|sudaref)$/i.test(key)) {
        u.searchParams.delete(key);
      }
    }
    u.searchParams.sort();
    const path = u.pathname.replace(/\/{2,}/g, '/').replace(/\/+$/, '') || '/';
    return u.origin + path + (u.search ? u.search : '');
  } catch (e) {
    return '';
  }
}

function normalizeTitle(value) {
  return String(value || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}]/gu, '')
    .replace(/^(热|新|沸|爆|独家|热议|荐|荐读)+/g, '');
}

function itemKey(item) {
  const u = normalizeUrl(item.u);
  const t = normalizeTitle(item.t);
  let id = '';
  let m;
  if ((m = u.match(/bilibili\.com\/video\/(BV[0-9a-z]+)/i)) || (m = u.match(/b23\.tv\/(BV[0-9a-z]+)/i))) id = 'bv:' + m[1].toLowerCase();
  else if ((m = u.match(/zhihu\.com\/(?:question|answer)\/(\d+)/i))) id = 'zh:' + m[1];
  else if ((m = u.match(/toutiao\.com\/trending\/(\d+)/i))) id = 'tt:' + m[1];
  else if ((m = u.match(/douyin\.com\/hot\/(\d+)/i))) id = 'dy:' + m[1];
  else if ((m = u.match(/kuaishou\.com\/short-video\/([A-Za-z0-9_-]+)/i))) id = 'ks:' + m[1];
  else if ((m = u.match(/news\.qq\.com\/rain\/a\/([A-Za-z0-9]+)/i))) id = 'qq:' + m[1];
  else if ((m = u.match(/daily\.zhihu\.com\/story\/(\d+)/i))) id = 'zhrb:' + m[1];
  else if ((m = u.match(/[?&]wd=([^&]+)/i))) id = 'wd:' + decodeURIComponent(m[1]).trim();
  else if ((m = u.match(/[?&]q=([^&]+)/i))) id = 'q:' + decodeURIComponent(m[1]).replace(/^#|#$/g, '').trim();
  else if (TRENDING_SHORTLINK.test(u)) id = 'short:' + u.split('/').pop();
  return id || 't:' + t;
}

function similarity(a, b) {
  const x = normalizeTitle(a);
  const y = normalizeTitle(b);
  if (!x || !y) return 0;
  if (x === y || x.includes(y) || y.includes(x)) return 1;
  if (x.length < 6 || y.length < 6) return 0;
  const grams = (s) => {
    const out = new Set();
    for (let i = 0; i <= s.length - 3; i++) out.add(s.slice(i, i + 3));
    return out;
  };
  const gx = grams(x), gy = grams(y);
  let common = 0;
  for (const g of gx) if (gy.has(g)) common++;
  return common / Math.min(gx.size, gy.size);
}

function isFresh(updatedMs, maxAgeMs) {
  if (!updatedMs || typeof updatedMs !== 'number') return false;
  return Date.now() - updatedMs <= maxAgeMs && updatedMs <= Date.now() + 5 * 60 * 1000;
}

function buildItems(rows, sourceName, updatedMs) {
  if (!Array.isArray(rows)) return [];
  const fresh = isFresh(updatedMs, PROVIDER_MAX_AGE_MS);
  const out = [];
  rows.forEach(function (row, index) {
    if (!row) return;
    const t = clean(row.t);
    const u = typeof row.u === 'string' ? row.u.trim() : '';
    if (!t || !/^https?:\/\//i.test(u)) return;
    const direct = TRENDING_SHORTLINK.test(u) ? {} : { [sourceName]: u };
    out.push({
      t: t,
      u: u,
      from: [sourceName],
      rank: typeof row.rank === 'number' ? row.rank : index + 1,
      ...(row.hot ? { hot: String(row.hot) } : {}),
      ...(fresh ? { updated: Math.floor(updatedMs / 1000) } : {}),
      ...(Object.keys(direct).length ? { direct: direct } : {}),
    });
  });
  return out;
}

function mergeItems(lists) {
  const merged = [];
  const byId = new Map();
  const priority = { newsnow: 0, official: 0, trending: 1, '60s': 2, tunbang: 3 };
  for (const list of lists) {
    for (const item of list) {
      const key = itemKey(item);
      const rankOf = (entry) => priority[entry.from[0]] ?? 9;
      let existing = byId.get(key);
      if (!existing) {
        for (const candidate of merged) {
          if (similarity(candidate.t, item.t) >= 0.78) {
            existing = candidate;
            break;
          }
        }
      }
      if (!existing) {
        const clone = { ...item, from: [...item.from] };
        merged.push(clone);
        byId.set(key, clone);
        continue;
      }
      const currentRank = rankOf(existing);
      const nextRank = rankOf(item);
      if (nextRank < currentRank || (nextRank === currentRank && item.rank < existing.rank)) {
        existing.t = item.t;
        existing.u = item.u;
        existing.rank = item.rank;
      }
      if (item.hot && !existing.hot) existing.hot = item.hot;
      if (item.updated && (!existing.updated || item.updated > existing.updated)) existing.updated = item.updated;
      for (const name of item.from) if (!existing.from.includes(name)) existing.from.push(name);
      if (item.direct) {
        if (!existing.direct) existing.direct = {};
        for (const name of Object.keys(item.direct)) if (!existing.direct[name]) existing.direct[name] = item.direct[name];
      }
    }
  }
  // Prefer direct links over our own redirect shortlink when both survive.
  const all = lists.flat();
  for (const item of merged) {
    if (!TRENDING_SHORTLINK.test(item.u)) continue;
    const direct = all.find(x => x.from[0] !== 'trending' && !TRENDING_SHORTLINK.test(x.u) && itemKey(x) === itemKey(item));
    if (direct) item.u = direct.u;
  }
  for (const item of merged) {
    if (TRENDING_SHORTLINK.test(item.u) || !item.direct || !item.direct[item.from[0]]) continue;
    item.u = item.direct[item.from[0]];
    for (const name of Object.keys(item.direct)) {
      if (name !== item.from[0] && !item.from.includes(name)) item.from.push(name);
    }
  }
  merged.sort((a, b) => a.rank - b.rank);
  return merged.slice(0, 60);
}

async function fetchTunbang(slug) {
  const html = await getText('https://tunbang.com/hot/' + slug + '/');
  const rx = /<a class="row-title" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g;
  const list = [];
  let m;
  while ((m = rx.exec(html))) {
    const t = clean(m[2]);
    if (t) list.push({ t: t, u: m[1].replace(/&amp;/g, '&') });
  }
  // tunbang embeds a snapshot timestamp like "2026-11-30 11:00（25 天前）".
  let updatedMs = 0;
  const stamp = html.match(/(20\d{2})[-年/](\d{1,2})[-月/](\d{1,2})\s+(\d{1,2}):(\d{2})（\d+\s*天前）/);
  if (stamp) {
    const d = new Date(Number(stamp[1]), Number(stamp[2]) - 1, Number(stamp[3]), Number(stamp[4]), Number(stamp[5]));
    updatedMs = d.getTime();
  } else {
    const fresh = /（\d+\s*分钟前）/i.test(html);
    updatedMs = fresh ? Date.now() : 0;
  }
  return { items: buildItems(list, 'tunbang', updatedMs), updatedMs: updatedMs, fresh: isFresh(updatedMs, TUNBANG_MAX_AGE_MS) };
}

async function fetchNewsNow(id) {
  const j = await getJSON('https://newsnow.busiyi.world/api/s?id=' + encodeURIComponent(id));
  const rows = (j.items || []).map(function (it) {
    return { t: it.title, u: it.url || it.mobileUrl, hot: it.extra && (it.extra.info || it.extra.hot) };
  });
  return { items: buildItems(rows, 'newsnow', j.updatedTime), updatedMs: j.updatedTime || 0, fresh: isFresh(j.updatedTime, PROVIDER_MAX_AGE_MS) };
}

async function fetchTrending(id) {
  const j = await getJSON('https://trending.cn/api/board/' + encodeURIComponent(id));
  const d = j.data || {};
  const updatedMs = d.updated ? Number(d.updated) * 1000 : 0;
  const rows = (d.items || []).map(function (it) {
    return { t: it.title, u: it.url, rank: it.rank, hot: it.hot };
  });
  return { items: buildItems(rows, 'trending', updatedMs), updatedMs: updatedMs, fresh: isFresh(updatedMs, PROVIDER_MAX_AGE_MS) };
}

async function fetch60s(path) {
  const j = await getJSON('https://60s.viki.moe' + path);
  const data = Array.isArray(j.data) ? j.data : (j.data && Array.isArray(j.data.data) ? j.data.data : []);
  const rows = data.map(function (it) {
    return { t: it.title, u: it.url || it.link, hot: it.hot_value || it.hot };
  });
  return { items: buildItems(rows, '60s', Date.now()), updatedMs: Date.now(), fresh: true };
}

async function fetchOfficialBaidu() {
  const html = await getText('https://top.baidu.com/board?tab=realtime');
  const rows = [];
  const rx = /"url":"([^"]+)"[\s\S]{0,600}?"word":"([^"]+)"/g;
  let m;
  while ((m = rx.exec(html))) {
    const u = m[1].replace(/\\\//g, '/');
    const title = clean(m[2].replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))));
    if (title && /^https?:\/\//i.test(u)) rows.push({ t: title, u: u });
  }
  return { items: buildItems(rows, 'official', Date.now()), updatedMs: Date.now(), fresh: true };
}

async function fetchOfficialBilibili() {
  const j = await getJSON('https://api.bilibili.com/x/web-interface/ranking/v2');
  const rows = ((j.data && j.data.list) || []).map(function (it, i) {
    return { t: it.title, u: it.short_link_v2 || ('https://www.bilibili.com/video/' + it.bvid), rank: i + 1, hot: it.stat && it.stat.view };
  });
  return { items: buildItems(rows, 'official', Date.now()), updatedMs: Date.now(), fresh: true };
}

async function fetchTencent() {
  const j = await getJSON('https://i.news.qq.com/gw/pc_hot_ranking_list?modules=hotRankingNews');
  const items = (j.data && j.data.hotRankingNews && j.data.hotRankingNews.items) || [];
  const rows = items.map(function (it) { return { t: clean(it.title), u: it.url }; });
  return { items: buildItems(rows, 'official', Date.now()), updatedMs: Date.now(), fresh: true };
}

async function fetchZhihuDaily() {
  const j = await getJSON('https://daily.zhihu.com/api/4/news/latest');
  const rows = (j.stories || []).map(function (s) { return { t: clean(s.title), u: s.url }; });
  return { items: buildItems(rows, 'official', Date.now()), updatedMs: Date.now(), fresh: true };
}

const PROVIDERS = {
  weibo: [() => fetchNewsNow('weibo'), () => fetchTrending('weibo'), () => fetch60s('/v2/weibo'), () => fetchTunbang('weibo')],
  douyin: [() => fetchNewsNow('douyin'), () => fetchTrending('douyin'), () => fetch60s('/v2/douyin'), () => fetchTunbang('douyin')],
  baidu: [fetchOfficialBaidu, () => fetchTrending('baidu'), () => fetchNewsNow('baidu'), () => fetch60s('/v2/baidu/hot'), () => fetchTunbang('baidu')],
  zhihu: [() => fetchNewsNow('zhihu'), () => fetchTrending('zhihu'), () => fetch60s('/v2/zhihu'), () => fetchTunbang('zhihu')],
  bilibili: [fetchOfficialBilibili, () => fetchTrending('bilibili'), () => fetchNewsNow('bilibili'), () => fetch60s('/v2/bili'), () => fetchTunbang('bilibili')],
  toutiao: [() => fetchNewsNow('toutiao'), () => fetchTrending('toutiao'), () => fetch60s('/v2/toutiao'), () => fetchTunbang('toutiao')],
  xiaohongshu: [() => fetch60s('/v2/rednote'), () => fetchTunbang('xiaohongshu')],
  kuaishou: [() => fetchTrending('kuaishou'), () => fetch60s('/v2/kuaishou'), () => fetchTunbang('kuaishou')],
  tencent: [() => fetchTrending('tencent-news'), () => fetchNewsNow('tencent'), fetchTencent],
  zhihudaily: [fetchZhihuDaily],
};

// 某来源抓取失败时沿用上次数据（启动时用页面内置快照做种子），并标记为未更新
const lastGood = {};

function seedFromPage() {
  try {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const m = html.match(/^var DATA = (\{.*\});\s*$/m);
    if (m) Object.assign(lastGood, JSON.parse(m[1]));
  } catch (e) { /* 没有快照就空着 */ }
}

async function fetchKey(key) {
  const providers = PROVIDERS[key] || [];
  const results = await Promise.all(providers.map(fn => Promise.resolve().then(fn).catch(() => null)));
  const freshLists = [];
  const staleLists = [];
  for (const r of results) {
    if (!r || !Array.isArray(r.items) || !r.items.length) continue;
    if (r.fresh) freshLists.push(r.items);
    else staleLists.push(r.items);
  }
  const active = mergeItems(freshLists);
  if (active.length) return { items: active, stale: false };
  const fallback = mergeItems(staleLists);
  if (fallback.length) return { items: fallback, stale: true };
  return { items: [], stale: false };
}

async function buildHot() {
  const keys = Object.keys(PROVIDERS);
  const results = await Promise.all(keys.map(k => fetchKey(k)));
  const out = {};
  const stale = [];
  keys.forEach(function (k, i) {
    const r = results[i];
    if (r.items.length && !r.stale) {
      lastGood[k] = r.items;
      out[k] = r.items;
    } else if (lastGood[k] && lastGood[k].length) {
      out[k] = lastGood[k];
      stale.push(k);
    } else {
      out[k] = r.items;
      if (r.stale) stale.push(k);
    }
  });
  out._stale = stale;
  return out;
}

// ---------- 简介 ----------
const SUMMARY_BUDGET = 900;
const ARTICLE_ENOUGH = 500;

function sliceText(value, limit) {
  const s = String(value || '');
  if (limit <= 0) return '';
  if (s.length <= limit) return s;
  const cut = s.slice(0, Math.max(1, limit - 1)).trimEnd();
  // 优先在句末截断，避免把“半句话”塞给用户。
  let best = -1;
  for (const mark of ['。', '！', '？', '；', '!', '?', '\n']) {
    const at = cut.lastIndexOf(mark);
    if (at > best) best = at;
  }
  if (best >= Math.floor(cut.length * 0.55)) return cut.slice(0, best + 1).trimEnd();
  return cut.slice(0, Math.max(0, cut.length - 1)).trimEnd() + '…';
}

function metaDescriptions(html) {
  const values = [];
  const tags = String(html || '').match(/<meta\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const keyMatch = /\b(?:property|name|itemprop)\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i.exec(tag);
    const key = (keyMatch && (keyMatch[1] || keyMatch[2] || keyMatch[3]) || '').toLowerCase();
    if (!/^(og:description|description|twitter:description|abstract)$/.test(key)) continue;
    const contentMatch = /\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(tag);
    const raw = contentMatch && (contentMatch[1] !== undefined ? contentMatch[1] : contentMatch[2] !== undefined ? contentMatch[2] : contentMatch[3]) || '';
    const text = clean(raw);
    if (text.length > 12) values.push(text);
  }
  return values;
}

function readableScope(html) {
  const source = String(html || '')
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, ' ');
  const containers = [];
  const articleRx = /<article\b[^>]*>([\s\S]*?)<\/article>/gi;
  const mainRx = /<main\b[^>]*>([\s\S]*?)<\/main>/gi;
  let m;
  while ((m = articleRx.exec(source))) containers.push(m[1]);
  while ((m = mainRx.exec(source))) containers.push(m[1]);
  if (containers.length) return containers.sort(function (a, b) { return b.length - a.length; })[0];
  return source;
}

function looksLikeBoilerplate(t) {
  if (t.length < 30) return true;
  if (/^\d{4}[-年/]\d{1,2}[-月/]\d{1,2}日?\s+\d{1,2}:\d{2}/.test(t)) return true;
  if (t.length < 80 && /(官方账号|发布于|责任编辑|实习生)/.test(t)) return true;
  if (/^(责任编辑|编辑|来源|作者|原标题|免责声明|版权声明|本文来源|扫码|下载客户端|立即登录|登录|注册|关注|推荐阅读|相关阅读)\s*[:：]?/.test(t)) return true;
  if (/(缩小字体放大字体|轻松阅读服务设置|连续朗读|声音开关|语速阅读|配色主题|点击进入专题|关注我们|扫描二维码)/.test(t)) return true;
  if (t.length < 150 && /(版权所有|未经授权|免责声明|举报邮箱|客服热线|关注我们|点击进入专题|返回首页|扫一扫|更多精彩)/.test(t)) return true;
  return false;
}

function articleParagraphs(html) {
  const scope = readableScope(html);
  const rx = /<p\b[^>]*>([\s\S]*?)<\/p>/gi;
  const out = [];
  let m;
  let total = 0;
  while ((m = rx.exec(scope))) {
    const t = clean(m[1]);
    if (looksLikeBoilerplate(t)) continue;
    if (out.some(function (x) { return x === t; })) continue;
    out.push(t);
    total += t.length;
    if (total >= SUMMARY_BUDGET * 2) break;
  }
  return out;
}

function isNearDuplicate(a, b) {
  const x = normalizeMatch(a);
  const y = normalizeMatch(b);
  if (!x || !y) return false;
  if (x === y || x.includes(y) || y.includes(x)) return true;
  if (x.length < 24 || y.length < 24) return false;
  const x3 = new Set();
  const y3 = new Set();
  for (let i = 0; i < x.length - 2; i++) x3.add(x.slice(i, i + 3));
  for (let i = 0; i < y.length - 2; i++) y3.add(y.slice(i, i + 3));
  let common = 0;
  for (const gram of x3) if (y3.has(gram)) common++;
  return common / Math.min(x3.size, y3.size) >= 0.5;
}

function mergeParts(entries, budget) {
  const candidates = [];
  for (const entry of entries) {
    const raw = String(entry || '').trim();
    if (!raw) continue;
    for (const part of raw.split(/\n{2,}/)) {
      const t = part.trim();
      if (t.length >= 12) candidates.push(t);
    }
  }
  const out = [];
  for (const part of candidates) {
    let duplicate = false;
    for (let i = 0; i < out.length; i++) {
      if (!isNearDuplicate(out[i], part)) continue;
      if (part.length > out[i].length * 1.15) {
        out.splice(i, 1);
        i--;
      } else {
        duplicate = true;
        break;
      }
    }
    if (duplicate) continue;
    const current = out.join('\n\n');
    const space = budget - current.length - (out.length ? 2 : 0);
    if (space < 20) break;
    out.push(part.length > space ? sliceText(part, space) : part);
    if (out.join('\n\n').length >= budget) break;
  }
  return out.join('\n\n');
}

function normQuery(title) {
  return String(title || '')
    .replace(/[（(][^）)]{0,8}[）)]/g, ' ')
    .replace(/[《》〈〉「」『』【】\[\]“”"'‘’#]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeMatch(value) {
  return String(value || '').toLowerCase().replace(/[\s\p{P}\p{S}]/gu, '');
}

// 搜索结果里的高亮标签会留下多余空格和重复句号
function tidy(s) {
  const punctuation = { ',': '，', ';': '；', ':': '：', '!': '！', '?': '？' };
  return String(s)
    .replace(/([\u4e00-\u9fff])\s*([,;:!?])/g, function (m, ch, mark) { return ch + punctuation[mark]; })
    .replace(/([\u4e00-\u9fff])\s*\.(?!\.)/g, '$1。')
    .replace(/([\u4e00-\u9fff，。、；：！？])\s+(?=[\u4e00-\u9fff，。、；：！？])/g, '$1')
    .replace(/\s*([，。、；：！？])\s*/g, '$1')
    .replace(/。\s*\./g, '。')
    .replace(/\s+/g, ' ')
    .trim();
}

// 相关性判断：仍需命中查询前 4 个有效字符；允许搜索引擎在字之间插入分词空格或短词。
function relevant(key, text) {
  const k = normalizeMatch(key);
  if (k.length < 4) return false;
  const h = normalizeMatch(text);
  if (h.includes(k)) return true;
  return h.includes(k.slice(0, 2)) && h.includes(k.slice(2, 4));
}

// 前 4 字只能筛掉大部分噪声。长标题还要命中“前 4 字之后”的词，
// 例如“巴基斯坦航天员顺利出舱”不能拿一篇巴基斯坦国情概况来充数。
function hasSpecificTitleMatch(title, text) {
  const t = normalizeMatch(title);
  if (t.length <= 5) return true;
  const h = normalizeMatch(text);
  const tail = t.slice(4);
  for (let i = 0; i < tail.length - 1; i++) {
    if (h.includes(tail.slice(i, i + 2))) return true;
  }
  return false;
}

function searchQueries(title) {
  const raw = String(title || '');
  const primary = normQuery(raw).replace(/[？?！!。；;，,：:]/g, ' ').replace(/\s+/g, ' ').trim();
  const out = [];
  if (primary.length >= 4) out.push(primary);
  const clause = normQuery(raw).split(/[？?！!。；;，,：:]/)[0].replace(/\s+/g, ' ').trim();
  if (clause.length >= 4 && !out.includes(clause)) out.push(clause);
  const short = primary.replace(/顺利|成功|正式|最新|突发|重磅|快讯|视频|图片|曝光|消息/g, ' ').replace(/\s+/g, ' ').trim();
  if (short.length >= 4 && !out.includes(short)) out.push(short);
  if (out.length === 0 && normalizeMatch(raw).length >= 4) out.push(normQuery(raw));
  return out.slice(0, 3);
}

function isPublicResultUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
    const host = url.hostname.toLowerCase();
    if (host === 'localhost' || host === '::1' || host === '[::1]' || host.endsWith('.local')) return false;
    if (/^(127\.|10\.|192\.168\.|169\.254\.)/.test(host)) return false;
    if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(host)) return false;
    return true;
  } catch (e) {
    return false;
  }
}

function addResultLink(links, href) {
  if (!href || links.length >= 10) return;
  const value = String(href).replace(/&amp;/g, '&');
  if (!isPublicResultUrl(value) || links.includes(value)) return;
  if (/^https?:\/\/(?:news\.)?so\.com\//i.test(value) && !/\/link\?/i.test(value)) return;
  if (/^https?:\/\/(?:www\.)?bing\.com\//i.test(value)) return;
  links.push(value);
}

function pruneSnippet(text) {
  let t = String(text || '');
  const noise = t.search(/(?:缩小字体放大字体|轻松阅读服务设置|连续朗读|声音开关|语速阅读|配色主题|相关阅读|推荐阅读|猜你喜欢)/);
  if (noise >= 25) t = t.slice(0, noise);
  return t
    .replace(/^(?:\d{4}年\d{1,2}月\d{1,2}日|\d+\s*(?:天|小时|分钟)前|\d+\s*(?:days?|hours?|minutes?)\s+ago)\s*[·•\-]?\s*/i, '')
    .replace(/[\u2192\u2794\u27a1]+\s*[,，、]?/g, ' ')
    .replace(/\.{2,}/g, '…')
    .replace(/…+/g, '…')
    .replace(/^[·•|—\-\s]+/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasChinese(text) {
  return (String(text || '').match(/[\u4e00-\u9fff]/g) || []).length >= 6;
}

// 首选兜底：360 搜索（中文分词比必应稳）；合并多条相关结果，不再只取第一条
async function soSummary(title, budget) {
  const key = normalizeMatch(title).slice(0, 4);
  const result = { text: '', links: [] };
  if (key.length < 4) return result;
  const parts = [];
  let total = 0;
  for (const q of searchQueries(title)) {
    try {
      const html = await getText('https://www.so.com/s?q=' + encodeURIComponent(q));
      const blocks = html.match(/<li class="res-list"[\s\S]{0,6000}?<\/li>/g) || [];
      for (const b of blocks.slice(0, 16)) {
        const p = b.match(/<span data-result-summary>([\s\S]*?)<\/span>/i) || b.match(/<p class="res-desc"[\s\S]*?<\/p>/i);
        if (!p) continue;
        const t = pruneSnippet(tidy(clean(p[0]).replace(/^\d{4}年\d{1,2}月\d{1,2}日\s*-\s*/, '')));
        if (t.length < 20 || looksLikeBoilerplate(t)) continue;
        if (/[\u4e00-\u9fff]/.test(title) && !hasChinese(t)) continue;
        const h3 = b.match(/<h3[\s\S]*?<\/h3>/i);
        const head = h3 ? clean(h3[0]) : '';
        if (!relevant(key, head + t) || !hasSpecificTitleMatch(title, head + t)) continue;
        parts.push(t);
        total += t.length + 2;
        if (h3) {
          const a = h3[0].match(/<a\b[^>]*href=["']([^"']+)["']/i);
          if (a) addResultLink(result.links, a[1]);
        }
        if (total >= budget) break;
      }
    } catch (e) { /* 忽略 */ }
    if (total >= budget) break;
  }
  result.text = mergeParts(parts, budget);
  return result;
}

// 次选兜底：必应搜索；同样合并多条相关结果
async function bingSummary(title, budget) {
  const key = normalizeMatch(title).slice(0, 4);
  const result = { text: '', links: [] };
  if (key.length < 4) return result;
  const parts = [];
  let total = 0;
  for (const q of searchQueries(title)) {
    try {
      const html = await getText('https://www.bing.com/search?q=' + encodeURIComponent(q) + '&setlang=zh-CN&mkt=zh-CN');
      const blocks = html.match(/<li class="b_algo"[\s\S]{0,4000}?<\/li>/g) || [];
      for (const b of blocks.slice(0, 16)) {
        const p = b.match(/<p[^>]*>[\s\S]*?<\/p>/i);
        if (!p) continue;
        const t = pruneSnippet(tidy(clean(p[0]).replace(/阅读更多$/, '').replace(/^\d+\s*(天|小时|分钟)前\s*/, '')));
        if (t.length < 20 || looksLikeBoilerplate(t)) continue;
        if (/[\u4e00-\u9fff]/.test(title) && !hasChinese(t)) continue;
        const h2 = b.match(/<h2[\s\S]*?<\/h2>/i);
        const head = h2 ? clean(h2[0]) : '';
        if (!relevant(key, head + t) || !hasSpecificTitleMatch(title, head + t)) continue;
        parts.push(t);
        total += t.length + 2;
        if (h2) {
          const a = h2[0].match(/<a\b[^>]*href=["']([^"']+)["']/i);
          if (a) addResultLink(result.links, a[1]);
        }
        if (total >= budget) break;
      }
    } catch (e) { /* 忽略 */ }
    if (total >= budget) break;
  }
  result.text = mergeParts(parts, budget);
  return result;
}

// 这些站点直连只能拿到站点通用简介（噪声），直接走搜索兜底
const NO_META = /kuaishou\.com|douyin\.com|weibo\.com|toutiao\.com|xiaohongshu\.com|baidu\.com/;

async function resolveShortlink(url) {
  if (!TRENDING_SHORTLINK.test(url) || shortlinkCache.has(url)) return shortlinkCache.get(url) || '';
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 7000);
  try {
    const r = await fetch(url, {
      redirect: 'manual',
      signal: ac.signal,
      headers: { 'User-Agent': UA, 'Accept-Language': 'zh-CN,zh;q=0.9' },
    });
    const location = r.headers.get('location') || '';
    const target = /^https?:\/\//i.test(location) ? location : '';
    if (target) shortlinkCache.set(url, target);
    return target;
  } catch (e) {
    return '';
  } finally {
    clearTimeout(timer);
  }
}

function summaryCacheKey(u, title) {
  return normalizeUrl(u) + '\n' + normalizeMatch(title).slice(0, 12);
}

async function summaryOf(u, title) {
  const cacheKey = summaryCacheKey(u, title);
  if (sumCache.has(cacheKey)) return sumCache.get(cacheKey);
  const resolved = await resolveShortlink(u);
  const target = resolved || u;
  if (resolved) {
    const directKey = summaryCacheKey(target, title);
    if (sumCache.has(directKey)) {
      sumCache.set(cacheKey, sumCache.get(directKey));
      return sumCache.get(cacheKey);
    }
  }
  const parts = [];
  let host = '';
  try { host = new URL(target).hostname; } catch (e) { host = ''; }

  try {
    if (NO_META.test(host)) {
      // 直连通常只能拿到站点通用简介，下面直接走搜索
    } else if (/b23\.tv|bilibili\.com/.test(host)) {
      const r = await fetch(target, { redirect: 'follow', headers: { 'User-Agent': UA } });
      const bv = (r.url.match(/BV[0-9A-Za-z]+/) || [])[0];
      if (bv) {
        const j = await getJSON('https://api.bilibili.com/x/web-interface/view?bvid=' + bv);
        const v = j.data || {};
        const meta = [];
        if (v.owner && v.owner.name) meta.push('UP：' + v.owner.name);
        if (v.stat && v.stat.view) meta.push('播放 ' + v.stat.view);
        if (v.tname) meta.push('分区：' + v.tname);
        if (meta.length) parts.push(meta.join(' · '));
        if (v.desc) parts.push(String(v.desc).replace(/\r\n/g, '\n').trim());
      }
    } else if (/daily\.zhihu\.com/.test(host)) {
      const id = (target.match(/story\/(\d+)/) || [])[1];
      if (id) {
        const j = await getJSON('https://daily.zhihu.com/api/4/news/' + id);
        const body = String(j.body || '');
        // 正文在 <div class="content"> 之后，开头的作者署名/简介不要
        const inner = (body.match(/<div class="content">([\s\S]*)/) || [0, body])[1];
        const ps = (inner.match(/<p[^>]*>[\s\S]*?<\/p>/g) || [])
          .map(function (p) { return clean(p); })
          .filter(function (t) { return t.length >= 10; });
        if (ps.length) parts.push(...ps.slice(0, 30));
        else if (clean(body)) parts.push(clean(body));
        else if (j.title) parts.push(String(j.title));
      }
    } else {
      const html = await getText(target);
      parts.push(...metaDescriptions(html));
      parts.push(...articleParagraphs(html));
    }
  } catch (e) {
    // 页面抓取失败时继续用搜索兜底
  }
  let d = mergeParts(parts, SUMMARY_BUDGET);
  const key = normalizeMatch(title).slice(0, 4);
  const searchTexts = [];
  const links = [];
  if (d.length < SUMMARY_BUDGET - 60) {
    const extra = await soSummary(title, SUMMARY_BUDGET - d.length);
    links.push(...extra.links);
    if (extra.text) searchTexts.push(extra.text);
  }
  if (d.length < SUMMARY_BUDGET - 60) {
    const extra = await bingSummary(title, SUMMARY_BUDGET - d.length);
    links.push(...extra.links);
    if (extra.text) searchTexts.push(extra.text);
  }
  if (d.length < SUMMARY_BUDGET - 60 && links.length) {
    // 优先抓搜索结果里的原文页面：成段的原文比零散搜索摘要更连贯。
    const ordered = [...new Set(links)].sort(function (a, b) {
      const redirectA = /^https?:\/\/www\.so\.com\/link(?:\/|\?)/i.test(a) ? 1 : 0;
      const redirectB = /^https?:\/\/www\.so\.com\/link(?:\/|\?)/i.test(b) ? 1 : 0;
      return redirectA - redirectB;
    });
    let fetched = 0;
    let attempts = 0;
    for (const link of ordered) {
      if (fetched >= 3 || attempts >= 6 || d.length >= SUMMARY_BUDGET - 60) break;
      attempts++;
      try {
        const html = await getText(link);
        const richer = [
          ...metaDescriptions(html),
          ...articleParagraphs(html),
        ];
        const richerText = richer.join('\n');
        if (richer.length && relevant(key, richerText) && hasSpecificTitleMatch(title, richerText)) {
          const next = mergeParts([d, ...richer], SUMMARY_BUDGET);
          if (next.length > d.length + 15) {
            d = next;
            fetched++;
          }
          if (d.length >= ARTICLE_ENOUGH || d.length >= SUMMARY_BUDGET - 60) break;
        }
      } catch (e) {
        // 某条搜索结果打不开时继续试下一条
      }
    }
  }
  if (d.length < ARTICLE_ENOUGH && searchTexts.length) {
    // 原文抓不到或内容太少时，才用搜索摘要补足；不拿搜索碎片淹没成段原文。
    for (const text of searchTexts) {
      d = mergeParts([d, text], SUMMARY_BUDGET);
      if (d.length >= SUMMARY_BUDGET - 60) break;
    }
  }
  if (d.length < 12) d = '';
  // 不缓存空结果：源站偶尔超时或改版后，用户仍可在面板里重试，不必重开插件。
  if (d) {
    sumCache.set(cacheKey, d);
    if (resolved) sumCache.set(summaryCacheKey(target, title), d);
  }
  return d;
}

// ---------- HTTP ----------
function send(res, code, type, body) {
  res.writeHead(code, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}

const server = http.createServer(async function (req, res) {
  const url = new URL(req.url, 'http://localhost');
  const p = url.pathname;

  if (p === '/api/hot') {
    try {
      const now = Date.now();
      if (!hotCache.d || now - hotCache.t > HOT_TTL || url.searchParams.get('force')) {
        hotCache = { t: now, d: await buildHot() };
      }
      return send(res, 200, 'application/json', JSON.stringify(hotCache.d));
    } catch (e) {
      return send(res, 500, 'application/json', JSON.stringify({ error: String(e.message || e) }));
    }
  }

  if (p === '/api/summary') {
    const u = url.searchParams.get('u') || '';
    const t = url.searchParams.get('t') || '';
    if (!/^https?:\/\//.test(u)) return send(res, 400, 'application/json', JSON.stringify({ d: '' }));
    const d = await summaryOf(u, t);
    return send(res, 200, 'application/json', JSON.stringify({ d: d }));
  }

  const file = p === '/' ? 'index.html' : p.replace(/^\/+/, '');
  const full = path.join(ROOT, file);
  if (!full.startsWith(ROOT) || !fs.existsSync(full) || !fs.statSync(full).isFile()) {
    return send(res, 404, 'text/plain', 'not found');
  }
  const ext = path.extname(full);
  const type = ext === '.html' ? 'text/html' : ext === '.js' ? 'text/javascript' : 'text/plain';
  return send(res, 200, type, fs.readFileSync(full));
});

if (require.main === module) {
  seedFromPage();

  server.listen(PORT, '127.0.0.1', function () {
    console.log('已启动: http://127.0.0.1:' + PORT);
  });
}

module.exports = { buildHot: buildHot, summaryOf: summaryOf, seedFromPage: seedFromPage };
