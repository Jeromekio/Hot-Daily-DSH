# Hot Daily for DeepSeek Harness

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![DSH plugin](https://img.shields.io/badge/DSH-plugin-111827.svg)](https://github.com/topics/dsh-plugin)

**Hot Daily** brings trending topics into DeepSeek Harness (DSH) as one native panel with three optional entry locations: a top-right session-header button, a left-sidebar main panel, or a DSH Settings page. It includes source filters, longer on-demand summaries, and refresh.

[简体中文](#简体中文)

## Features

- **One panel, configurable entry.** Choose the top-right button (default), left sidebar, or Settings page under **Settings → Plugins → Hot Daily → Entry location**. Only one entry is shown at a time; the preference is stored on the Host in `$DSH_HOME/hot-daily/preferences.json`.
- **Clear source headings.** Groups use compact Latin codes: `WB`, `ZH`, `TT`, `TX`, `XHS`, `DY`, `BD`, `BZ`, `KS`, `ZHRB`. Full names remain available to hover and assistive technology.
- **Longer summaries.** Clicking a headline loads a summary on demand. It prefers the article page itself, falls back to multiple relevant search results, removes near-duplicate fragments, and ends at a sentence boundary (about 900 characters maximum). Some sources publish little text; a few block automated page reads.
- **Collapse with the group.** Collapsing a source also collapses every expanded headline in that source. Reopening the source shows those headlines collapsed; summaries already loaded stay cached.
- **Search and refresh.** Filter by title, loaded summary, source name, or source code. Refresh pulls current lists from multiple public providers in parallel (NewsNow, trending.cn, 60s, official site APIs, and tunbang fallback), merges and deduplicates same-platform items, and marks expired sources as not updated. Failed sources keep their last good items.
- **Local and self-contained.** The Host performs the fetch on this machine; there is no separate server or port. It exposes a local-owner-only DSH RPC channel. No credentials are needed and no third-party npm packages are installed.
- **Theme-aware UI.** The panel uses DSH theme tokens, supports light and dark themes, and opens original links in a new window with `noopener noreferrer`.

## Install

Requires DSH `0.3.0-rc.5` or newer (the manifest accepts `>=0.3.0-rc.5`) and Node 18+ in the DSH Host. This range declares accepted versions, not a guarantee of API compatibility: runtime behavior is currently verified on `0.4.0-rc.1`, and older DSH runtimes have not been re-tested.

### From GitHub (DSH CLI)

```sh
dsh plugin add github:Jeromekio/Hot-Daily-DSH
```

### From a prebuilt release tarball

```sh
dsh plugin add https://github.com/Jeromekio/Hot-Daily-DSH/releases/download/v1.1.4/hot-daily-1.1.4.tgz
```

### From the Desktop plugin manager

Add the repository or the `v1.1.4` release tarball as a plugin source, enable **Hot Daily**, then refresh or reload DSH if the existing window has not picked up the client bundle yet.

Open an existing conversation to see the default **Hot Daily** button in the session header. To switch entry locations, open **Settings → Plugins → Hot Daily** and use the **Entry location** selector.

## Data and limitations

- Listing sources: public hot-list providers (NewsNow, trending.cn, 60s), official Baidu/Bilibili/Zhihu Daily APIs, and `tunbang.com` as a fallback. Summaries also use 360 and Bing search when a page itself has too little text.
- No LLM is used for summaries. Extraction is deterministic and heuristic; a summary can be shorter or miss context depending on the source page and search results.
- `XHS` (Xiaohongshu) has no stable unauthenticated public hot-list API; it falls back to the last snapshot and is shown as not updated when its upstream expires.
- The bundled snapshot is used for an instant first paint. Cached data older than five minutes refreshes in the background when the panel opens. “Refresh” forces a fetch.
- The Host binds no new network port. The plugin only answers the local DSH owner peer.

## Development

The repository is the installable plugin package; there is no build step and no npm dependency to install.

```sh
npm run check   # syntax-checks the Host, Client and backend files
npm pack        # inspect/build the distributable tarball
```

Regenerate the bundled offline snapshot with Node 22 from the `backend/` directory:

```sh
node build.js
```

`backend/index.html` is both the offline snapshot page and the source seeded by the Host plugin on startup.

### Layout

```text
client.js                 DSH Client plugin: right sidebar, settings, entry switching, search UI
index.js                  DSH Host plugin: local RPC, cache, refresh, summary and entry preference
backend/server.js         Fetch + deterministic summary extraction
backend/build.js          Snapshot builder
backend/template.html     Original standalone snapshot template
backend/index.html        Bundled last-known-good snapshot
locale/                   Plugin Manager titles/descriptions (English and Chinese)
icon.svg                  Original plugin icon
```

## License

[MIT](LICENSE) © 2026 Jeromekio

This project is not affiliated with the upstream hot-list sites it links to. Third-party page content remains subject to its own terms and copyright.

---

## 简体中文

**Hot Daily** 把多平台热点装进 DeepSeek Harness（DSH）：一份原生面板，三种可选入口，支持来源筛选、按需加载长简介和刷新。

### 功能

- **入口位置可选**：在 **设置 → 插件 → Hot Daily → 入口位置** 中选择右上角按钮（默认）、左侧主导航或设置页。同一时间只保留一个可见入口，选择保存在 Host 的 `$DSH_HOME/hot-daily/preferences.json`。
- **分组标题用缩写**：`WB`、`ZH`、`TT`、`TX`、`XHS`、`DY`、`BD`、`BZ`、`KS`、`ZHRB`；完整平台名保留在悬停提示与无障碍名称中。
- **更长的简介**：点标题按需加载。优先抓取原文页面的描述与正文；原文不足时才合并多条相关搜索结果，并做近似去重与句末截断，上限约 900 字。简介由确定性规则提取，不使用大模型改写；来源页面信息少或被拦截时可能较短。
- **随分组一起收起**：收起某个来源（例如 `WB`）时，该来源下已展开简介的标题也会全部收起。重新展开来源时这些标题保持收起；已加载的简介仍保留缓存。
- **搜索与刷新**：可按标题、已加载的简介、来源名称或缩写筛选。刷新时并发请求多个公开热榜源（NewsNow、trending.cn、60s、官方站点接口和 tunbang 兜底），同平台去重合并；上游过期时保留上次数据并提示暂未更新。
- **本地运行**：由 DSH Host 直接联网抓取，不监听额外端口，不依赖额外 npm 包，也不需要手动启动 Node 服务。抓取来源包括 NewsNow、trending.cn、60s、百度/B站/知乎日报官方接口及 tunbang 兜底；简介不足时使用 360/必应搜索。
- **主题与安全**：界面使用 DSH 主题变量；原文链接仅接受 `http(s)`，带 `noopener noreferrer` 在新窗口打开。面板只对已认证的本机 DSH owner 提供数据。

### 安装

要求 DSH `0.3.0-rc.5` 或更高（清单接受 `>=0.3.0-rc.5`），Host 运行时 Node 18+。版本范围只声明可接受的版本，不代表 API 自动兼容：当前已在 `0.4.0-rc.1` 验证运行时行为，较旧的 DSH 版本尚未重新实测。

从 GitHub 仓库安装：

```sh
dsh plugin add github:Jeromekio/Hot-Daily-DSH
```

或者安装 `v1.1.4` 预构建发布包：

```sh
dsh plugin add https://github.com/Jeromekio/Hot-Daily-DSH/releases/download/v1.1.4/hot-daily-1.1.4.tgz
```

桌面端也可以在插件管理页添加本仓库或 `v1.1.4` 发布包作为插件来源，启用 **Hot Daily**，然后在已有会话中点击标题栏的 **Hot Daily** 按钮。

### 开发

仓库本身就是可安装的插件包，不需要 `npm install` 或构建。`npm run check` 检查语法；`npm pack` 生成可分发压缩包。重新抓取内置快照时，在 `backend/` 目录用 Node 22 执行 `node build.js`。

## License / 许可

[MIT](LICENSE) © 2026 Jeromekio。本项目与所链接的热点来源站点无关联，第三方页面内容仍受其自身条款与版权约束。
