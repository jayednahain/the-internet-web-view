/* ==========================================================================
   shapes.js — SVG icon for each node "kind", centred on 0,0.
   Each function gets (color, node) and returns an SVG string.
   React later: turn each into a tiny component, e.g. <RouterShape color={c} />.
   ========================================================================== */
import { COLORS } from "../config.js";
import { escapeHtml } from "../utils/format.js";

const FILL = "#1b1c22";
const stroke = (c) => `stroke="${c}" stroke-width="2"`;

export const SHAPES = {
  users: () =>
    [-16, 0, 16].map((x) => `<circle cx="${x}" cy="-10" r="6" fill="#cfd2dc"/><path d="M${x - 9} 10q9-16 18 0z" fill="#cfd2dc"/>`).join(""),

  laptop: (c) =>
    `<rect x="-26" y="-24" width="52" height="34" rx="4" fill="${FILL}" ${stroke(c)}/>` +
    `<rect x="-20" y="-18" width="40" height="22" rx="2" fill="#2a2c35"/><path d="M-34 14h68l-6 8h-56z" fill="#4a4d58"/>`,

  phone: (c) =>
    `<rect x="-14" y="-26" width="28" height="50" rx="6" fill="${FILL}" ${stroke(c)}/>` +
    `<rect x="-9" y="-19" width="18" height="31" rx="2" fill="#2a2c35"/><circle cy="18" r="2.5" fill="#6d7180"/>`,

  server: (c) =>
    `<rect x="-36" y="-24" width="72" height="48" rx="7" fill="${FILL}" ${stroke(c)}/>` +
    [-12, 0, 12].map((y) => `<rect x="-26" y="${y - 3}" width="40" height="6" rx="2" fill="#2e3039"/>`).join("") +
    `<circle cx="24" cy="0" r="4" fill="${c}"/>`,

  db: (c) =>
    `<path d="M-28-16v34a28 9 0 0 0 56 0v-34" fill="#22232a" ${stroke(c)}/>` +
    `<ellipse cx="0" cy="-16" rx="28" ry="9" fill="#2c2d35" ${stroke(c)}/><path d="M-28 1a28 9 0 0 0 56 0" fill="none" stroke="#3a3c46"/>`,

  cache: (c) =>
    `<rect x="-30" y="-22" width="60" height="44" rx="8" fill="#22232a" ${stroke(c)}/><path d="M4-15-9 3h8l-4 13 14-18h-8z" fill="${COLORS.request}"/>`,

  lb: (c) =>
    `<polygon points="-34,0 -18,-24 18,-24 34,0 18,24 -18,24" fill="${FILL}" ${stroke(c)}/>` +
    `<path d="M-14 0h10M-4 0l14-10M-4 0h14M-4 0l14 10" stroke="#cfd2dc" stroke-width="2" fill="none" stroke-linecap="round"/>`,

  cdn: (c) =>
    `<circle r="25" fill="${FILL}" ${stroke(c)}/><ellipse rx="11" ry="25" fill="none" stroke="#6d7180"/><path d="M-25 0h50M-21-12h42M-21 12h42" stroke="#6d7180" fill="none"/>`,

  router: (c) =>
    `<circle r="24" fill="${FILL}" ${stroke(c)}/>` +
    `<path d="M-13 0h26M0-13v26M8-4 13 0 8 4M-8-4-13 0-8 4M-4-8 0-13 4-8M-4 8 0 13 4 8" fill="none" stroke="#cfd2dc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,

  isp: (c) =>
    `<path d="M-30 16a12 12 0 0 1 0-24a18 18 0 0 1 32-10a14 14 0 0 1 26 8a12 12 0 0 1 2 26z" fill="${FILL}" ${stroke(c)} stroke-linejoin="round"/>` +
    `<circle cx="-12" cy="5" r="3" fill="#6d7180"/><circle cx="2" cy="0" r="3" fill="#6d7180"/><circle cx="16" cy="6" r="3" fill="#6d7180"/><path d="M-12 5 2 0 16 6" stroke="#6d7180" fill="none"/>`,

  dns: (c) =>
    `<rect x="-22" y="-24" width="46" height="48" rx="5" fill="${FILL}" ${stroke(c)}/><path d="M-12-24v48" ${stroke(c)}/>` +
    `<path d="M-4-12h20M-4-4h20M-4 4h14M-4 12h18" stroke="#6d7180" stroke-width="2" stroke-linecap="round"/>`,

  cable: (c) =>
    `<rect x="-34" y="-22" width="68" height="44" rx="8" fill="#10202b" ${stroke(c)}/>` +
    `<path d="M-26-9q6-6 13 0t13 0 13 0 13 0M-26 1q6-6 13 0t13 0 13 0 13 0" fill="none" stroke="#3d7ea6" stroke-width="2"/>` +
    `<path d="M-28 13h56" stroke="${COLORS.request}" stroke-width="3" stroke-linecap="round"/>`,

  tower: (c) =>
    `<path d="M0-6-14 26M0-6 14 26M-9 14h18M-5 4h10" stroke="${c}" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cy="-9" r="4" fill="${c}"/>` +
    `<path d="M-10-19a14 14 0 0 0 0 20M10-19a14 14 0 0 1 0 20M-17-25a22 22 0 0 0 0 32M17-25a22 22 0 0 1 0 32" fill="none" stroke="#6d7180" stroke-width="2"/>`,

  nat: (c) =>
    `<rect x="-32" y="-6" width="64" height="26" rx="6" fill="${FILL}" ${stroke(c)}/><path d="M-20-6v-18M20-6v-18" stroke="#cfd2dc" stroke-width="3" stroke-linecap="round"/>` +
    [-18, -8, 2].map((x) => `<circle cx="${x}" cy="7" r="3" fill="${c}"/>`).join(""),

  imp: (c) =>
    `<rect x="-22" y="-28" width="44" height="56" rx="4" fill="${FILL}" ${stroke(c)}/>` +
    `<circle cx="-9" cy="-13" r="7" fill="none" stroke="#6d7180" stroke-width="2"/><circle cx="9" cy="-13" r="7" fill="none" stroke="#6d7180" stroke-width="2"/>` +
    `<path d="M-14 6h28M-14 15h28" stroke="#2e3039" stroke-width="4"/>`,

  file: (c, n) =>
    `<path d="M-20-26h26l14 14v38h-40z" fill="${FILL}" ${stroke(c)} stroke-linejoin="round"/><path d="M6-26v14h14" fill="none" ${stroke(c)}/>` +
    (n.symbol
      ? `<text class="sym" y="10">${escapeHtml(n.symbol)}</text>`
      : `<path d="M-12-2h22M-12 6h22M-12 14h16" stroke="#6d7180" stroke-width="2"/>`),

  step: (c, n) =>
    `<rect x="-42" y="-20" width="84" height="40" rx="9" fill="${FILL}" ${stroke(c)}/><text class="sym" y="5">${escapeHtml(n.symbol || "")}</text>`,

  sat: (c) =>
    `<rect x="-9" y="-9" width="18" height="18" rx="2" fill="#2c2d35" ${stroke(c)}/>` +
    `<rect x="-36" y="-7" width="23" height="14" fill="#1d3a5c" stroke="${c}"/><rect x="13" y="-7" width="23" height="14" fill="#1d3a5c" stroke="${c}"/>` +
    `<path d="M0 9v8M-7 23a9 9 0 0 1 14 0" stroke="#6d7180" stroke-width="2" fill="none"/>`,

  ca: () =>
    `<rect x="-28" y="-20" width="56" height="38" rx="4" fill="${FILL}" stroke="#6d7180" stroke-width="2"/><path d="M-18-8h34M-18 0h22" stroke="#6d7180" stroke-width="2"/>` +
    `<path d="M8 18l-3 10 7-4 7 4-3-10" fill="${COLORS.request}"/><circle cx="12" cy="12" r="8" fill="${COLORS.request}"/>`,

  spy: () =>
    `<path d="M-28 0q28-26 56 0-28 26-56 0z" fill="${FILL}" stroke="#ff8a95" stroke-width="2"/><circle r="8" fill="#ff8a95"/><circle r="3" fill="${FILL}"/>`
};

/** Half-height of each shape: used to place the load bar above and the label below. */
export const EXTENT = {
  imp: 28, phone: 26, tower: 26, file: 26, cdn: 25, db: 25, laptop: 24, dns: 24, router: 24,
  server: 24, lb: 24, nat: 24, ca: 22, cable: 22, cache: 22, step: 20, isp: 20, users: 18, sat: 18, spy: 14
};
