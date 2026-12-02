export {};

const chooser = document.getElementById("chooser");
const panels = [...document.querySelectorAll<HTMLElement>(".route-panel")];
const copyStatus = document.getElementById("copy-status");

function showLinkedRoute() {
  const target = document.getElementById(window.location.hash.slice(1));
  const selected = target?.closest(".route-panel");
  for (const panel of panels) panel.hidden = panel !== selected;
  if (chooser) chooser.hidden = Boolean(selected);
  if (copyStatus) copyStatus.textContent = "";
  if (selected && target === selected) {
    selected.querySelector("h2")?.focus({ preventScroll: true });
    selected.scrollIntoView();
  } else if (target === chooser && chooser) {
    document.getElementById("choose-title")?.focus({ preventScroll: true });
    chooser.scrollIntoView();
  }
}

showLinkedRoute();
window.addEventListener("hashchange", showLinkedRoute);

document.querySelectorAll<HTMLButtonElement>("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const id = button.dataset.copy ?? "";
    const target = document.getElementById(id);
    if (!target) return;
    let copied = false;
    try {
      await navigator.clipboard.writeText(target.textContent ?? "");
      copied = true;
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(target);
      selection?.removeAllRanges();
      selection?.addRange(range);
      try {
        copied = document.execCommand("copy");
      } catch {
        // Selectable prompt text remains available when the clipboard is blocked.
      }
    }
    button.textContent = copied ? "已复制" : "文字已选中";
    if (copyStatus) {
      copyStatus.textContent = copied
        ? "已复制。请粘贴到本步骤指定电脑上的智能体。"
        : "文字已选中。按 Command+C 复制后，粘贴到智能体。";
    }
  });
});
