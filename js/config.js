/* ==========================================================================
   config.js — every setting in one place.
   To switch from local JSON files to a real backend, change API only.
   ========================================================================== */

export const API = {
  // Today: static JSON files next to index.html.
  // Later: e.g. baseUrl: "https://api.example.com/v1" and set useJsonExtension to false.
  baseUrl: "./data",
  useJsonExtension: true,
  endpoints: {
    course: "/course",              // GET → parts, categories, level summaries
    level: (id) => "/levels/level-" + String(id).padStart(2, "0"), // GET → one full level
    glossary: "/glossary",          // GET → all terms
    timeline: "/timeline",          // GET → history events
    tryIt: "/try-it"                // GET → hands-on commands
  }
};

export const STORAGE_KEYS = {
  done: "internet-course:done",     // { [levelId]: true }
  last: "internet-course:last"      // last level opened
};

export const COLORS = {
  idle: "#5b5e6b",
  ok: "#3ccf91",
  busy: "#ff9f43",
  hot: "#ff4d5e",
  request: "#f2c14e",
  response: "#e8ecf5"
};

export const SIM = {
  busyAt: 0.7,              // load share where a part turns orange
  dotSpeed: 230,            // SVG pixels per second
  overloadSlowdown: 0.3,    // dots crawl into an overloaded part
  maxDots: 170,             // keeps old phones smooth
  resendDelay: 0.35,        // seconds before a dropped packet is sent again
  sliderMin: 10,            // requests per second at slider 0
  sliderDecade: 40          // slider steps per ×10 traffic (log scale)
};
