/* ==========================================================================
   Sections.js — the lower sections: Timeline, Glossary, Try it.
   ========================================================================== */
import { escapeHtml } from "../utils/format.js";

/** Props: events [{ year, text, levelId }] */
export function Timeline({ events }) {
  return events
    .map(
      (e) =>
        `<div class="event"><b class="event__year">${e.year}</b><span class="event__text">${escapeHtml(e.text)}</span>` +
        `<button type="button" class="chip" data-level="${e.levelId}">Level ${e.levelId} →</button></div>`
    )
    .join("");
}

export const GLOSSARY_FILTERS = [
  { id: "all", label: "All" },
  { id: "1", label: "Part 1: one click" },
  { id: "2", label: "Part 2: inventions" }
];

/** Filter logic kept pure so it can become a useMemo in React. */
export function filterTerms(terms, { part, query }) {
  const q = query.trim().toLowerCase();
  return terms.filter((t) => {
    const inPart = part === "all" || String(t.part) === part;
    return inPart && (!q || (t.term + " " + t.meaning).toLowerCase().includes(q));
  });
}

/** Props: part (selected filter id) */
export function GlossaryFilters({ part }) {
  return GLOSSARY_FILTERS.map(
    (f) => `<button type="button" class="chip${f.id === part ? " is-on" : ""}" data-glossary-part="${f.id}" aria-pressed="${f.id === part}">${f.label}</button>`
  ).join("");
}

/** Props: terms (already filtered), categoryName(levelId) */
export function GlossaryList({ terms, categoryName }) {
  return terms
    .map(
      (t) =>
        `<div class="term"><b>${escapeHtml(t.term)}</b><span>${escapeHtml(t.meaning)}</span>` +
        `<button type="button" class="link-btn" data-level="${t.levelId}">${escapeHtml(categoryName(t.levelId))} · Level ${t.levelId} →</button></div>`
    )
    .join("");
}

export function glossaryCount(count, query) {
  if (count) return count + (count === 1 ? " word" : " words");
  return "No words match “" + query + "”.";
}

/** Props: items [{ title, description, command?, levelId }] */
export function TryIt({ items }) {
  return items
    .map(
      (t) =>
        `<div class="try"><b>${escapeHtml(t.title)}</b><p>${escapeHtml(t.description)}</p>` +
        (t.command
          ? `<div class="try__cmd"><code>${escapeHtml(t.command)}</code><button type="button" data-copy="${escapeHtml(t.command)}">Copy</button></div>`
          : "") +
        `<button type="button" class="link-btn" data-level="${t.levelId}">Goes with level ${t.levelId} →</button></div>`
    )
    .join("");
}
