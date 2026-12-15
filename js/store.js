/* ==========================================================================
   store.js — all app state in one object, plus a tiny subscribe/setState.

   React later, one line each:
     course, glossary, timeline, tryIt → data from api.js (React Query / useEffect)
     level      → useQuery(["level", levelId])
     levelId    → useState (or the router: /level/:id)
     traffic    → useState(level.simulation.startTraffic)
     done       → useLocalStorage(STORAGE_KEYS.done, {})
     glossary filters → useState
   ========================================================================== */
import { STORAGE_KEYS } from "./config.js";
import { loadJSON, saveJSON } from "./utils/storage.js";

const state = {
  course: null,          // GET /course
  glossaryTerms: [],     // GET /glossary
  timeline: [],          // GET /timeline
  tryIt: [],             // GET /try-it

  levelId: 0,
  level: null,           // GET /levels/:id
  nodesById: {},
  traffic: 20,
  loadInfo: { load: {}, passRatio: 1, dropper: null },

  done: loadJSON(STORAGE_KEYS.done, {}),
  glossaryPart: "all",
  glossaryQuery: ""
};

const listeners = new Set();

export function getState() {
  return state;
}

/** Merge a patch, then tell listeners which keys changed. */
export function setState(patch) {
  Object.assign(state, patch);
  if ("done" in patch) saveJSON(STORAGE_KEYS.done, state.done);
  if ("levelId" in patch) saveJSON(STORAGE_KEYS.last, state.levelId);
  const keys = Object.keys(patch);
  listeners.forEach((fn) => fn(keys, state));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
