/* ==========================================================================
   StageHeader.js — progress bar, and the strip under the level title:
   Part 1 shows the journey (Click › DNS › …); Part 2 shows a year line.
   ========================================================================== */
import { clamp, escapeHtml, plainText } from "../utils/format.js";

/** "Part 1 · Find it · Level 0 of 18" + one segment per level. */
export function Progress({ course, level }) {
  const last = course.levels.length - 1;
  const firstOfPart2 = course.levels.find((l) => l.part === 2)?.id;
  const segments = course.levels
    .map((l) => {
      const cls = [l.id <= level.id ? "is-on" : "", l.id === firstOfPart2 ? "is-gap" : ""].join(" ").trim();
      return `<button type="button" data-level="${l.id}" class="${cls}" aria-label="Level ${l.id}: ${escapeHtml(plainText(l.title))}"></button>`;
    })
    .join("");
  return (
    `<span class="progress__label"><b>Part ${level.part} · ${escapeHtml(level.category.name)}</b> · Level ${level.id} of ${last}</span>` +
    `<div class="progress__segments">${segments}</div>`
  );
}

/** Part 1: Click › DNS › Packets … with the current step highlighted. */
function Journey({ course, level }) {
  const items = course.journey
    .map((step, k) => {
      const cls = step.levelId === level.id ? "is-on" : step.levelId < level.id ? "is-past" : "";
      return (
        (k ? '<span class="journey__sep" aria-hidden="true">›</span>' : "") +
        `<button type="button" data-level="${step.levelId}" class="${cls}"${cls === "is-on" ? ' aria-current="step"' : ""}>${escapeHtml(step.label)}</button>`
      );
    })
    .join("");
  return `<div class="journey" role="group" aria-label="Where you are on the journey">${items}</div>`;
}

/** Part 2: a line from 1965 to 2026 with one dot per invention. */
function YearLine({ course, level }) {
  const { from, to } = course.timelineRange;
  const pos = (year) => ((year - from) / (to - from)) * 100;
  const dots = course.levels
    .filter((l) => l.part === 2)
    .map((l) =>
      `<button type="button" data-level="${l.id}" class="yearline__dot${l.id === level.id ? " is-on" : ""}" ` +
      `style="left:${pos(l.year).toFixed(2)}%" aria-label="${escapeHtml(l.yearLabel + ": " + l.event)}"></button>`
    )
    .join("");
  const labelPos = clamp(pos(level.year), 12, 88);
  return (
    `<div class="yearline" role="group" aria-label="Timeline ${from} to ${to}">` +
    `<div class="yearline__bar"></div><span class="yearline__end">${from}</span><span class="yearline__end yearline__end--right">${to}</span>` +
    dots +
    `<span class="yearline__label" style="left:${labelPos}%">${escapeHtml(level.yearLabel + " · " + level.event)}</span></div>`
  );
}

export function Track({ course, level }) {
  return level.part === 1 ? Journey({ course, level }) : YearLine({ course, level });
}
