const strip = document.querySelector<HTMLElement>(".connections");
const requestText = document.querySelector(".setup-request-text");
const installPrompt = (requestText?.textContent ?? "").replace(/\s+/g, " ").trim();

if (strip && installPrompt) {
  const status = strip.querySelector<HTMLElement>(".connections-status");
  const copyButton = document.getElementById("copy-install-request");
  const chips = [...strip.querySelectorAll<HTMLAnchorElement>(".agent-chip")];
  const staticHint = strip.querySelector<HTMLElement>('[data-install-hint="static"]');
  const copyHint = strip.querySelector<HTMLElement>('[data-install-hint="copy"]');
  if (staticHint) staticHint.hidden = true;
  if (copyHint) copyHint.hidden = false;

  let resetTimer: number | undefined;
  const announce = (message: string) => {
    if (status) status.textContent = message;
  };
  const markCopied = (chip?: HTMLAnchorElement) => {
    window.clearTimeout(resetTimer);
    chips.forEach((item) => item.classList.remove("is-copied"));
    chip?.classList.add("is-copied");
    copyButton?.classList.add("is-copied");
    resetTimer = window.setTimeout(() => {
      chips.forEach((item) => item.classList.remove("is-copied"));
      copyButton?.classList.remove("is-copied");
    }, 2400);
  };

  const copy = async (chip?: HTMLAnchorElement) => {
    const agent = chip?.dataset.agent;
    try {
      await navigator.clipboard.writeText(installPrompt);
      markCopied(chip);
      announce(
        agent
          ? `安装请求已复制，发给 ${agent}，它会装好并带你登录企业智脑。`
          : "安装请求已复制，发给你常用的智能体，它会装好并带你登录企业智脑。"
      );
    } catch {
      announce("暂时无法自动复制，已打开安装演示，请选中完整的安装请求手动复制。");
      window.location.hash = "#integrations";
    }
  };

  if (copyButton) {
    copyButton.hidden = false;
    copyButton.addEventListener("click", () => copy());
  }
  chips.forEach((chip) => {
    const action = chip.querySelector<HTMLElement>(".agent-chip-action");
    if (action) action.hidden = false;
    chip.setAttribute("role", "button");
    chip.setAttribute("aria-label", `${chip.dataset.agent}：复制安装请求`);
    chip.addEventListener("click", (event) => {
      event.preventDefault();
      copy(chip);
    });
    chip.addEventListener("keydown", (event) => {
      if (event.key === " ") {
        event.preventDefault();
        copy(chip);
      }
    });
  });
}
