#!/usr/bin/env python3
"""Package the synthetic standalone cockpit under the landing site's strict CSP.

Usage: python3 scripts/package-cockpit-demo.py /path/to/企业全景驾驶舱-演示.html
Format generated assets: npx prettier --write public/samples/weekly-report.{css,js}
"""

import argparse
import json
import re
from pathlib import Path

SAMPLE = Path(__file__).resolve().parents[1] / "public" / "samples"
STYLE_TAG = re.compile(r"<style>(.*?)</style>", re.DOTALL)
SCRIPT_TAG = re.compile(r"<script([^>]*)>(.*?)</script>", re.DOTALL)
STYLE_ATTR = re.compile(r'\sstyle="([^"\n]*)"')
SMEDC_LOGO = "../assets/logo.png"

RUNTIME = r'''
// CSP-compatible chart decorations. All dynamic dimensions are rendered from numeric facts.
function reportSwatch(color, className = "swatch") {
  return `<svg class="${className}" viewBox="0 0 10 10" aria-hidden="true" focusable="false"><rect width="10" height="10" rx="2" fill="${color}"/></svg>`;
}

function applyReportDimensions(root) {
  for (const [selector, key, property] of [
    ["[data-demo-columns]", "demoColumns", "--dash-columns"],
    ["[data-demo-span]", "demoSpan", "--dash-span"],
  ]) {
    for (const node of root.querySelectorAll(selector)) {
      const value = Number(node.dataset[key]);
      if (Number.isFinite(value)) node.style.setProperty(property, value);
    }
  }
  for (const node of root.querySelectorAll("[data-demo-bar]")) {
    const values = node.dataset.demoBar.split("|").map(Number);
    if (values.length === 3 && values.every(Number.isFinite)) {
      ["--bar-left", "--bar-width", "--bar-zero"].forEach((property, index) => {
        node.style.setProperty(property, `${values[index]}%`);
      });
    }
  }
}
'''


def ensure_synthetic(html: str) -> None:
    data = re.search(r'<script type="application/json" id="report-data">(.*?)</script>', html, re.DOTALL)
    if data is None:
        raise ValueError("standalone cockpit report data is missing")
    payload = json.loads(data.group(1))
    if (payload["meta"]["organization_name"] != "示例餐饮管理有限公司"
            or payload["meta"]["report_type"] != "weekly"
            or any(not row["门店名称"].startswith("示例") for row in payload["comparison"])):
        raise ValueError("only the weekly synthetic demo fixture may be packaged for the public site")


def adapt_runtime(source: str) -> str:
    swatch = re.compile(r'<(i|span)(?: class="(\w+)")? style="background:\${([^}]+)}"></\1>')
    source = swatch.sub(lambda match: '${reportSwatch(' + match[3] + ', "' + (match[2] or "demo-swatch") + '")}', source)
    source = source.replace("style:'cursor:crosshair;touch-action:pan-y'", "cursor:'crosshair', 'data-demo-pan-y': ''")
    source = re.sub(r"style:'cursor:([\w-]+)'", r"cursor:'\1'", source)
    source = source.replace('style="--dash-columns:${STRUCTURE.dashboard.desktopColumns}"',
                            'data-demo-columns="${STRUCTURE.dashboard.desktopColumns}"')
    source = source.replace('style="--dash-span:${config.span}"', 'data-demo-span="${config.span}"')
    source = source.replace('style="--bar-left:${start}%;--bar-width:${width}%;--bar-zero:${-minimum / total * 100}%"',
                            'data-demo-bar="${start}|${width}|${-minimum / total * 100}"')
    mount = "    document.body.classList.add('px-has-sidebar');"
    source = source.replace(mount, "    applyReportDimensions(app);\n" + mount)
    source = source.replace('<form method="dialog"><button type="submit" autofocus>关闭</button></form>',
                            '<button type="button" autofocus>关闭</button>')
    source = source.replace("    dialog.addEventListener('close',", "    dialog.querySelector('button').onclick = () => dialog.close();\n"
                            "    dialog.addEventListener('close',")
    focus = "(backLink || app.querySelector('h1'))?.focus({ preventScroll: true });"
    if source.count(focus) != 1:
        raise ValueError("the standalone runtime changed its focus handling")
    # The parent keeps focus on Close during the initial frame load. Later,
    # browser Back may arrive after transient user activation has expired.
    source = source.replace(focus, "if (window === window.top || document.hasFocus()) " + focus)
    # Handle Escape before the mobile Tab loop. An embedded dialog closes first.
    escape = "if (!mobileNavOpen) return;\n    if (event.key === 'Escape') setMobileNav(false, true);"
    if source.count(escape) != 1:
        raise ValueError("the standalone runtime changed its Escape handling")
    source = source.replace(escape, """if (event.key === 'Escape') {
      if (event.defaultPrevented || document.querySelector('dialog[open]')) return;
      if (mobileNavOpen) {
        event.preventDefault();
        setMobileNav(false, true);
      } else if (window.parent !== window) {
        event.preventDefault();
        window.parent.postMessage({type: 'smedc-report:close'}, '*');
      }
    }
    if (!mobileNavOpen) return;""")
    if len(re.findall(r"applyReportDimensions\(app\)", source)) != 1:
        raise ValueError("the standalone runtime changed its shell mounting point")
    if re.search(r"(?<![\w-])style\s*[:=]\s*[\x27\x60]|<form\b", source):
        raise ValueError("untranslated CSS or form markup remains in the sample runtime")
    return source


def package(source: Path) -> None:
    html = source.read_text(encoding="utf-8")
    ensure_synthetic(html)
    styles = STYLE_TAG.findall(html)
    if not styles:
        raise ValueError("standalone CSS is missing")
    html = STYLE_TAG.sub("", html)
    scripts = [body for attrs, body in SCRIPT_TAG.findall(html) if not attrs.strip()]
    if len(scripts) != 2:
        raise ValueError("expected exactly two standalone runtime scripts")
    html = SCRIPT_TAG.sub(lambda match: match.group() if match[1].strip() else "", html)
    html, logo_count = re.subn(r'("brandImage":\s*")data:image/png;base64,[A-Za-z0-9+/=]+(")',
                              rf"\g<1>{SMEDC_LOGO}\2", html)
    if logo_count != 1:
        raise ValueError("expected one inline brand logo")
    html = html.replace("</head>", '  <link rel="icon" type="image/png" sizes="32x32" href="../assets/favicon.png">\n'
                        '  <link rel="stylesheet" href="weekly-report.css">\n'
                        '  <script defer src="weekly-report.js"></script>\n</head>', 1)

    values = {}

    def static_style(match: re.Match) -> str:
        value = match[1]
        if "${" in value or not re.fullmatch(r"[a-z0-9# :;.,%-]+", value):
            raise ValueError(f"untranslated style attribute in standalone sample: {value}")
        css_key = values.setdefault(value, f"v{len(values) + 1}")
        return f' data-demo-static="{css_key}"'

    html = STYLE_ATTR.sub(static_style, html)
    html = "\n".join(line.rstrip(" \t\r") for line in html.split("\n")).rstrip("\n") + "\n"
    runtime = STYLE_ATTR.sub(static_style, adapt_runtime("\n".join(scripts)))
    if re.search(r"(?<![\w-])style\s*[:=]|\.setAttribute\(\s*[\x27\x22]style[\x27\x22]", runtime):
        raise ValueError("untranslated CSS remains in the sample runtime")
    styles.extend(
        f'[data-demo-static="{key}"] {{'
        + " ".join(f"{part.strip()} !important;" for part in value.split(";") if part.strip())
        + " }"
        for value, key in values.items()
    )
    styles.append('.dash-legend .demo-swatch { display: block; width: 8px; height: 8px; }')
    styles.append('.rule-title .dot { display: inline-block; width: 10px; height: 10px; }')
    styles.append('[data-demo-pan-y] { touch-action: pan-y; }')
    banner = "/* eslint-disable -- Generated from the strict-CSP synthetic standalone cockpit. */"
    (SAMPLE / "weekly-report.html").write_text(html, encoding="utf-8")
    (SAMPLE / "weekly-report.css").write_text("\n".join(styles), encoding="utf-8")
    runtime += '\nif (window.parent !== window) window.parent.postMessage({ type: "smedc-report:ready" }, "*");'
    (SAMPLE / "weekly-report.js").write_text(f"{banner}\n{RUNTIME}\n{runtime.strip()}\n", encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    package(parser.parse_args().source)
