/**
 * Geometry behind the free STL Splitter and STL Hollower.
 *
 * Everything here is plain arithmetic on triangles, in millimetres, so it runs in
 * a browser worker and never needs a server. Both tools only ever add surfaces
 * that share their edges exactly with the surfaces next to them, so a closed
 * model stays closed.
 */

export type Axis = 0 | 1 | 2;

/** A message that is safe to show to the visitor */
export class MeshToolError extends Error {}

export interface Mesh {
  /** x, y, z per vertex */
  v: Float32Array;
  /** Three vertex numbers per triangle, counter-clockwise from outside */
  t: Uint32Array;
}

/* ------------------------------- Basics ------------------------------- */

/** Joins corners that share a position, and drops triangles with no area. */
export function weld(p: Float32Array): Mesh {
  const corners = Math.floor(p.length / 9) * 3;
  let slots = 16;
  while (slots < corners * 2) slots *= 2;
  const mask = slots - 1;
  const table = new Int32Array(slots).fill(-1);
  const v = new Float32Array(corners * 3);
  const index = new Uint32Array(corners);
  const bits = new Int32Array(v.buffer);
  let count = 0;

  for (let c = 0; c < corners; c++) {
    // Adding 0 turns -0 into 0, which is the same place with different bits
    const o = count * 3;
    v[o] = p[c * 3] + 0;
    v[o + 1] = p[c * 3 + 1] + 0;
    v[o + 2] = p[c * 3 + 2] + 0;
    let h =
      Math.imul(bits[o], 73856093) ^ Math.imul(bits[o + 1], 19349663) ^ Math.imul(bits[o + 2], 83492791);
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
    let slot = (h ^ (h >>> 13)) & mask;
    for (;;) {
      const other = table[slot];
      if (other === -1) {
        table[slot] = count;
        index[c] = count++;
        break;
      }
      const q = other * 3;
      if (v[q] === v[o] && v[q + 1] === v[o + 1] && v[q + 2] === v[o + 2]) {
        index[c] = other;
        break;
      }
      slot = (slot + 1) & mask;
    }
  }

  const t = new Uint32Array(corners);
  let n = 0;
  for (let i = 0; i < corners; i += 3) {
    const a = index[i], b = index[i + 1], c = index[i + 2];
    if (a === b || b === c || c === a) continue;
    t[n++] = a;
    t[n++] = b;
    t[n++] = c;
  }
  return { v: v.slice(0, count * 3), t: t.slice(0, n) };
}

/** Back to a flat list of corners, which is what STL files and the viewer use. */
export function unweld({ v, t }: Mesh): Float32Array {
  const out = new Float32Array(t.length * 3);
  for (let i = 0; i < t.length; i++) {
    out[i * 3] = v[t[i] * 3];
    out[i * 3 + 1] = v[t[i] * 3 + 1];
    out[i * 3 + 2] = v[t[i] * 3 + 2];
  }
  return out;
}

export function bounds(v: Float32Array): { min: number[]; max: number[]; size: number[] } {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < v.length; i++) {
    const axis = i % 3;
    if (v[i] < min[axis]) min[axis] = v[i];
    if (v[i] > max[axis]) max[axis] = v[i];
  }
  return { min, max, size: max.map((high, axis) => high - min[axis]) };
}

export function signedVolume({ v, t }: Mesh): number {
  let sum = 0;
  const ox = v[0], oy = v[1], oz = v[2];
  for (let i = 0; i < t.length; i += 3) {
    const a = t[i] * 3, b = t[i + 1] * 3, c = t[i + 2] * 3;
    const ax = v[a] - ox, ay = v[a + 1] - oy, az = v[a + 2] - oz;
    const bx = v[b] - ox, by = v[b + 1] - oy, bz = v[b + 2] - oz;
    const cx = v[c] - ox, cy = v[c + 1] - oy, cz = v[c + 2] - oz;
    sum += ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx);
  }
  return sum / 6;
}

function flip(t: Uint32Array): Uint32Array {
  const out = t.slice();
  for (let i = 0; i < out.length; i += 3) {
    out[i + 1] = t[i + 2];
    out[i + 2] = t[i + 1];
  }
  return out;
}

/** Scales to millimetres and makes sure the surface faces outwards. */
export function prepare(positions: Float32Array, mmPerUnit: number): Mesh {
  const scaled = mmPerUnit === 1 ? positions : positions.map((value) => value * mmPerUnit);
  const mesh = weld(scaled);
  if (mesh.t.length === 0) throw new MeshToolError('No 3D shape was found in this file.');
  return signedVolume(mesh) < 0 ? { v: mesh.v, t: flip(mesh.t) } : mesh;
}

/* ------------------------------ Flat cuts ------------------------------ */

/** One filled area of the cut face: an outline and the holes inside it. */
interface Region {
  outer: number[];
  holes: number[][];
  /** The mesh runs the other way round here, so its face has to as well */
  reversed: boolean;
}

interface Cut {
  axis: Axis;
  at: number;
  /** Vertices of the original mesh, followed by the ones made by the cut */
  v: number[];
  low: number[];
  high: number[];
  regions: Region[];
  hadGaps: boolean;
}

/** A round hole to leave open in a cut face */
interface Spot {
  region: Region;
  u: number;
  w: number;
  r: number;
}

const CIRCLE_STEPS = 32;

/**
 * Moves the cut by a hair when a corner of the model sits exactly on it. Every
 * corner is then clearly on one side, which keeps the cut face free of slivers.
 */
function clearOfCorners(mesh: Mesh, axis: Axis, at: number): number {
  const scale = Math.max(1, ...bounds(mesh.v).size);
  const near = scale * 2e-6;
  const step = Math.max(scale * 1e-5, 0.001);
  const close: number[] = [];
  for (let i = axis; i < mesh.v.length; i += 3) {
    if (Math.abs(mesh.v[i] - at) < step * 42) close.push(mesh.v[i]);
  }
  if (close.length === 0) return Math.fround(at);
  close.sort((a, b) => a - b);

  let best = at;
  let bestRoom = -1;
  for (let k = 0; k <= 80; k++) {
    const candidate = Math.fround(at + Math.ceil(k / 2) * (k % 2 ? 1 : -1) * step);
    let lo = 0;
    let hi = close.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (close[mid] < candidate) lo = mid + 1;
      else hi = mid;
    }
    const room = Math.min(
      lo < close.length ? close[lo] - candidate : Infinity,
      lo > 0 ? candidate - close[lo - 1] : Infinity
    );
    if (room > near) return candidate;
    if (room > bestRoom) {
      bestRoom = room;
      best = candidate;
    }
  }
  return best;
}

function cutMesh(mesh: Mesh, axis: Axis, wanted: number): Cut {
  const at = clearOfCorners(mesh, axis, wanted);
  const count = mesh.v.length / 3;
  const v: number[] = Array.from(mesh.v);
  const low: number[] = [];
  const high: number[] = [];
  const crossing = new Map<number, number>();
  /** Edges of the low side's cut face, by starting vertex */
  const edges = new Map<number, number[]>();
  const u = (axis + 1) % 3;
  const w = (axis + 2) % 3;

  const cross = (a: number, b: number): number => {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const key = lo * count + hi;
    const known = crossing.get(key);
    if (known !== undefined) return known;
    const da = mesh.v[lo * 3 + axis];
    const s = (at - da) / (mesh.v[hi * 3 + axis] - da);
    const point = [0, 0, 0];
    point[axis] = at;
    for (const k of [u, w]) {
      point[k] = Math.fround(mesh.v[lo * 3 + k] + s * (mesh.v[hi * 3 + k] - mesh.v[lo * 3 + k]));
    }
    const id = v.length / 3;
    v.push(point[0], point[1], point[2]);
    crossing.set(key, id);
    return id;
  };

  for (let i = 0; i < mesh.t.length; i += 3) {
    const tri = [mesh.t[i], mesh.t[i + 1], mesh.t[i + 2]];
    const up = tri.map((id) => mesh.v[id * 3 + axis] >= at);
    const ups = Number(up[0]) + Number(up[1]) + Number(up[2]);
    if (ups === 0) low.push(...tri);
    else if (ups === 3) high.push(...tri);
    else {
      // Turn the triangle so that `a` is the corner on its own
      const alone = up.indexOf(ups === 1);
      const a = tri[alone], b = tri[(alone + 1) % 3], c = tri[(alone + 2) % 3];
      const p = cross(a, b);
      const q = cross(a, c);
      (ups === 1 ? high : low).push(a, p, q);
      (ups === 1 ? low : high).push(p, b, c, p, c, q);
      const [from, to] = ups === 1 ? [p, q] : [q, p];
      const list = edges.get(from);
      if (list) list.push(to);
      else edges.set(from, [to]);
    }
  }

  const { loops, hadGaps } = traceLoops(edges, v, u, w);
  return { axis, at, v, low, high, regions: groupLoops(loops, v, u, w), hadGaps };
}

/** Follows the edges of the cut face round into closed outlines. */
function traceLoops(edges: Map<number, number[]>, v: number[], u: number, w: number) {
  const loops: number[][] = [];
  const open: number[][] = [];

  // Loose ends first, so that a broken outline is walked from its real start
  const incoming = new Map<number, number>();
  for (const list of edges.values()) for (const to of list) incoming.set(to, (incoming.get(to) ?? 0) + 1);
  const starts = [...edges.keys()];
  const loose = starts.filter((id) => edges.get(id)!.length > (incoming.get(id) ?? 0));

  for (const start of [...loose, ...starts]) {
    while (edges.get(start)?.length) {
      const path = [start];
      const place = new Map([[start, 0]]);
      for (;;) {
        const next = edges.get(path[path.length - 1])?.pop();
        if (next === undefined) break;
        const seen = place.get(next);
        if (seen === undefined) {
          place.set(next, path.length);
          path.push(next);
          continue;
        }
        // Back at a point already passed: that stretch is a finished outline
        const loop = path.splice(seen);
        for (const id of loop) place.delete(id);
        if (loop.length > 2) loops.push(loop);
        if (path.length === 0) break;
        place.set(next, path.length);
        path.push(next);
      }
      if (path.length > 1) open.push(path);
    }
  }

  // A model with holes in its surface leaves broken outlines. Join nearest ends.
  const hadGaps = open.length > 0;
  while (open.length > 0) {
    const chain = open.pop()!;
    for (;;) {
      const end = chain[chain.length - 1] * 3;
      const gap = (id: number) => Math.hypot(v[id * 3 + u] - v[end + u], v[id * 3 + w] - v[end + w]);
      let best = -1;
      let bestGap = gap(chain[0]);
      open.forEach((other, i) => {
        if (gap(other[0]) < bestGap) {
          bestGap = gap(other[0]);
          best = i;
        }
      });
      if (best === -1) break;
      chain.push(...open.splice(best, 1)[0]);
    }
    if (chain.length > 2) loops.push(chain);
  }
  return { loops, hadGaps };
}

export function loopArea(loop: number[], v: number[], u: number, w: number): number {
  let sum = 0;
  const ou = v[loop[0] * 3 + u];
  const ow = v[loop[0] * 3 + w];
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
    sum +=
      (v[loop[j] * 3 + u] - ou) * (v[loop[i] * 3 + w] - ow) -
      (v[loop[i] * 3 + u] - ou) * (v[loop[j] * 3 + w] - ow);
  }
  return sum / 2;
}

export function insideLoop(x: number, y: number, loop: number[], v: number[], u: number, w: number): boolean {
  let inside = false;
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
    const xi = v[loop[i] * 3 + u], yi = v[loop[i] * 3 + w];
    const xj = v[loop[j] * 3 + u], yj = v[loop[j] * 3 + w];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Works out which outlines are holes, and which solid area each one sits in. */
function groupLoops(loops: number[][], v: number[], u: number, w: number): Region[] {
  const sized = loops.map((loop) => ({ loop, area: loopArea(loop, v, u, w) }));
  const outers = sized
    .filter(({ area }) => area >= 0)
    .sort((a, b) => a.area - b.area)
    .map(({ loop, area }) => ({ area, region: { outer: loop, holes: [], reversed: false } as Region }));
  const orphans: Region[] = [];

  for (const { loop, area } of sized) {
    if (area >= 0) continue;
    const home = outers.find(
      (candidate) =>
        candidate.area > -area &&
        // Outlines can touch at a point, so go by most of a few samples
        [0, 0.27, 0.61].filter((share) => {
          const id = loop[Math.floor(share * loop.length)] * 3;
          return insideLoop(v[id + u], v[id + w], candidate.region.outer, v, u, w);
        }).length >= 2
    );
    if (home) home.region.holes.push(loop);
    else orphans.push({ outer: loop.slice().reverse(), holes: [], reversed: true });
  }
  return [...outers.map(({ region }) => region), ...orphans];
}

/**
 * Fills the cut face for the low side, which looks up along the axis. The high
 * side uses the same triangles turned over. Each spot is left open and its ring
 * of vertices is returned, running counter-clockwise.
 */
function fillCut(cut: Cut, spots: Spot[] = []): { face: number[]; rings: number[][] } {
  const { v, axis, at } = cut;
  const u = (axis + 1) % 3;
  const w = (axis + 2) % 3;
  const rings = spots.map((spot) => addRing(v, axis, at, spot));
  const face: number[] = [];

  for (const region of cut.regions) {
    const extra = rings.filter((_, i) => spots[i].region === region).map((ring) => ring.slice().reverse());
    const triangles = fillPolygon(v, u, w, region.outer, [...region.holes, ...extra]);
    if (region.reversed) {
      for (let i = 0; i < triangles.length; i += 3) face.push(triangles[i], triangles[i + 2], triangles[i + 1]);
    } else {
      for (const id of triangles) face.push(id);
    }
  }
  return { face, rings };
}

function addRing(v: number[], axis: Axis, at: number, { u, w, r }: { u: number; w: number; r: number }): number[] {
  const ring: number[] = [];
  for (let i = 0; i < CIRCLE_STEPS; i++) {
    const angle = (i / CIRCLE_STEPS) * Math.PI * 2;
    const point = [0, 0, 0];
    point[axis] = Math.fround(at);
    point[(axis + 1) % 3] = Math.fround(u + r * Math.cos(angle));
    point[(axis + 2) % 3] = Math.fround(w + r * Math.sin(angle));
    ring.push(v.length / 3);
    v.push(point[0], point[1], point[2]);
  }
  return ring;
}

/* ------------------------- Filling an outline ------------------------- */

/**
 * Turns an outline with holes into triangles by clipping ears. Every vertex on
 * the outline is used, even ones along a straight line: skipping those would
 * leave hairline gaps against the side walls.
 */
export function fillPolygon(
  v: ArrayLike<number>,
  u: number,
  w: number,
  outer: number[],
  holes: number[][]
): number[] {
  const X = (id: number) => v[id * 3 + u];
  const Y = (id: number) => v[id * 3 + w];
  const turn = (a: number, b: number, c: number) =>
    (X(b) - X(a)) * (Y(c) - Y(a)) - (X(c) - X(a)) * (Y(b) - Y(a));
  const same = (a: number, b: number) => a === b || (X(a) === X(b) && Y(a) === Y(b));

  const poly = holes.length > 0 ? joinHoles(outer, holes) : outer.slice();
  return clipEars(poly);

  /** Links each hole to the outline with a two-way cut, giving a single outline. */
  function joinHoles(outline: number[], all: number[][]): number[] {
    let merged = outline.slice();
    const leftmost = (loop: number[]) => loop.reduce((best, id, i) => (X(id) < X(loop[best]) ? i : best), 0);
    let waiting = all
      .map((loop) => {
        const start = leftmost(loop);
        return [...loop.slice(start), ...loop.slice(0, start)];
      })
      .sort((a, b) => X(a[0]) - X(b[0]));

    while (waiting.length > 0) {
      const later: number[][] = [];
      for (let h = 0; h < waiting.length; h++) {
        const hole = waiting[h];
        const at = findBridge(merged, hole, [...waiting.slice(h), ...later]);
        if (at === -1) {
          later.push(hole);
          continue;
        }
        merged = [...merged.slice(0, at + 1), ...hole, hole[0], ...merged.slice(at)];
      }
      if (later.length === waiting.length) {
        // Nothing is in clear view, which only damaged models cause. Use the nearest.
        const hole = later.shift()!;
        let at = 0;
        merged.forEach((id, i) => {
          if (distance(id, hole[0]) < distance(merged[at], hole[0])) at = i;
        });
        merged = [...merged.slice(0, at + 1), ...hole, hole[0], ...merged.slice(at)];
      }
      waiting = later;
    }
    return merged;
  }

  function distance(a: number, b: number): number {
    return (X(a) - X(b)) ** 2 + (Y(a) - Y(b)) ** 2;
  }

  function findBridge(merged: number[], hole: number[], blockers: number[][]): number {
    const m = hole[0];
    const order = merged.map((id, i) => ({ i, d: distance(id, m) })).sort((a, b) => a.d - b.d);
    const limit = Math.min(order.length, 400);
    for (let k = 0; k < limit; k++) {
      const i = order[k].i;
      const p = merged[i];
      const before = merged[(i + merged.length - 1) % merged.length];
      const after = merged[(i + 1) % merged.length];
      // The link has to leave this corner into the solid side
      const convex = turn(before, p, after) >= 0;
      const inA = turn(before, p, m) > 0;
      const inB = turn(p, after, m) > 0;
      if (!same(p, m) && !(convex ? inA && inB : inA || inB)) continue;
      if (!isBlocked(p, m, merged) && !blockers.some((loop) => isBlocked(p, m, loop))) return i;
    }
    return -1;
  }

  function isBlocked(p: number, m: number, loop: number[]): boolean {
    const loX = Math.min(X(p), X(m)), hiX = Math.max(X(p), X(m));
    const loY = Math.min(Y(p), Y(m)), hiY = Math.max(Y(p), Y(m));
    for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
      const a = loop[j];
      const b = loop[i];
      if (Math.max(X(a), X(b)) < loX || Math.min(X(a), X(b)) > hiX) continue;
      if (Math.max(Y(a), Y(b)) < loY || Math.min(Y(a), Y(b)) > hiY) continue;
      const a1 = same(a, p) || same(a, m);
      const b1 = same(b, p) || same(b, m);
      const sideA = turn(p, m, a);
      const sideB = turn(p, m, b);
      // A corner lying on the link blocks it
      if (!b1 && sideB === 0 && X(b) >= loX && X(b) <= hiX && Y(b) >= loY && Y(b) <= hiY) return true;
      if (a1 || b1) continue;
      if (sideA > 0 !== sideB > 0 && turn(a, b, p) > 0 !== turn(a, b, m) > 0) return true;
    }
    return false;
  }

  function clipEars(loop: number[]): number[] {
    const n = loop.length;
    const out: number[] = [];
    if (n < 3) return out;
    const prev = new Int32Array(n);
    const next = new Int32Array(n);
    const gone = new Uint8Array(n);
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let i = 0; i < n; i++) {
      prev[i] = (i + n - 1) % n;
      next[i] = (i + 1) % n;
      minX = Math.min(minX, X(loop[i]));
      maxX = Math.max(maxX, X(loop[i]));
      minY = Math.min(minY, Y(loop[i]));
      maxY = Math.max(maxY, Y(loop[i]));
    }

    // Only inward corners can sit inside an ear. A grid keeps the search local.
    const cells = Math.max(1, Math.min(256, Math.ceil(Math.sqrt(n))));
    const stepX = (maxX - minX) / cells || 1;
    const stepY = (maxY - minY) / cells || 1;
    const column = (x: number) => Math.min(cells - 1, Math.max(0, Math.floor((x - minX) / stepX)));
    const row = (y: number) => Math.min(cells - 1, Math.max(0, Math.floor((y - minY) / stepY)));
    const grid: number[][] = [];
    const bend = (i: number) => turn(loop[prev[i]], loop[i], loop[next[i]]);
    for (let i = 0; i < n; i++) {
      if (bend(i) > 0) continue;
      const cell = row(Y(loop[i])) * cells + column(X(loop[i]));
      (grid[cell] ??= []).push(i);
    }

    const isEar = (i: number): boolean => {
      const a = loop[prev[i]], b = loop[i], c = loop[next[i]];
      if (turn(a, b, c) <= 0) return false;
      const c0 = column(Math.min(X(a), X(b), X(c))), c1 = column(Math.max(X(a), X(b), X(c)));
      const r0 = row(Math.min(Y(a), Y(b), Y(c))), r1 = row(Math.max(Y(a), Y(b), Y(c)));
      for (let r = r0; r <= r1; r++) {
        for (let q = c0; q <= c1; q++) {
          const bucket = grid[r * cells + q];
          if (!bucket) continue;
          for (let k = bucket.length - 1; k >= 0; k--) {
            const j = bucket[k];
            if (gone[j]) {
              bucket[k] = bucket[bucket.length - 1];
              bucket.pop();
              continue;
            }
            const id = loop[j];
            if (same(id, a) || same(id, b) || same(id, c)) continue;
            if (turn(a, b, id) >= 0 && turn(b, c, id) >= 0 && turn(c, a, id) >= 0) return false;
          }
        }
      }
      return true;
    };

    const clip = (i: number) => {
      out.push(loop[prev[i]], loop[i], loop[next[i]]);
      next[prev[i]] = next[i];
      prev[next[i]] = prev[i];
      gone[i] = 1;
    };

    let left = n;
    let i = 0;
    let sinceEar = 0;
    while (left > 3) {
      if (isEar(i)) {
        clip(i);
        left--;
        // Skipping one corner gives rounder triangles than working along one side
        i = next[next[i]];
        sinceEar = 0;
        continue;
      }
      i = next[i];
      if (++sinceEar <= left) continue;
      // No ear left: take a corner on a straight line, or failing that the sharpest one
      let pick = i;
      let bestBend = -Infinity;
      for (let k = 0, j = i; k < left; k++, j = next[j]) {
        const b = bend(j);
        if (b === 0) {
          pick = j;
          break;
        }
        if (b > bestBend) {
          bestBend = b;
          pick = j;
        }
      }
      clip(pick);
      left--;
      i = next[pick];
      sinceEar = 0;
    }
    out.push(loop[prev[i]], loop[i], loop[next[i]]);
    return out;
  }
}

/* --------------------- Finding room for round holes --------------------- */

function pointSegment(x: number, y: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax, dy = by - ay;
  const length = dx * dx + dy * dy;
  const s = length > 0 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / length)) : 0;
  return Math.hypot(x - ax - s * dx, y - ay - s * dy);
}

/** How far a point on the cut face is from the nearest edge. 0 when outside. */
function roomAt(x: number, y: number, region: Region, v: number[], u: number, w: number): number {
  if (!insideLoop(x, y, region.outer, v, u, w)) return 0;
  let room = Infinity;
  for (const loop of [region.outer, ...region.holes]) {
    if (loop !== region.outer && insideLoop(x, y, loop, v, u, w)) return 0;
    for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
      const a = loop[j] * 3, b = loop[i] * 3;
      room = Math.min(room, pointSegment(x, y, v[a + u], v[a + w], v[b + u], v[b + w]));
    }
  }
  return room;
}

/** How many solid bodies cover a point on the cut face */
function layersAt({ regions, v, axis }: Cut, x: number, y: number): number {
  const u = (axis + 1) % 3;
  const w = (axis + 2) % 3;
  let layers = 0;
  for (const { outer, holes, reversed } of regions) {
    const sign = reversed ? -1 : 1;
    if (insideLoop(x, y, outer, v, u, w)) layers += sign;
    for (const hole of holes) if (insideLoop(x, y, hole, v, u, w)) layers -= sign;
  }
  return layers;
}

/** Up to `count` places on a cut face, spread apart, that have enough room. */
function findSpots(
  cut: Cut,
  region: Region,
  count: number,
  r: number,
  margin: number,
  allowed: (u: number, w: number) => boolean
): Spot[] {
  if (region.reversed) return [];
  const { v, axis } = cut;
  const u = (axis + 1) % 3;
  const w = (axis + 2) % 3;
  let u0 = Infinity, u1 = -Infinity, w0 = Infinity, w1 = -Infinity;
  for (const id of region.outer) {
    u0 = Math.min(u0, v[id * 3 + u]);
    u1 = Math.max(u1, v[id * 3 + u]);
    w0 = Math.min(w0, v[id * 3 + w]);
    w1 = Math.max(w1, v[id * 3 + w]);
  }
  if (Math.min(u1 - u0, w1 - w0) < 2 * (r + margin)) return [];

  const GRID = 17;
  const options: { u: number; w: number; room: number }[] = [];
  for (let i = 0; i < GRID; i++) {
    for (let j = 0; j < GRID; j++) {
      const x = u0 + ((i + 0.5) / GRID) * (u1 - u0);
      const y = w0 + ((j + 0.5) / GRID) * (w1 - w0);
      const room = roomAt(x, y, region, v, u, w);
      if (room >= r + margin) options.push({ u: x, w: y, room });
    }
  }

  const chosen: Spot[] = [];
  const middle = {
    u: options.reduce((sum, o) => sum + o.u, 0) / (options.length || 1),
    w: options.reduce((sum, o) => sum + o.w, 0) / (options.length || 1),
  };
  while (chosen.length < count) {
    const score = (o: (typeof options)[number]) => {
      // A lone hole goes where there is most room. Several go far apart.
      if (count === 1) return o.room;
      if (chosen.length === 0) return Math.hypot(o.u - middle.u, o.w - middle.w);
      return Math.min(...chosen.map((spot) => Math.hypot(o.u - spot.u, o.w - spot.w)));
    };
    const found = options
      .map((o) => ({ o, s: score(o) }))
      .filter(({ s }) => chosen.length === 0 || s > 2 * r + 2 * margin)
      .sort((a, b) => b.s - a.s)
      .find(({ o }) => allowed(o.u, o.w));
    if (!found) break;
    chosen.push({ region, u: found.o.u, w: found.o.w, r });
  }
  return chosen;
}

/** Squared distance from a point to a triangle, with the closest point in `hit`. */
const hit = new Float64Array(3);
export function pointTriangle(
  px: number, py: number, pz: number,
  ax: number, ay: number, az: number,
  bx: number, by: number, bz: number,
  cx: number, cy: number, cz: number
): number {
  const abx = bx - ax, aby = by - ay, abz = bz - az;
  const acx = cx - ax, acy = cy - ay, acz = cz - az;
  const apx = px - ax, apy = py - ay, apz = pz - az;
  const d1 = abx * apx + aby * apy + abz * apz;
  const d2 = acx * apx + acy * apy + acz * apz;
  let s = 0;
  let t = 0;
  if (d1 > 0 || d2 > 0) {
    const bpx = px - bx, bpy = py - by, bpz = pz - bz;
    const d3 = abx * bpx + aby * bpy + abz * bpz;
    const d4 = acx * bpx + acy * bpy + acz * bpz;
    const cpx = px - cx, cpy = py - cy, cpz = pz - cz;
    const d5 = abx * cpx + aby * cpy + abz * cpz;
    const d6 = acx * cpx + acy * cpy + acz * cpz;
    const vc = d1 * d4 - d3 * d2;
    const vb = d5 * d2 - d1 * d6;
    const va = d3 * d6 - d5 * d4;
    if (d3 >= 0 && d4 <= d3) s = 1;
    else if (d6 >= 0 && d5 <= d6) t = 1;
    else if (vc <= 0 && d1 >= 0 && d3 <= 0) s = d1 / (d1 - d3);
    else if (vb <= 0 && d2 >= 0 && d6 <= 0) t = d2 / (d2 - d6);
    else if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
      t = (d4 - d3) / (d4 - d3 + (d5 - d6));
      s = 1 - t;
    } else {
      const sum = va + vb + vc;
      s = vb / sum;
      t = vc / sum;
    }
  }
  hit[0] = ax + s * abx + t * acx;
  hit[1] = ay + s * aby + t * acy;
  hit[2] = az + s * abz + t * acz;
  return (px - hit[0]) ** 2 + (py - hit[1]) ** 2 + (pz - hit[2]) ** 2;
}

/** The flat face seen when a model is sliced open, for showing wall thickness. */
export function sectionFace(p: Float32Array, axis: Axis, at: number): Float32Array {
  const crossing: number[] = [];
  for (let i = 0; i < p.length; i += 9) {
    const a = p[i + axis], b = p[i + 3 + axis], c = p[i + 6 + axis];
    if (Math.min(a, b, c) > at || Math.max(a, b, c) < at) continue;
    for (let k = 0; k < 9; k++) crossing.push(p[i + k]);
  }
  if (crossing.length === 0) return new Float32Array(0);
  const cut = cutMesh(weld(new Float32Array(crossing)), axis, at);
  return unweld(compact(cut.v, fillCut(cut).face));
}

/* ------------------------------- Splitter ------------------------------- */

export interface CutPlane {
  axis: Axis;
  /** Millimetres, in the model's own coordinates */
  at: number;
}

export interface PegOptions {
  /** Diameter of the loose peg. The hole is made slightly larger. */
  diameter: number;
  /** How far the peg goes into each side */
  depth: number;
}

export interface SplitResult {
  parts: Float32Array[];
  /** Number of loose pegs needed to join everything */
  pegs: number;
  /** Cut faces too small or too thin for a peg */
  facesWithoutPegs: number;
  hadGaps: boolean;
}

/** Added to the peg's diameter so that it slides in */
export const PEG_CLEARANCE = 0.3;
/** Plastic left between a peg hole and the outside of the model */
const PEG_WALL = 1.2;

export function splitModel(
  positions: Float32Array,
  mmPerUnit: number,
  planes: CutPlane[],
  peg: PegOptions | null
): SplitResult {
  let meshes = [prepare(positions, mmPerUnit)];
  let pegs = 0;
  let facesWithoutPegs = 0;
  let hadGaps = false;

  planes.forEach((plane, index) => {
    const later = planes.slice(index + 1);
    const next: Mesh[] = [];
    for (const mesh of meshes) {
      const { min, max } = bounds(mesh.v);
      if (plane.at <= min[plane.axis] || plane.at >= max[plane.axis]) {
        next.push(mesh);
        continue;
      }
      const cut = cutMesh(mesh, plane.axis, plane.at);
      if (cut.low.length === 0 || cut.high.length === 0) {
        next.push(mesh);
        continue;
      }
      hadGaps ||= cut.hadGaps;

      const spots: Spot[] = [];
      if (peg) {
        const r = (peg.diameter + PEG_CLEARANCE) / 2;
        const fits = pegChecker(mesh, cut, r + PEG_WALL, peg.depth, later);
        // Where solid bodies overlap, the other body would fill the hole again
        const clear = (x: number, y: number) => layersAt(cut, x, y) === 1 && fits(x, y);
        for (const region of cut.regions) {
          if (region.reversed) continue;
          const found = findSpots(cut, region, 2, r, PEG_WALL, clear);
          if (found.length === 0) facesWithoutPegs++;
          spots.push(...found);
        }
        pegs += spots.length;
      }

      const { face, rings } = fillCut(cut, spots);
      const low = cut.low;
      const high = cut.high;
      for (let i = 0; i < face.length; i += 3) {
        low.push(face[i], face[i + 1], face[i + 2]);
        high.push(face[i], face[i + 2], face[i + 1]);
      }
      rings.forEach((ring, i) => {
        addSocket(cut, low, ring, spots[i], -peg!.depth);
        addSocket(cut, high, ring, spots[i], peg!.depth);
      });
      next.push(compact(cut.v, low), compact(cut.v, high));
    }
    meshes = next;
  });

  return { parts: meshes.map(unweld), pegs, facesWithoutPegs, hadGaps };
}

/** Keeps only the vertices in use, and joins any that rounding made identical. */
function compact(v: number[], t: number[]): Mesh {
  const flat = new Float32Array(t.length * 3);
  for (let i = 0; i < t.length; i++) {
    flat[i * 3] = v[t[i] * 3];
    flat[i * 3 + 1] = v[t[i] * 3 + 1];
    flat[i * 3 + 2] = v[t[i] * 3 + 2];
  }
  return weld(flat);
}

/** Walls and end of a round blind hole that starts at `ring`. */
function addSocket(cut: Cut, into: number[], ring: number[], spot: Spot, depth: number) {
  const end = addRing(cut.v, cut.axis, cut.at + depth, spot);
  const add = (a: number, b: number, c: number) => (depth < 0 ? into.push(a, b, c) : into.push(a, c, b));
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    add(ring[i], ring[j], end[j]);
    add(ring[i], end[j], end[i]);
    if (i > 0 && j > 0) add(end[0], end[i], end[j]);
  }
}

/** Tells whether a peg at a given place would stay inside the model on both sides. */
function pegChecker(mesh: Mesh, cut: Cut, reach: number, depth: number, later: CutPlane[]) {
  const { v, t } = mesh;
  const { axis, at } = cut;
  const u = ((axis + 1) % 3) as Axis;
  const w = ((axis + 2) % 3) as Axis;
  const end = depth + PEG_WALL;
  let near: number[] | null = null;

  return (x: number, y: number): boolean => {
    // A later cut must not slice through this hole
    for (const plane of later) {
      if (plane.axis === u && Math.abs(plane.at - x) < reach) return false;
      if (plane.axis === w && Math.abs(plane.at - y) < reach) return false;
      if (plane.axis === axis && Math.abs(plane.at - at) < end) return false;
    }
    if (!near) {
      near = [];
      for (let i = 0; i < t.length; i += 3) {
        const a = v[t[i] * 3 + axis], b = v[t[i + 1] * 3 + axis], c = v[t[i + 2] * 3 + axis];
        if (Math.max(a, b, c) > at - end && Math.min(a, b, c) < at + end) near.push(i);
      }
    }
    const steps = Math.ceil((depth * 2) / reach) * 2;
    const point = [0, 0, 0];
    point[u] = x;
    point[w] = y;
    for (const i of near) {
      const a = t[i] * 3, b = t[i + 1] * 3, c = t[i + 2] * 3;
      if (Math.min(v[a + u], v[b + u], v[c + u]) > x + reach || Math.max(v[a + u], v[b + u], v[c + u]) < x - reach) continue;
      if (Math.min(v[a + w], v[b + w], v[c + w]) > y + reach || Math.max(v[a + w], v[b + w], v[c + w]) < y - reach) continue;
      for (let k = 0; k <= steps; k++) {
        point[axis] = at - depth + (k / steps) * depth * 2;
        const d = pointTriangle(
          point[0], point[1], point[2],
          v[a], v[a + 1], v[a + 2], v[b], v[b + 1], v[b + 2], v[c], v[c + 1], v[c + 2]
        );
        if (d < reach * reach) return false;
      }
    }
    return true;
  };
}

/** Evenly spaced cuts so that every piece fits a printer of this size. */
export function planCuts(min: number[], size: number[], bed: number[], spare = 3): CutPlane[] {
  const planes: CutPlane[] = [];
  ([2, 0, 1] as Axis[]).forEach((axis) => {
    const usable = Math.max(10, bed[axis] - spare * 2);
    const pieces = Math.ceil(size[axis] / usable - 1e-6);
    for (let k = 1; k < pieces; k++) planes.push({ axis, at: min[axis] + (size[axis] * k) / pieces });
  });
  return planes;
}

/** Loose pegs standing in rows, ready to print. */
export function makePegs(count: number, { diameter, depth }: PegOptions): Float32Array {
  const perRow = Math.ceil(Math.sqrt(count));
  const pitch = diameter + 5;
  // A little short, so that the two halves close fully
  const height = depth * 2 - 1;
  const out: number[] = [];
  for (let n = 0; n < count; n++) {
    const v: number[] = [];
    const spot = { u: (n % perRow) * pitch, w: Math.floor(n / perRow) * pitch, r: diameter / 2 };
    const bottom = addRing(v, 2, 0, spot);
    const top = addRing(v, 2, height, spot);
    const add = (...ids: number[]) => ids.forEach((id) => out.push(v[id * 3], v[id * 3 + 1], v[id * 3 + 2]));
    for (let i = 0; i < bottom.length; i++) {
      const j = (i + 1) % bottom.length;
      add(bottom[i], bottom[j], top[j], bottom[i], top[j], top[i]);
      if (i > 0 && j > 0) add(bottom[0], bottom[j], bottom[i], top[0], top[i], top[j]);
    }
  }
  return new Float32Array(out);
}

/* ------------------------------- Hollower ------------------------------- */

export interface HollowOptions {
  /** Wall thickness in millimetres */
  wall: number;
  /** Holes in the base for resin to run out. 0 leaves the hollow sealed. */
  holes: number;
  holeDiameter: number;
}

export interface HollowResult {
  positions: Float32Array;
  /** Material removed, in cubic millimetres */
  removed: number;
  /** Holes actually made */
  holes: number;
  /** Height shaved off an uneven base to make room for the holes */
  trimmed: number;
  /** Left solid because separate bodies overlap there, in cubic millimetres */
  keptSolid: number;
}

/** Keeps memory use within reach of a phone */
const MAX_CELLS = 15_000_000;

export function hollowModel(positions: Float32Array, mmPerUnit: number, options: HollowOptions): HollowResult {
  const mesh = prepare(positions, mmPerUnit);
  const { wall } = options;
  const { size } = bounds(mesh.v);
  if (Math.min(...size) <= wall * 2) {
    throw new MeshToolError('This model is too thin to hollow with this wall. Choose a thinner wall.');
  }

  let step = Math.min(wall / 2, Math.max(Math.max(...size) / 150, wall / 8));
  const cellsAt = (h: number) => size.reduce((product, side) => product * (Math.ceil(side / h) + 5), 1);
  while (cellsAt(step) > MAX_CELLS) step *= 1.05;
  if (step > wall * 0.7) {
    const needed = Math.ceil((step / 0.7) * 2) / 2;
    throw new MeshToolError(
      `This wall is too thin for a model this large. Choose ${needed} mm or more, or split the model first.`
    );
  }

  const field = measureDepth(mesh, wall, step);
  const keptSolid = fillOverlaps(field);
  const pockets = findPockets(field, Math.max((wall * 2) ** 3 / 2, step ** 3 * 30));
  if (pockets.length === 0) {
    throw new MeshToolError('There is no room for a hollow inside with this wall. Choose a thinner wall.');
  }

  if (options.holes === 0) {
    const inner = pockets.map((id) => pocketSurface(field, id));
    const removed = inner.reduce((sum, pocket) => sum + signedVolume(pocket), 0);
    return {
      positions: joinSoups([unweld(mesh), ...inner.map((pocket) => unweld({ v: pocket.v, t: flip(pocket.t) }))]),
      removed,
      holes: 0,
      trimmed: 0,
      keptSolid,
    };
  }
  return { ...addDrainHoles(mesh, field, pockets, options), keptSolid };
}

function joinSoups(list: Float32Array[]): Float32Array {
  const out = new Float32Array(list.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of list) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

interface Field {
  /** Depth below the surface minus the wall: above zero is where the hollow goes */
  f: Float32Array;
  label: Int32Array;
  /** 2 where solid bodies overlap, 1 inside a single body, 0 outside */
  layers: Uint8Array;
  n: [number, number, number];
  origin: [number, number, number];
  step: number;
}

/** Measures on a grid how deep each point is inside the model. */
function measureDepth(mesh: Mesh, wall: number, step: number): Field {
  const { v, t } = mesh;
  const { min, size } = bounds(v);
  const n = size.map((side) => Math.ceil(side / step) + 5) as [number, number, number];
  // Uneven offsets keep grid lines from running exactly along model edges
  const origin = [min[0] - step * 2.0137, min[1] - step * 2.0291, min[2] - step * 2.0173] as [number, number, number];
  const total = n[0] * n[1] * n[2];
  const stride = [1, n[0], n[0] * n[1]];
  const inside = findInside(mesh, n, origin, step, stride, total);

  // Closest surface point for every grid point right next to the surface
  const seed = new Int32Array(total).fill(-1);
  const depth = new Float32Array(total).fill(Infinity);
  let seeds = new Float32Array(3 * 65536);
  let seedCount = 0;
  const band = step * step * 1.0001;
  for (let i = 0; i < t.length; i += 3) {
    const a = t[i] * 3, b = t[i + 1] * 3, c = t[i + 2] * 3;
    const lo = [0, 0, 0];
    const hi = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      lo[k] = Math.max(0, Math.ceil((Math.min(v[a + k], v[b + k], v[c + k]) - origin[k]) / step - 1));
      hi[k] = Math.min(n[k] - 1, Math.floor((Math.max(v[a + k], v[b + k], v[c + k]) - origin[k]) / step + 1));
    }
    const ux = v[b] - v[a], uy = v[b + 1] - v[a + 1], uz = v[b + 2] - v[a + 2];
    const wx = v[c] - v[a], wy = v[c + 1] - v[a + 1], wz = v[c + 2] - v[a + 2];
    let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    const length = Math.hypot(nx, ny, nz) || 1;
    nx /= length;
    ny /= length;
    nz /= length;
    for (let z = lo[2]; z <= hi[2]; z++) {
      const pz = origin[2] + z * step;
      for (let y = lo[1]; y <= hi[1]; y++) {
        const py = origin[1] + y * step;
        for (let x = lo[0]; x <= hi[0]; x++) {
          const px = origin[0] + x * step;
          if (Math.abs((px - v[a]) * nx + (py - v[a + 1]) * ny + (pz - v[a + 2]) * nz) > step) continue;
          const d = pointTriangle(
            px, py, pz,
            v[a], v[a + 1], v[a + 2], v[b], v[b + 1], v[b + 2], v[c], v[c + 1], v[c + 2]
          );
          const cell = x + y * stride[1] + z * stride[2];
          if (d > band || d >= depth[cell]) continue;
          depth[cell] = d;
          if (seed[cell] === -1) {
            if (seedCount * 3 + 3 > seeds.length) {
              const bigger = new Float32Array(seeds.length * 2);
              bigger.set(seeds);
              seeds = bigger;
            }
            seed[cell] = seedCount++;
          }
          seeds[seed[cell] * 3] = hit[0];
          seeds[seed[cell] * 3 + 1] = hit[1];
          seeds[seed[cell] * 3 + 2] = hit[2];
        }
      }
    }
  }

  const around: number[] = [];
  for (let z = -1; z <= 1; z++) {
    for (let y = -1; y <= 1; y++) {
      for (let x = -1; x <= 1; x++) if (x || y || z) around.push(x + y * stride[1] + z * stride[2]);
    }
  }

  // Where solid bodies overlap, their hidden surfaces are not the real outside
  let front: number[] = [];
  const hidden: number[] = [];
  for (let cell = 0; cell < total; cell++) {
    if (seed[cell] === -1) continue;
    if (!inside[cell] || around.some((o) => !inside[cell + o])) front.push(cell);
    else hidden.push(cell);
  }
  for (const cell of hidden) {
    seed[cell] = -1;
    depth[cell] = Infinity;
  }

  // Hand the closest point on from neighbour to neighbour, going inwards
  const limit = (wall + step * 2.5) ** 2;
  while (front.length > 0) {
    const next: number[] = [];
    for (const cell of front) {
      const s = seed[cell] * 3;
      for (const o of around) {
        const other = cell + o;
        if (other < 0 || other >= total || !inside[other]) continue;
        const z = Math.floor(other / stride[2]);
        const y = Math.floor((other - z * stride[2]) / stride[1]);
        const x = other - z * stride[2] - y * stride[1];
        const d =
          (origin[0] + x * step - seeds[s]) ** 2 +
          (origin[1] + y * step - seeds[s + 1]) ** 2 +
          (origin[2] + z * step - seeds[s + 2]) ** 2;
        if (d >= limit || d >= depth[other] * 0.99999) continue;
        depth[other] = d;
        seed[other] = seed[cell];
        next.push(other);
      }
    }
    front = next;
  }

  const deepest = Math.sqrt(limit);
  for (let cell = 0; cell < total; cell++) {
    depth[cell] = inside[cell] ? Math.min(Math.sqrt(depth[cell]), deepest) - wall : -wall;
  }
  return { f: depth, label: seed.fill(0), layers: inside, n, origin, step };
}

/**
 * Looks along grid lines in all three directions and counts surfaces crossed.
 * The majority wins, so small holes in a model do not spoil the result.
 */
export function findInside(
  { v, t }: Mesh,
  n: number[],
  origin: number[],
  step: number,
  stride: number[],
  total: number
): Uint8Array {
  const votes = new Uint8Array(total);
  const overlaps = new Uint8Array(total);
  const voters = new Uint8Array(total);
  for (let axis = 0; axis < 3; axis++) {
    const u = (axis + 1) % 3;
    const w = (axis + 2) % 3;
    const lines = n[u] * n[w];
    const visit = (found: (line: number, depth: number, direction: number) => void) => {
      for (let i = 0; i < t.length; i += 3) {
        const a = t[i] * 3, b = t[i + 1] * 3, c = t[i + 2] * 3;
        const u0 = v[a + u], w0 = v[a + w];
        const eu = v[b + u] - u0, ew = v[b + w] - w0;
        const fu = v[c + u] - u0, fw = v[c + w] - w0;
        const det = eu * fw - fu * ew;
        if (det === 0) continue;
        const gu0 = Math.max(0, Math.ceil((u0 + Math.min(0, eu, fu) - origin[u]) / step));
        const gu1 = Math.min(n[u] - 1, Math.floor((u0 + Math.max(0, eu, fu) - origin[u]) / step));
        const gw0 = Math.max(0, Math.ceil((w0 + Math.min(0, ew, fw) - origin[w]) / step));
        const gw1 = Math.min(n[w] - 1, Math.floor((w0 + Math.max(0, ew, fw) - origin[w]) / step));
        for (let gw = gw0; gw <= gw1; gw++) {
          for (let gu = gu0; gu <= gu1; gu++) {
            const du = origin[u] + gu * step - u0;
            const dw = origin[w] + gw * step - w0;
            const s = (du * fw - fu * dw) / det;
            const r = (eu * dw - du * ew) / det;
            if (s < 0 || r < 0 || s + r > 1) continue;
            const d = v[a + axis] + s * (v[b + axis] - v[a + axis]) + r * (v[c + axis] - v[a + axis]);
            found(gw * n[u] + gu, d, det > 0 ? -1 : 1);
          }
        }
      }
    };

    const start = new Uint32Array(lines + 1);
    visit((line) => start[line + 1]++);
    for (let line = 0; line < lines; line++) start[line + 1] += start[line];
    const depths = new Float32Array(start[lines]);
    const directions = new Int8Array(depths.length);
    const next = start.slice();
    visit((line, d, direction) => {
      let slot = next[line]++;
      while (slot > start[line] && depths[slot - 1] > d) {
        depths[slot] = depths[slot - 1];
        directions[slot] = directions[slot - 1];
        slot--;
      }
      depths[slot] = d;
      directions[slot] = direction;
    });

    for (let line = 0; line < lines; line++) {
      let sum = 0;
      for (let k = start[line]; k < start[line + 1]; k++) sum += directions[k];
      // A line that went through a hole in the surface knows nothing
      if (sum !== 0) continue;
      const base = (line % n[u]) * stride[u] + Math.floor(line / n[u]) * stride[w];
      for (let g = 0; g < n[axis]; g++) voters[base + g * stride[axis]]++;
      let layers = 0;
      for (let k = start[line]; k < start[line + 1] - 1; k++) {
        layers += directions[k];
        if (layers === 0) continue;
        const from = Math.ceil((depths[k] - origin[axis]) / step);
        const to = Math.ceil((depths[k + 1] - origin[axis]) / step);
        for (let g = from; g < to; g++) {
          votes[base + g * stride[axis]]++;
          if (layers > 1) overlaps[base + g * stride[axis]]++;
        }
      }
    }
  }
  for (let cell = 0; cell < total; cell++) {
    votes[cell] = votes[cell] * 2 <= voters[cell] ? 0 : overlaps[cell] * 2 > voters[cell] ? 2 : 1;
  }
  return votes;
}

/**
 * A hollow cancels out one layer of solid. Where two bodies overlap there are two,
 * so a slicer would print that part solid anyway, with stray walls round it. Those
 * parts are left out of the hollow. Returns their volume.
 */
function fillOverlaps({ f, layers, step }: Field): number {
  let cells = 0;
  for (let cell = 0; cell < f.length; cell++) {
    if (layers[cell] < 2 || f[cell] <= 0) continue;
    f[cell] = -step / 2;
    cells++;
  }
  return cells * step ** 3;
}

/** Numbers each separate hollow, largest first. Ones too small to matter are filled. */
function findPockets(field: Field, smallest: number): number[] {
  const { f, label, n, step } = field;
  const offsets = [1, -1, n[0], -n[0], n[0] * n[1], -n[0] * n[1]];
  const pockets: { id: number; volume: number }[] = [];
  let id = 0;
  for (let start = 0; start < f.length; start++) {
    if (f[start] <= 0 || label[start] !== 0) continue;
    id++;
    const cells = [start];
    label[start] = id;
    for (let k = 0; k < cells.length; k++) {
      for (const o of offsets) {
        const other = cells[k] + o;
        if (f[other] > 0 && label[other] === 0) {
          label[other] = id;
          cells.push(other);
        }
      }
    }
    const volume = cells.length * step ** 3;
    if (volume >= smallest) pockets.push({ id, volume });
    else for (const cell of cells) label[cell] = -1;
  }
  return pockets.sort((a, b) => b.volume - a.volume).map((pocket) => pocket.id);
}

/**
 * The surface of one hollow, facing away from its middle. One vertex is placed in
 * every grid box the surface runs through, and neighbouring boxes are joined up.
 */
function pocketSurface({ f, label, n, origin, step }: Field, id: number): Mesh {
  const stride = [1, n[0], n[0] * n[1]];
  const vertices: number[] = [];
  const known = new Map<number, number>();
  const triangles: number[] = [];
  const within = (cell: number) => label[cell] === id;

  const vertexOf = (box: number): number => {
    const existing = known.get(box);
    if (existing !== undefined) return existing;
    const sum = [0, 0, 0];
    let crossings = 0;
    for (let axis = 0; axis < 3; axis++) {
      const u = (axis + 1) % 3;
      const w = (axis + 2) % 3;
      for (let k = 0; k < 4; k++) {
        const a = box + (k & 1 ? stride[u] : 0) + (k & 2 ? stride[w] : 0);
        const b = a + stride[axis];
        if (within(a) === within(b)) continue;
        const fa = f[a], fb = f[b];
        // Two separate hollows can sit side by side. Meet in the middle then.
        sum[axis] += fa > 0 !== fb > 0 ? fa / (fa - fb) : 0.5;
        sum[u] += k & 1 ? 1 : 0;
        sum[w] += k & 2 ? 1 : 0;
        crossings++;
      }
    }
    const z = Math.floor(box / stride[2]);
    const y = Math.floor((box - z * stride[2]) / stride[1]);
    const x = box - z * stride[2] - y * stride[1];
    const index = vertices.length / 3;
    vertices.push(
      origin[0] + (x + sum[0] / crossings) * step,
      origin[1] + (y + sum[1] / crossings) * step,
      origin[2] + (z + sum[2] / crossings) * step
    );
    known.set(box, index);
    return index;
  };

  for (let cell = 0; cell < f.length; cell++) {
    if (!within(cell)) continue;
    for (let axis = 0; axis < 3; axis++) {
      const u = stride[(axis + 1) % 3];
      const w = stride[(axis + 2) % 3];
      for (const side of [1, -1]) {
        if (within(cell + side * stride[axis])) continue;
        const edge = side === 1 ? cell : cell - stride[axis];
        const ring = [edge - u - w, edge - w, edge, edge - u].map(vertexOf);
        if (side === -1) ring.reverse();
        triangles.push(ring[0], ring[1], ring[2], ring[0], ring[2], ring[3]);
      }
    }
  }
  return { v: new Float32Array(vertices), t: new Uint32Array(triangles) };
}

/**
 * Opens the hollow through the base. Both the base and the floor of the hollow
 * are cut flat, so a round hole can run straight between two flat faces.
 * Hollows that no hole can reach are filled, because resin would be trapped.
 */
function addDrainHoles(mesh: Mesh, field: Field, pockets: number[], options: HollowOptions): Omit<HollowResult, 'keptSolid'> {
  const r = options.holeDiameter / 2;
  const bottom = bounds(mesh.v).min[2];
  const reach = bottom + options.wall + field.step * 4;

  const floors = pockets
    .map((id) => {
      const surface = pocketSurface(field, id);
      const lowest = bounds(surface.v).min[2];
      return lowest < reach ? cutMesh(surface, 2, lowest + field.step * 0.6) : null;
    })
    .filter((cut): cut is Cut => cut !== null && cut.high.length > 0);

  for (const trim of [0.02, 0.2, 0.5]) {
    const base = cutMesh(mesh, 2, bottom + trim);
    const baseUnder = (x: number, y: number, top: number) =>
      layersAt(base, x, y) === 1 && !overlapsNear(field, x, y, r, base.at, top)
        ? base.regions.find((area) => !area.reversed && roomAt(x, y, area, base.v, 0, 1) >= r + options.wall / 2)
        : undefined;
    const baseSpots: Spot[] = [];
    const joined: { cut: Cut; spots: Spot[] }[] = [];

    for (const cut of floors) {
      // Every separate hollow needs its own way out. The largest gets them all.
      const wanted = joined.length === 0 ? options.holes : 1;
      const largest = cut.regions
        .filter((region) => !region.reversed)
        .sort((a, b) => loopArea(b.outer, cut.v, 0, 1) - loopArea(a.outer, cut.v, 0, 1));
      const spots: Spot[] = [];
      const below: Spot[] = [];
      for (const region of largest) {
        if (spots.length >= wanted) break;
        const found = findSpots(
          cut, region, wanted - spots.length, r, 0.3,
          (x, y) => baseUnder(x, y, cut.at) !== undefined
        );
        for (const spot of found) {
          spots.push(spot);
          below.push({ ...spot, region: baseUnder(spot.u, spot.w, cut.at)! });
        }
      }
      if (spots.length === 0) continue;
      joined.push({ cut, spots });
      baseSpots.push(...below);
    }
    if (joined.length === 0) continue;

    const { face, rings } = fillCut(base, baseSpots);
    const out: number[] = [];
    const add = (v: number[], ...ids: number[]) => {
      for (const id of ids) out.push(v[id * 3], v[id * 3 + 1], v[id * 3 + 2]);
    };
    for (let i = 0; i < base.high.length; i += 3) add(base.v, base.high[i], base.high[i + 1], base.high[i + 2]);
    for (let i = 0; i < face.length; i += 3) add(base.v, face[i], face[i + 2], face[i + 1]);

    let removed = 0;
    let used = 0;
    for (const { cut, spots } of joined) {
      const floor = fillCut(cut, spots);
      const closed = fillCut(cut);
      const solid = [...cut.high];
      for (let i = 0; i < closed.face.length; i += 3) {
        solid.push(closed.face[i], closed.face[i + 2], closed.face[i + 1]);
      }
      removed += signedVolume(compact(cut.v, solid));
      // The hollow's surface faces into the hollow, so it is turned inside out
      for (let i = 0; i < cut.high.length; i += 3) add(cut.v, cut.high[i], cut.high[i + 2], cut.high[i + 1]);
      add(cut.v, ...floor.face);
      for (const top of floor.rings) {
        const low = rings[used++];
        removed += Math.PI * r * r * (cut.at - base.at);
        for (let i = 0; i < top.length; i++) {
          const j = (i + 1) % top.length;
          add(base.v, low[j], low[i]);
          add(cut.v, top[i]);
          add(base.v, low[j]);
          add(cut.v, top[i], top[j]);
        }
      }
    }
    return { positions: new Float32Array(out), removed, holes: used, trimmed: trim };
  }

  throw new MeshToolError(
    'The holes don’t fit in this model’s base. Try a smaller hole or a thinner wall, stand the model on a flat base, or choose no holes.'
  );
}

/** Whether bodies overlap anywhere in an upright round hole. */
function overlapsNear({ layers, n, origin, step }: Field, x: number, y: number, r: number, z0: number, z1: number) {
  const cell = (value: number, axis: number) => Math.round((value - origin[axis]) / step);
  for (let k = cell(z0, 2); k <= cell(z1, 2); k++) {
    for (let j = cell(y - r, 1); j <= cell(y + r, 1); j++) {
      for (let i = cell(x - r, 0); i <= cell(x + r, 0); i++) {
        if (layers[i + j * n[0] + k * n[0] * n[1]] > 1) return true;
      }
    }
  }
  return false;
}

/* ------------------------------ Compressor ------------------------------ */

export interface CompressResult {
  positions: Float32Array;
  /** The furthest that the surface moved, in file units. 0 when nothing was simplified. */
  shift: number;
}

/**
 * Lowers the number of triangles to about `keep` (0 to 1) of what it was. Edges are
 * shortened to a point one at a time, always the one that changes the shape least,
 * so flat and smooth areas lose triangles first and sharp detail goes last.
 */
export function compressModel(positions: Float32Array, keep: number): CompressResult {
  const mesh = weld(positions);
  if (mesh.t.length === 0) throw new MeshToolError('No 3D shape was found in this file.');
  const target = Math.max(4, Math.round((positions.length / 9) * keep));
  // Dropping triangles with no area can already be enough
  if (keep >= 1 || mesh.t.length / 3 <= target) return { positions: unweld(mesh), shift: 0 };
  const simple = simplify(mesh, target);
  return { positions: unweld(simple), shift: Math.max(furthest(mesh, simple), furthest(simple, mesh)) };
}

function simplify({ v: source, t: triangles }: Mesh, target: number): Mesh {
  const vertices = source.length / 3;
  const t = Int32Array.from(triangles);
  const count = t.length / 3;
  // Working around the middle keeps the sums accurate for models far from zero
  const { min, size } = bounds(source);
  const middle = min.map((low, axis) => low + size[axis] / 2);
  const v = new Float64Array(source.length);
  for (let i = 0; i < v.length; i++) v[i] = source[i] - middle[i % 3];

  // Every vertex has a chain of the triangle corners that use it
  const head = new Int32Array(vertices).fill(-1);
  const tail = new Int32Array(vertices).fill(-1);
  const chain = new Int32Array(t.length).fill(-1);
  for (let c = 0; c < t.length; c++) {
    const a = t[c];
    if (head[a] === -1) head[a] = c;
    else chain[tail[a]] = c;
    tail[a] = c;
  }
  const gone = new Uint8Array(count);

  // Per vertex: how far a point is from all the flat faces that met there, squared
  const Q = new Float64Array(vertices * 10);
  const addPlane = (a: number, nx: number, ny: number, nz: number, d: number, weight: number) => {
    const q = a * 10;
    Q[q] += weight * nx * nx;
    Q[q + 1] += weight * nx * ny;
    Q[q + 2] += weight * nx * nz;
    Q[q + 3] += weight * nx * d;
    Q[q + 4] += weight * ny * ny;
    Q[q + 5] += weight * ny * nz;
    Q[q + 6] += weight * ny * d;
    Q[q + 7] += weight * nz * nz;
    Q[q + 8] += weight * nz * d;
    Q[q + 9] += weight * d * d;
  };
  const normal = [0, 0, 0];
  const faceNormal = (a: number, b: number, c: number): number => {
    const ux = v[b * 3] - v[a * 3], uy = v[b * 3 + 1] - v[a * 3 + 1], uz = v[b * 3 + 2] - v[a * 3 + 2];
    const wx = v[c * 3] - v[a * 3], wy = v[c * 3 + 1] - v[a * 3 + 1], wz = v[c * 3 + 2] - v[a * 3 + 2];
    normal[0] = uy * wz - uz * wy;
    normal[1] = uz * wx - ux * wz;
    normal[2] = ux * wy - uy * wx;
    return Math.hypot(normal[0], normal[1], normal[2]);
  };
  for (let f = 0; f < count; f++) {
    const a = t[f * 3], b = t[f * 3 + 1], c = t[f * 3 + 2];
    const length = faceNormal(a, b, c);
    if (length === 0) continue;
    const nx = normal[0] / length, ny = normal[1] / length, nz = normal[2] / length;
    const d = -(nx * v[a * 3] + ny * v[a * 3 + 1] + nz * v[a * 3 + 2]);
    for (const id of [a, b, c]) addPlane(id, nx, ny, nz, d, length / 6);
  }

  const mark = new Int32Array(vertices).fill(-1);
  let stamp = 0;
  const sharedFaces = (a: number, b: number): number => {
    let shared = 0;
    for (let c = head[a]; c !== -1; c = chain[c]) {
      const f = Math.floor(c / 3);
      if (!gone[f] && (t[f * 3] === b || t[f * 3 + 1] === b || t[f * 3 + 2] === b)) shared++;
    }
    return shared;
  };

  // Rims of holes get an upright plane, which holds them in place
  const rim = new Uint8Array(vertices);
  for (let c = 0; c < t.length; c++) {
    const f = Math.floor(c / 3);
    const a = t[c];
    const b = t[f * 3 + ((c + 1) % 3)];
    if (sharedFaces(a, b) !== 1) continue;
    rim[a] = rim[b] = 1;
    const length = faceNormal(t[f * 3], t[f * 3 + 1], t[f * 3 + 2]);
    const ex = v[b * 3] - v[a * 3], ey = v[b * 3 + 1] - v[a * 3 + 1], ez = v[b * 3 + 2] - v[a * 3 + 2];
    const edge = Math.hypot(ex, ey, ez);
    if (length === 0 || edge === 0) continue;
    const px = (ey * normal[2] - ez * normal[1]) / (edge * length);
    const py = (ez * normal[0] - ex * normal[2]) / (edge * length);
    const pz = (ex * normal[1] - ey * normal[0]) / (edge * length);
    const d = -(px * v[a * 3] + py * v[a * 3 + 1] + pz * v[a * 3 + 2]);
    addPlane(a, px, py, pz, d, edge * edge * 10);
    addPlane(b, px, py, pz, d, edge * edge * 10);
  }

  /** Best place for the joined point goes in `spot`. Returns what it costs. */
  const spot = [0, 0, 0];
  const sum = new Float64Array(10);
  const costAt = (x: number, y: number, z: number) =>
    sum[0] * x * x + 2 * sum[1] * x * y + 2 * sum[2] * x * z + 2 * sum[3] * x +
    sum[4] * y * y + 2 * sum[5] * y * z + 2 * sum[6] * y +
    sum[7] * z * z + 2 * sum[8] * z + sum[9];
  const plan = (a: number, b: number): number => {
    for (let k = 0; k < 10; k++) sum[k] = Q[a * 10 + k] + Q[b * 10 + k];
    const ax = v[a * 3], ay = v[a * 3 + 1], az = v[a * 3 + 2];
    const bx = v[b * 3], by = v[b * 3 + 1], bz = v[b * 3 + 2];
    const mx = (ax + bx) / 2, my = (ay + by) / 2, mz = (az + bz) / 2;
    const long = (ax - bx) ** 2 + (ay - by) ** 2 + (az - bz) ** 2;
    spot[0] = mx;
    spot[1] = my;
    spot[2] = mz;
    let best = costAt(mx, my, mz);
    const ca = costAt(ax, ay, az);
    const cb = costAt(bx, by, bz);
    if (ca < best) {
      best = ca;
      spot[0] = ax; spot[1] = ay; spot[2] = az;
    }
    if (cb < best) {
      best = cb;
      spot[0] = bx; spot[1] = by; spot[2] = bz;
    }
    const c00 = sum[4] * sum[7] - sum[5] * sum[5];
    const c01 = sum[2] * sum[5] - sum[1] * sum[7];
    const c02 = sum[1] * sum[5] - sum[2] * sum[4];
    const det = sum[0] * c00 + sum[1] * c01 + sum[2] * c02;
    const scale = sum[0] + sum[4] + sum[7];
    if (Math.abs(det) > scale ** 3 * 1e-7) {
      const c11 = sum[0] * sum[7] - sum[2] * sum[2];
      const c12 = sum[1] * sum[2] - sum[0] * sum[5];
      const c22 = sum[0] * sum[4] - sum[1] * sum[1];
      const x = -(c00 * sum[3] + c01 * sum[6] + c02 * sum[8]) / det;
      const y = -(c01 * sum[3] + c11 * sum[6] + c12 * sum[8]) / det;
      const z = -(c02 * sum[3] + c12 * sum[6] + c22 * sum[8]) / det;
      if ((x - mx) ** 2 + (y - my) ** 2 + (z - mz) ** 2 < long) {
        const c = costAt(x, y, z);
        if (c < best) {
          best = c;
          spot[0] = x; spot[1] = y; spot[2] = z;
        }
      }
    }
    // The small extra favours short edges where the surface is flat
    return Math.max(0, best) + long * scale * 1e-7;
  };

  // Smallest cost first. An entry is out of date once either end has changed.
  const version = new Int32Array(vertices);
  let room = Math.max(1024, t.length * 2);
  let heapCost = new Float64Array(room);
  let heapA = new Int32Array(room), heapB = new Int32Array(room), heapVersion = new Int32Array(room);
  let heapSize = 0;
  const place = (i: number, cost: number, a: number, b: number, at: number) => {
    heapCost[i] = cost;
    heapA[i] = a;
    heapB[i] = b;
    heapVersion[i] = at;
  };
  const push = (a: number, b: number) => {
    if (heapSize === room) {
      room *= 2;
      const grow = <T extends Float64Array | Int32Array>(old: T, next: T): T => {
        next.set(old);
        return next;
      };
      heapCost = grow(heapCost, new Float64Array(room));
      heapA = grow(heapA, new Int32Array(room));
      heapB = grow(heapB, new Int32Array(room));
      heapVersion = grow(heapVersion, new Int32Array(room));
    }
    const cost = plan(a, b);
    let i = heapSize++;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (heapCost[up] <= cost) break;
      place(i, heapCost[up], heapA[up], heapB[up], heapVersion[up]);
      i = up;
    }
    place(i, cost, a, b, version[a] + version[b]);
  };
  const pop = () => {
    const last = --heapSize;
    if (last <= 0) return;
    const cost = heapCost[last], a = heapA[last], b = heapB[last], at = heapVersion[last];
    let i = 0;
    for (;;) {
      let down = i * 2 + 1;
      if (down >= last) break;
      if (down + 1 < last && heapCost[down + 1] < heapCost[down]) down++;
      if (heapCost[down] >= cost) break;
      place(i, heapCost[down], heapA[down], heapB[down], heapVersion[down]);
      i = down;
    }
    place(i, cost, a, b, at);
  };

  for (let a = 0; a < vertices; a++) {
    stamp++;
    for (let c = head[a]; c !== -1; c = chain[c]) {
      const f = Math.floor(c / 3) * 3;
      for (let k = 0; k < 3; k++) {
        const b = t[f + k];
        if (b <= a || mark[b] === stamp) continue;
        mark[b] = stamp;
        push(a, b);
      }
    }
  }

  const facesOf = (a: number): number[] => {
    const list: number[] = [];
    for (let c = head[a]; c !== -1; c = chain[c]) if (!gone[Math.floor(c / 3)]) list.push(Math.floor(c / 3));
    return list;
  };

  /** Whether joining a and b keeps the surface in one piece and facing the right way */
  const isSafe = (a: number, b: number, facesA: number[], facesB: number[]): boolean => {
    const first = ++stamp;
    for (const f of facesA) for (let k = 0; k < 3; k++) mark[t[f * 3 + k]] = first;
    const second = ++stamp;
    let common = 0;
    let shared = 0;
    for (const f of facesB) {
      let hasA = false;
      for (let k = 0; k < 3; k++) {
        const id = t[f * 3 + k];
        if (id === a) hasA = true;
        else if (id !== b && mark[id] === first) {
          common++;
          mark[id] = second;
        }
      }
      if (hasA) shared++;
    }
    // Exactly the corners opposite this edge may touch both ends
    if (shared === 0 || shared > 2 || common !== shared) return false;
    if (shared === 2 && rim[a] && rim[b]) return false;
    for (const f of facesB) {
      const ids = [t[f * 3], t[f * 3 + 1], t[f * 3 + 2]];
      if (!ids.includes(a)) continue;
      const opposite = ids.find((id) => id !== a && id !== b)!;
      if (!rim[opposite] && facesOf(opposite).length <= 3) return false;
    }

    for (const [end, other, faces] of [[a, b, facesA], [b, a, facesB]] as const) {
      const x = v[end * 3], y = v[end * 3 + 1], z = v[end * 3 + 2];
      for (const f of faces) {
        const p = t[f * 3], q = t[f * 3 + 1], r = t[f * 3 + 2];
        if (p === other || q === other || r === other) continue;
        const before = faceNormal(p, q, r);
        const bx = normal[0], by = normal[1], bz = normal[2];
        v[end * 3] = spot[0]; v[end * 3 + 1] = spot[1]; v[end * 3 + 2] = spot[2];
        const after = faceNormal(p, q, r);
        v[end * 3] = x; v[end * 3 + 1] = y; v[end * 3 + 2] = z;
        if (before === 0) continue;
        const along = bx * normal[0] + by * normal[1] + bz * normal[2];
        if (along < 0.3 * before * after || after < before * 1e-4) return false;
      }
    }
    return true;
  };

  // Going past this would change the shape, so the target gives way instead
  const limit = (Math.hypot(...size) * 0.0015) ** 2;
  let left = count;
  while (left > target && heapSize > 0) {
    const a = heapA[0], b = heapB[0], at = heapVersion[0];
    pop();
    if (version[a] < 0 || version[b] < 0 || version[a] + version[b] !== at) continue;
    if (plan(a, b) > limit * (sum[0] + sum[4] + sum[7])) continue;
    // Rounded the way the file will store it, so what is checked is what is saved
    for (let k = 0; k < 3; k++) spot[k] = Math.fround(spot[k] + middle[k]) - middle[k];
    const facesA = facesOf(a), facesB = facesOf(b);
    if (!isSafe(a, b, facesA, facesB)) continue;

    for (let k = 0; k < 3; k++) v[a * 3 + k] = spot[k];
    for (let k = 0; k < 10; k++) Q[a * 10 + k] += Q[b * 10 + k];
    for (const f of facesB) {
      if (t[f * 3] === a || t[f * 3 + 1] === a || t[f * 3 + 2] === a) {
        gone[f] = 1;
        left--;
      } else {
        for (let k = 0; k < 3; k++) if (t[f * 3 + k] === b) t[f * 3 + k] = a;
      }
    }
    chain[tail[a]] = head[b];
    tail[a] = tail[b];
    rim[a] |= rim[b];
    version[b] = -1;
    version[a]++;

    // Drop finished triangles from the chain, then put the edges round here back in line
    let last = -1;
    for (let c = head[a]; c !== -1; c = chain[c]) {
      if (gone[Math.floor(c / 3)]) continue;
      if (last === -1) head[a] = c;
      else chain[last] = c;
      last = c;
    }
    if (last === -1) {
      version[a] = -1;
      continue;
    }
    chain[last] = -1;
    tail[a] = last;
    const fresh = ++stamp;
    mark[a] = fresh;
    const around: number[] = [];
    for (let c = head[a]; c !== -1; c = chain[c]) {
      const f = Math.floor(c / 3) * 3;
      for (let k = 0; k < 3; k++) {
        const id = t[f + k];
        if (mark[id] === fresh) continue;
        mark[id] = fresh;
        around.push(id);
      }
    }
    for (const id of around) push(Math.min(a, id), Math.max(a, id));
  }

  const out = new Uint32Array(left * 3);
  let n = 0;
  for (let f = 0; f < count; f++) {
    if (gone[f]) continue;
    for (let k = 0; k < 3; k++) out[n++] = t[f * 3 + k];
  }
  const stored = new Float32Array(v.length);
  for (let i = 0; i < v.length; i++) stored[i] = v[i] + middle[i % 3];
  return { v: stored, t: out };
}

/** The greatest distance from sample points on one surface to the nearest point on another. */
function furthest(from: Mesh, to: Mesh): number {
  const { min, size } = bounds(unweld(to));
  const faces = to.t.length / 3;
  const cell = Math.max(Math.max(...size) / 160, Math.cbrt((size[0] * size[1] * size[2]) / faces) || 0, 1e-6);
  const n = size.map((side) => Math.floor(side / cell) + 1);
  const clamp = (value: number, axis: number) =>
    Math.max(0, Math.min(n[axis] - 1, Math.floor((value - min[axis]) / cell)));
  const start = new Uint32Array(n[0] * n[1] * n[2] + 1);
  const visit = (found: (box: number, face: number) => void) => {
    for (let f = 0; f < faces; f++) {
      const ids = [to.t[f * 3] * 3, to.t[f * 3 + 1] * 3, to.t[f * 3 + 2] * 3];
      const lo = [0, 1, 2].map((k) => clamp(Math.min(...ids.map((id) => to.v[id + k])), k));
      const hi = [0, 1, 2].map((k) => clamp(Math.max(...ids.map((id) => to.v[id + k])), k));
      for (let z = lo[2]; z <= hi[2]; z++) {
        for (let y = lo[1]; y <= hi[1]; y++) {
          for (let x = lo[0]; x <= hi[0]; x++) found(x + n[0] * (y + n[1] * z), f);
        }
      }
    }
  };
  visit((box) => start[box + 1]++);
  for (let i = 1; i < start.length; i++) start[i] += start[i - 1];
  const list = new Uint32Array(start[start.length - 1]);
  const next = start.slice();
  visit((box, f) => (list[next[box]++] = f));

  const SAMPLES = 20000;
  const every = Math.max(1, Math.floor(from.t.length / 3 / SAMPLES));
  let worst = 0;
  for (let f = 0; f < from.t.length / 3; f += every) {
    const a = from.t[f * 3] * 3, b = from.t[f * 3 + 1] * 3, c = from.t[f * 3 + 2] * 3;
    // One corner and the middle of each sampled triangle
    for (const p of [
      [from.v[a], from.v[a + 1], from.v[a + 2]],
      [0, 1, 2].map((k) => (from.v[a + k] + from.v[b + k] + from.v[c + k]) / 3),
    ]) {
      const home = p.map(clamp);
      let best = Infinity;
      for (let ring = 0; ring <= Math.max(...n); ring++) {
        for (let z = Math.max(0, home[2] - ring); z <= Math.min(n[2] - 1, home[2] + ring); z++) {
          for (let y = Math.max(0, home[1] - ring); y <= Math.min(n[1] - 1, home[1] + ring); y++) {
            const edge = Math.abs(z - home[2]) === ring || Math.abs(y - home[1]) === ring;
            for (let x = home[0] - ring; x <= home[0] + ring; x += edge || ring === 0 ? 1 : ring * 2) {
              if (x < 0 || x >= n[0]) continue;
              const box = x + n[0] * (y + n[1] * z);
              for (let k = start[box]; k < start[box + 1]; k++) {
                const i = to.t[list[k] * 3] * 3, j = to.t[list[k] * 3 + 1] * 3, l = to.t[list[k] * 3 + 2] * 3;
                best = Math.min(best, pointTriangle(
                  p[0], p[1], p[2],
                  to.v[i], to.v[i + 1], to.v[i + 2], to.v[j], to.v[j + 1], to.v[j + 2], to.v[l], to.v[l + 1], to.v[l + 2]
                ));
              }
            }
          }
        }
        if (best <= (ring * cell) ** 2) break;
      }
      if (best < Infinity) worst = Math.max(worst, best);
    }
  }
  return Math.sqrt(worst);
}

/* --------------------------------- Files --------------------------------- */

export function writeStl(p: Float32Array): Uint8Array<ArrayBuffer> {
  const triangles = p.length / 9;
  const bytes = new Uint8Array(84 + triangles * 50);
  const view = new DataView(bytes.buffer);
  bytes.set(new TextEncoder().encode('Made with the free STL tools by LAYER XYZ').slice(0, 80));
  view.setUint32(80, triangles, true);
  let at = 84;
  for (let i = 0; i < p.length; i += 9) {
    const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2];
    const wx = p[i + 6] - p[i], wy = p[i + 7] - p[i + 1], wz = p[i + 8] - p[i + 2];
    const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    const length = Math.hypot(nx, ny, nz) || 1;
    view.setFloat32(at, nx / length, true);
    view.setFloat32(at + 4, ny / length, true);
    view.setFloat32(at + 8, nz / length, true);
    for (let k = 0; k < 9; k++) view.setFloat32(at + 12 + k * 4, p[i + k], true);
    at += 50;
  }
  return bytes;
}
