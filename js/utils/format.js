/* ==========================================================================
   format.js — small pure helpers. Copy as-is into a React project.
   ========================================================================== */

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/** Escape text before putting it into an HTML string. */
export function escapeHtml(text) {
  return String(text ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/**
 * The JSON uses a tiny Markdown subset: **bold**, *italic*, `code`.
 * This turns it into safe HTML (text is escaped first).
 * React later: render with <span dangerouslySetInnerHTML={{ __html: richText(s) }} />
 * or swap for a Markdown component.
 */
export function richText(md) {
  return String(md ?? "")
    .split("`")
    .map((part, i) =>
      i % 2
        ? "<code>" + escapeHtml(part) + "</code>"
        : escapeHtml(part).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, "<i>$1</i>")
    )
    .join("");
}

/** Title without markup, for aria-labels and cards. */
export function plainText(md) {
  return String(md ?? "").replace(/\*\*|\*|`/g, "");
}

export function percent(share) {
  if (share > 0 && share < 0.01) return "<1%";
  return Math.round(share * 100) + "%";
}
