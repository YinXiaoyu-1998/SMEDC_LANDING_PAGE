import { quote, yuan } from "../content/pricing";

// Only the explicit play controls start the tour. Reading a case stops it.
const examples = document.querySelector<HTMLElement>(".examples")!;
const scenes = [...document.querySelectorAll<HTMLButtonElement>(".picker button")];
const play = document.querySelector<HTMLButtonElement>(".play-scenes")!;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const maps = [...examples.querySelectorAll<HTMLElement>(".flow-map")];
let current = 0;
let timer: number | undefined;
let started = 0;
const duration = 14000;
let remaining = duration;
let state: "playing" | "paused" | "idle" = "idle";

function selectScene(index: number) {
  maps[current]!.classList.remove("collecting");
  current = index;
  scenes.forEach((button, i) => {
    const active = i === index;
    button.setAttribute("aria-pressed", String(active));
    document.getElementById(button.getAttribute("aria-controls")!)!.hidden = !active;
  });
}

function playback(next: typeof state) {
  clearTimeout(timer);
  const playing = next === "playing";
  const map = maps[current]!;
  if (next === "idle") {
    remaining = duration;
    map.classList.remove("collecting");
  } else if (next === "paused") {
    remaining = Math.max(0, remaining - (performance.now() - started));
  } else {
    if (state !== "paused") {
      setSources(map, true);
      map.classList.add("collecting");
    }
    started = performance.now();
    timer = window.setTimeout(() => {
      if (current === scenes.length - 1) return playback("idle");
      remaining = duration;
      selectScene(current + 1);
      playback("playing");
    }, remaining);
  }
  state = next;
  play.classList.toggle("playing", playing);
  play.classList.toggle("paused", next === "paused");
  play.setAttribute(
    "aria-label",
    playing ? "暂停场景演示" : next === "paused" ? "继续场景演示" : "播放场景演示"
  );
  examples.setAttribute("aria-live", playing ? "off" : "polite");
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
  details.hidden = false;
  toggle.addEventListener("click", () => {
    setSources(map, sources.hidden);
  });
}

selectScene(0);
document.querySelector<HTMLElement>(".scene-tools")!.hidden = false;
play.addEventListener("click", () => {
  if (state === "idle" && current === scenes.length - 1) selectScene(0);
  playback(state === "playing" ? "paused" : "playing");
});
document.querySelector("[data-play-scenes]")!.addEventListener("click", () => {
  playback("idle");
  selectScene(0);
  if (!reduced.matches) playback("playing");
});
for (const trigger of document.querySelectorAll<HTMLElement>("[data-scene]")) {
  trigger.addEventListener("click", () => {
    playback("idle");
    selectScene(scenes.findIndex((button) => button.dataset.scene === trigger.dataset.scene));
  });
}
for (const event of ["click", "focusin"]) examples.addEventListener(event, () => playback("idle"));
document.addEventListener("visibilitychange", () => {
  if (document.hidden && state === "playing") playback("paused");
});
reduced.addEventListener("change", () => playback("idle"));
if ("IntersectionObserver" in window) {
  new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting && state === "playing") playback("paused");
    },
    { rootMargin: "-70px 0px 0px" }
  ).observe(document.getElementById("combined-work")!);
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
const monthly = document.getElementById("monthly")!;
const first = document.getElementById("first")!;
const hint = document.getElementById("store-hint")!;
let previous = count.value;

function calculate() {
  const stores = count.valueAsNumber;
  const valid = count.validity.valid;
  const cost = valid ? quote(stores) : null;
  monthly.textContent = cost ? yuan(cost.monthly) : "—";
  first.textContent = cost ? yuan(cost.first) : "—";
  hint.hidden = valid;
  count.setAttribute("aria-invalid", String(!valid));
  for (const button of steps) {
    button.disabled =
      !valid ||
      (Number(button.dataset.step) < 0
        ? stores === Number(count.min)
        : stores === Number(count.max));
  }
}
count.addEventListener("focus", () => {
  if (count.validity.valid) previous = count.value;
});
count.addEventListener("input", calculate);
count.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  count.value = previous;
  calculate();
});
for (const step of steps) {
  step.addEventListener("click", () => {
    count.stepUp(Number(step.dataset.step));
    calculate();
  });
}
calculate();
