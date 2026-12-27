import { contact } from "../content/site";

// The animation rewrites the visible message as it types. Both buttons must
// always copy the original request, even if the timeline is paused mid-word.
const prompt =
  document.getElementById("smedc-setup")?.dataset.installPrompt ??
  document.querySelector(".setup-request-text")?.textContent?.replace(/\s+/g, " ").trim();
const sources = new Map([
  ["install", prompt],
  ["contact", `企业智脑 · ${contact.name}\n电话：${contact.phone}\n邮箱：${contact.email}`]
]);

let clearPrevious: (() => void) | undefined;
window.addEventListener("hashchange", () => clearPrevious?.());

for (const button of document.querySelectorAll<HTMLButtonElement>("button[data-copy]")) {
  const key = button.dataset.copy!;
  const source = document.getElementById(key);
  const text = sources.get(key) ?? source?.textContent;
  const feedback = document.getElementById(button.getAttribute("aria-controls")!);
  if (!text || !feedback) continue;
  const label = button.querySelector("span:last-child")!;
  const action = label.textContent;
  const status = feedback.querySelector('[role="status"]')!;
  const manual = feedback.querySelector("textarea");
  const close = feedback.querySelector("button")!;
  button.hidden = false;

  function dismiss() {
    clearPrevious?.();
    button.focus({ preventScroll: true });
  }
  close.addEventListener("click", dismiss);
  for (const element of [button, feedback]) {
    element.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !close.hidden) dismiss();
    });
  }

  button.addEventListener("click", async () => {
    if (button.hasAttribute("aria-busy")) return;
    clearPrevious?.();
    let timer: number | undefined;
    const clear = () => {
      clearTimeout(timer);
      button.removeAttribute("aria-busy");
      button.classList.remove("is-copied");
      label.textContent = action;
      status.textContent = "";
      close.hidden = true;
      if (manual) manual.hidden = true;
      clearPrevious = undefined;
    };
    clearPrevious = clear;
    button.setAttribute("aria-busy", "true");
    label.textContent = "复制中…";
    try {
      await navigator.clipboard.writeText(text);
      if (clearPrevious !== clear) return;
      button.classList.add("is-copied");
      label.textContent = "已复制";
      status.textContent = key === "contact" ? "联系方式已复制。" : "已复制，请粘贴到智能体。";
      timer = window.setTimeout(clear, 2400);
    } catch {
      if (clearPrevious !== clear) return;
      label.textContent = "重新复制";
      close.hidden = false;
      status.textContent = "无法自动复制，请手动复制下方文字。";
      if (manual) {
        manual.value = text;
        manual.hidden = false;
      }
      // Don't steal focus if the visitor continued while a clipboard request was pending.
      if (document.activeElement !== button && document.activeElement !== document.body) return;
      if (manual) {
        manual.focus({ preventScroll: true });
        manual.select();
        feedback.scrollIntoView({ block: "nearest" });
      } else if (source) {
        window.getSelection()?.selectAllChildren(source);
      }
    } finally {
      if (clearPrevious === clear) button.removeAttribute("aria-busy");
    }
  });
}

if (prompt) {
  for (const hint of document.querySelectorAll<HTMLElement>("[data-install-hint]")) {
    hint.hidden = hint.dataset.installHint === "static";
  }
}
