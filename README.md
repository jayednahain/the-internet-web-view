# The internet, level by level

**Live site:** https://jayednahain.github.io/the-internet-web-view/

An interactive beginner course on how the internet works, in 19 animated levels.
Part 1 follows one click through DNS, packets, routers, undersea cables, TCP, TLS,
the server and the browser. Part 2 shows how each piece was invented, from ARPANET (1969)
to HTTP/3 (2022). Each level has an animated diagram with a traffic slider, plain-English
notes, examples, a glossary and a timeline.

---

An interactive course in plain HTML, CSS and JavaScript (no frameworks, no build step).
All course content lives in JSON files shaped like API responses, so you can later
swap them for a real backend and move the UI to React without rewriting the content.

## Run it

The page loads JSON with `fetch()` and uses ES modules, so it needs a small local
server (double-clicking `index.html` will show a "could not load" message).
Pick any one:

```bash
npx serve .                 # Node
python -m http.server 8000  # Python, then open http://localhost:8000
```

Or in VS Code: install **Live Server** → right-click `index.html` → *Open with Live Server*.

## Folder structure

```
internet-course/
├── index.html                  page skeleton (empty containers, filled by JS)
├── css/
│   ├── tokens.css              colours, fonts, sizes (change the look here)
│   ├── base.css                reset + plain elements
│   ├── layout.css              page regions + phone / tablet / desktop breakpoints
│   └── components.css          one block per component (matches js/components/)
├── js/
│   ├── main.js                 the "App": loads data, renders, handles clicks
│   ├── config.js               API URLs, colours, animation settings
│   ├── api.js                  the ONLY file that fetches data
│   ├── store.js                all state + setState/subscribe
│   ├── utils/
│   │   ├── format.js           escapeHtml, richText (mini-Markdown), percent…
│   │   └── storage.js          safe localStorage
│   ├── simulation/
│   │   ├── load.js             pure maths: how busy is each part
│   │   └── DotAnimator.js      moves the request/response dots
│   └── components/             each returns HTML from props (like React)
│       ├── StageHeader.js      Progress, Track (journey strip / year line)
│       ├── Diagram.js          DiagramEdges, DiagramNodes
│       ├── shapes.js           SVG icon per node kind
│       ├── Meters.js           live load bars + status line
│       ├── Panel.js            the explanation column
│       ├── LearningPath.js     Part → Category → Level cards
│       └── Sections.js         Timeline, Glossary, TryIt
└── data/                       ← future API responses
    ├── course.json             GET /course
    ├── levels/level-00.json …  GET /levels/:id   (19 files, 0–18)
    ├── glossary.json           GET /glossary
    ├── timeline.json           GET /timeline
    └── try-it.json             GET /try-it
```

## Screen sizes

| Size    | Width       | Layout |
|---------|-------------|--------|
| Phone   | < 600px     | One column, bigger diagram labels, small sublabels hidden |
| Tablet  | 600–1023px  | One column, diagram centred (max 760px), link cards in 2 columns |
| Desktop | ≥ 1024px    | Diagram on the left (sticky), explanation on the right |

## Data model

### Categories

Content is grouped **Part → Category → Level**:

| Part | Category | Levels |
|------|----------|--------|
| 1 · The journey of one click | `find-it` Find it | 0 The click, 1 DNS |
| | `travel` Travel | 2 Packets, 3 Routers & ISPs, 4 Undersea cables |
| | `talk-safely` Talk safely | 5 TCP, 6 TLS |
| | `arrive` Arrive | 7 The server answers, 8 The browser draws |
| 2 · Problems → inventions | `birth` Birth | 9 ARPANET, 10 TCP/IP, 11 DNS (1983) |
| | `the-web` The Web | 12 The Web, 13 HTTPS, 14 CDNs |
| | `everyone-everywhere` Everyone, everywhere | 15 NAT & IPv6, 16 Mobile |
| | `faster` Faster | 17 HTTP/2, 18 HTTP/3 |

### `GET /course` → `data/course.json`

```jsonc
{
  "title": "...", "subtitle": "...",
  "companion": { "title": "...", "url": "..." },
  "timelineRange": { "from": 1965, "to": 2026 },
  "journey": [{ "label": "DNS", "levelId": 1 }],             // Part 1 strip
  "parts": [{ "id": 1, "title": "...",
              "categories": [{ "id": "find-it", "name": "Find it", "about": "...", "levelIds": [0, 1] }] }],
  "levels": [{ "id": 9, "slug": "1969-arpanet", "part": 2, "categoryId": "birth",
               "title": "1969: **ARPANET**", "year": 1969, "yearLabel": "1969", "event": "ARPANET" }]
}
```

### `GET /levels/:id` → `data/levels/level-NN.json`

```jsonc
{
  "id": 4, "slug": "under-the-ocean", "part": 1, "categoryId": "travel",
  "title": "Under the **ocean**", "subtitle": "...",
  "category": { "id": "travel", "name": "Travel", "part": 1 },
  "cost": "**Dhaka → Singapore and back:** ...",
  "simulation": {
    "startTraffic": 1200, "unit": "requests / s", "resendDropped": false,
    "nodes":  [{ "id": "c4", "kind": "cable", "x": 315, "y": 105, "label": "Cox’s Bazar",
                 "sublabel": "SEA-ME-WE 4", "capacity": 800, "dropsWhenFull": false, "symbol": "" }],
    "routes": [{ "path": ["u", "isp", "c4", "sg", "s"], "weight": 0.32, "oneWay": false, "roundTrips": 1 }],
    "extraEdges": [["a", "b"]]
  },
  "content": {
    "story": ["..."], "comparison": "...", "whatBreaksNext": "...",
    "gain": { "title": "What this level gives you", "text": "..." },
    "realLifeExamples": ["...", "...", "..."],
    "systemDesign": ["...", "...", "..."],
    "watchOut": "...",
    "resources": [{ "name": "Fibre", "detail": "..." }],
    "words":     [{ "term": "Latency", "meaning": "..." }],
    "videos":    [{ "title": "...", "channel": "...", "url": "..." }],
    "reading":   [{ "title": "...", "source": "...", "url": "..." }]
  }
}
```

Simulation notes:
- `x`, `y` are positions in a 640 × 400 SVG.
- `kind` picks the icon in `js/components/shapes.js` (users, laptop, phone, server, db, cache, lb, cdn, router, isp, dns, cable, tower, nat, imp, file, step, sat, ca, spy).
- `capacity` = requests/second before the part turns red (0 or missing = not measured).
- Route `weight`s in a level add up to 1. `roundTrips: 2` = one handshake + the real request.
- `dropsWhenFull` = this part drops packets when over capacity; `resendDropped` = TCP sends them again.

### Text format

Text fields use a tiny Markdown subset: `**bold**`, `*italic*`, `` `code` ``.
`richText()` in `js/utils/format.js` escapes the text first, then converts those three, so it is safe.

## Moving to a real API

Edit `js/config.js` only:

```js
export const API = {
  baseUrl: "https://api.example.com/v1",
  useJsonExtension: false,
  endpoints: { course: "/course", level: (id) => "/levels/" + id, glossary: "/glossary", timeline: "/timeline", tryIt: "/try-it" }
};
```

Your backend just has to return the same JSON shapes as the files in `data/`.

## Moving to React

| Now (vanilla)                         | React                                                        |
|---------------------------------------|--------------------------------------------------------------|
| `css/*.css`                           | import once in `main.jsx`, or split `components.css` into CSS modules |
| `api.js`                              | keep as-is; call through React Query / SWR                   |
| `store.js` state                      | `useState` / Context (or Zustand); see the comments in the file |
| `simulation/load.js`                  | keep as-is; `useMemo(() => computeLoad(sim, traffic))`       |
| `simulation/DotAnimator.js`           | keep as-is; start in `useEffect` with a `ref` to the dots `<g>` |
| `components/*.js` (return HTML)       | same names as `.jsx` components returning JSX                 |
| `data-level="3"` + delegated click    | `onClick={() => goToLevel(3)}`                               |
| `#level-3` URL hash                   | React Router: `/level/:id`                                   |
| `richText(md)`                        | `<span dangerouslySetInnerHTML={{ __html: richText(md) }} />` or a Markdown component |

Suggested React tree:

```
<App>
  <Header />  <Legend />
  <Lesson>
    <Stage>  <Progress/> <Track/> <Diagram/> <TrafficControls/> </Stage>
    <Panel>  <Meters/> <Callout/>… <LinkCard/>… </Panel>
  </Lesson>
  <LearningPath />  <Timeline />  <Glossary />  <TryIt />
</App>
```

## Editing content

- Change text: edit the JSON in `data/levels/`.
- Add a level: create `level-19.json`, then add it to `levels` and to a category's `levelIds` in `course.json`.
- Change colours: `css/tokens.css` (and `COLORS` in `js/config.js` for the SVG).

The traffic numbers and capacities in the diagrams are teaching numbers, chosen so each idea shows up clearly.
