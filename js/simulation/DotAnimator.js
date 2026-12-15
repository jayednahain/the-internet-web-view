/* ==========================================================================
   DotAnimator.js — moves the request/response dots inside the SVG.

   Rules:
   - gold dot = request, white dot = response
   - hollow dot = handshake round trip (no data yet); the last round trip is solid
   - a dot that hits a full "dropsWhenFull" node fades out red;
     if the level has resendDropped, the same packet is sent again shortly after

   React later:
     const ref = useRef(null);
     useEffect(() => {
       const a = new DotAnimator(ref.current, () => latest.current);
       a.start(); return () => a.stop();
     }, []);
   ========================================================================== */
import { COLORS, SIM } from "../config.js";

const SVG_NS = "http://www.w3.org/2000/svg";

export class DotAnimator {
  /**
   * @param {SVGGElement} layer  where dots are drawn
   * @param {() => {sim, nodesById, traffic, loadInfo}} getScene  latest scene, read every frame
   */
  constructor(layer, getScene) {
    this.layer = layer;
    this.getScene = getScene;
    this.dots = [];
    this.pending = [];
    this.spawnCarry = 0;
    this.lastFrame = 0;
    this.frameId = 0;
    this.tick = this.tick.bind(this);
  }

  start() {
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) this.frameId = requestAnimationFrame(this.tick);
  }

  stop() {
    cancelAnimationFrame(this.frameId);
    this.reset();
  }

  /** Call when the level changes. */
  reset() {
    this.dots = [];
    this.pending = [];
    this.layer.innerHTML = "";
  }

  /* ---- private ---- */

  pickRoute(routes) {
    const roll = Math.random();
    let sum = 0;
    for (const r of routes) { sum += r.weight; if (roll <= sum) return r; }
    return routes[routes.length - 1];
  }

  style(dot) {
    const back = dot.turnCount % 2 === 1;
    const color = back ? COLORS.response : COLORS.request;
    const handshake = Math.floor(dot.turnCount / 2) < dot.rounds - 1;
    const el = dot.el;
    if (handshake) {
      el.setAttribute("fill", "none"); el.setAttribute("stroke", color); el.setAttribute("stroke-width", "2"); el.setAttribute("r", "4");
    } else {
      el.setAttribute("fill", color); el.setAttribute("stroke", "none"); el.setAttribute("r", back ? "3" : "4");
    }
  }

  spawn(scene, route, forceDelivered) {
    route = route || this.pickRoute(scene.sim.routes);
    const points = route.path.map((id) => scene.nodesById[id]);
    const dropAt = points.findIndex((p) => p.dropsWhenFull);
    const dropped = !forceDelivered && dropAt > 0 && Math.random() > scene.loadInfo.passRatio;
    const rounds = dropped || route.oneWay ? 1 : route.roundTrips || 1;

    let path;
    const turns = [];
    if (dropped) {
      path = points.slice(0, dropAt + 1);
    } else {
      path = [points[0]];
      for (let r = 0; r < rounds; r++) {
        path = path.concat(points.slice(1));
        if (route.oneWay) break;
        turns.push(path.length - 1);
        path = path.concat(points.slice(0, -1).reverse());
        if (r < rounds - 1) turns.push(path.length - 1);
      }
    }

    const el = document.createElementNS(SVG_NS, "circle");
    el.setAttribute("cx", points[0].x);
    el.setAttribute("cy", points[0].y);
    this.layer.appendChild(el);

    const dot = { path, turns, turnCount: 0, rounds, segment: 0, progress: 0, el, dropped, route, opacity: 1 };
    this.style(dot);
    this.dots.push(dot);
  }

  remove(i) {
    this.dots[i].el.remove();
    this.dots.splice(i, 1);
  }

  step(scene, dot, i, seconds) {
    if (dot.segment >= dot.path.length - 1) {
      if (!dot.dropped) { this.remove(i); return; }
      dot.opacity -= seconds * 2.5; // fade out in red
      dot.el.setAttribute("fill", COLORS.hot);
      dot.el.setAttribute("stroke", "none");
      dot.el.setAttribute("opacity", Math.max(0, dot.opacity));
      if (dot.opacity <= 0) {
        if (scene.sim.resendDropped) this.pending.push({ wait: SIM.resendDelay, route: dot.route });
        this.remove(i);
      }
      return;
    }
    const from = dot.path[dot.segment];
    const to = dot.path[dot.segment + 1];
    const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
    const slow = to.capacity && scene.loadInfo.load[to.id] > to.capacity ? SIM.overloadSlowdown : 1;

    dot.progress += (seconds * SIM.dotSpeed * slow) / length;
    if (dot.progress >= 1) {
      dot.progress = 0;
      dot.segment++;
      if (dot.turns.includes(dot.segment)) { dot.turnCount++; this.style(dot); }
      return;
    }
    dot.el.setAttribute("cx", (from.x + (to.x - from.x) * dot.progress).toFixed(1));
    dot.el.setAttribute("cy", (from.y + (to.y - from.y) * dot.progress).toFixed(1));
  }

  tick(time) {
    const seconds = Math.min(0.05, (time - (this.lastFrame || time)) / 1000);
    this.lastFrame = time;
    const scene = this.getScene();

    if (scene && scene.sim && !document.hidden) {
      // Visual rate only: more traffic = more dots, capped for performance.
      const perSecond = Math.min(34, 2 + scene.traffic / 12);
      this.spawnCarry += perSecond * seconds;
      while (this.spawnCarry >= 1 && this.dots.length < SIM.maxDots) { this.spawn(scene); this.spawnCarry--; }
      if (this.spawnCarry >= 1) this.spawnCarry = 0;

      for (let p = this.pending.length - 1; p >= 0; p--) {
        this.pending[p].wait -= seconds;
        if (this.pending[p].wait <= 0) {
          const job = this.pending.splice(p, 1)[0];
          if (this.dots.length < SIM.maxDots) this.spawn(scene, job.route, true);
        }
      }
      for (let i = this.dots.length - 1; i >= 0; i--) this.step(scene, this.dots[i], i, seconds);
    }
    this.frameId = requestAnimationFrame(this.tick);
  }
}
