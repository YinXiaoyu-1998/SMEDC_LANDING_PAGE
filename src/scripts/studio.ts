import { quote, yuan } from "../content/pricing";

// The tour owns one timer. Keep a deliberate pause separate from leaving the page.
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
let inView = !("IntersectionObserver" in window);
let held: "pause" | "reading" | undefined;
let resumeOnReturn = false;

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
      // Even clicking the active scene should replay its animation and progress bar.
      void map.offsetWidth;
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

function autoplay() {
  if (inView && !document.hidden && !held && !reduced.matches && state === "idle")
    playback("playing");
}

function startScene(index: number, fromPicker = false) {
  held = undefined;
  resumeOnReturn = false;
  if (fromPicker) inView = true;
  playback("idle");
  selectScene(index);
  autoplay();
}

selectScene(0);
document.querySelector<HTMLElement>(".scene-tools")!.hidden = false;
play.addEventListener("click", () => {
  held = state === "playing" ? "pause" : undefined;
  if (state === "idle" && current === scenes.length - 1) selectScene(0);
  inView = true;
  playback(held ? "paused" : "playing");
});
document.querySelector("[data-play-scenes]")!.addEventListener("click", () => startScene(0));
for (const trigger of document.querySelectorAll<HTMLElement>("[data-scene]")) {
  trigger.addEventListener("click", () => {
    const index = scenes.findIndex((button) => button.dataset.scene === trigger.dataset.scene);
    startScene(index, trigger === scenes[index]);
  });
}
for (const event of ["click", "focusin"]) {
  examples.addEventListener(event, () => {
    held = "reading";
    playback("idle");
  });
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    resumeOnReturn = state === "playing";
    if (resumeOnReturn) playback("paused");
  } else if (resumeOnReturn && inView && !held) {
    resumeOnReturn = false;
    playback("playing");
  } else {
    autoplay();
  }
});
reduced.addEventListener("change", () => {
  resumeOnReturn = false;
  playback("idle");
  autoplay();
});
if ("IntersectionObserver" in window) {
  // Wait for enough of the section to read. A different exit threshold keeps
  // small scrolls and changes in panel height from restarting the sequence.
  new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= 0.32 && !inView) {
          inView = true;
          autoplay();
        } else if (entry.intersectionRatio < 0.16 && inView) {
          inView = false;
          resumeOnReturn = false;
          if (held === "reading") held = undefined;
          if (!held) playback("idle");
        }
      }
    },
    { rootMargin: "-70px 0px 0px", threshold: [0, 0.16, 0.32] }
  ).observe(document.getElementById("combined-work")!);
} else autoplay();

// Both the labor comparison and the report keep an accessible first view without JS.
for (const group of document.querySelectorAll<HTMLElement>("[data-preview-switch]")) {
  const options = group.querySelectorAll("button");
  const launch = group
    .closest("section")
    ?.querySelector<HTMLAnchorElement>("[data-launch-preview]");
  group.hidden = false;
  for (const button of options) {
    button.addEventListener("click", () => {
      for (const option of options) {
        const selected = option === button;
        option.setAttribute("aria-pressed", String(selected));
        const view = document.getElementById(option.getAttribute("aria-controls")!)!;
        view.hidden = !selected;
        if (selected && launch && view instanceof HTMLAnchorElement) launch.href = view.href;
      }
    });
  }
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
