import { featureGroups, reportSample } from "../content/features";
import { guideChoices } from "../content/guide";
import { productSummary } from "../content/site";

const home = "https://smedatacenter.xyz/";
const guide = home + "guides/automation-user-guide.html";

export function GET() {
  const sections = featureGroups.map(({ title, features }) =>
    [
      "## " + title,
      ...features.map(({ id, title, description }) => `- [${title}](${home}#${id}): ${description}`)
    ].join("\n")
  );
  const routes = guideChoices.map(
    ({ key, title, description }) => `- [${title}](${guide}#route-${key}): ${description}`
  );
  return new Response(
    [
      "# 企业智脑（SMEDC）",
      "> " + productSummary,
      ...sections,
      "## 接入与自动任务\n" +
        [
          "- [官方安装说明](https://github.com/YinXiaoyu-1998/smedc-mcp-skill): 员工智能体接入企业智脑 MCP 的安装、配置和登录说明。",
          `- [自动任务指南](${guide}): 适用于 macOS 上的 Codex 定时任务。`,
          ...routes
        ].join("\n"),
      `## 公开示例\n- [企业全景驾驶舱](${new URL(reportSample.url, home)}): ${reportSample.period}，用于演示门店经营分析。`
    ].join("\n\n") + "\n",
    { headers: { "Content-Type": "text/plain; charset=utf-8" } }
  );
}
