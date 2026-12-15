/* ==========================================================================
   Diagram.js — the SVG lines and boxes for one level.
   Props: sim (level.simulation), nodesById, load (from computeLoad)
   React later: <Diagram sim={...} load={...} /> returning <svg> with three <g> layers.
   ========================================================================== */
import { SHAPES, EXTENT } from "./shapes.js";
import { colorOf, shareOf } from "../simulation/load.js";
import { clamp, escapeHtml } from "../utils/format.js";

function line(a, b, dashed) {
  const style = dashed
    ? 'stroke="#50535f" stroke-width="1.5" stroke-dasharray="5 5"'
    : 'stroke="#2c2e37" stroke-width="2"';
  return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" ${style}/>`;
}

/** Solid lines for every hop used by a route, dashed for extraEdges. Drawn once per level. */
export function DiagramEdges({ sim, nodesById }) {
  const seen = new Set();
  let html = "";
  sim.routes.forEach((route) => {
    for (let i = 0; i < route.path.length - 1; i++) {
      const a = route.path[i];
      const b = route.path[i + 1];
      const key = a < b ? a + ">" + b : b + ">" + a;
      if (seen.has(key)) continue;
      seen.add(key);
      html += line(nodesById[a], nodesById[b], false);
    }
  });
  sim.extraEdges.forEach(([a, b]) => { html += line(nodesById[a], nodesById[b], true); });
  return html;
}

/** Every node with its colour, load bar and labels. Redrawn when traffic changes. */
export function DiagramNodes({ sim, load }) {
  return sim.nodes
    .map((n) => {
      const color = colorOf(n, load);
      const shape = SHAPES[n.kind] ? SHAPES[n.kind](color, n) : "";
      const ext = EXTENT[n.kind] || 24;
      const barTop = -(ext + 9);
      const labelY = Math.max(40, ext + 17);
      let bar = "";
      if (n.capacity) {
        const width = (56 * clamp(shareOf(n, load), 0, 1)).toFixed(1);
        bar =
          `<rect x="-28" y="${barTop}" width="56" height="4" rx="2" fill="#262831"/>` +
          `<rect x="-28" y="${barTop}" width="${width}" height="4" rx="2" fill="${color}"/>`;
      }
      return (
        `<g transform="translate(${n.x} ${n.y})">${shape}${bar}` +
        `<text class="label" y="${labelY}">${escapeHtml(n.label)}</text>` +
        (n.sublabel ? `<text class="sublabel" y="${labelY + 14}">${escapeHtml(n.sublabel)}</text>` : "") +
        `</g>`
      );
    })
    .join("");
}
