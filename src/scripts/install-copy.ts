const strip = document.querySelector<HTMLElement>(".connections");
const requestText = document.querySelector(".setup-request-text");
const installPrompt = (requestText?.textContent ?? "").replace(/\s+/g, " ").trim();

if (strip && installPrompt) {
  const status = strip.querySelector<HTMLElement>(".connections-status");
  const copyButton = document.getElementById("copy-install-request");
  const staticHint = strip.querySelector<HTMLElement>('[data-install-hint="static"]');
  const copyHint = strip.querySelector<HTMLElement>('[data-install-hint="copy"]');
  if (staticHint) staticHint.hidden = true;
  if (copyHint) copyHint.hidden = false;

  if (copyButton) {
    let resetTimer: number | undefined;
    copyButton.hidden = false;
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(installPrompt);
        copyButton.classList.add("is-copied");
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => copyButton.classList.remove("is-copied"), 2400);
        if (status) {
          status.textContent = "安装请求已复制，发给你常用的智能体，它会装好并带你登录企业智脑。";
        }
      } catch {
        if (status) {
          status.textContent = "暂时无法自动复制，已打开安装演示，请选中完整的安装请求手动复制。";
        }
        window.location.hash = "#integrations";
      }
    });
  }
}
