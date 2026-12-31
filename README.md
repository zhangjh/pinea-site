# 松针 Pinea

收放有度，针针有数。

松针是一款不内置 Chromium 的桌面浏览器：界面跑在系统 WebView 上，给标签立硬上限、给内存画预算线，不用的标签分三级回收；AI 助手与密码保险库直接内置，数据留在你自己手里。

- 官网：<https://pinea.zhangjh.cn>（多页静态站 + 一个只读 Pages Function 代理）
- 下载：[Releases](https://github.com/zhangjh/pinea-site/releases)
- 反馈：[Issues](https://github.com/zhangjh/pinea-site/issues)

## 界面预览

主界面：垂直侧栏标签树、起始页与地址栏。

![松针主界面](images/demo-main.png)

命令面板（`Ctrl K`）：按标签、历史查找，或直接搜索与执行命令。

![命令面板](images/demo-palette.png)

资源与预算：内存占用、标签状态与已加载标签一目了然。

<p align="center"><img src="images/demo-budget.png" alt="资源与预算面板" width="420"></p>

## 浏览器引擎

松针不自研浏览器内核，也不内置 Chromium / Electron；外壳是 Rust 自建的薄壳（`tao` + `wry` + `muda`），网页渲染直接使用操作系统提供的 WebView：

| 平台 | 渲染引擎 | 内核来源 |
|---|---|---|
| Windows 10 / 11 x64 | WebView2 | Chromium（与 Microsoft Edge 同源） |
| macOS 11+（Apple 芯片） | WKWebView | WebKit（与 Safari 同源） |
| Linux x64 | WebKitGTK | WebKit |

- 安装包只包含外壳与界面，不含浏览器内核：Windows 约 12 MB、macOS 约 6 MB；
- 内核的安全更新与编解码、DRM 等能力跟随操作系统 / Edge 推送，无需等待浏览器自身升级；
- 外壳不向网页注入任何运行时对象，站点按普通 web 应用渲染；
- Linux 为 CI 构建产物，用于编译与自测；主力支持平台为 Windows 与 macOS。各平台内核不同，同一网页的表现可能有差异，遇到兼容问题请按 Issue 注意事项注明平台。

## 主要特性

- **标签资源治理**：已加载标签有硬上限（默认 7，可调 2–24），内存预算线默认是系统内存的 25%（上限 3 GB）。隐藏 3 分钟进入温存（Windows 上挂起冻结页面），15 分钟或触达预算线后冷存（销毁页面进程，只保留标签节点、标题与滚动位置），点击随时恢复；当前标签、固定标签、播放中、会议、未提交输入、下载中、支付流程与白名单站点受 Root 保护，不会被回收。
- **预算面板**：内存占用、标签状态分布与分组估算可查，回收有评分、可解释。
- **两级标签树**：工作区 → 标签组 → 标签节点；垂直侧栏组织全部标签，收藏的标签收为一行，关闭的标签可在「最近关闭」找回，`Ctrl K` 在标签、历史与地址间直接查找。
- **AI 原生（BYOK）**：自带 Key 接入任意 OpenAI 兼容模型，Key 存系统钥匙串（Windows DPAPI / macOS 钥匙串），不落库、不进同步、不进日志。当前页问答（带定位引用）、总结 / 翻译 / 划词动作 / 提取本页表格并导出 CSV；页面上下文默认关闭。多标签任务代理：自己开 / 切 / 关标签（任务标签收进「AI 任务」分组，结束后自动冷存），起始页可直接下发任务，静默执行不抢焦点，提交、删除、支付类动作切到对应标签人工确认，任意标签可由顶部全局运行条查看 / 停止 / 允许 / 拒绝；任务可续跑，结果支持 Markdown 表格；含提示注入防护与页面内容不可信隔离。
- **密码保险库**：条目级 XChaCha20-Poly1305 加密，密钥由系统钥匙串 / DPAPI 托管 DEK，支持主密码恢复、TOTP，可从 Bitwarden / 1Password / CSV 导入。
- **WebDAV 端到端加密同步**：免费、无需注册账号，同步到自己的坚果云 / Nextcloud 等 WebDAV 目录，服务端只看到密文；不运营同步服务器。
- **内置能力替代扩展**：内置广告与追踪拦截（EasyList / EasyPrivacy / 中文列表）、Cookie 弹窗自动拒绝、下载目录可指定与风险分级、Chrome 书签与历史一次性导入、无痕工作区、应用内更新。
- **隐私默认**：通知默认拒绝，摄像头 / 麦克风 / 定位询问，拦截第三方 Cookie。
- **平台**：Windows 10 / 11 x64、macOS 11+（Apple 芯片）；Linux x64 构建用于自测。

## 暂不提供 / 已知边界

- 不支持 Chrome 扩展，需要的功能由内置模块提供（广告拦截、密码保险库、同步、导入等已内置；分屏、翻译等由内置能力逐步补齐）。
- 没有移动端；暂不提供任务模板、定时哨兵、个人记忆、数据工坊与本地 MCP Server，不设时间承诺。
- **安装包未签名**：Windows 未签名，SmartScreen 提示时点「更多信息 → 仍要运行」；macOS 未公证，首次打开请右键 App 选「打开」，或执行 `xattr -cr /Applications/Pinea.app`。应用内置更新，之后版本可在应用内直接升级。
- **冷存恢复是尽力而为**：页面重新加载后，滚动位置、前进后退栈与表单提交后的状态可能无法完全还原。
- **跨平台行为差异**：Windows 基于 Chromium 内核（WebView2），macOS 基于 Safari 内核（WKWebView），同一站点在两端的表现可能不同；温存冻结仅在 Windows 上可用。

## 官网与部署

本仓库同时是官网仓库：多页静态站（无账号、无表单、无数据库），只在 Cloudflare Pages 上附带一个只读的 Pages Function 代理，用于运行时实时读取 GitHub Releases。

页面：

| 路径 | 文件 | 内容 |
|---|---|---|
| `/` | `index.html` | 首页：定位、痛点与 GC 类比、30 标签模拟器、实测摘要、功能摘要、适合人群、FAQ 入口 |
| `/features` | `features.html` | 功能与 AI 助手：界面与功能、AI 原生、数据主权 |
| `/bench` | `bench.html` | 真机实测：Windows / macOS 双平台数据与口径说明 |
| `/faq` | `faq.html` | 常见问题（含 FAQPage 结构化数据） |
| `/download` | `download.html` | 最新版本更新日志、三平台下载、未签名安装说明 |

每个页面有独立的 `title` / `description` / `canonical` / Open Graph 与 JSON-LD；Cloudflare Pages 默认启用 clean URL（`/download` 对应 `download.html`，`download.html` 会 308 跳到 `/download`）。

```
index.html / features.html / bench.html / faq.html / download.html
assets/css/site.<hash>.css   样式（内容哈希文件名，由脚本生成）
assets/js/site.<hash>.js     交互：30 标签模拟器、实测平台切换、OS 识别、网盘按钮、实时 Release 渲染
functions/api/latest-release.js  Pages Function：代理 GitHub Releases API（GITHUB_TOKEN、边缘缓存 60 秒）
functions/_middleware.js          Pages Function 中间件：pinea-site.pages.dev 301 到 pinea.zhangjh.cn
scripts/hash-assets.mjs   给 CSS/JS 生成内容哈希文件名并同步五页引用
assets/img/           截图（WebP）、封面、图标
assets/video/demo.mp4 实机演示：预算面板与冷存恢复（11.6s）
assets/video/demo-agent.mp4 多标签任务代理实机演示（25s，本地演示站点与模型响应）
assets/img/demo-poster.webp / demo-agent-poster.webp 两个视频的封面
robots.txt / sitemap.xml / manifest.webmanifest
images/               README 预览截图
```

本地预览（支持 clean URL 与 Pages Function）：

```bash
wrangler pages dev . --port 8788
```

如遇 GitHub 限流，可在仓库根目录创建 `.dev.vars`（已 gitignore）写入 `GITHUB_TOKEN=...`。也可以直接用 `python -m http.server 8788` 预览 `index.html`，但 `/download` 等 clean URL 会 404。

部署（Cloudflare Pages）：

```bash
wrangler pages deploy . --project-name pinea-site --branch master
```

- 实时 Release 更新日志：下载页运行时请求同源 `/api/latest-release`，由 Pages Function 在服务端携带 `GITHUB_TOKEN` 请求 `https://api.github.com/repos/zhangjh/pinea-site/releases/latest`，成功响应边缘缓存 60 秒。**发版只需在 GitHub 发布 Release，不需要重新部署网站**；读取失败时不展示更新日志，也不使用兜底版本说明。
- 首次部署或更换环境时配置 token（只需一次）：`wrangler pages secret put GITHUB_TOKEN --project-name pinea-site`。
- 下载方式：每个平台优先展示百度网盘 / 夸克网盘按钮，链接配置在 `assets/js/site.js` 的 `NETDISK` 对象中（`baidu`、`quark`，填入后按钮自动启用并隐藏「准备中」提示）；留空时保持占位。GitHub Releases 作为备选入口。
- 站点统计：五个页面 body 末尾加载 51.la SDK 并 `LA.init`（`id`/`ck` 为 `LQimtWHBozlXmgXk`）。下载按钮事件由 `assets/js/site.js` 统一委托上报：`download_baidu`、`download_quark`（仅在网盘链接已配置、可实际跳转时）、`download_github`；SDK 被拦截或未加载时静默跳过。
- 自定义域名 `pinea.zhangjh.cn` 已绑定并生效；Pages 生产别名 `pinea-site.pages.dev` 由 `functions/_middleware.js` 301 到自定义域名，预览别名 `<hash>.pinea-site.pages.dev` 保留直连。站内资源一律用相对路径，canonical / OG / sitemap / JSON-LD 统一写 `https://pinea.zhangjh.cn`，不要再引用 `pages.dev`。
- 新增或改名页面时，同步更新所有页面的导航/页脚链接、`sitemap.xml` 与各页 canonical。
- 静态资源缓存：Pages 对静态资源强制 `Cache-Control: public, max-age=14400, must-revalidate`（Functions 改不动，`_headers` 也不作用于 Functions 响应），HTML 则是 `max-age=0`。因此 CSS/JS 必须用内容哈希文件名，避免部署后浏览器用旧缓存配新 HTML（首次改造时页面还短暂出现过「新 HTML 配旧 CSS」）。**改完 CSS/JS 后运行 `node scripts/hash-assets.mjs`**：按内容重命名 `assets/css/site.<hash>.css`、`assets/js/site.<hash>.js` 并同步五个页面的引用，再部署即可；脚本幂等，未改动时不会改任何文件。
- 部署目录就是仓库根：`functions/` 不会被当作静态文件公开（只作为 Functions 打包），但仓库其余文件（`README.md`、`scripts/` 等）会随静态资产公开（`.assetsignore` 对 `wrangler pages deploy` 不生效，已移除）。不要把敏感内容放进仓库。

## 提交 Issue 的注意事项

1. **先搜再提**：搜索已有 Issue 与文档，避免重复；一个 Issue 只讲一个问题。
2. **写清环境**：
   - 系统与版本（如 Windows 11 23H2 / macOS 14.5）及 CPU 架构（Apple Silicon / Intel）；
   - Pinea 版本号（安装包文件名或应用内关于信息）。
3. **给出复现步骤**：按顺序写清操作步骤、涉及的网址（可用最小可复现的示例站点），并说明是必现还是偶发。
4. **预期与实际**：分别写明你以为会发生什么、实际发生了什么；有截图或录屏最好。
5. **资源 / 标签相关问题**：附上预算面板截图（已加载标签数、各标签状态、内存占用）与当时大致开了多少个标签。
6. **站点兼容问题**：注明问题发生在 Windows 还是 macOS，两端内核不同，便于分别定位。
7. **保护隐私**：不要粘贴账号密码、Cookie、API Key、访问令牌或含个人信息的链接、截图；AI 相关报错可说明服务商与错误信息，隐去 Key。
8. **安全问题**：如涉及安全漏洞，请不要在公开 Issue 中披露可利用细节，可通过 GitHub 仓库的 Security 页面私密报告（如该渠道可用）。
9. 中英文均可，清晰、克制即可。
