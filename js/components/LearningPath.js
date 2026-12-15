/* ==========================================================================
   LearningPath.js — every level, grouped Part → Category → Level cards.
   Props: course, currentId, done ({ [id]: true })
   ========================================================================== */
import { escapeHtml, plainText } from "../utils/format.js";

function LevelCard({ summary, isCurrent, isDone }) {
  const meta = (summary.yearLabel ? " · " + escapeHtml(summary.yearLabel) : "") + (isDone ? ' · <span class="tick">✓ done</span>' : "");
  return (
    `<button type="button" class="level-card${isCurrent ? " is-current" : ""}" data-level="${summary.id}">` +
    `<small>Level ${summary.id}${meta}</small>${escapeHtml(plainText(summary.title))}</button>`
  );
}

function Category({ category, course, currentId, done }) {
  const doneCount = category.levelIds.filter((id) => done[id]).length;
  const total = category.levelIds.length;
  const complete = doneCount === total;
  const cards = category.levelIds
    .map((id) => LevelCard({ summary: course.levels[id], isCurrent: id === currentId, isDone: !!done[id] }))
    .join("");
  return (
    `<div class="category"><div class="category__head">` +
    `<h3 class="category__name">${escapeHtml(category.name)}</h3><span class="category__about">${escapeHtml(category.about)}</span>` +
    `<span class="category__count${complete ? " is-complete" : ""}">${complete ? "✓ complete" : doneCount + " / " + total}</span>` +
    `</div><div class="cards">${cards}</div></div>`
  );
}

export function LearningPath({ course, currentId, done }) {
  return course.parts
    .map(
      (part) =>
        `<h3 class="path__part">${escapeHtml(part.title)}</h3><div class="path__categories">` +
        part.categories.map((category) => Category({ category, course, currentId, done })).join("") +
        `</div>`
    )
    .join("");
}
