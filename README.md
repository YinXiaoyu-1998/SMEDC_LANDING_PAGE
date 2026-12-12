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
