# AGENTS.md — Bolin Lab 交接说明

> 这是给 AI 编程助手和新会话看的项目上下文。开始修改前请先读本文件、
> `CHANGELOG.md`、`README.md`，再看一眼 `git log -5`。

## 1. 项目概览

- **项目**：Bolin Lab，个人公开学习资料站
- **线上**：<https://home.bolinlab.top/>
- **仓库**：<https://github.com/li2531719785/bolin-home>
- **部署**：Cloudflare Pages，`main` 分支自动部署
- **构建**：无。纯静态 HTML / CSS / JavaScript，输出目录为仓库根目录
- **作者**：Bolin
- **语言**：页面正文以中文为主，技术术语保留英文

站点用于记录 Android、Linux、Binder、Framework 和 Native 开发的学习笔记。
读者定位是 Android 系统开发、Framework / Native / Kernel 方向；AIDL 只作为进入 Binder 协议的入口。内容应真实、清楚，不写虚构经历或无法验证的结论。

## 2. 开始工作前

1. 读本文件。
2. 读 `CHANGELOG.md` 的最新记录。
3. 执行 `git status --short --branch`，确认工作区状态。
4. 查看相关页面和 `assets/css/site.css` / `assets/js/site.js`。
5. 不要删除根目录下任何 `google*.html` 验证文件，也不要删除 `_redirects` 中的验证规则。

## 3. 目录结构

```text
.
├── index.html                       # 首页
├── about/index.html                 # 关于
├── notes/index.html                 # 笔记库（搜索 / 标签筛选）
├── notes/binder-driver.html         # Binder 驱动数据结构交互长文（自包含）
├── notes/binder-learning-path.html  # Binder 源码阅读路线
├── notes/binder-code-1-overview.html  # 第 1 章：调用链总览
├── notes/binder-code-2-native.html    # 第 2 章：BpBinder → IPCThreadState
├── notes/binder-code-3-driver.html    # 第 3 章：binder_ioctl → binder_thread_read
├── notes/binder-code-4-server.html    # 第 4 章：executeCommand → Binder.execTransact
├── notes/binder-code-5-servicemanager.html # 第 5 章：servicemanager
├── notes/binder-code-6-java-jni.html  # 第 6 章：AIDL Stub.Proxy → BpBinder
├── notes/input-learning-path.html     # Android Input 系列总览
├── notes/input-1-kernel.html          # 第 1 篇：内核输入子系统与 evdev
├── notes/input-2-native.html          # 第 2 篇：InputReader 与 InputDispatcher
├── notes/input-3-app.html             # 第 3 篇：从 InputChannel 到 View
├── notes/boot-learning-path.html      # Android 启动流程系列总览
├── notes/boot-1-kernel.html           # 第 1 篇：从 bootloader 到内核 init
├── notes/boot-2-init.html             # 第 2 篇：Android init 的两阶段启动
├── notes/boot-3-zygote.html           # 第 3 篇：Zygote 与 system_server 的孵化
├── notes/boot-4-system-server.html    # 第 4 篇：system_server 启动与桌面出现
├── notes/tree-learning-path.html      # 数据结构入门系列总览
├── notes/tree-1-binary.html           # 第 1 篇：二叉树
├── notes/tree-2-bst.html              # 第 2 篇：BST
├── notes/tree-3-red-black.html        # 第 3 篇：红黑树
├── assets/
│   ├── css/site.css                 # 全站样式（含深色主题、代码块）
│   ├── css/tree.css                 # 树交互演示样式
│   ├── js/site.js                   # 主题、筛选、TOC、阅读进度、代码块
│   ├── js/tree-demo.js              # 二叉树 / BST / 红黑树交互演示
│   ├── vendor/prism/                # 本地 Prism 1.30.0（按需加载，含 LICENSE）
│   └── og-image.png                 # 1200×630 社交分享图
├── avatar.png                       # 站点头像 / favicon
├── 404.html
├── robots.txt
├── sitemap.xml
├── _headers                         # Cloudflare 安全 / 缓存头
├── _redirects                       # Google 验证文件的精确 200 响应
├── google85aa571083e49c47.html      # Google Search Console 验证文件
├── google85aa571083e49c47.txt       # 上面文件的重写目标
├── README.md
├── AGENTS.md                        # 本文件
└── CHANGELOG.md                     # 开发记录
```

`notes/binder-driver.html` 是 175KB 左右的自包含页面，拥有独立样式和脚本。
除非任务明确要求，不要把它拆成站点公共样式，也不要重写其内部图表逻辑。

## 4. 设计系统与代码约定

### 视觉

- 主色：浅色主题蓝 `#2d55ff`，强调橙 `#d8532e`；深色主题使用同一套变量。
- 背景：暖纸色 `#f4f1e9`；深色背景 `#0b0d10`。
- 字体：系统无衬线字体 + 等宽字体，不依赖外部字体或 CDN。
- 卡片圆角较大，线条轻，使用细网格背景和少量渐变光晕。
- 动效克制：悬浮上移、箭头位移、主题切换；不使用重型动画库。

### 主题

- `site.css` 通过 `:root` 和 `[data-theme="dark"]` 定义变量。
- 每个页面 `<head>` 里有内联脚本，在首次绘制前读取 `localStorage.bolin-theme`，
  没有记录时跟随 `prefers-color-scheme`。
- `site.js` 的 `initTheme()` 负责切换按钮、`meta theme-color` 和持久化。
- 新增页面应复制现有页面的内联主题脚本，避免首屏闪烁。

### 交互

- `site.js` 是单文件原生 JS，无框架、无构建、无 npm 依赖。
- 笔记筛选：`initNotesFilter()`，依赖 `#noteSearch`、`[data-filter]`、
  `[data-note-card]`、`#notesEmpty`、`#noteCount`。
- 文章目录 / 阅读进度：`initArticle()`，依赖 `.article-body`、`#readingProgress`、
  `#articleToc`；自动为 `h2/h3` 生成目录。
- 代码块：`initCodeBlocks()` 依赖 `.article-body pre` 上的 `data-file` / `data-title` /
  `data-lang`；自动生成代码头、语言标签和复制按钮，并按需加载
  `assets/vendor/prism/prism-bundle.js`。没有元数据的旧代码块保持原样。
- 修改 `site.css` / `site.js` 后，同步递增所有 HTML 里的 `?v=YYYYMMDD` 版本号，
  避免 Cloudflare 继续返回旧缓存。
- 内容默认可见，不要引入“滚动前隐藏全部内容”的 reveal 效果；之前已移除，
  避免整页截图、爬虫和无 JS 场景出现空白。

### 页面结构

- 所有页面共享同一套页头 / 页脚结构，使用相对路径，保证本地静态服务器和
  Cloudflare 都能访问。
- 响应式断点：`1060px`、`900px`、`640px`。
- 必须保留 `aria-label`、`aria-current`、跳转主内容的 skip link、焦点样式。

## 5. 内容约定

- 首页：`index.html`，包含个人卡片、精选笔记、学习方向、站点理念。
- 笔记库：`notes/index.html`，新增笔记时必须同步添加卡片和 `data-tags` /
  `data-search`，否则搜索和筛选找不到它。
- 笔记页：文章类页面使用 `.article-hero` + `.article-layout` + `.article-body`
  结构，自动生成 TOC 和阅读进度。
- 内容以源码阅读为主：每章只读一个入口，先贴完整函数或足够上下文，再解释它在调用链里的位置；不写概念铺垫章节。
- 源码引用写清文件 / 函数 / 行号；不要编造运行输出。需要运行证据时少量保留，不要用 `adb shell service check` 这类命令示例。
- 文档中不要写具体硬件平台、产品型号、build fingerprint、内核字符串或内部 AOSP 树名；只写 Android / 内核版本。
- 代码块必须带 `data-file` / `data-title` 和 `data-lang`；`site.js` 统一加代码头、语法高亮和复制按钮。
- 代码块可节选：与主线无关的噪声段（调试日志、进程限制检查、`#if 0` 遗留代码）用一行注释 `// ……（省略：原因）` 标记省略，省略内容在标记里说清；主线语句原样保留。若读者要看全文，按 `data-file` 路径查源码。
- 架构综述类文档可以使用现有的 `.flow-diagram` / `.seq-diagram` 组件与内联 SVG；算法教程可以使用 `assets/css/tree.css` + `assets/js/tree-demo.js` 做交互演示。`notes/binder-driver.html` 仍保留为独立的数据结构交互图，不要重写其内部逻辑。除此之外不再新增概念示意图。
- 旧第 0–4 章已删除，旧 URL 由 `_redirects` 308 到 `notes/binder-learning-path`；第 5 章旧链接同样处理；旧第 1 章 `binder-code-1-client` 308 到总览章。
- 目前正式笔记有二十一篇：
  1. `notes/binder-driver.html` — Binder 驱动数据结构图解
  2. `notes/binder-learning-path.html` — Binder 源码阅读路线（6 章目录）
  3. `notes/binder-code-1-overview.html` — 第 1 章：调用链总览（地图 + 名词速查 + 阅读约定）
  4. `notes/binder-code-2-native.html` — 第 2 章：BpBinder → IPCThreadState（BpBinder 段 + 四个函数，噪声段节选）
  5. `notes/binder-code-3-driver.html` — 第 3 章：binder_ioctl → binder_thread_read（五个函数 + 驱动数据结构）
  6. `notes/binder-code-4-server.html` — 第 4 章：executeCommand → Binder.execTransact（服务端 + BC_REPLY 回程）
  7. `notes/binder-code-5-servicemanager.html` — 第 5 章：servicemanager（main / addService / checkService）
  8. `notes/binder-code-6-java-jni.html` — 第 6 章：AIDL Stub.Proxy → BpBinder（生成代码 + JNI + Java 服务端）
  9. `notes/input-learning-path.html` — Android Input 系列总览（一条事件的旅程）
  10. `notes/input-1-kernel.html` — 第 1 篇：内核输入子系统与 evdev
  11. `notes/input-2-native.html` — 第 2 篇：InputReader 与 InputDispatcher
  12. `notes/input-3-app.html` — 第 3 篇：从 InputChannel 到 View
  13. `notes/boot-learning-path.html` — Android 启动流程系列总览
  14. `notes/boot-1-kernel.html` — 第 1 篇：从 bootloader 到内核 init
  15. `notes/boot-2-init.html` — 第 2 篇：Android init 的两阶段启动
  16. `notes/boot-3-zygote.html` — 第 3 篇：Zygote 与 system_server 的孵化
  17. `notes/boot-4-system-server.html` — 第 4 篇：system_server 启动与桌面出现
  18. `notes/tree-learning-path.html` — 数据结构入门系列总览
  19. `notes/tree-1-binary.html` — 第 1 篇：二叉树
  20. `notes/tree-2-bst.html` — 第 2 篇：BST
  21. `notes/tree-3-red-black.html` — 第 3 篇：红黑树
- 新源码章节命名：`notes/binder-code-<n>-<slug>.html`；6 章路线已全部写完。
- Input 系列命名：`notes/input-learning-path.html` 加 `notes/input-<n>-<slug>.html`；3 篇正文已完成。
- 启动系列命名：`notes/boot-learning-path.html` 加 `notes/boot-<n>-<slug>.html`；4 篇正文已完成。
- 数据结构系列命名：`notes/tree-learning-path.html` 加 `notes/tree-<n>-<slug>.html`；3 篇正文已完成。
- 旧第 1 章的 BinderProxy / JNI 正文已在第 6 章重写；BpBinder 正文并入第 2 章。
- 首页和笔记库统计数字（21 篇）必须与真实内容一致。
- 读者默认是系统开发者，不要反复做 App 对比。
- 作者信息以仓库现有内容为准：Bolin、GitHub `li2531719785`、
  `2531719785@qq.com`。不要编造公司、学历或项目经历。

## 6. SEO / 线上地址

- 线上主域名：`https://home.bolinlab.top/`
- 每页必须有一个 `<link rel="canonical">`。
- Cloudflare Pages 的 pretty URLs 会把 `*.html` 308 重定向到无扩展名地址，
  因此 **canonical / sitemap / og:url 使用无 `.html` 的最终地址**：
  - 首页：`https://home.bolinlab.top/`
  - 笔记库：`https://home.bolinlab.top/notes/`
  - 关于：`https://home.bolinlab.top/about/`
  - Binder 图解：`https://home.bolinlab.top/notes/binder-driver`
  - Binder 路线：`https://home.bolinlab.top/notes/binder-learning-path`
  - Binder 源码第 1 章：`https://home.bolinlab.top/notes/binder-code-1-overview`
  - Binder 源码第 2 章：`https://home.bolinlab.top/notes/binder-code-2-native`
  - Binder 源码第 3 章：`https://home.bolinlab.top/notes/binder-code-3-driver`
  - Binder 源码第 4 章：`https://home.bolinlab.top/notes/binder-code-4-server`
  - Binder 源码第 5 章：`https://home.bolinlab.top/notes/binder-code-5-servicemanager`
  - Binder 源码第 6 章：`https://home.bolinlab.top/notes/binder-code-6-java-jni`
  - Input 系列：`https://home.bolinlab.top/notes/input-learning-path`
  - Input 第 1 篇：`https://home.bolinlab.top/notes/input-1-kernel`
  - Input 第 2 篇：`https://home.bolinlab.top/notes/input-2-native`
  - Input 第 3 篇：`https://home.bolinlab.top/notes/input-3-app`
  - 启动系列：`https://home.bolinlab.top/notes/boot-learning-path`
  - 启动第 1 篇：`https://home.bolinlab.top/notes/boot-1-kernel`
  - 启动第 2 篇：`https://home.bolinlab.top/notes/boot-2-init`
  - 启动第 3 篇：`https://home.bolinlab.top/notes/boot-3-zygote`
  - 启动第 4 篇：`https://home.bolinlab.top/notes/boot-4-system-server`
  - 数据结构系列：`https://home.bolinlab.top/notes/tree-learning-path`
  - 数据结构第 1 篇：`https://home.bolinlab.top/notes/tree-1-binary`
  - 数据结构第 2 篇：`https://home.bolinlab.top/notes/tree-2-bst`
  - 数据结构第 3 篇：`https://home.bolinlab.top/notes/tree-3-red-black`
- 页面内部链接仍可保留 `.html`，方便 `python -m http.server` 本地预览；
  线上会 308 跳转，功能正常。
- 新增页面后必须：
  1. 加 canonical / og:url；
  2. 把最终 URL 加入 `sitemap.xml`；
  3. 如果页面从首页或笔记库可达，更新对应卡片；
  4. 重新检查标题和 description。
- 社交分享图：`https://home.bolinlab.top/assets/og-image.png`（1200×630）。
- `robots.txt` 指向 sitemap；Cloudflare 会在边缘额外注入其托管的 robots 规则。

## 7. Google Search Console

- 已用 HTML 文件方式验证 `https://home.bolinlab.top/`。
- 验证文件：`google85aa571083e49c47.html`，内容必须保持：
  `google-site-verification: google85aa571083e49c47.html`
- Cloudflare 的 pretty URLs 会把 `.html` 验证路径 308 到无扩展名地址，
  Google 验证要求精确 200，因此 `_redirects` 里有一条 200 rewrite：
  `/google85aa571083e49c47.html → /google85aa571083e49c47.txt 200`
- 不要删除验证文件或这条 rewrite。
- GSC 已于 2026-11-15 成功读取 `https://home.bolinlab.top/sitemap.xml`，
  发现 5 个页面；页面索引仍在等待 Google 处理。
- AI 无法登录用户的 GSC；涉及验证、提交、索引操作时，给用户明确步骤，
  不要声称已代为操作。

## 8. 部署

1. 本地预览：

   ```bash
   python -m http.server 8123
   ```

   打开 <http://127.0.0.1:8123/>。

2. 修改后检查：
   - 首页、笔记库、关于页、二十一篇笔记、404
   - 桌面宽度（1440）和手机宽度（390）无横向溢出
   - 控制台无 JS 错误
   - 主题切换、搜索、筛选、TOC 正常
   - 新增页面在 sitemap 中可访问
3. 提交并推送：

   ```bash
   git add -A
   git commit -m "type: short description"
   git push origin main
   ```

4. Cloudflare Pages 自动部署 `main`；部署记录在 Cloudflare 控制台。
5. 每次完成后更新 `CHANGELOG.md`；如果项目状态有变化，同步更新本文件的
   “当前状态”和“下一步”。

## 9. 当前状态（2026-12-04，Binder 6 章 + Input 3 篇 + Boot 4 篇 + Tree 3 篇完成）

- 首页 / 笔记库 / 关于 / 404 / 二十一篇笔记可访问：Binder 驱动图、源码路线第 1–6 章、Android Input 系列、Android 启动流程系列、数据结构入门系列。
- 旧第 0–4 章已删除，旧 URL 308 到源码阅读路线；第 5 章旧链接同样 308；旧第 1 章 `binder-code-1-client` 308 到总览章。
- 源码阅读路线固定 6 章：总览 → C++ 客户端 → 驱动 → 服务端 → servicemanager → Java/JNI 收尾。
- 第 1 章已写：`notes/binder-code-1-overview.html`，只做导航（调用链地图、名词速查、阅读约定）。
- 第 2 章已写：`notes/binder-code-2-native.html`，BpBinder 段加 IPCThreadState 的四个函数（噪声段节选）：`transact`、`writeTransactionData`、`talkWithDriver`、`waitForResponse`。
- 第 3 章已写：`notes/binder-code-3-driver.html`，五个函数（重度节选）+ 五个内核对象与 `binder_buffer`。
- 第 4 章已写：`notes/binder-code-4-server.html`，`executeCommand` → `BBinder::transact` / `onTransact` → `JavaBBinder::onTransact` → Java `Binder.execTransact`，并补 `sendReply` / `BC_REPLY` 回程。
- 第 5 章已写：`notes/binder-code-5-servicemanager.html`，servicemanager main（Android 15 的 Looper 版）、`ServiceManager::addService` / `checkService`、客户端 `defaultServiceManager` 与 `BpBinder(0)`。
- 第 6 章已写：`notes/binder-code-6-java-jni.html`，用真实 AIDL `ISchedulingPolicyService` 的生成代码讲 `Stub.Proxy` → `BinderProxy` → JNI → `BpBinder`，并接回 Java 服务端 `Stub.onTransact`。
- Input 系列已写：`notes/input-learning-path.html` 总览；第 1 篇 `input-1-kernel.html`（input_event / evdev）、第 2 篇 `input-2-native.html`（InputReader / InputDispatcher）、第 3 篇 `input-3-app.html`（InputChannel / ViewRootImpl / View）。
- 启动系列已写：`notes/boot-learning-path.html` 总览；第 1 篇 `boot-1-kernel.html`（kernel → init）、第 2 篇 `boot-2-init.html`（init 两阶段）、第 3 篇 `boot-3-zygote.html`（Zygote / system_server）、第 4 篇 `boot-4-system-server.html`（boot phase / Launcher / BOOT_COMPLETED）。
- 数据结构系列已写：`notes/tree-learning-path.html` 总览；第 1 篇 `tree-1-binary.html`（二叉树 / 遍历）、第 2 篇 `tree-2-bst.html`（BST / 退化）、第 3 篇 `tree-3-red-black.html`（红黑树 / 旋转 / 插入修复）。交互组件在 `assets/css/tree.css` 和 `assets/js/tree-demo.js`。
- 内核源码：`/home/libolin/v610/vendor/open_source/common-kernel-6.6`（6.6.47）。
- 首页已整理为 Hero → 四条学习路线 → 最近 4 条更新 → 关于；不再堆叠 Featured 卡和独立 Focus areas。
- 首页 / 笔记库统计为 21 篇，sitemap 24 个 URL。
- 本地 Prism 1.30.0 按需加载；CSS / JS 版本号 `?v=20261204d`。
- 工作区：Binder 6 章、Input 3 篇、Boot 4 篇、Tree 3 篇已完成；Cloudflare Pages 自动部署 `main`。
- 最近关键提交：
  - `9b93b8e` 总览章地图补返回路径、handle 词条改写
  - `c69c562` 第 1 章场景、地图、名词速查
  - `10dc659` 删除旧章节，重建源码阅读路线
  - `a40b303` 第 3 章连续叙事
  - 本次：新增第 4 章 executeCommand → Binder.execTransact（见 GitHub history）
  - 本次：新增第 5 章 servicemanager（见 GitHub history）
  - 本次：新增第 6 章 AIDL → JNI → BpBinder（见 GitHub history）
  - 本次：新增 Android Input 系列总览 + 3 篇正文（见 GitHub history）
  - 本次：新增 Android 启动流程系列总览 + 4 篇正文（见 GitHub history）
  - 本次：新增数据结构入门系列总览 + 3 篇正文 + tree-demo 交互组件（见 GitHub history）

## 10. 下一步建议

1. 内容维护：Binder 6 章、Input 3 篇、Boot 4 篇与 Tree 3 篇已完整，后续优先按真实问题修订，不再补概念章节。
2. 可选增强：给每篇长文生成独立 OG 封面、增加 RSS / Atom 订阅。
3. 继续保证：代码完整上下文 > 解释 > 运行证据；不写概念章节，不用 `service check` 示例。

## 11. 给下一个 AI 的启动提示

可以直接对新的 AI 会话说：

> 先读仓库根目录的 `AGENTS.md` 和 `CHANGELOG.md`，再用 `git log -5` 了解
> 最近改动。这个站是纯静态站点，不要引入构建工具或外部 CDN。内容必须有源码
> 锚点或真机输出，禁止编造日志；修改前先跑本地预览并检查移动端，完成后更新
> CHANGELOG，提交并推送 main。

完成后请把本次改动的摘要、涉及文件、验证结果和下一步写入 `CHANGELOG.md`。
