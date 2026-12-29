import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { featureGroups } from "./content/features";
import { quote } from "./content/pricing";
import guideData from "./content/guide.json";

const output = join(process.cwd(), "dist/marketing");
const read = (file: string) => readFile(join(output, file), "utf8");
const inlineScript = /<script(?![^>]*\bsrc=)[^>]*>/i;

describe("public marketing page", () => {
  it("charges for extra stores starting at 11 and adds setup only in month one", () => {
    expect(quote(1)).toEqual(quote(10));
    expect(quote(10)).toEqual({ monthly: 4800, first: 7800 });
    expect(quote(11)).toEqual({ monthly: 4960, first: 7960 });
    expect(quote(20)).toEqual({ monthly: 6400, first: 9400 });
  });

  it("keeps contact, report and guide entry points without inline code", async () => {
    const html = await read("index.html");
    expect(html).toContain("<title>企业智脑（SMEDC）｜给每一家店，配一位 AI 店长</title>");
    expect(html).toContain(
      'property="og:title" content="企业智脑（SMEDC）｜给每一家店，配一位 AI 店长"'
    );
    // One name for the employee's assistant: 智能体, never "AI 助手".
    expect(html).not.toMatch(/AI 助手|AI 帮您|AI 先回|AI 自动回复/);
    expect(html).toContain("按需定制");
    expect(html).toContain("企业微信接入");
    expect(html).toContain('aria-label="企业智脑首页"');
    expect(html).toMatch(/<h1\s+id="hero-title"[^>]*>\s*给每一家店，/);
    // Owner language, not system jargon.
    expect(html).not.toMatch(/归集|溯源|经营推演|理论耗用|收档余量|本轮自动回复/);
    const registerLinks = html.match(
      /href="https:\/\/app\.smedatacenter\.xyz\/register"[^>]*>\s*注册/g
    );
    expect(registerLinks).toHaveLength(2);
    expect(html).toMatch(
      /<a\b[^>]*href="\/assets\/ledger-real-sample\.webp"[^>]*data-open-image="台账长什么样"/
    );
    expect(html).toContain('src="/assets/ledger-table-preview.webp"');
    expect(html).toMatch(/<option value="detail">放大查看<\/option>/);
    for (const route of ["home", "store/0", "advice/0"]) {
      expect(html).toContain(`href="/samples/weekly-report.html#/alpha/${route}"`);
    }
    expect(html).not.toContain("setup-titlebar");
    expect(html).not.toContain("setup-composer");
    expect(html).toMatch(/<dialog\b[^>]*id="image-dialog"/);
    expect(html).toContain("殷啸宇");
    expect(html).toContain('href="tel:18514577162"');
    expect(html).toContain('href="mailto:consyinxy@gmail.com?subject=');
    expect(html).toContain('href="/guides/automation-user-guide.html"');
    expect(html).toContain("定时任务怎么设");
    expect(html).not.toContain("企业智脑界面 · 模拟数据");
    expect(html).not.toContain("完全 AI 原生接入示意 · 登录由您确认");
    expect(html).not.toContain("营业报表里有收入");
    expect(html).toContain('id="report-dialog"');
    const heroReportLink = html.match(/<a\b([^>]+)>\s*打开经营驾驶舱\s*<svg/)?.[1];
    expect(heroReportLink).toContain('href="/samples/weekly-report.html"');
    expect(heroReportLink).toMatch(/\sdata-open-report(?:\s|=|$)/);
    expect(html).toContain('data-composition-id="smedc-setup"');
    expect(html).toContain('id="copy-setup-prompt"');
    expect(html).toContain('class="setup-copy-button"');
    const setupRequest = html
      .match(/<p class="setup-request-text">([\s\S]*?)<\/p>/)?.[1]
      ?.replace(/\s+/g, " ")
      .trim();
    expect(setupRequest).toBe(
      "帮我安装或更新 https://github.com/YinXiaoyu-1998/smedc-mcp-skill 的核心和配套 SKILL，并按官方说明安装、配置好。完成后告诉我下一步。"
    );
    const copyIndex = html.indexOf('id="copy-setup-prompt"');
    expect(copyIndex).toBeGreaterThan(html.indexOf('class="setup-demo-heading"'));
    expect(copyIndex).toBeLessThan(html.indexOf('class="setup-demo-footer"'));
    expect(html).toContain('class="site-header"');
    expect(html).toContain('class="site-footer"');
    expect(html).toContain("北京殷实麦家管理咨询有限责任公司");
    expect(html).not.toContain("__SETUP_DEMO__");
    expect(html).not.toContain("__REVISION__");
    expect(html).not.toMatch(/<style\b/);
    expect(html).not.toMatch(inlineScript);
    expect(html).not.toMatch(/\sstyle=/);
    expect(html).not.toContain("steam.svg");
    expect(html).toMatch(/<link rel="stylesheet" href="\/_astro\//);
  });

  it("surfaces the install request copy action on the first screen", async () => {
    const html = await read("index.html");
    const strip = html.slice(
      html.indexOf('class="wrap connections"'),
      html.indexOf('id="combined-work"')
    );
    expect(strip).toContain('id="copy-install-request"');
    expect(strip).toContain("复制安装请求");
    expect(strip).toContain("点「复制安装请求」");
    expect(strip).toContain("看安装演示");
    for (const agent of ["WorkBuddy", "TRAE", "豆包工作", "Qoder", "Codex"]) {
      expect(strip).toContain(agent);
    }
    // The agent icons are static examples; only the orange button copies.
    expect(strip).not.toContain("data-agent=");
    expect(strip).not.toContain('role="button"');
    expect(strip).toContain('role="status"');
    expect(html.indexOf('id="copy-install-request"')).toBeLessThan(html.indexOf('id="catalogue"'));
  });

  it("pairs each copy action with local feedback and a selectable fallback", async () => {
    for (const [path, expected] of [
      ["index.html", 3],
      ["guides/automation-user-guide.html", 20]
    ] as const) {
      const html = await read(path);
      const actions = [...html.matchAll(/<button\b[^>]*data-copy="([^"]+)"[^>]*>/g)];
      expect(actions).toHaveLength(expected);
      const controls = new Set<string>();
      for (const [button, source] of actions) {
        const id = button.match(/aria-controls="([^"]+)"/)?.[1];
        assert(id);
        controls.add(id);
        expect(button).toContain("hidden");
        const feedback = html.split('id="' + id + '"')[1]?.split("</div>")[0];
        expect(feedback).toContain('role="status"');
        if (path === "index.html") expect(feedback).toContain("<textarea");
        else expect(html).toContain('<pre class="prompt" id="' + source + '"');
      }
      expect(controls.size).toBe(expected);
    }
  });

  it("uses the same content-versioned square tab icon on every public page", async () => {
    const icon = await readFile(join(output, "assets/favicon.png"));
    expect([icon.readUInt32BE(16), icon.readUInt32BE(20)]).toEqual([32, 32]);
    const revision = createHash("sha256").update(icon).digest("hex").slice(0, 16);
    for (const file of [
      "index.html",
      "guides/automation-user-guide.html",
      "samples/weekly-report.html"
    ]) {
      const html = await read(file);
      const links = html.match(/<link\b[^>]*rel="icon"[^>]*>/g) ?? [];
      expect(links, file).toHaveLength(1);
      const href = links[0]?.match(/href="([^"]+)"/)?.[1];
      assert(href);
      expect(new URL(href, `https://smedatacenter.xyz/${file}`).href).toBe(
        `https://smedatacenter.xyz/assets/favicon.png?v=${revision}`
      );
    }
  });

  it("publishes crawlable sources and guide routes without requiring JavaScript", async () => {
    const home = "https://smedatacenter.xyz/";
    const guidePath = "guides/automation-user-guide.html";
    const [page, guide, robots, sitemap, index] = await Promise.all([
      read("index.html"),
      read(guidePath),
      read("robots.txt"),
      read("sitemap.xml"),
      read("llms.txt")
    ]);
    expect(robots).toContain(`Sitemap: ${home}sitemap.xml`);
    expect([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])).toEqual([
      home,
      home + guidePath
    ]);
    for (const html of [page, guide]) expect(html).toContain('rel="describedby" href="/llms.txt"');
    expect(page).toContain('itemtype="https://schema.org/FAQPage"');
    expect(index).toContain("模拟数据");
    const featureIds = [...page.matchAll(/<details class="feature-entry" id="([^"]+)"/g)];
    for (const [, id] of featureIds) expect(index).toContain(`(${home}#${id})`);
    for (const { key } of guideData.choices) {
      expect(index).toContain(`(${home}${guidePath}#route-${key})`);
      expect(guide).toContain(`href="#route-${key}"`);
      const panel = guide.match(new RegExp(`<section[^>]*id="route-${key}"[^>]*>`));
      expect(panel?.[0]).toBeDefined();
      expect(panel?.[0]).not.toMatch(/\bhidden\b/);
    }
  });

  it("connects the restaurant to four operating scenarios and the illustrated catalogue", async () => {
    const html = await read("index.html");
    const flow = html.indexOf('id="combined-work"');
    const catalogue = html.indexOf('id="features"');
    expect(flow).toBeGreaterThan(html.indexOf('id="hero-title"'));
    expect(catalogue).toBeGreaterThan(flow);
    expect(html).toContain("看它怎么管店");
    expect(html).toContain("data-play-scenes");
    expect(html).toContain('aria-label="播放场景演示"');
    for (const [index, label] of ["全店总览", "单店表现", "经营建议"].entries()) {
      expect(html).toContain('aria-controls="view-' + index + '"');
      expect(html).toContain('aria-label="打开驾驶舱 · ' + label + '"');
    }
    expect(html).toContain('src="/assets/restaurant.webp"');
    const diagram = html.slice(flow, catalogue);
    for (const key of ["sales", "stock", "review", "calendar"]) {
      expect(diagram).toContain('aria-controls="' + key + '-panel"');
      expect(diagram).toContain('id="' + key + '-panel"');
      const panel = diagram.split('id="' + key + '-panel"')[1]!.split("</article>")[0]!;
      expect(panel).toContain('aria-controls="' + key + '-sources"');
      expect(panel).toContain('id="' + key + '-sources"');
      expect(panel.match(/class="source-slip"/g)).toHaveLength(8);
      expect(panel).toContain("已核对 8 处数据");
      expect(panel).toContain('class="show-details"');
      expect(panel).toContain('class="lookup"');
      expect(panel.match(/class="pulse"/g)).toHaveLength(8);
      expect(panel).toContain('class="flow-question"');
      expect(panel).toContain('class="flow-answer"');
      expect(panel).toContain('src="/assets/logo.png"');
      expect(html.slice(0, flow)).toContain('data-scene="' + key + '"');
    }
    for (const fact of [
      "2,700 元",
      "库存盘点表",
      "供应商送货单",
      "收银系统",
      "后厨配方表",
      "用掉 48 公斤",
      "在途 8 公斤",
      "团餐另备 6 公斤",
      "合计要 33 公斤",
      "规格栏未勾选",
      "可挪 4 个工时",
      "12.5%",
      "多用 8 个工时",
      "已自动回复"
    ]) {
      expect(diagram).toContain(fact);
    }
    for (const fact of [
      'id="stores"',
      'id="first"',
      'id="monthly"',
      "¥7,800",
      "¥4,800",
      "¥3,000",
      "¥160",
      "¥300"
    ]) {
      expect(html.slice(html.indexOf('id="pricing"'))).toContain(fact);
    }
    const entries = [
      ...html.matchAll(/<details class="feature-entry" id="([\w-]+)"[^>]*>([\s\S]*?)<\/details>/g)
    ];
    const count = featureGroups.flatMap((group) => group.features).length;
    expect(new Set(entries.map((entry) => entry[1])).size).toBe(count);
    expect(html).toContain(`查看全部 ${count} 项功能`);
    for (const [, , content] of entries) {
      assert(content, "Expected feature content");
      const figures = content.match(/<figure\b/g) ?? [];
      expect(figures.length).toBeGreaterThanOrEqual(1);
      expect(figures.length).toBeLessThanOrEqual(3);
      for (const [, file] of content.matchAll(/<img\b[^>]*\bsrc="\/assets\/([a-z-]+\.webp)"/g)) {
        assert(file, "Expected a WebP filename");
        const screenshot = await readFile(join(output, "assets", file));
        expect(screenshot.subarray(8, 12).toString()).toBe("WEBP");
      }
    }
  });

  it("pairs new restaurant workflows with visible examples and working section targets", async () => {
    const page = await read("index.html");
    for (const id of [
      "profit-statements",
      "menu-analysis",
      "workforce",
      "labor-efficiency",
      "store-profiles",
      "wecom"
    ]) {
      expect(page).toContain(`class="feature-entry" id="${id}"`);
    }
    const highlights = page.slice(page.indexOf('id="features"'), page.indexOf('id="catalogue"'));
    for (const topic of [
      "实际工时",
      "每工时营收",
      "订单量",
      "乐才",
      "企业微信",
      "评价回复新稿",
      "台账"
    ]) {
      expect(highlights).toContain(topic);
    }
    for (const [, id] of page.matchAll(/href="#([\w-]+)"/g)) {
      expect(page).toContain(`id="${id}"`);
    }
    expect(page).toContain("定时发到企微群的经营周报不含人效");
    expect(page).not.toContain("最完整可靠");
    expect(highlights).toContain("毛利 1,800 元");
    for (const file of ["closing-time", "noodles", "restaurant-night"]) {
      expect(page).toContain(`/assets/${file}.webp`);
      expect((await readFile(join(output, `assets/${file}.webp`))).subarray(8, 12).toString()).toBe(
        "WEBP"
      );
    }
  });

  it("shows the store reviews with individually expandable rated replies", async () => {
    const html = await read("index.html");
    const reviews = html.slice(
      html.indexOf('id="review-panel"'),
      html.indexOf('id="calendar-panel"')
    );
    expect(reviews.match(/name="reply"/g)).toHaveLength(3);
    expect(reviews).toContain("已自动回复");
    expect(reviews.match(/class="auto-answer"/g)).toHaveLength(3);
    for (const rating of [5, 2.5, 3.5]) {
      expect(reviews).toContain(`${rating} 星`);
    }
    expect(reviews.match(/class="half"/g)).toHaveLength(2);
    expect(html).not.toMatch(/示例假设牛肉|由门店负责人审阅后决定是否发布|需要人工确认/);
  });

  it("ships the guide with every prompt and the shared header and footer", async () => {
    const guide = await read("guides/automation-user-guide.html");
    expect(guide).toContain("<title>企业智脑自动任务｜餐饮管理人员使用指南</title>");
    expect(guide).toContain('property="og:title" content="企业智脑自动任务｜餐饮管理人员使用指南"');
    expect(guide).toContain('class="site-header"');
    expect(guide).toContain('src="/assets/logo.png"');
    expect(guide).toContain('class="site-footer"');
    expect(guide).toContain("北京殷实麦家管理咨询有限责任公司");
    expect(guide).toContain('id="chooser"');
    expect(guide.match(/class="route-panel"/g)).toHaveLength(3);
    expect(guide.match(/class="prompt"/g)).toHaveLength(20);
    expect(guide).toContain("https://smedatacenter.xyz/guides/automation-user-guide.html");
    expect(guide).toContain("本指南适用于 macOS 上的 Codex 定时任务");
    expect(guide).toContain("如果每日入库设置中已有「乐才考勤」");
    expect(guide).toContain("通过乐才准备检查");
    expect(guide).toContain("读取乐才门店");
    expect(guide).toContain("登录人可以更换");
    expect(guide).toContain("门店人事权限和员工档案读取权限");
    expect(guide).toContain("未启用乐才时，美团任务照常运行");
    expect(guide).not.toContain("SME_DATA_CENTER");
    expect(guide).toContain('src="/assets/automation-guide-hero.webp"');
    expect(guide).toContain('src="/assets/automation-guide-handover.webp"');
    expect(guide).not.toMatch(/<style\b/);
    expect(guide).not.toMatch(inlineScript);
    expect(guide).not.toMatch(/\sstyle=/);
    expect(guide).toMatch(/<link rel="stylesheet" href="\/_astro\//);
  });

  it("builds Astro assets and keeps the standalone report sample", async () => {
    const assets = await readdir(join(output, "_astro"));
    expect(assets.some((file) => file.endsWith(".css"))).toBe(true);
    expect(assets.some((file) => file.endsWith(".js"))).toBe(true);
    expect(await readFile(join(output, "assets/automation-guide-hero.webp"))).toBeTruthy();
    expect(await readFile(join(output, "assets/automation-guide-handover.webp"))).toBeTruthy();
    expect(JSON.parse(await read("version.json")).revision).toMatch(/^[a-f0-9]{16}$/);
    const report = await read("samples/weekly-report.html");
    const reportMarkers = [
      "示例餐饮管理有限公司",
      "经营顾问反馈",
      "企业全景驾驶舱",
      "cockpitKpis",
      "2026-07-20",
      'rel="icon"'
    ];
    expect(reportMarkers.filter((marker) => !report.includes(marker))).toEqual([]);
    const reportFrame = (await read("index.html")).match(/<iframe\b[^>]*>/)?.[0];
    expect(reportFrame).toContain('sandbox="allow-scripts"');
    expect(reportFrame).toContain('data-src="/samples/weekly-report.html"');
    expect(reportFrame).not.toMatch(/\ssrc=/);
    const runtime = await read("samples/weekly-report.js");
    expect(runtime).toContain("smedc-report:ready");
    expect(runtime).toContain("smedc-report:close");
    expect(runtime).toContain("px-store-reset");
    expect(await read("index.html")).toContain('id="retry-report"');
  });

  it("keeps the guide content structured and complete", () => {
    const routes = guideData.routes;
    expect(routes.map((route) => route.key)).toEqual(["a", "b", "c"]);
    expect(routes.map((route) => route.steps.length)).toEqual([3, 3, 5]);
    const updateNotes = routes.find((route) => route.key === "b")?.extraDetails;
    expect(updateNotes?.map(({ text }) => text).join(" ")).toContain(
      "本机所有已安装的官方配套 Skill"
    );
    const prompts = routes.flatMap((route) => [
      ...route.steps.flatMap((step) => (step.prompt ? [step.prompt.text] : [])),
      ...route.help.sheets.map((sheet) => sheet.prompt.text)
    ]);
    expect(prompts).toHaveLength(20);
    expect(prompts.every((prompt) => prompt.trim().length > 0)).toBe(true);
    const ids = routes.flatMap((route) => [
      ...route.steps.map((step) => step.prompt.id),
      ...route.help.sheets.map((sheet) => sheet.prompt.id)
    ]);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
