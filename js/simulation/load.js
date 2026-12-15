/* ==========================================================================
   load.js — pure functions: how busy is each part at a given traffic?
   No DOM. React later: call inside useMemo(() => computeLoad(sim, traffic)).
   ========================================================================== */
import { COLORS, SIM } from "../config.js";

/**
 * Each route carries traffic × weight through its path.
 * A node with dropsWhenFull lets through at most its capacity;
 * everything after it gets the reduced flow.
 * @returns {{ load: Object<string, number>, passRatio: number, dropper: object|null }}
 */
export function computeLoad(sim, traffic) {
  const load = {};
  sim.nodes.forEach((n) => { load[n.id] = 0; });

  const dropper = sim.nodes.find((n) => n.dropsWhenFull) || null;
  let arriving = 0;
  if (dropper) {
    sim.routes.forEach((r) => { if (r.path.includes(dropper.id)) arriving += traffic * r.weight; });
  }
  const passRatio = dropper && arriving > dropper.capacity ? dropper.capacity / arriving : 1;

  sim.routes.forEach((route) => {
    let flow = traffic * route.weight;
    route.path.forEach((id) => {
      load[id] += flow;
      if (dropper && id === dropper.id) flow *= passRatio;
    });
  });

  return { load, passRatio, dropper };
}

/** Share of capacity in use (0 = idle, 1 = full, >1 = overloaded). */
export function shareOf(node, load) {
  return node.capacity ? load[node.id] / node.capacity : 0;
}

export function colorOf(node, load) {
  if (!node.capacity) return COLORS.idle;
  const s = shareOf(node, load);
  if (s < SIM.busyAt) return COLORS.ok;
  if (s < 1) return COLORS.busy;
  return COLORS.hot;
}

/** The part closest to (or over) its limit. */
export function findBottleneck(sim, load) {
  let node = null;
  let share = 0;
  sim.nodes.forEach((n) => {
    const s = shareOf(n, load);
    if (n.capacity && s > share) { node = n; share = s; }
  });
  return { node, share };
}

/** Slider (0–100) ↔ requests per second, on a log scale (10 … ~3,000). */
export function sliderToTraffic(value) {
  const t = SIM.sliderMin * Math.pow(10, value / SIM.sliderDecade);
  if (t >= 1000) return Math.round(t / 50) * 50;
  if (t >= 100) return Math.round(t / 10) * 10;
  return Math.round(t);
}

export function trafficToSlider(traffic) {
  return Math.round(SIM.sliderDecade * Math.log10(traffic / SIM.sliderMin));
}
