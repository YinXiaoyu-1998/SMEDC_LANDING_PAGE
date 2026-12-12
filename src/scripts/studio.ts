import { quote, yuan } from "../content/pricing";

// Only the explicit play controls start the tour. Reading a case stops it.
const examples = document.querySelector<HTMLElement>(".examples")!;
const scenes = [...document.querySelectorAll<HTMLButtonElement>(".picker button")];
const play = document.querySelector<HTMLButtonElement>(".play-scenes")!;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let current = 0;
let playing = false;
let timer: number | undefined;

function selectScene(index: number) {
  current = index;
  scenes.forEach((button, i) => {
    const active = i === index;
    button.setAttribute("aria-pressed", String(active));
    document.getElementById(button.getAttribute("aria-controls")!)!.hidden = !active;
  });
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
    }, 9000);
  }
}

selectScene(0);
document.querySelector<HTMLElement>(".scene-tools")!.hidden = false;
play.addEventListener("click", () => {
  if (!playing && current === scenes.length - 1) selectScene(0);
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
  new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) playback(false);
  }).observe(document.querySelector("#combined-work")!);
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
