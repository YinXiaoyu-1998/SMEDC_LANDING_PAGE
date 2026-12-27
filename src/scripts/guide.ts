export {};

const chooser = document.getElementById("chooser");
const panels = [...document.querySelectorAll<HTMLElement>(".route-panel")];
const topLinks = document.querySelectorAll<HTMLAnchorElement>('a[href="#main"]');

function showLinkedRoute() {
  const target = document.getElementById(window.location.hash.slice(1));
  const selected = target?.closest(".route-panel");
  for (const panel of panels) panel.hidden = panel !== selected;
  if (chooser) chooser.hidden = Boolean(selected);
  for (const link of topLinks) link.setAttribute("href", "#" + (selected?.id ?? "main"));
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
