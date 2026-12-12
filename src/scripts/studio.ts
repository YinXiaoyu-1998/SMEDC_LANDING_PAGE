import { quote, yuan } from "../content/pricing";

// Only the explicit play controls start the tour. Reading a case stops it.
const examples = document.querySelector<HTMLElement>(".examples")!;
const scenes = [...document.querySelectorAll<HTMLButtonElement>(".picker button")];
const play = document.querySelector<HTMLButtonElement>(".play-scenes")!;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const maps = [...examples.querySelectorAll<HTMLElement>(".flow-map")];
let visible = !("IntersectionObserver" in window);
let current = 0;
let playing = false;
let timer: number | undefined;

function collect() {
  const map = maps[current]!;
  if (!visible || reduced.matches || map.classList.contains("folded")) return;
  map.classList.remove("collecting");
  // Re-selecting the active scenario replays its collection sequence.
  void map.offsetWidth;
  map.classList.add("collecting");
}

function selectScene(index: number) {
  current = index;
  scenes.forEach((button, i) => {
    const active = i === index;
    button.setAttribute("aria-pressed", String(active));
    document.getElementById(button.getAttribute("aria-controls")!)!.hidden = !active;
  });
  setSources(maps[current]!, true);
  collect();
}

function playback(start: boolean) {
  clearTimeout(timer);
  playing = start;
  play.classList.toggle("playing", start);
  play.setAttribute("aria-label", start ? "暂停场景演示" : "播放场景演示");
  examples.setAttribute("aria-live", start ? "off" : "polite");
  if (start) {
    timer = window.setTimeout(() => {
      if (current === scenes.length - 1) return playback(false);
      selectScene(current + 1);
      playback(true);
    }, 14000);
  }
}

function setSources(map: HTMLElement, expanded: boolean) {
  const article = map.closest("article")!;
  const toggle = article.querySelector<HTMLButtonElement>(".flow-toggle")!;
  const details = article.querySelector<HTMLButtonElement>(".show-details")!;
  map.classList.remove("collecting");
  map.classList.toggle("folded", !expanded);
  map.querySelector<HTMLElement>(".flow-sources")!.hidden = !expanded;
  details.hidden = !expanded;
  toggle.setAttribute("aria-expanded", String(expanded));
  toggle.querySelector("b")!.textContent = expanded ? "收起依据" : "展开依据";
}

for (const map of maps) {
  const article = map.closest("article")!;
  const toggle = article.querySelector<HTMLButtonElement>(".flow-toggle")!;
  const details = article.querySelector<HTMLButtonElement>(".show-details")!;
  const sources = map.querySelector<HTMLElement>(".flow-sources")!;
  details.addEventListener("click", () => {
    const expanded = sources.classList.toggle("detailed");
    details.setAttribute("aria-expanded", String(expanded));
    details.textContent = expanded ? "收起明细" : "展开明细";
  });
  toggle.hidden = false;
  toggle.addEventListener("click", () => {
    setSources(map, sources.hidden);
    if (!sources.hidden) collect();
  });
}

selectScene(0);
document.querySelector<HTMLElement>(".scene-tools")!.hidden = false;
play.addEventListener("click", () => {
  if (!playing) selectScene(current === scenes.length - 1 ? 0 : current);
  if (playing) maps[current]!.classList.remove("collecting");
  playback(!playing);
});
document.querySelector("[data-play-scenes]")!.addEventListener("click", () => {
  selectScene(0);
  playback(!reduced.matches);
});
for (const trigger of document.querySelectorAll<HTMLElement>("[data-scene]")) {
  trigger.addEventListener("click", () => {
    playback(false);
    selectScene(scenes.findIndex((button) => button.dataset.scene === trigger.dataset.scene));
  });
}
for (const event of ["click", "focusin"]) examples.addEventListener(event, () => playback(false));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) playback(false);
});
reduced.addEventListener("change", () => playback(false));
if ("IntersectionObserver" in window) {
  new IntersectionObserver(
    ([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible) collect();
      else playback(false);
    },
    { rootMargin: "-70px 0px -12% 0px" }
  ).observe(examples);
}

function showFeature() {
  const section = document.getElementById(location.hash.slice(1));
  if (!section?.closest(".features")) return;
  document.querySelector<HTMLDetailsElement>("#catalogue")!.open = true;
  if (section instanceof HTMLDetailsElement) section.open = true;
  section.scrollIntoView({ block: "start" });
}
window.addEventListener("hashchange", showFeature);
document.addEventListener("click", (event) => {
  const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  if (link?.hash && link.hash === location.hash) showFeature();
});
showFeature();

const count = document.querySelector<HTMLInputElement>("#stores")!;
count.readOnly = false;
const steps = document.querySelectorAll<HTMLButtonElement>("[data-step]");
function calculate() {
  const stores = Math.max(1, Math.min(Number(count.max), Math.trunc(count.valueAsNumber) || 1));
  const cost = quote(stores);
  document.getElementById("monthly")!.textContent = yuan(cost.monthly);
  document.getElementById("first")!.textContent = yuan(cost.first);
  for (const button of steps) {
    button.disabled = Number(button.dataset.step) < 0 ? stores === 1 : stores === Number(count.max);
  }
  return stores;
}
count.addEventListener("input", calculate);
count.addEventListener("change", () => {
  count.value = String(calculate());
});
for (const step of steps) {
  step.addEventListener("click", () => {
    count.value = String(calculate() + Number(step.dataset.step));
    calculate();
  });
}
calculate();
