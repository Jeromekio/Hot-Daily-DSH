window.__ModuleLoader__.load({
  id: '@local/dsh-hot-index',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useRef, useCallback } = React;
    const NS = 'hotIndex';
    const KIND = 'hot-index';
    const CHANNEL = '/hot-index';
    const PANEL_KEY = 'hot-daily';
    const ENTRY_IDS = ['header', 'sidebar', 'settings'];
    const DEFAULT_ENTRY = 'header';
    const SOURCES = [
      { key: 'weibo', labelKey: 'source.weibo', codeKey: 'code.weibo' },
      { key: 'zhihu', labelKey: 'source.zhihu', codeKey: 'code.zhihu' },
      { key: 'toutiao', labelKey: 'source.toutiao', codeKey: 'code.toutiao' },
      { key: 'tencent', labelKey: 'source.tencent', codeKey: 'code.tencent' },
      { key: 'xiaohongshu', labelKey: 'source.xiaohongshu', codeKey: 'code.xiaohongshu' },
      { key: 'douyin', labelKey: 'source.douyin', codeKey: 'code.douyin' },
      { key: 'baidu', labelKey: 'source.baidu', codeKey: 'code.baidu' },
      { key: 'bilibili', labelKey: 'source.bilibili', codeKey: 'code.bilibili' },
      { key: 'kuaishou', labelKey: 'source.kuaishou', codeKey: 'code.kuaishou' },
      { key: 'zhihudaily', labelKey: 'source.zhihudaily', codeKey: 'code.zhihudaily' },
    ];

    const en = {
      localeTag: 'en-US',
      listSeparator: ', ',
      tabTitle: 'Hot Daily',
      openButton: 'Hot Daily',
      openTitle: 'Open Hot Daily',
      guideDescription: 'Trending topics with longer on-demand summaries',
      refresh: 'Refresh',
      refreshing: 'Refreshing…',
      searchPlaceholder: 'Filter titles or loaded summaries…',
      searchLabel: 'Filter Hot Daily',
      clearSearch: 'Clear filter',
      loading: 'Loading Hot Daily…',
      loadFailed: 'Could not load Hot Daily',
      retry: 'Try again',
      empty: 'No hot-list data yet. Try refreshing again in a moment.',
      noResults: 'No matches for “{query}”',
      updatedAt: 'Updated {time}',
      count: '{count} items',
      unavailable: '{names} not updated',
      refreshed: 'Refreshed {time}',
      refreshFailed: 'Refresh failed; showing the previous data',
      openSource: 'Open original',
      readOriginal: 'Read original',
      summaryLoading: 'Loading summary…',
      summaryEmpty: 'No summary is available for this source',
      summaryFailed: 'Could not load the summary',
      summaryRetry: 'Retry',
      summaryNote: 'Auto-extracted from article pages and search results',
      footnote: 'Click a headline for its summary · Links open in a new window',
      'entry.title': 'Entry location',
      'entry.description': 'Choose where Hot Daily appears. All three entries open the same content, and only one is shown at a time.',
      'entry.header': 'Top-right button',
      'entry.sidebar': 'Left sidebar only',
      'entry.settings': 'Settings only',
      'entry.loading': 'Loading entry location…',
      'entry.readFailed': 'Could not read the current setting; falling back to the top-right button. Choose again to save it.',
      'entry.writeFailed': 'That change was not saved. The previous location is still active; please choose again.',
      'entry.summary': 'Current entry: {label}',
      'source.weibo': 'Weibo',
      'source.zhihu': 'Zhihu',
      'source.toutiao': 'Toutiao',
      'source.tencent': 'Tencent News',
      'source.xiaohongshu': 'Xiaohongshu',
      'source.douyin': 'Douyin',
      'source.baidu': 'Baidu',
      'source.bilibili': 'Bilibili',
      'source.kuaishou': 'Kuaishou',
      'source.zhihudaily': 'Zhihu Daily',
      'code.weibo': 'WB',
      'code.zhihu': 'ZH',
      'code.toutiao': 'TT',
      'code.tencent': 'TX',
      'code.xiaohongshu': 'XHS',
      'code.douyin': 'DY',
      'code.baidu': 'BD',
      'code.bilibili': 'BZ',
      'code.kuaishou': 'KS',
      'code.zhihudaily': 'ZHRB',
    };

    const zh = {
      localeTag: 'zh-CN',
      listSeparator: '、',
      tabTitle: 'Hot Daily',
      openButton: 'Hot Daily',
      openTitle: '打开 Hot Daily',
      guideDescription: '各平台热点，点标题看长简介',
      refresh: '刷新',
      refreshing: '刷新中…',
      searchPlaceholder: '筛选标题或已加载简介…',
      searchLabel: '筛选 Hot Daily',
      clearSearch: '清空筛选',
      loading: '正在加载榜单…',
      loadFailed: '榜单加载失败',
      retry: '重试',
      empty: '暂无榜单数据，请稍后重试。',
      noResults: '没有匹配“{query}”的条目',
      updatedAt: '更新于 {time}',
      count: '{count} 条',
      unavailable: '{names}暂未更新',
      refreshed: '已刷新 {time}',
      refreshFailed: '刷新失败，显示上次数据',
      openSource: '打开原文',
      readOriginal: '查看原文',
      summaryLoading: '正在获取简介…',
      summaryEmpty: '该来源未提供简介',
      summaryFailed: '简介获取失败',
      summaryRetry: '重试',
      summaryNote: '由原文页面与搜索结果自动提取',
      footnote: '点标题看简介 · 链接在新窗口打开',
      'entry.title': '入口位置',
      'entry.description': '决定 Hot Daily 出现在哪里。三个入口打开的是同一份内容，同一时间只保留一个。',
      'entry.header': '右上角按钮',
      'entry.sidebar': '仅侧栏',
      'entry.settings': '仅设置页',
      'entry.loading': '正在读取入口设置…',
      'entry.readFailed': '未能读取当前设置，暂时使用右上角按钮。重新选择即可写回。',
      'entry.writeFailed': '刚才没有保存成功，当前仍使用原来的入口位置。请再选一次。',
      'entry.summary': '当前入口：{label}',
      'source.weibo': '微博',
      'source.zhihu': '知乎',
      'source.toutiao': '今日头条',
      'source.tencent': '腾讯新闻',
      'source.xiaohongshu': '小红书',
      'source.douyin': '抖音',
      'source.baidu': '百度',
      'source.bilibili': 'B站',
      'source.kuaishou': '快手',
      'source.zhihudaily': '知乎日报',
      'code.weibo': 'WB',
      'code.zhihu': 'ZH',
      'code.toutiao': 'TT',
      'code.tencent': 'TX',
      'code.xiaohongshu': 'XHS',
      'code.douyin': 'DY',
      'code.baidu': 'BD',
      'code.bilibili': 'BZ',
      'code.kuaishou': 'KS',
      'code.zhihudaily': 'ZHRB',
    };

    const CSS = [
      '.hi-open-button{display:inline-flex;align-items:center;justify-content:center;gap:5px;height:28px;padding:0 8px;border:0.5px solid transparent;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:1;cursor:pointer;white-space:nowrap;transition:background-color 120ms ease,color 120ms ease,border-color 120ms ease}',
      '.hi-open-button:hover{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l1)}',
      '.hi-open-button:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
      '.hi-open-button svg{flex:none;color:var(--dsw-alias-brand-primary)}',
      '.hi-open-label{line-height:1}',
      '.hi-tab-title{white-space:nowrap}',
      '.hi-panel{width:100%;max-width:980px;height:100%;min-height:0;margin:0 auto;box-sizing:border-box;overflow-y:auto;padding:16px 16px 28px;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);font-size:13px;line-height:1.5;overflow-wrap:anywhere}',
      '.hi-panel *{box-sizing:border-box}',
      '.hi-panel button,.hi-panel input,.hi-panel select{font:inherit;color:inherit}',
      '.hi-panel button{cursor:pointer}',
      '.hi-panel button:disabled{cursor:default;opacity:.55}',
      '.hi-panel :is(button,a,input,select):focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
      '.hi-header{position:sticky;top:-16px;z-index:3;margin:-16px -16px 0;padding:16px;background:var(--dsw-alias-bg-base);border-bottom:0.5px solid var(--dsw-alias-border-l1)}',
      '.hi-heading{display:flex;align-items:center;gap:9px;min-width:0}',
      '.hi-brand{display:flex;align-items:center;justify-content:center;flex:none;width:30px;height:30px;border-radius:9px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent);color:var(--dsw-alias-brand-primary)}',
      '.hi-title-group{flex:1;min-width:0}',
      '.hi-title-group h2{margin:0;font-size:15px;line-height:20px;font-weight:600}',
      '.hi-meta{margin:1px 0 0;color:var(--dsw-alias-label-secondary);font-size:11px;line-height:16px;font-variant-numeric:tabular-nums}',
      '.hi-refresh{display:inline-flex;align-items:center;justify-content:center;gap:5px;flex:none;height:28px;padding:0 9px;border:0.5px solid var(--dsw-alias-border-l1);border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:12px;white-space:nowrap;transition:background-color 120ms ease,color 120ms ease}',
      '.hi-refresh:hover:not(:disabled){background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary)}',
      '.hi-refresh[data-busy=true] svg{animation:hi-spin .8s linear infinite}',
      '.hi-search{position:relative;display:flex;align-items:center;margin-top:12px}',
      '.hi-search>svg{position:absolute;left:9px;color:var(--dsw-alias-label-secondary);pointer-events:none}',
      '.hi-search input{width:100%;height:32px;padding:0 29px 0 30px;border:0.5px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:12px;line-height:20px;outline:none;appearance:none}',
      '.hi-search input::placeholder{color:var(--dsw-alias-label-secondary);opacity:.8}',
      '.hi-search input:focus{border-color:var(--dsw-alias-brand-primary)}',
      '.hi-search input::-webkit-search-cancel-button{display:none}',
      '.hi-clear{position:absolute;right:4px;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary)}',
      '.hi-clear:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}',
      '.hi-notice{margin-top:10px;padding:7px 9px;border:0.5px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:11.5px;line-height:1.5}',
      '.hi-notice-error{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 28%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 6%,var(--dsw-alias-bg-base));color:var(--dsw-alias-state-error-primary)}',
      '.hi-body{padding-top:10px}',
      '.hi-group+.hi-group{border-top:0.5px solid var(--dsw-alias-border-l1)}',
      '.hi-group-toggle{display:flex;align-items:center;gap:6px;width:100%;min-height:34px;padding:4px 2px;border:0;background:transparent;color:var(--dsw-alias-label-primary);font-size:12.5px;font-weight:600;text-align:left}',
      '.hi-group-toggle:hover:not(:disabled){color:var(--dsw-alias-brand-primary)}',
      '.hi-group-toggle:disabled{opacity:1!important;cursor:default}',
      '.hi-group-title{flex:1;min-width:0;letter-spacing:.05em}',
      '.hi-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}',
      '.hi-count{flex:none;min-width:22px;padding:0 6px;line-height:18px;border-radius:999px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:11px;font-weight:400;font-variant-numeric:tabular-nums;text-align:center}',
      '.hi-chevron{display:inline-flex;flex:none;width:12px;height:12px;color:var(--dsw-alias-label-secondary);transition:transform 120ms ease}',
      '.hi-chevron[data-open=true]{transform:rotate(90deg)}',
      '.hi-list{list-style:none;margin:0 0 8px;padding:0}',
      '.hi-item{padding:2px 0}',
      '.hi-row{display:flex;align-items:flex-start;gap:2px;min-height:28px;padding:2px 2px 2px 0;border-radius:7px}',
      '.hi-row:hover{background:var(--dsw-alias-bg-layer-1)}',
      '.hi-rank{flex:none;width:24px;padding-top:4px;color:var(--dsw-alias-label-secondary);font-size:11px;line-height:20px;font-variant-numeric:tabular-nums;text-align:center}',
      '.hi-rank[data-top=true]{color:var(--dsw-alias-brand-primary);font-weight:600}',
      '.hi-title{flex:1;min-width:0;padding:4px 3px;border:0;border-radius:5px;background:transparent;color:var(--dsw-alias-label-primary);font-size:12.5px;line-height:20px;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.hi-title:hover{color:var(--dsw-alias-brand-primary)}',
      '.hi-item[data-open=true] .hi-title{white-space:normal;overflow:visible;text-overflow:clip}',
      '.hi-link-icon{display:inline-flex;align-items:center;justify-content:center;flex:none;width:24px;height:24px;margin-top:2px;border-radius:6px;color:var(--dsw-alias-label-secondary);text-decoration:none}',
      '.hi-link-icon:hover{color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 9%,transparent)}',
      '.hi-detail{margin:2px 28px 10px 27px;padding:7px 10px 8px;border-left:2px solid var(--dsw-alias-border-l2);border-radius:0 7px 7px 0;background:var(--dsw-alias-bg-layer-1)}',
      '.hi-summary{margin:0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.7;white-space:pre-wrap}',
      '.hi-summary-note{margin-top:8px;color:var(--dsw-alias-label-secondary);font-size:10.5px;line-height:1.5;opacity:.8}',
      '.hi-summary-state{display:inline-flex;align-items:center;flex-wrap:wrap;gap:6px;color:var(--dsw-alias-label-secondary);font-size:11.5px;line-height:1.5}',
      '.hi-summary-error{color:var(--dsw-alias-state-error-primary)}',
      '.hi-summary-retry{padding:0;border:0;background:none;color:var(--dsw-alias-brand-primary);font-size:11.5px;text-decoration:underline}',
      '.hi-read-link{display:inline-flex;align-items:center;gap:4px;margin-top:6px;color:var(--dsw-alias-brand-primary);font-size:11.5px;line-height:18px;text-decoration:none}',
      '.hi-read-link:hover{text-decoration:underline}',
      '.hi-spinner{box-sizing:border-box;flex:none;width:11px;height:11px;border:1.5px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-brand-primary);border-radius:50%;animation:hi-spin .8s linear infinite}',
      '.hi-state{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:180px;padding:24px 12px;text-align:center;color:var(--dsw-alias-label-secondary);font-size:12px}',
      '.hi-state p{margin:0;line-height:1.6}',
      '.hi-state strong{font-weight:500;color:var(--dsw-alias-label-primary)}',
      '.hi-action{display:inline-flex;align-items:center;justify-content:center;min-height:28px;padding:0 12px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:7px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:12px}',
      '.hi-action:hover{background:var(--dsw-alias-bg-layer-2)}',
      '.hi-foot{margin:12px 0 0;padding-top:10px;border-top:0.5px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);font-size:11px;line-height:1.5}',
      '.hi-nav-icon{display:inline-flex;align-items:center;justify-content:center}',
      '.hi-config-card{display:flex;align-items:center;justify-content:space-between;gap:18px 24px;flex-wrap:wrap;padding:16px 18px;border:0.5px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.5}',
      '.hi-config-card *{box-sizing:border-box}',
      '.hi-config-copy{flex:1 1 260px;min-width:0}',
      '.hi-config-title{font-size:14px;font-weight:600;line-height:1.4}',
      '.hi-config-desc{margin-top:4px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.65;overflow-wrap:anywhere}',
      '.hi-config-control{display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex:none;max-width:100%}',
      '.hi-config-select-wrap{position:relative;display:inline-flex;align-items:center}',
      '.hi-config-select{appearance:none;height:34px;min-width:132px;max-width:100%;padding:0 32px 0 12px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:9px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;line-height:1.4;cursor:pointer}',
      '.hi-config-select:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary)}',
      '.hi-config-select:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
      '.hi-config-select:disabled{opacity:.55;cursor:default}',
      '.hi-config-chevron{position:absolute;right:10px;display:inline-flex;pointer-events:none;color:var(--dsw-alias-label-secondary);transform:rotate(90deg)}',
      '.hi-config-error{max-width:280px;color:var(--dsw-alias-state-error-primary);font-size:11.5px;line-height:1.5;text-align:right}',
      '.hi-config-summary{color:var(--dsw-alias-label-secondary);font-size:12px}',
      '@keyframes hi-spin{to{transform:rotate(360deg)}}',
      '@media (prefers-reduced-motion:reduce){.hi-spinner,.hi-refresh[data-busy=true] svg{animation:none}.hi-chevron{transition:none}}',
    ].join('\n');

    function Styles() {
      return h('style', { 'data-hot-index-style': '' }, CSS);
    }

    function FlameIcon({ size = 16, className }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round',
        className, 'aria-hidden': 'true', focusable: 'false',
      }, h('path', { d: 'M12 3c.6 3.2-2.4 4.5-2.4 7.4 0 1.4 1 2.4 2.4 2.4 1.7 0 2.6-1.5 2.3-3.1 2 1.8 3.2 3.8 3.2 6A5.5 5.5 0 0 1 12 21a5.5 5.5 0 0 1-5.5-5.4C6.5 12.8 7.9 10.6 12 3Z' }));
    }

    function SearchIcon({ size = 14 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.45, strokeLinecap: 'round', 'aria-hidden': 'true', focusable: 'false',
      }, h('circle', { cx: 6.8, cy: 6.8, r: 4.2 }), h('path', { d: 'm10 10 3.2 3.2' }));
    }

    function RefreshIcon({ size = 13 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.45, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': 'true', focusable: 'false',
      }, h('path', { d: 'M13.2 7.8A5.2 5.2 0 1 1 11.62 4.35' }), h('path', { d: 'M13 2.8v3.3h-3.3' }));
    }

    function ChevronIcon({ size = 12 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': 'true', focusable: 'false',
      }, h('path', { d: 'm6 3.8 4.2 4.2L6 12.2' }));
    }

    function ExternalIcon({ size = 13 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.45, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': 'true', focusable: 'false',
      }, h('path', { d: 'M6.4 3.4H3.8a.8.8 0 0 0-.8.8v8a.8.8 0 0 0 .8.8h8a.8.8 0 0 0 .8-.8V9.6' }), h('path', { d: 'M9.3 2.8h4v4M13.2 2.8 7.6 8.4' }));
    }

    function CloseIcon({ size = 12 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.6, strokeLinecap: 'round', 'aria-hidden': 'true', focusable: 'false',
      }, h('path', { d: 'm4 4 8 8M12 4l-8 8' }));
    }

    function formatTimestamp(ms, t) {
      const date = new Date(ms || Date.now());
      try {
        return new Intl.DateTimeFormat(t('localeTag'), {
          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
        }).format(date);
      } catch (error) {
        return date.toLocaleString();
      }
    }

    function safeHref(value) {
      try {
        const url = new URL(value);
        return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
      } catch (error) {
        return null;
      }
    }

    function itemHref(item) {
      const from = Array.isArray(item.from) ? item.from : [];
      const source = from.find(name => name !== 'trending');
      const direct = source && item.direct && safeHref(item.direct[source]);
      return safeHref(item.u) || direct;
    }

    function toggleExpandedItem(previous, groupKey, url) {
      const next = new Map(previous);
      const openUrls = new Set(next.get(groupKey) || []);
      if (openUrls.has(url)) openUrls.delete(url);
      else openUrls.add(url);
      if (openUrls.size > 0) next.set(groupKey, openUrls);
      else next.delete(groupKey);
      return next;
    }

    function collapseExpandedGroup(previous, groupKey) {
      if (!previous.has(groupKey)) return previous;
      const next = new Map(previous);
      next.delete(groupKey);
      return next;
    }

    function OpenHotButton({ sessionId, t, openHot }) {
      return h(React.Fragment, null,
        h(Styles),
        h('button', {
          type: 'button',
          className: 'hi-open-button',
          title: t('openTitle'),
          'aria-label': t('openTitle'),
          onClick: () => openHot(sessionId),
        }, h(FlameIcon, { size: 15 }), h('span', { className: 'hi-open-label' }, t('openButton'))),
      );
    }

    function HotDailyNavIcon({ size }) {
      return h(FlameIcon, { size: typeof size === 'number' ? size : 16 });
    }

    function HotDailyTabTitle({ t }) {
      return h('span', { className: 'hi-tab-title' }, t('tabTitle'));
    }

    function normalizeEntryMode(value) {
      return ENTRY_IDS.includes(value) ? value : undefined;
    }

    function EntryLocationCard({ view, t, store }) {
      const [state, setState] = useState(() => store.getSnapshot());
      const [busy, setBusy] = useState(false);
      const busyRef = useRef(false);
      const options = [
        { id: 'header', labelKey: 'entry.header' },
        { id: 'sidebar', labelKey: 'entry.sidebar' },
        { id: 'settings', labelKey: 'entry.settings' },
      ];
      useEffect(() => store.subscribe(() => setState(store.getSnapshot())), [store]);
      useEffect(() => {
        if (state.readError) void store.load();
      }, [state.readError, store]);
      const current = state.mode === 'loading' || !state.mode ? DEFAULT_ENTRY : state.mode;
      const currentLabel = state.mode === 'loading' || !state.mode ? t('entry.loading') : t('entry.' + state.mode);
      if (view === 'summary') {
        return h('span', { className: 'hi-config-summary' }, t('entry.summary', { label: currentLabel }));
      }
      async function choose(next) {
        if (busyRef.current) return;
        busyRef.current = true;
        setBusy(true);
        try {
          await store.set(next);
        } catch (error) {
          // The store publishes writeError, which the card renders below.
        } finally {
          busyRef.current = false;
          setBusy(false);
        }
      }
      return h(React.Fragment, null,
        h(Styles),
        h('div', { className: 'hi-config-card' },
          h('div', { className: 'hi-config-copy' },
            h('div', { className: 'hi-config-title' }, t('entry.title')),
            h('div', { className: 'hi-config-desc' }, t('entry.description')),
          ),
          h('div', { className: 'hi-config-control' },
            h('div', { className: 'hi-config-select-wrap' },
              h('select', {
                className: 'hi-config-select',
                'aria-label': t('entry.title'),
                value: current,
                disabled: busy || state.mode === 'loading',
                onChange: event => { void choose(event.target.value); },
              }, options.map(option => h('option', { key: option.id, value: option.id }, t(option.labelKey)))),
              h('span', { className: 'hi-config-chevron', 'aria-hidden': 'true' }, h(ChevronIcon)),
            ),
            state.writeError
              ? h('div', { className: 'hi-config-error', role: 'alert' }, t('entry.writeFailed'))
              : state.readError
                ? h('div', { className: 'hi-config-error', role: 'status' }, t('entry.readFailed'))
                : null,
          ),
        ),
      );
    }

    function HotIndexPanel({ t, callRpc }) {
      const [payload, setPayload] = useState(null);
      const [phase, setPhase] = useState('loading');
      const [errorText, setErrorText] = useState('');
      const [refreshing, setRefreshing] = useState(false);
      const [query, setQuery] = useState('');
      const [openGroups, setOpenGroups] = useState(() => new Set());
      // Expansion is scoped per source so collapsing WB never affects another
      // open source, even if both lists happen to contain the same URL.
      const [expanded, setExpanded] = useState(() => new Map());
      const [summaries, setSummaries] = useState({});
      const [notice, setNotice] = useState(null);
      const initializedGroups = useRef(false);
      const searchRef = useRef(null);

      const applyPayload = useCallback((value, fromRefresh) => {
        setPayload(value);
        setPhase('ready');
        setErrorText('');
        const stale = Array.isArray(value.stale) ? value.stale : [];
        const unavailable = Array.isArray(value.unavailable) ? value.unavailable : [];
        const notUpdatedNames = SOURCES
          .filter(source => stale.includes(source.key) || unavailable.includes(source.key))
          .map(source => t(source.labelKey));
        if (value.warning) {
          setNotice({ kind: 'error', text: t('refreshFailed') });
        } else if (fromRefresh) {
          let text = t('refreshed', { time: formatTimestamp(value.fetchedAt, t) });
          if (notUpdatedNames.length > 0) {
            text += ' · ' + t('unavailable', { names: notUpdatedNames.join(t('listSeparator')) });
          }
          setNotice({ kind: 'info', text });
        } else if (notUpdatedNames.length > 0) {
          setNotice({ kind: 'info', text: t('unavailable', { names: notUpdatedNames.join(t('listSeparator')) }) });
        } else {
          setNotice(null);
        }
        if (!initializedGroups.current) {
          initializedGroups.current = true;
          const data = value.data || {};
          const first = SOURCES.find(source => Array.isArray(data[source.key]) && data[source.key].length > 0);
          if (first) setOpenGroups(new Set([first.key]));
        }
      }, [t]);

      async function loadInitial(signal) {
        setPhase('loading');
        setErrorText('');
        try {
          const result = await callRpc('hot', {}, signal);
          if (signal && signal.aborted) return;
          if (!result || !result.ok) {
            throw new Error(result && result.error && result.error.message ? result.error.message : 'request failed');
          }
          applyPayload(result.value, false);
          if (result.value && result.value.needsRefresh) void refresh();
        } catch (error) {
          if (signal && signal.aborted) return;
          setPhase('error');
          setErrorText(error && error.message ? error.message : '');
        }
      }

      useEffect(() => {
        const controller = new AbortController();
        void loadInitial(controller.signal);
        return () => controller.abort();
      }, []);

      async function refresh() {
        if (refreshing) return;
        setRefreshing(true);
        try {
          const result = await callRpc('hot', { force: true });
          if (!result || !result.ok) {
            throw new Error(result && result.error && result.error.message ? result.error.message : 'request failed');
          }
          applyPayload(result.value, true);
        } catch (error) {
          setNotice({ kind: 'error', text: t('refreshFailed') });
        } finally {
          setRefreshing(false);
        }
      }

      async function loadSummary(url) {
        setSummaries(previous => ({ ...previous, [url]: { status: 'loading', text: '' } }));
        try {
          const result = await callRpc('summary', { u: url });
          if (!result || !result.ok) {
            throw new Error(result && result.error && result.error.message ? result.error.message : 'request failed');
          }
          const text = result.value && typeof result.value.d === 'string' ? result.value.d : '';
          setSummaries(previous => ({ ...previous, [url]: { status: text ? 'done' : 'empty', text } }));
        } catch (error) {
          setSummaries(previous => ({ ...previous, [url]: { status: 'error', text: '' } }));
        }
      }

      function toggleItem(groupKey, item) {
        const url = item.u;
        setExpanded(previous => toggleExpandedItem(previous, groupKey, url));
        if (!summaries[url]) void loadSummary(url);
      }

      function toggleGroup(key) {
        const closing = openGroups.has(key);
        setOpenGroups(previous => {
          const next = new Set(previous);
          if (next.has(key)) next.delete(key);
          else next.add(key);
          return next;
        });
        // Collapse every expanded headline under a group when the group is
        // closed. Loaded summaries stay cached for when a headline is reopened.
        if (closing) {
          setExpanded(previous => collapseExpandedGroup(previous, key));
        }
      }

      function clearSearch() {
        setQuery('');
        if (searchRef.current) searchRef.current.focus();
      }

      function onPanelKeyDown(event) {
        if (event.key !== 'Escape') return;
        if (query.length > 0) {
          event.preventDefault();
          event.stopPropagation();
          setQuery('');
          return;
        }
        if (expanded.size > 0) {
          event.preventDefault();
          event.stopPropagation();
          setExpanded(new Map());
        }
      }

      function summaryView(url, summary) {
        if (!summary || summary.status === 'loading') {
          return h('span', { className: 'hi-summary-state', role: 'status' },
            h('span', { className: 'hi-spinner', 'aria-hidden': 'true' }), t('summaryLoading'));
        }
        if (summary.status === 'done') {
          return h(React.Fragment, null,
            h('p', { className: 'hi-summary' }, summary.text),
            h('div', { className: 'hi-summary-note' }, t('summaryNote')));
        }
        if (summary.status === 'empty') {
          return h('span', { className: 'hi-summary-state' },
            h('span', null, t('summaryEmpty')),
            h('button', { type: 'button', className: 'hi-summary-retry', onClick: () => { void loadSummary(url); } }, t('summaryRetry')));
        }
        return h('span', { className: 'hi-summary-state hi-summary-error', role: 'alert' },
          h('span', null, t('summaryFailed')),
          h('button', { type: 'button', className: 'hi-summary-retry', onClick: () => { void loadSummary(url); } }, t('summaryRetry')));
      }

      function itemView(groupKey, item, index) {
        const url = item.u;
        const title = typeof item.t === 'string' ? item.t : '';
        const href = itemHref(item);
        const open = Boolean(expanded.get(groupKey) && expanded.get(groupKey).has(url));
        const key = url + ':' + index;
        return h('li', { key, className: 'hi-item', 'data-open': open ? 'true' : 'false' },
          h('div', { className: 'hi-row' },
            h('span', { className: 'hi-rank', 'aria-hidden': 'true', 'data-top': index < 3 ? 'true' : 'false' }, index + 1),
            h('button', {
              type: 'button',
              className: 'hi-title',
              title,
              'aria-expanded': open,
              onClick: () => toggleItem(groupKey, item),
            }, title),
            href ? h('a', {
              className: 'hi-link-icon',
              href,
              target: '_blank',
              rel: 'noopener noreferrer',
              title: t('openSource'),
              'aria-label': t('openSource') + '：' + title,
            }, h(ExternalIcon)) : null,
          ),
          open ? h('div', { className: 'hi-detail' },
            summaryView(url, summaries[url]),
            href ? h('a', {
              className: 'hi-read-link', href, target: '_blank', rel: 'noopener noreferrer',
            }, t('readOriginal'), h(ExternalIcon, { size: 11 })) : null,
          ) : null,
        );
      }

      const data = payload && payload.data ? payload.data : {};
      const total = SOURCES.reduce((count, source) => {
        const items = data[source.key];
        return count + (Array.isArray(items) ? items.length : 0);
      }, 0);
      const normalizedQuery = query.trim().toLowerCase();
      const groups = SOURCES.map(source => {
        const items = Array.isArray(data[source.key]) ? data[source.key].filter(item => item && typeof item.u === 'string') : [];
        const shown = normalizedQuery
          ? items.filter(item => {
            const title = typeof item.t === 'string' ? item.t.toLowerCase() : '';
            const summary = summaries[item.u] && summaries[item.u].text ? summaries[item.u].text.toLowerCase() : '';
            const sourceName = t(source.labelKey).toLowerCase();
            const sourceCode = t(source.codeKey).toLowerCase();
            return title.includes(normalizedQuery) || summary.includes(normalizedQuery)
              || sourceName.includes(normalizedQuery) || sourceCode.includes(normalizedQuery);
          })
          : items;
        return { source, shown };
      }).filter(group => group.shown.length > 0);
      const metaParts = [];
      if (payload && payload.fetchedAt) metaParts.push(t('updatedAt', { time: formatTimestamp(payload.fetchedAt, t) }));
      if (payload) metaParts.push(t('count', { count: total }));
      const metaText = metaParts.length > 0 ? metaParts.join(' · ') : t('loading');

      let body;
      if (!payload && phase === 'loading') {
        body = h('div', { className: 'hi-state', role: 'status' },
          h('span', { className: 'hi-spinner', 'aria-hidden': 'true' }), h('p', null, t('loading')));
      } else if (!payload && phase === 'error') {
        body = h('div', { className: 'hi-state', role: 'alert' },
          h('strong', null, t('loadFailed')),
          errorText ? h('p', null, errorText) : null,
          h('button', { type: 'button', className: 'hi-action', onClick: () => { void loadInitial(); } }, t('retry')));
      } else if (total === 0) {
        body = h('div', { className: 'hi-state' },
          h('p', null, t('empty')),
          h('button', { type: 'button', className: 'hi-action', disabled: refreshing, onClick: () => { void refresh(); } }, t('retry')));
      } else if (groups.length === 0) {
        body = h('div', { className: 'hi-state' },
          h('p', null, t('noResults', { query: query.trim() })),
          h('button', { type: 'button', className: 'hi-action', onClick: clearSearch }, t('clearSearch')));
      } else {
        body = h('div', { className: 'hi-groups' },
          groups.map(group => {
            const source = group.source;
            const open = normalizedQuery ? true : openGroups.has(source.key);
            return h('section', { key: source.key, className: 'hi-group' },
              h('button', {
                type: 'button',
                className: 'hi-group-toggle',
                'aria-expanded': open,
                'aria-label': t(source.codeKey) + ' — ' + t(source.labelKey) + ' · ' + t('count', { count: group.shown.length }),
                disabled: Boolean(normalizedQuery),
                onClick: () => toggleGroup(source.key),
                title: t(source.labelKey),
              },
                h('span', { className: 'hi-chevron', 'data-open': open ? 'true' : 'false' }, h(ChevronIcon)),
                h('span', { className: 'hi-group-title' },
                  t(source.codeKey), h('span', { className: 'hi-sr' }, ' — ' + t(source.labelKey))),
                h('span', { className: 'hi-count' }, group.shown.length),
              ),
              open ? h('ol', { className: 'hi-list' }, group.shown.map((item, index) => itemView(source.key, item, index))) : null,
            );
          }),
          h('p', { className: 'hi-foot' }, t('footnote')),
        );
      }

      return h('div', { className: 'hi-panel', onKeyDown: onPanelKeyDown },
        h(Styles),
        h('header', { className: 'hi-header' },
          h('div', { className: 'hi-heading' },
            h('span', { className: 'hi-brand' }, h(FlameIcon, { size: 17 })),
            h('div', { className: 'hi-title-group' },
              h('h2', null, t('tabTitle')),
              h('p', { className: 'hi-meta' }, metaText),
            ),
            h('button', {
              type: 'button',
              className: 'hi-refresh',
              'data-busy': refreshing ? 'true' : 'false',
              disabled: refreshing || !payload,
              onClick: () => { void refresh(); },
            }, h(RefreshIcon), refreshing ? t('refreshing') : t('refresh')),
          ),
          h('div', { className: 'hi-search' },
            h(SearchIcon),
            h('input', {
              ref: searchRef,
              type: 'search',
              value: query,
              disabled: !payload,
              placeholder: t('searchPlaceholder'),
              'aria-label': t('searchLabel'),
              onChange: event => setQuery(event.target.value),
            }),
            query.length > 0 ? h('button', {
              type: 'button', className: 'hi-clear', title: t('clearSearch'), 'aria-label': t('clearSearch'), onClick: clearSearch,
            }, h(CloseIcon)) : null,
          ),
          notice ? h('div', {
            className: 'hi-notice' + (notice.kind === 'error' ? ' hi-notice-error' : ''),
            role: notice.kind === 'error' ? 'alert' : 'status',
          }, notice.text) : null,
        ),
        h('div', { className: 'hi-body' }, body),
      );
    }

    return {
      inject: ['slots', 'locale', 'sidebarRightTabs', 'sidebarRight', 'connection', 'layout'],
      apply(ctx) {
        const t = ctx.locale.bind(NS);
        const callRpc = (endpoint, payload, signal) => ctx.connection.rpc.call(CHANNEL, endpoint, payload, signal);

        const prefListeners = new Set();
        let pref = { mode: 'loading', readError: false, writeError: false };
        let loadingEntry;
        const store = {
          getSnapshot() { return { ...pref }; },
          subscribe(listener) {
            prefListeners.add(listener);
            return () => { prefListeners.delete(listener); };
          },
          publish(patch) {
            pref = { ...pref, ...patch };
            for (const listener of [...prefListeners]) {
              try { listener(); } catch (error) { console.warn('[hot-daily] preference listener failed:', error); }
            }
          },
          load() {
            if (loadingEntry) return loadingEntry;
            loadingEntry = (async () => {
              try {
                const result = await callRpc('entry.get', {});
                if (!result || !result.ok) {
                  throw new Error(result && result.error && result.error.message ? result.error.message : 'request failed');
                }
                const mode = normalizeEntryMode(result.value && result.value.entry) || DEFAULT_ENTRY;
                store.publish({ mode, readError: false });
                return mode;
              } catch (error) {
                store.publish({ mode: DEFAULT_ENTRY, readError: true });
                return DEFAULT_ENTRY;
              } finally {
                loadingEntry = undefined;
              }
            })();
            return loadingEntry;
          },
          async set(next) {
            const mode = normalizeEntryMode(next);
            if (!mode) throw new Error('Invalid Hot Daily entry location.');
            store.publish({ writeError: false });
            try {
              const result = await callRpc('entry.set', { entry: mode });
              if (!result || !result.ok) {
                throw new Error(result && result.error && result.error.message ? result.error.message : 'request failed');
              }
              const saved = normalizeEntryMode(result.value && result.value.entry) || mode;
              store.publish({ mode: saved, readError: false, writeError: false });
              return saved;
            } catch (error) {
              store.publish({ writeError: true });
              throw error;
            }
          },
        };

        function hideMainPanelIfActive() {
          try {
            if (ctx.layout.panelInfo.getSnapshot().activePanelId === PANEL_KEY) ctx.layout.selectPanel(null);
          } catch (error) {
            console.warn('[hot-daily] could not deselect the main panel:', error);
          }
        }

        ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'hot-daily: labels');
        ctx.effect(() => { void store.load(); }, 'hot-daily: entry preference');
        ctx.effect(() => {
          const closeOpenHotDailyTabs = () => {
            const mode = store.getSnapshot().mode;
            if (mode === 'loading' || mode === 'header') return;
            let tabs = [];
            try {
              tabs = ctx.sidebarRight.openTabs ? ctx.sidebarRight.openTabs.getSnapshot() : [];
            } catch (error) {
              console.warn('[hot-daily] could not inspect open right sidebar tabs:', error);
              return;
            }
            for (const tab of tabs) {
              if (!tab || tab.kind !== KIND) continue;
              try {
                ctx.sidebarRight.closeIn(tab.sessionId, tab.tabId);
              } catch (error) {
                console.warn('[hot-daily] could not close a Hot Daily right sidebar tab:', error);
              }
            }
          };
          const stops = [store.subscribe(closeOpenHotDailyTabs)];
          try { stops.push(ctx.sidebarRight.openTabs.subscribe(closeOpenHotDailyTabs)); } catch (error) {
            console.warn('[hot-daily] could not watch open right sidebar tabs:', error);
          }
          try { stops.push(ctx.sidebarRight.mounted.subscribe(closeOpenHotDailyTabs)); } catch (error) {
            console.warn('[hot-daily] could not watch mounted sessions:', error);
          }
          closeOpenHotDailyTabs();
          return () => {
            for (const stop of stops) {
              try { stop(); } catch (error) { /* already disposed */ }
            }
          };
        }, 'hot-daily: close inactive right sidebar tabs');

        ctx.effect(() => ctx.sidebarRightTabs.register({
          id: '@local/dsh-hot-index',
          kind: KIND,
          priority: 'extension',
          title: () => t('tabTitle'),
        }), 'hot-daily: right sidebar tab type');

        ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key: '@local/dsh-hot-index',
          locale: NS,
          inject: () => ({ callRpc }),
        }, HotIndexPanel));

        // Existing right-sidebar tabs persist their captured title in browser
        // storage. This live title slot keeps them on the current brand after
        // the plugin is renamed.
        ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab.title',
          key: '@local/dsh-hot-index',
          locale: NS,
        }, HotDailyTabTitle));

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_KEY,
          locale: NS,
          inject: () => ({ callRpc }),
        }, HotIndexPanel));

        ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
          name: 'plugins.bundle.config',
          key: '@local/dsh-hot-index',
          locale: NS,
          inject: () => ({ store }),
        }, EntryLocationCard));

        ctx.slots.inject('conversation.session.header.utilities', () => {
          let stop;
          const sync = () => {
            const visible = store.getSnapshot().mode === 'header';
            if (visible && !stop) {
              stop = ctx.slots.register({
                name: 'conversation.session.header.utilities',
                id: 'hot-index',
                order: 1,
                locale: NS,
                label: () => t('openTitle'),
                inject: () => ({
                  openHot: sessionId => ctx.sidebarRight.openTabIn(sessionId, KIND),
                }),
              }, OpenHotButton);
            } else if (!visible && stop) {
              const dispose = stop;
              stop = undefined;
              dispose();
            }
          };
          const unsubscribe = store.subscribe(sync);
          sync();
          return () => {
            unsubscribe();
            if (stop) {
              const dispose = stop;
              stop = undefined;
              dispose();
            }
          };
        });

        ctx.slots.inject('sidebar.panellist', () => {
          let stop;
          const sync = () => {
            const visible = store.getSnapshot().mode === 'sidebar';
            if (visible && !stop) {
              stop = ctx.slots.register({
                name: 'sidebar.panellist',
                id: PANEL_KEY,
                order: 15,
                label: () => t('tabTitle'),
              }, HotDailyNavIcon);
            } else if (!visible && stop) {
              const dispose = stop;
              stop = undefined;
              dispose();
              hideMainPanelIfActive();
            }
          };
          const unsubscribe = store.subscribe(sync);
          sync();
          return () => {
            unsubscribe();
            if (stop) {
              const dispose = stop;
              stop = undefined;
              dispose();
              hideMainPanelIfActive();
            }
          };
        });

        ctx.slots.inject('settings.section', () => {
          let stop;
          const sync = () => {
            const visible = store.getSnapshot().mode === 'settings';
            if (visible && !stop) {
              stop = ctx.slots.register({
                name: 'settings.section',
                id: PANEL_KEY,
                order: 50,
                label: () => t('tabTitle'),
                locale: NS,
                inject: () => ({ callRpc }),
              }, HotIndexPanel);
            } else if (!visible && stop) {
              const dispose = stop;
              stop = undefined;
              dispose();
            }
          };
          const unsubscribe = store.subscribe(sync);
          sync();
          return () => {
            unsubscribe();
            if (stop) {
              const dispose = stop;
              stop = undefined;
              dispose();
            }
          };
        });
      },
    };
  },
});
