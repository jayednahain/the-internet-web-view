/* ==========================================================================
   Meters.js — live load bars, and the traffic status line.
   Props: sim, loadInfo ({ load, passRatio, dropper }), traffic
   ========================================================================== */
import { COLORS, SIM } from "../config.js";
import { colorOf, findBottleneck, shareOf } from "../simulation/load.js";
import { escapeHtml, percent } from "../utils/format.js";

export function Meters({ sim, loadInfo }) {
  const measured = sim.nodes.filter((n) => n.capacity);
  if (!measured.length) return '<p class="meters__note">Nothing is measured in this picture.</p>';

  let html = measured
    .map((n) => {
      const s = shareOf(n, loadInfo.load);
      return (
        `<div class="meter"><span>${escapeHtml(n.label)}</span>` +
        `<div class="meter__bar"><i class="meter__fill" style="width:${Math.min(100, s * 100).toFixed(1)}%;background:${colorOf(n, loadInfo.load)}"></i></div>` +
        `<b class="meter__value">${percent(s)}</b></div>`
      );
    })
    .join("");

  if (loadInfo.passRatio < 1) {
    html +=
      `<p class="meters__dropped">${Math.round((1 - loadInfo.passRatio) * 100)}% of packets dropped at ${escapeHtml(loadInfo.dropper.label)}` +
      (sim.resendDropped ? " — sent again automatically" : "") + "</p>";
  }
  return html;
}

/** Returns { text, color } for the line under the diagram. */
export function trafficStatus({ sim, loadInfo, traffic }) {
  const value = traffic.toLocaleString("en-US") + " " + sim.unit;
  const b = findBottleneck(sim, loadInfo.load);
  if (!b.node) return { value, text: "", color: COLORS.idle };
  if (b.share >= 1) {
    return { value, text: `Overloaded: ${b.node.label} (${percent(b.share)})${b.node.dropsWhenFull ? " · dropping" : ""}`, color: COLORS.hot };
  }
  if (b.share >= SIM.busyAt) return { value, text: `Busiest: ${b.node.label} (${percent(b.share)})`, color: COLORS.busy };
  return { value, text: "All parts fine", color: COLORS.ok };
}
