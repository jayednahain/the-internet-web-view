/* ==========================================================================
   main.js — starts the app: loads data, renders components, handles clicks.
   This file plays the role of React's <App />: it owns no markup itself,
   it just decides what to render when state changes.
   ========================================================================== */
import * as api from "./api.js";
import { STORAGE_KEYS } from "./config.js";
import { getState, setState, subscribe } from "./store.js";
import { loadJSON } from "./utils/storage.js";
import { clamp, richText } from "./utils/format.js";
import { computeLoad, sliderToTraffic, trafficToSlider } from "./simulation/load.js";
import { DotAnimator } from "./simulation/DotAnimator.js";
import { DiagramEdges, DiagramNodes } from "./components/Diagram.js";
import { Progress, Track } from "./components/StageHeader.js";
import { Meters, trafficStatus } from "./components/Meters.js";
import { Panel } from "./components/Panel.js";
import { LearningPath } from "./components/LearningPath.js";
import { Timeline, GlossaryFilters, GlossaryList, TryIt, filterTerms, glossaryCount } from "./components/Sections.js";

/* ---------- DOM handles ---------- */
const $ = (id) => document.getElementById(id);
const el = {
  status: $("status"), app: $("app"),
  progress: $("progress"), title: $("level-title"), subtitle: $("level-subtitle"), track: $("track"),
  diagram: $("diagram"), edges: $("layer-edges"), nodes: $("layer-nodes"), dots: $("layer-dots"), cost: $("cost"),
  trafficValue: $("traffic-value"), bottleneck: $("bottleneck"), slider: $("traffic"), prev: $("prev"), next: $("next"),
  panel: $("panel"), path: $("path"), events: $("events"), tries: $("tries"),
  glossarySearch: $("glossary-search"), glossaryFilters: $("glossary-filters"), glossaryCount: $("glossary-count"), glossaryList: $("glossary-list")
};

/* ---------- Dots ---------- */
const animator = new DotAnimator(el.dots, () => {
  const s = getState();
  return s.level ? { sim: s.level.simulation, nodesById: s.nodesById, traffic: s.traffic, loadInfo: s.loadInfo } : null;
});

/* ---------- Render functions (one per screen area) ---------- */

function renderStage(s) {
  const level = s.level;
  el.progress.innerHTML = Progress({ course: s.course, level });
  el.title.innerHTML = richText(level.title);
  el.subtitle.textContent = level.subtitle;
  el.track.innerHTML = Track({ course: s.course, level });
  el.cost.innerHTML = richText(level.cost);
  el.edges.innerHTML = DiagramEdges({ sim: level.simulation, nodesById: s.nodesById });
  el.prev.disabled = level.id === 0;
  el.next.disabled = level.id === s.course.levels.length - 1;
  el.slider.value = trafficToSlider(s.traffic);
}

function renderTraffic(s) {
  const sim = s.level.simulation;
  el.nodes.innerHTML = DiagramNodes({ sim, load: s.loadInfo.load });
  const meters = $("meters");
  if (meters) meters.innerHTML = Meters({ sim, loadInfo: s.loadInfo });
  const status = trafficStatus({ sim, loadInfo: s.loadInfo, traffic: s.traffic });
  el.trafficValue.textContent = status.value;
  el.bottleneck.textContent = status.text;
  el.bottleneck.style.color = status.color;
}

function renderPanel(s) {
  el.panel.innerHTML = Panel({ level: s.level, isDone: !!s.done[s.levelId] });
}

function renderPath(s) {
  el.path.innerHTML = LearningPath({ course: s.course, currentId: s.levelId, done: s.done });
}

function renderGlossary(s) {
  const terms = filterTerms(s.glossaryTerms, { part: s.glossaryPart, query: s.glossaryQuery });
  const categoryName = (levelId) => {
    const catId = s.course.levels[levelId].categoryId;
    for (const p of s.course.parts) for (const c of p.categories) if (c.id === catId) return c.name;
    return "";
  };
  el.glossaryFilters.innerHTML = GlossaryFilters({ part: s.glossaryPart });
  el.glossaryCount.textContent = glossaryCount(terms.length, s.glossaryQuery);
  el.glossaryList.innerHTML = GlossaryList({ terms, categoryName });
}

/* React-like: re-render only the areas whose state changed. */
subscribe((keys, s) => {
  const changed = (...k) => k.some((x) => keys.includes(x));
  if (!s.level) return;
  if (changed("level")) { renderStage(s); renderPanel(s); }
  if (changed("level", "traffic", "loadInfo")) renderTraffic(s);
  if (changed("level", "done")) renderPath(s);
  if (changed("glossaryPart", "glossaryQuery", "glossaryTerms")) renderGlossary(s);
});

/* ---------- Actions ---------- */

let navToken = 0;

async function goToLevel(id, { updateUrl = true, scroll = false } = {}) {
  const s = getState();
  const levelId = clamp(id, 0, s.course.levels.length - 1);
  const token = ++navToken;
  const level = await api.getLevel(levelId);
  if (token !== navToken) return; // a newer click won

  const nodesById = Object.fromEntries(level.simulation.nodes.map((n) => [n.id, n]));
  const traffic = level.simulation.startTraffic;
  animator.reset();
  setState({ levelId, level, nodesById, traffic, loadInfo: computeLoad(level.simulation, traffic) });

  if (updateUrl && history.replaceState) history.replaceState(null, "", "#level-" + levelId);
  if (scroll) window.scrollTo(0, 0);
  if (levelId + 1 < s.course.levels.length) api.getLevel(levelId + 1).catch(() => {}); // prefetch next
}

function setTraffic(traffic) {
  const sim = getState().level.simulation;
  setState({ traffic, loadInfo: computeLoad(sim, traffic) });
}

function toggleDone(checked) {
  const s = getState();
  setState({ done: { ...s.done, [s.levelId]: checked } });
}

async function copyText(button) {
  const text = button.getAttribute("data-copy");
  const flash = (msg) => { button.textContent = msg; setTimeout(() => { button.textContent = "Copy"; }, 1500); };
  try { await navigator.clipboard.writeText(text); flash("Copied"); } catch { flash("Select it"); }
}

/* ---------- Events (one delegated listener = React onClick props) ---------- */

function bindEvents() {
  document.addEventListener("click", (e) => {
    const levelBtn = e.target.closest("[data-level]");
    if (levelBtn) {
      const inLowerSection = !!levelBtn.closest(".section");
      goToLevel(Number(levelBtn.getAttribute("data-level")), { scroll: inLowerSection });
      return;
    }
    const copyBtn = e.target.closest("[data-copy]");
    if (copyBtn) { copyText(copyBtn); return; }
    const filter = e.target.closest("[data-glossary-part]");
    if (filter) setState({ glossaryPart: filter.getAttribute("data-glossary-part") });
  });

  el.panel.addEventListener("change", (e) => {
    if (e.target.matches('[data-action="toggle-done"]')) toggleDone(e.target.checked);
  });

  el.slider.addEventListener("input", (e) => setTraffic(sliderToTraffic(Number(e.target.value))));
  el.prev.addEventListener("click", () => goToLevel(getState().levelId - 1));
  el.next.addEventListener("click", () => {
    goToLevel(getState().levelId + 1);
    if (window.innerWidth < 1024) el.diagram.scrollIntoView({ block: "start" });
  });
  el.glossarySearch.addEventListener("input", (e) => setState({ glossaryQuery: e.target.value }));

  document.addEventListener("keydown", (e) => {
    if (["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
    if (e.key === "ArrowRight") goToLevel(getState().levelId + 1);
    if (e.key === "ArrowLeft") goToLevel(getState().levelId - 1);
  });

  window.addEventListener("hashchange", () => {
    const id = levelFromHash();
    if (id !== null && id !== getState().levelId) goToLevel(id, { updateUrl: false });
  });
}

function levelFromHash() {
  const m = /^#level-(\d+)$/.exec(window.location.hash);
  return m ? Number(m[1]) : null;
}

/* ---------- Start ---------- */

async function init() {
  try {
    const [course, glossary, timeline, tryIt] = await Promise.all([
      api.getCourse(), api.getGlossary(), api.getTimeline(), api.getTryIt()
    ]);
    setState({ course, glossaryTerms: glossary.terms, timeline: timeline.events, tryIt: tryIt.items });

    el.events.innerHTML = Timeline({ events: timeline.events });
    el.tries.innerHTML = TryIt({ items: tryIt.items });
    bindEvents();

    let start = levelFromHash();
    if (start === null) start = Number(loadJSON(STORAGE_KEYS.last, 0)) || 0;
    await goToLevel(start, { updateUrl: false });

    renderGlossary(getState());
    el.status.hidden = true;
    el.app.hidden = false;
    animator.start();
  } catch (err) {
    console.error(err);
    el.status.classList.add("status--error");
    el.status.innerHTML =
      "Could not load the course data. If you opened index.html by double-clicking it, run a small local server instead " +
      "(see README.md), e.g. <code>npx serve .</code> or <code>python -m http.server</code>, then open the address it prints.";
  }
}

init();
