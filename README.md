# 松针 Pinea

收放有度，针针有数。

松针是一款不内置 Chromium 的桌面浏览器：界面跑在系统 WebView 上，给标签立硬上限、给内存画预算线，不用的标签分三级回收；AI 助手与密码保险库直接内置，数据留在你自己手里。

- 官网：<https://pinea.zhangjh.cn>（静态站，源码即本仓库的 `index.html` 与 `assets/`）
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
- **AI 原生（BYOK）**：自带 Key 接入任意 OpenAI 兼容模型，Key 存系统钥匙串（Windows DPAPI / macOS 钥匙串），不落库、不进同步、不进日志。当前页问答（带定位引用）、总结 / 翻译 / 划词动作 / 提取本页表格并导出 CSV；页面上下文默认关闭；单标签任务代理以最小闭环运行（快照最多 120 个元素，步骤可视化、可暂停、可人工确认，提交、删除、支付类动作始终由人确认），含提示注入防护与页面内容不可信隔离。
- **密码保险库**：条目级 XChaCha20-Poly1305 加密，密钥由系统钥匙串 / DPAPI 托管 DEK，支持主密码恢复、TOTP，可从 Bitwarden / 1Password / CSV 导入。
- **WebDAV 端到端加密同步**：免费、无需注册账号，同步到自己的坚果云 / Nextcloud 等 WebDAV 目录，服务端只看到密文；不运营同步服务器。
- **内置能力替代扩展**：内置广告与追踪拦截（EasyList / EasyPrivacy / 中文列表）、Cookie 弹窗自动拒绝、下载目录可指定与风险分级、Chrome 书签与历史一次性导入、无痕工作区、应用内更新。
- **隐私默认**：通知默认拒绝，摄像头 / 麦克风 / 定位询问，拦截第三方 Cookie。
- **平台**：Windows 10 / 11 x64、macOS 11+（Apple 芯片）；Linux x64 构建用于自测。

## 暂不提供 / 已知边界

- 不支持 Chrome 扩展，需要的功能由内置模块提供（广告拦截、密码保险库、同步、导入等已内置；分屏、翻译等由内置能力逐步补齐）。
- 没有移动端；暂不提供多标签任务 / 任务模板、定时哨兵、个人记忆、数据工坊与本地 MCP Server，不设时间承诺。
- **安装包未签名**：Windows 未签名，SmartScreen 提示时点「更多信息 → 仍要运行」；macOS 未公证，首次打开请右键 App 选「打开」，或执行 `xattr -cr /Applications/Pinea.app`。应用内置更新，之后版本可在应用内直接升级。
- **冷存恢复是尽力而为**：页面重新加载后，滚动位置、前进后退栈与表单提交后的状态可能无法完全还原。
- **跨平台行为差异**：Windows 基于 Chromium 内核（WebView2），macOS 基于 Safari 内核（WKWebView），同一站点在两端的表现可能不同；温存冻结仅在 Windows 上可用。

## 官网与部署

本仓库同时是官网仓库：纯静态页，无构建步骤、无服务端、无账号与表单。

```
index.html            单页官网（内嵌 SVG 图标集）
assets/css/site.css   样式
assets/js/site.js     交互：30 标签模拟器、实测平台切换、OS 识别、网盘按钮、更新日志渲染
assets/data/release.json  最新版本更新日志（由 scripts/sync-release.mjs 从 Releases Atom 源生成）
scripts/sync-release.mjs  同步最新 Release 更新日志（读取 github.com/.../releases.atom，不走 API）
assets/img/           截图（WebP）、封面、图标
assets/video/demo.mp4 实机演示（11.6s）
images/               README 预览截图
```

本地预览：在仓库根目录执行 `python -m http.server 8788`，访问 <http://127.0.0.1:8788/>

发版后同步最新更新日志并部署（Cloudflare Pages）：

```bash
node scripts/sync-release.mjs      # 读取 https://github.com/zhangjh/pinea-site/releases.atom，写入 assets/data/release.json
wrangler pages deploy . --project-name pinea-site --branch master
```

- 官网不请求 GitHub API：`assets/data/release.json` 保存最新 Release 的版本号、日期、链接与 Release Notes（HTML），页面加载本地 JSON 渲染更新日志，并做标签白名单净化。读取失败时不展示更新日志，不使用兜底版本说明。
- 下载方式：每个平台优先展示百度网盘 / 夸克网盘按钮，链接配置在 `assets/js/site.js` 的 `NETDISK` 对象中（`baidu`、`quark`，填入后按钮自动启用并隐藏「准备中」提示）；留空时保持占位。GitHub Releases 作为备选入口。
- 自定义域名 `pinea.zhangjh.cn` 在 Cloudflare Pages 项目中添加后，按提示配置 DNS 解析即可。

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
