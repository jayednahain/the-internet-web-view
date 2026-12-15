/* ==========================================================================
   storage.js — localStorage that never throws (private mode, blocked storage).
   React later: wrap in a useLocalStorage(key, fallback) hook.
   ========================================================================== */

export function loadJSON(key, fallback) {
  try {
    return JSON.parse(window.localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function saveJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* progress just won't be remembered */
  }
}
