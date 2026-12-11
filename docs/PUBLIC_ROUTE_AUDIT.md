# 全站模板残留与公开路由审计

专项：[Issue #11](https://github.com/0verme/overme-home/issues/11)。此报告记录修改前后的本地生产构建，以及部署**前**对 `overme.cn` 的只读基线核对。未合并、未部署。

## 基线与生产版本

- 仓库：`0verme/overme-home`。开始时工作区干净，本地 `main` 在 `ae265974`；`git fetch` 核实远端 `main` 为 `8ccc940a9eddc75853ffe08414c37fa99081db66`。专项分支从后者创建，不把落后的本地 `main` 当作基线。对照构建在独立的 detached worktree 中完成。
- 生产基线（2026-12-11 UTC）：Cloudflare 后为 Next.js。首页已加载 PR #10 引入的 `stats.overme.cn` 脚本，Netcatty 显示 `7.9k Stars`，与 `8ccc940a` 的数据一致，而此前成功的 [CI 构建](https://github.com/0verme/overme-home/actions/runs/48507035834) `39039746` 对应 `7.8k`。线上没有公开的 commit/build 标识，GitHub Deployments API 无记录，因此只能确认线上行为同时具备这些更新，**不能证明实际部署的精确 SHA**。`/sitemap.xml` 生成时间约 `2026-12-11T05:52:34Z`。
- 实测生产 `/blocks/marketing`、`/preview/team-01`、`/components/middle-truncation`、`/r/team-01.json` 均为 200；隐藏的 `/doc.md/middle-truncation`、`/registry/rss`、`/game`、`/timeline` 也为 200，`/wall-of-love` 返回 308。生产 Sitemap 共 78 条，其中 60 条指向 Components 或 Blocks；随机不存在的路径返回 404。上线前不以 localhost 的结果替代线上结果。

## 路由清单与计数

- [完整逐 URL 清单（TSV）](./public-route-inventory.tsv)：541 个具体 URL 的 `RETAIN`、`REMOVE`、`REVIEW` 决策、类型及前后 HTTP GET 状态，均来自本地运行的 standalone 构建，未跟随跳转。保留 115 个，待人工确认并暂留 3 个；移除 423 个（原为 305 个 200、118 个 308），清理后全部直接返回 404。
- [持续维护的公开路由白名单](../src/config/public-routes.json)：全部保留/待确认的 App 路由模式、固定页面和端点、公开资源、重写和迁移跳转。动态实例来自中英文 MDX 或既有标签字典；`/og/*` 的查询参数不会生成额外路径。报告日期另核对无 `src/pages`、`/api/**`、middleware/proxy、catch-all、Next `headers` 路由或部署配置文件额外暴露模板入口。

| 计数口径                                                 | 清理前 | 清理后 |
| -------------------------------------------------------- | -----: | -----: |
| App Router 路由模式（页面和处理器，包括 metadata 文件）  |     54 |     34 |
| HTML 页面路径（含静态生成的文章、组件及预览等）          |    162 |     20 |
| 预渲染实例（HTML 和静态处理器合计）                      |    241 |     51 |
| `public/` 实际可访问文件（基线生成后）                   |     75 |      3 |
| 已枚举的具体 URL（包含兼容跳转、重写及 `public/`，去重） |    541 |    118 |
| Sitemap 主 URL（`<loc>`，不重复计算 hreflang）           |     78 |     18 |

计数用 App 路由表、动态路由表、预渲染清单、重写/跳转和 `public/` 目录交叉校验；`Accept: text/markdown` 表示同一个 URL 的另一种响应，不另计。已移除的泛型 `.mdx` 跳转仅展开已发布/已知历史 slug，不枚举任意拼写。框架保留路径不计入内容白名单：实测 `/_not-found` 为 404，`/_global-error` 为 Next 内部错误入口（直接访问 500），`/_next/static/**`、RSC 及 `/_next/image` 是运行资源，不是站点内容路由。图片优化仍可服务本人头像；去掉了模板所需外部图片域名。

### RETAIN：个人内容与兼容入口

- 页面：`/`、`/en`、`/blog`、`/en/blog`、`/tokens`、`/en/tokens`。两种语言各六篇文章：`ai-only-interprets-ledger-actions`、`building-lineage-viewer`、`courage-of-youth`、`data-warehouse-dilemma`、`hello-world`、`professional-loneliness`。
- 发布：`/blog/rss`、`/en/blog/rss` 与 `/rss`；`/sitemap.xml`、`/robots.txt`、`/llms.txt`、`/en/llms.txt` 和 `/llms-full.txt` 兼容跳转。`/index.md`、`/en/index.md`、双语 `/about.md`、`/projects.md`、`/blog.md`；中文版 `/education.md`、`/experience.md`、`/recognition.md` 及三个履历文档旧别名。保留每篇文章的 `.md` 入口、Markdown 协商及对应 `/blog-content/{zh,en}/[slug]`，原有 `/blog/[slug].mdx` 只对真正发布的中文文章提供 Markdown（由 308 转为 200，未知 slug 直接 404）。
- 兼容：个人旧博客的 `/about`、`/posts`、`/archives`、`/search`、`/tags`、`/rss.xml`、旧文章和已知标签（含 Unicode 与查询参数），均保留相应双语迁移行为。确切路径见白名单和逐 URL 清单，不继续跳转到继承的模板教程。
- 配套：`/og/simple` 为实际使用的分享图生成器；`/vcard` 现有 0verme 联系名片；`/apple-icon.png`、`/icon.svg`、`/manifest.webmanifest`；`public/0verme-avatar.png` 与《青春的勇气》两张文章图片。个人文章正文、项目、履历和现有社交资料无删改。

### REMOVE：确认无个人内容的旧功能

| 已退役的入口                                                                                                                               | 判断依据                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `/blocks`、`/blocks/[category]`、`/blocks/[category]/[name]`、`/blocks/rss`、`/blocks.md`；旧 `/blocks/content/**` 跳转                    | 原模板的分类、营销/应用示例和团队头像、沿用的数据；没有个人项目。                                                    |
| `/preview/[name]`                                                                                                                          | 仅渲染上游 Blocks、示例、主题预览，页面未进入个人导航也可直接访问。                                                  |
| `/components`、`/components/[slug]`、`/components/showcase`、`/components/rss`、`/components.md`、`/components/:slug.md`、`/doc.md/[slug]` | 42 篇原模板组件文档、安装命令、示例和展示。活跃的内部组件不依赖公开文档。                                            |
| `/r/*.json`、`/registry/rss`                                                                                                               | shadcn 导出、样式和安装服务，包含继承示例、原作者或外部引用；删除实际文件和构建器。                                  |
| `/game`                                                                                                                                    | 上游 Daikanoid 彩蛋，外链字体、音频及图像；原工具布局的 404 不再内嵌游戏，沿用已有的简洁 404 样式。                  |
| `/bookmarks`、`/bookmarks.md`、`/craft`、`/craft.md`、`/timeline`、`/sponsors`、`/testimonials`、`/wall-of-love`                           | Phase 0 清空后从未填入本人内容的模板占位；仅有模板说明/快捷键，不属于当前个人站。个人 GitHub Sponsors 仓库配置不改。 |
| `/blog` 下历史组件 slug、旧组件 `.mdx` 跳转、两篇继承教程跳转                                                                              | 旧模板共用 MDX 池和外站跳转的遗留，不是个人文章。                                                                    |
| `/profile-placeholder-dark.svg`、`/profile-placeholder-light.svg`                                                                          | 已被真人头像替代且无引用的占位资源。                                                                                 |

### REVIEW：暂留并需确认

| 路由或配置                       | 待确认                                                                                                                                    |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `/insights` 和可选 OpenPanel/GTM | 站内仍有 `g i` 快捷键；生产暂显示 `No insights available`，已使用 Umami，不足以确认有无保留统计兼容的需求。是否保留该页面及两项可选集成？ |
| `/og`                            | 个人化后的深链接预览页（不是文章分享图处理器）；源码无站内入口，确认是否有外部用途。                                                      |
| `/og/domain`                     | 域名挂牌/建设中分享图接口；可能供站外使用，保留查询参数和响应格式，已去掉原模板商标图形，换成本站现有几何标记。确认是否有站外调用。       |

## 源码、搜索和元数据

- [逐文件删除清单（501 个）](./template-files-removed.txt)。其中包括公开 Registry、组件/Blocks/Preview 路由及数据、42 篇模板 MDX、展示和 iframe/theme 专用代码、原作者标识与模板素材、Carbon Ads、文档反馈、Puppeteer 截图、R2 媒体同步、旧 capture/build 命令、测试和配置。`public/r` 的 70 个 JSON 全部停止分发，运行包不再打包。还移除了 2 张占位 SVG 和 3 个未用旧字体。
- 原 Registry 下仍使用的 17 个文件迁到 `src/components/ui/`、`src/hooks/sound/` 或 `src/lib/{haptic,sound}/`，包括代码截断、复制、动效及贡献图等。`LICENSE`、`TRADEMARK.md`、fork 和适用组件署名保留；GitHub 自动刷新开源统计保留。不变更主页/博客视觉样式或路由架构。
- 移除 20 项直接依赖/开发依赖，没有新增直接依赖：`@c15t/nextjs`、`@date-fns/tz`、`@hookform/resolvers`、`@ncdai/react-swipe-actions`、`@ncdai/react-wheel-picker`、`@number-flow/react`、`@tabler/icons-react`、`dialkit`、`fumadocs-typescript`、`hast-util-to-jsx-runtime`、`p5`、`react-fast-marquee`、`react-hook-form`、`react-medium-image-zoom`、`react-resizable-panels`、`react-use`、`@types/p5`、`puppeteer`、`rimraf`、`strip-indent`。锁文件同步裁剪；shadcn 样式依赖保留。
- 清掉旧 Command Palette 的 Components、Blocks、Bookmarks 索引和废弃快捷键。双语主页的搜索只读取对应语言的个人文章和项目；保留的工具页搜索仅索引既有中文博客。博客列表的标签、年份、关键词筛选沿用。Sitemap 和双语 LLM 索引不再发布模板链接，去除 Registry/Blocks RSS、文档 Markdown 和对应重写；保留个人博客 RSS 与 Markdown、canonical/hreflang、Open Graph 和 Person/BlogPosting JSON-LD。robots 仍指向本站 Sitemap，没有用 robots 或导航隐藏来替代 404。

## 本地构建和回归

- Node `22.23.5`、本机 pnpm `11.25.0`、Next `16.3.5`。冻结锁文件安装、`BUILD_STANDALONE=1 pnpm build`、`pnpm check-types`、`pnpm test:run`（16 文件、116 测试）、`pnpm lint`（0 错误，2 个已有 Tailwind 提示）通过。历史迁移计划存在格式欠账，CI 的全仓格式检查仍非阻断。
- `pnpm check:routes build` 逐项比对 App/服务端编译清单和 SSG 路径、检查跳转/重写、`public/` 文件以及废弃目录。既有 CI 在实际 standalone 包上执行 165 项 HTTP 检查（含真实 404、合法页面、Markdown/RSS、Sitemap 与旧迁移行为），无新依赖或浏览器测试。另对照两个运行包逐路径验证了 TSV 中的全部 541 项。
- 磁盘实测为同一台 macOS arm64 环境上的同口径 standalone 打包（`.next/standalone` + `.next/static` + `public` + `src`，不含构建缓存；以下不是 Linux CI 产物预测）。

| 产物                              |     清理前 |    清理后 |               减少 |
| --------------------------------- | ---------: | --------: | -----------------: |
| Standalone 发布目录（按文件字节） | 269.30 MiB | 77.67 MiB | 191.63 MiB / 71.2% |
| 同口径 `tar.gz`                   |  50.78 MiB | 25.08 MiB |  25.70 MiB / 50.6% |
| 发布包内 `.next/server`           | 174.39 MiB | 11.13 MiB | 163.26 MiB / 93.6% |
| 发布包内 `.next/static`           |   6.00 MiB |  2.26 MiB |   3.74 MiB / 62.3% |

## 合并部署后的验收清单

1. 记录实际部署的 `main` commit、产物校验和、部署时间与 CDN 状态；必要时失效 Cloudflare/反代和旧静态文件缓存，尤其 `/r/**`，不要使用覆盖式部署遗留已删文件。
2. 运行 `pnpm check:routes http https://overme.cn`，再按 [TSV](./public-route-inventory.tsv) 对全部 `REMOVE` 逐项做无跳转 GET。预期直接 404，没有指向首页的 Location、软 404 或仍返回旧 Registry 的缓存。带尾斜线的拼写可以先走 Next 标准无尾斜线规范化，最终必须 404。
3. 复验双语首页、文章、项目、AI 足迹、头像、媒体、名片、旧博客路径和 Unicode 标签兼容；检查 `/og/simple` 图片、canonical/hreflang、JSON-LD，确认 `/insights`、`/og` 和 `/og/domain` 与人工结论一致。
4. 网站和博客内搜索（含 `Ctrl/Cmd+K`）不应出现 Team 01、Block、组件安装页等模板项；复查 18 条 Sitemap、robots、双语 RSS、llms 和 Markdown 内容。如搜索引擎仍显示旧结果，核对实际 404 后提交新 Sitemap 并等待重新抓取。
5. 本次不合并 PR、不部署或刷新生产 CDN。用户确认部署后再做生产全量复验。
