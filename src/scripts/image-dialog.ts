const dialog = document.querySelector<HTMLDialogElement>("#image-dialog");
const title = document.getElementById("image-dialog-title");
const picture = document.querySelector<HTMLImageElement>("#image-dialog-picture");
const content = dialog?.querySelector<HTMLElement>(".image-dialog-content");
const closeButton = document.getElementById("close-image");
const zoom = document.querySelector<HTMLSelectElement>("#image-zoom");

if (dialog && title && picture && content && closeButton && zoom && "showModal" in dialog) {
  let trigger: HTMLAnchorElement | null = null;

  const status = document.getElementById("image-status")!;
  const retry = document.getElementById("retry-image")!;
  const load = () => {
    picture.hidden = true;
    zoom.disabled = true;
    retry.hidden = true;
    status.hidden = false;
    status.textContent = "正在打开大图…";
    picture.src = trigger!.href;
    closeButton.focus({ preventScroll: true });
  };
  picture.addEventListener("load", () => {
    status.hidden = true;
    zoom.disabled = false;
    picture.hidden = false;
  });
  picture.addEventListener("error", () => {
    status.textContent = "大图加载失败，请检查网络后重试。";
    retry.hidden = false;
  });
  retry.addEventListener("click", load);

  const setZoom = () => {
    content.dataset.zoom = zoom.value;
    if (zoom.value === "fit") content.scrollTo(0, 0);
  };

  for (const link of document.querySelectorAll<HTMLAnchorElement>("a[data-open-image]")) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;

      const thumbnail = link.querySelector("img");
      if (!thumbnail || dialog.open) return;
      event.preventDefault();
      trigger = link;
      title.textContent = link.dataset.openImage ?? "";
      picture.alt = thumbnail.alt;
      load();
      dialog.showModal();
      zoom.value = "fit";
      setZoom();
      closeButton.focus({ preventScroll: true });
    });
  }

  zoom.addEventListener("change", setZoom);
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    if (document.activeElement === document.body) trigger?.focus({ preventScroll: true });
    trigger = null;
  });
}

export {};
