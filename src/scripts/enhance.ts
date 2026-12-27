import "./copy";

const navigation = [...document.querySelectorAll(".site-header nav a")];
const navigationSections = navigation
  .map((link) => link.getAttribute("href") ?? "")
  .map((href) => (href.startsWith("#") ? document.querySelector(href) : null));
let scrollFrame = 0;
const renderScroll = () => {
  scrollFrame = 0;
  const y = window.scrollY;
  let current = -1;
  navigationSections.forEach((section, index) => {
    if (y > 100 && section && section.getBoundingClientRect().top <= window.innerHeight * 0.45) {
      current = index;
    }
  });
  navigation.forEach((link, index) => {
    if (index === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
};
const requestScroll = () => {
  if (!scrollFrame) scrollFrame = window.requestAnimationFrame(renderScroll);
};
window.addEventListener("scroll", requestScroll, { passive: true });
window.addEventListener("resize", requestScroll, { passive: true });
window.addEventListener("load", requestScroll, { once: true });
document.addEventListener("toggle", requestScroll, true);
renderScroll();

const dialog = document.querySelector<HTMLDialogElement>("#report-dialog");
const template = document.querySelector<HTMLIFrameElement>("#report-frame");
const status = document.getElementById("report-status");
const close = document.getElementById("close-report");
const retry = document.getElementById("retry-report");
const standalone = document.querySelector<HTMLAnchorElement>("#report-standalone");
if (dialog && template && status && close && standalone && retry && "showModal" in dialog) {
  let trigger: HTMLAnchorElement;
  let frame = template;
  let timer: number | undefined;
  const loadReport = () => {
    clearTimeout(timer);
    status.hidden = false;
    status.textContent = "正在打开驾驶舱…";
    if (document.activeElement === retry) close.focus({ preventScroll: true });
    retry.hidden = true;
    // A new browsing context rejects late messages from a previous preview.
    const next = template.cloneNode(false) as HTMLIFrameElement;
    next.src = standalone.href;
    next.hidden = true;
    frame.replaceWith(next);
    frame = next;
    timer = window.setTimeout(() => {
      status.textContent = "驾驶舱暂未打开。请重试，或在独立窗口查看。";
      retry.hidden = false;
    }, 8000);
  };

  for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-open-report]")) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      trigger = link;
      standalone.href = link.href;
      loadReport();
      dialog.showModal();
      close.focus({ preventScroll: true });
    });
  }
  retry.addEventListener("click", loadReport);
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    clearTimeout(timer);
    if (document.activeElement === document.body) trigger.focus({ preventScroll: true });
  });
  window.addEventListener("message", (event) => {
    if (!dialog.open || event.source !== frame.contentWindow) return;
    if (event.data?.type === "smedc-report:close") dialog.close();
    if (event.data?.type === "smedc-report:ready") {
      clearTimeout(timer);
      if (document.activeElement === retry) close.focus({ preventScroll: true });
      status.hidden = retry.hidden = true;
      frame.hidden = false;
    }
  });
}
