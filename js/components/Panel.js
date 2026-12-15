/* ==========================================================================
   Panel.js — the explanation column for one level.
   Props: level (full level JSON), isDone (boolean)
   The live meters go into #meters, filled separately by Meters.js.

   React later: <Panel level={level} isDone={done[level.id]} onToggleDone={...} />
   Each small function below = one small component.
   ========================================================================== */
import { escapeHtml, richText } from "../utils/format.js";

const PLAY_ICON =
  '<svg width="34" height="24" viewBox="0 0 34 24" aria-hidden="true"><rect width="34" height="24" rx="6" fill="#ff3b3b"/><path d="M13 7v10l9-5z" fill="#fff"/></svg>';
const BOOK_ICON =
  '<svg width="34" height="24" viewBox="0 0 34 24" aria-hidden="true"><rect width="34" height="24" rx="6" fill="#f2c14e"/>' +
  '<path d="M9 7h6.5q1.5 0 1.5 1.5V18q0-1.5-1.5-1.5H9zM25 7h-6.5Q17 7 17 8.5V18q0-1.5 1.5-1.5H25z" fill="#16130a"/></svg>';

const Heading = (text) => `<h3 class="panel__heading">${escapeHtml(text)}</h3>`;

function Callout({ variant, title, body }) {
  return `<div class="callout callout--${variant}"><h3 class="callout__title">${escapeHtml(title)}</h3>${body}</div>`;
}

function List(items, tag = "ul") {
  return `<${tag}>${items.map((x) => `<li>${richText(x)}</li>`).join("")}</${tag}>`;
}

function LinkCard({ icon, title, meta, url }) {
  return (
    `<a class="link-card" href="${escapeHtml(url)}" target="_blank" rel="noopener">${icon}` +
    `<span>${escapeHtml(title)}<small>${escapeHtml(meta)}</small></span></a>`
  );
}

export function Panel({ level, isDone }) {
  const c = level.content;
  return [
    c.story.map((p) => `<p class="panel__lead">${richText(p)}</p>`).join(""),
    c.comparison ? `<p class="compare">${richText(c.comparison)}</p>` : "",

    Heading("Live load at this traffic"),
    '<div class="meters" id="meters"></div>',

    Callout({ variant: "break", title: "What breaks next", body: `<p>${richText(c.whatBreaksNext)}</p>` }),

    Callout({
      variant: "gain",
      title: c.gain.title,
      body:
        `<p>${richText(c.gain.text)}</p>` +
        (c.realLifeExamples.length
          ? `<div class="callout__examples"><b>Real-life examples</b>${List(c.realLifeExamples, "ol")}</div>`
          : "")
    }),

    c.systemDesign.length
      ? Callout({ variant: "sd", title: "For system design, know at least this", body: List(c.systemDesign) })
      : "",

    c.watchOut ? Callout({ variant: "warn", title: "Watch out (often missed)", body: `<p>${richText(c.watchOut)}</p>` }) : "",

    Heading("Resources used"),
    `<div class="resources">${c.resources.map((r) => `<div class="resource"><b>${escapeHtml(r.name)}</b>${escapeHtml(r.detail)}</div>`).join("")}</div>`,

    Heading("New words"),
    `<dl class="words">${c.words.map((w) => `<div><dt>${escapeHtml(w.term)}</dt><dd>${escapeHtml(w.meaning)}</dd></div>`).join("")}</dl>`,

    Heading("Watch"),
    `<div class="videos">${c.videos.map((v) => LinkCard({ icon: PLAY_ICON, title: v.title, meta: v.channel + " · YouTube", url: v.url })).join("")}</div>`,

    c.reading.length ? Heading("Read") : "",
    c.reading.length
      ? `<div class="videos">${c.reading.map((r) => LinkCard({ icon: BOOK_ICON, title: r.title, meta: r.source, url: r.url })).join("")}</div>`
      : "",

    `<label class="done"><input type="checkbox" data-action="toggle-done"${isDone ? " checked" : ""}> I can explain this level</label>`
  ].join("");
}
