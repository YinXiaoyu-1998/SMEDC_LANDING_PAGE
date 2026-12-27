# 企业智脑官网 | SMEDC Website

企业智脑（SMEDC）官网面向餐饮门店和总部团队。访客可以观看 AI 店长的四个经营场景、浏览 12 项功能、打开模拟门店的企业全景驾驶舱，按门店数试算费用。自动任务指南提供首次设置、同机更新和换机接管三条路线。

[官网首页](https://smedatacenter.xyz/) · [自动任务指南](https://smedatacenter.xyz/guides/automation-user-guide.html) · [公开驾驶舱样例](https://smedatacenter.xyz/samples/weekly-report.html)

## 本地预览

使用 Node.js 24（与 CI 一致）和 npm。在仓库根目录运行：

```bash
npm ci
npm run dev
```

开发时打开 Astro 输出的本地地址。要预览实际发布的 HTML 路径和样例，运行 `npm run build`，再运行 `npm run preview`（需要 Python 3），打开 <http://127.0.0.1:4173/>。

## 界面与交互

- **页面骨架**。首页和指南共用 [BaseLayout](src/layouts/BaseLayout.astro)、[页头](src/components/SiteHeader.astro)和[页尾](src/components/SiteFooter.astro)。新增同类内容先改下表中的数据源，让现有组件渲染。修改共用导航后，两页都要试一次菜单、页内跳转和返回。
- **操作和颜色**。链接用于跳转，按钮用于切换或打开当前页面的内容。复用 [chrome.css](src/styles/chrome.css) 的 `.cta`、`.cta.dark` 和 [Glyph](src/components/Glyph.astro)。从 [theme.css](src/styles/theme.css) 取色，主操作用 `--color-primary`，选中背景用 `--color-brand-soft`，保留键盘焦点。官网可用更大的标题和插图，功能状态、计价数字、图例与第三方标志保持各自含义。
- **样例和弹窗**。功能图复用 [FeatureImage](src/components/FeatureImage.astro) 和 [图片预览](src/components/ImageDialog.astro)。驾驶舱沿用 [Dashboard](src/components/Dashboard.astro) 和 [报告弹窗](src/components/ReportDialog.astro)。切换三个预览，核对弹窗和独立窗口打开同一视图。检查 Esc 逐层关闭、焦点回到原入口，保留沙箱与内容安全策略。
- **复制和演示**。安装请求、联系方式和指南提示词共用 [CopyFeedback](src/components/CopyFeedback.astro) 和[复制逻辑](src/scripts/copy.ts)。拒绝剪贴板权限时检查原地选择、重试和 Esc 收起。演示中途复制也应拿到全文。常规模式下检查暂停和完成，减少动态效果时检查静态阅读，切换系统深浅色时保留报告的数据色。
- **品牌更新**。按[资源说明](https://github.com/YinXiaoyu-1998/SMEDC_FRONTEND/blob/main/design/README.md)核对导出的海马与 [logo.png](public/assets/logo.png)，标签页单独使用品牌包的 `icon-32.png`，同步到 [favicon.png](public/assets/favicon.png)。构建时按图标内容更新链接版本，核对首页、指南和独立驾驶舱的标签页，再看页头与餐厅招牌。用下方两种预览分别核对线上路径与离线文件。

## 内容维护

| 修改内容           | 入口                                                                                                                                                                                          |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 首页阅读顺序与功能 | [首页组件编排](src/pages/index.astro)、[功能分组与素材](src/content/features.ts)、[经营场景](src/components/CombinedWork.astro)、[评价](src/content/story.ts)、[计价](src/content/pricing.ts) |
| 自动任务指南       | [路线与步骤](src/content/guide.json)、[指南页面](src/pages/guides/automation-user-guide.astro)                                                                                                |
| 安装演示           | [设计与实现入口](animation/DESIGN.md)                                                                                                                                                         |
| 公开驾驶舱         | [模拟报告打包脚本](scripts/package-cockpit-demo.py)将指定的模拟周报拆成符合官网内容安全策略的 HTML、CSS、JS，写入 [public/samples](public/samples)。更换时检查正文及内嵌数据均可公开。        |
| 域名、发布与回滚   | [发布手册](deploy/README.md)                                                                                                                                                                  |

运行 `npm run build` 后执行 `node scripts/local-preview.mjs`，即可双击 `dist/local/index.html` 预览。离线文件与发布目录分开生成。

### 指南插图

两张图均为 1448 × 1086 的 WebP。替换同名文件后，运行 `npm run build` 和 `npm run preview`，打开 `/guides/automation-user-guide.html`，在桌面和手机宽度核对以下两处。

| 图片                                                            | 取景与替代文字                                                                                                                                                                |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [指南首屏](public/assets/automation-guide-hero.webp)            | 主体靠右，左侧暗部供标题叠加。[guide.ts](src/content/guide.ts) 中的替代文字为「闭店后的餐馆里，经理在笔记本前核对当天的定时任务。」                                           |
| [路线 C 换机横幅](public/assets/automation-guide-handover.webp) | 页面以 2:1 居中裁切，保留两台电脑与交接动作。[RoutePanel.astro](src/components/guide/RoutePanel.astro) 中的替代文字为「旧电脑和新电脑并排，一只手把资料从旧电脑递向新电脑。」 |

换图后同步更新替代文字，使其描述实际画面。

## 提交前检查

提交前运行 `npm run format:check`、`npm run lint`、`npm run typecheck` 和 `npm test`。测试会先构建，再检查生成的页面、资源、Nginx 配置和发布脚本。生产工作流打包 `dist/marketing/`。

## English

The official SMEDC website shows restaurant and headquarters teams how to use their own agents with store data. The site includes a public sample report and a guide to setting up and moving scheduled workflows. See the [live site](https://smedatacenter.xyz/).
