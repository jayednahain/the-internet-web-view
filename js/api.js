/* ==========================================================================
   api.js — the only file that knows where data comes from.
   Every function returns a Promise of plain JSON, exactly like a REST API.

   React later: call these from React Query / SWR, or from useEffect.
   e.g. const { data } = useQuery(["level", id], () => getLevel(id));
   ========================================================================== */
import { API } from "./config.js";

const cache = new Map();

function url(path) {
  return API.baseUrl + path + (API.useJsonExtension ? ".json" : "");
}

/** GET with an in-memory cache, so going back to a level is instant. */
async function get(path) {
  if (cache.has(path)) return cache.get(path);
  const request = fetch(url(path), { headers: { Accept: "application/json" } }).then((res) => {
    if (!res.ok) throw new Error("GET " + path + " failed: " + res.status);
    return res.json();
  });
  cache.set(path, request);
  request.catch(() => cache.delete(path)); // allow a retry after an error
  return request;
}

export const getCourse = () => get(API.endpoints.course);
export const getLevel = (id) => get(API.endpoints.level(id));
export const getGlossary = () => get(API.endpoints.glossary);
export const getTimeline = () => get(API.endpoints.timeline);
export const getTryIt = () => get(API.endpoints.tryIt);
