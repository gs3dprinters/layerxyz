/**
 * Looks for the things that most often spoil a 3D print. Works in millimetres, on
 * the model as it stands in the file.
 */

import { bounds, findInside, prepare, unweld, type Mesh } from './mesh-tools';

export interface CheckOptions {
  /** Width, depth and height the printer can reach */
  bed: number[];
  /** Thinnest wall that prints well, usually two nozzle widths */
  minWall: number;
}

export interface CheckResult {
  positions: Float32Array;
  /** What is wrong with each triangle, as one of MARK */
  marks: Uint8Array;
  size: number[];
  fits: boolean;
  /** Total length of the edges round holes in the surface */
  openLength: number;
  /** Edges where more than two surfaces meet */
  tangledEdges: number;
  /** Bodies that don't touch each other through shared edges */
  bodies: number;
  /** Bodies that hang in the air, away from the bed and everything else */
  floating: number;
  /** The file had its surface facing inwards, which slicers may misread */
  insideOut: boolean;
  /** Areas in square millimetres */
  thinArea: number;
  thinnest: number | null;
  overhangArea: number;
  area: number;
  baseArea: number;
  /** Narrower side of what touches the bed */
  baseWidth: number;
}

export const MARK = { fine: 0, overhang: 1, thin: 2, edge: 3 } as const;

/** Surfaces leaning out further than this need support. Measured from upright. */
const OVERHANG_ANGLE = 45;

export function checkModel(source: Float32Array, mmPerUnit: number, { bed, minWall }: CheckOptions): CheckResult {
  const mesh = prepare(source, mmPerUnit);
  const { v, t } = mesh;
  const { min, max, size } = bounds(v);
  const count = t.length / 3;
  const marks = new Uint8Array(count);

  // Face directions and areas
  const normals = new Float32Array(count * 3);
  const areas = new Float32Array(count);
  let area = 0;
  for (let f = 0; f < count; f++) {
    const a = t[f * 3] * 3, b = t[f * 3 + 1] * 3, c = t[f * 3 + 2] * 3;
    const ux = v[b] - v[a], uy = v[b + 1] - v[a + 1], uz = v[b + 2] - v[a + 2];
    const wx = v[c] - v[a], wy = v[c + 1] - v[a + 1], wz = v[c + 2] - v[a + 2];
    const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    const length = Math.hypot(nx, ny, nz);
    areas[f] = length / 2;
    area += length / 2;
    if (length > 0) normals.set([nx / length, ny / length, nz / length], f * 3);
  }

  const edges = checkEdges(mesh);
  const bodies = findBodies(mesh, edges.parent, min[2]);
  const hidden = findHidden(mesh, normals, min, size);

  // Overhangs, and what stands on the bed
  const steep = -Math.sin((OVERHANG_ANGLE * Math.PI) / 180) - 1e-4;
  const nearBed = min[2] + Math.max(0.05, size[2] * 1e-4);
  let overhangArea = 0;
  let baseArea = 0;
  const base = [Infinity, Infinity, -Infinity, -Infinity];
  for (let f = 0; f < count; f++) {
    const ids = [t[f * 3] * 3, t[f * 3 + 1] * 3, t[f * 3 + 2] * 3];
    const nz = normals[f * 3 + 2];
    const top = Math.max(v[ids[0] + 2], v[ids[1] + 2], v[ids[2] + 2]);
    if (top <= nearBed) {
      if (nz > -0.9) continue;
      baseArea += areas[f];
      for (const id of ids) {
        base[0] = Math.min(base[0], v[id]);
        base[1] = Math.min(base[1], v[id + 1]);
        base[2] = Math.max(base[2], v[id]);
        base[3] = Math.max(base[3], v[id + 1]);
      }
    } else if (nz < steep && !hidden?.[f]) {
      overhangArea += areas[f];
      marks[f] = MARK.overhang;
    }
  }

  const thin = measureWalls(mesh, normals, areas, minWall, hidden);
  for (let f = 0; f < count; f++) if (thin.faces[f]) marks[f] = MARK.thin;
  for (const f of edges.faces) marks[f] = MARK.edge;

  return {
    positions: unweld(mesh),
    marks,
    size,
    fits:
      size[2] <= bed[2] && ((size[0] <= bed[0] && size[1] <= bed[1]) || (size[0] <= bed[1] && size[1] <= bed[0])),
    openLength: edges.openLength,
    tangledEdges: edges.tangled,
    bodies: bodies.count,
    floating: bodies.floating,
    insideOut: isInsideOut(source),
    thinArea: thin.area,
    thinnest: thin.thinnest,
    overhangArea,
    area,
    baseArea,
    baseWidth: baseArea > 0 ? Math.min(base[2] - base[0], base[3] - base[1]) : 0,
  };

  function isInsideOut(p: Float32Array): boolean {
    let sum = 0;
    const [ox, oy, oz] = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2].map((m) => m / mmPerUnit);
    for (let i = 0; i + 8 < p.length; i += 9) {
      const ax = p[i] - ox, ay = p[i + 1] - oy, az = p[i + 2] - oz;
      const bx = p[i + 3] - ox, by = p[i + 4] - oy, bz = p[i + 5] - oz;
      const cx = p[i + 6] - ox, cy = p[i + 7] - oy, cz = p[i + 8] - oz;
      sum += ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx);
    }
    return sum < 0;
  }
}

/** Every edge of a sound surface is used once in each direction. */
function checkEdges({ v, t }: Mesh) {
  const vertices = v.length / 3;
  const count = t.length / 3;
  const uses = new Map<number, { balance: number; total: number; face: number }>();
  const parent = new Int32Array(count).map((_, f) => f);
  const root = (f: number): number => {
    while (parent[f] !== f) f = parent[f] = parent[parent[f]];
    return f;
  };
  for (let c = 0; c < t.length; c++) {
    const f = Math.floor(c / 3);
    const a = t[c];
    const b = t[f * 3 + ((c + 1) % 3)];
    const key = Math.min(a, b) * vertices + Math.max(a, b);
    const known = uses.get(key);
    const way = a < b ? 1 : -1;
    if (!known) uses.set(key, { balance: way, total: 1, face: f });
    else {
      known.balance += way;
      known.total++;
      parent[root(f)] = root(known.face);
    }
  }
  let openLength = 0;
  let tangled = 0;
  const faces = new Set<number>();
  const wrong = new Set<number>();
  for (const [key, { balance, total }] of uses) {
    if (total > 2) tangled++;
    if (balance === 0) continue;
    wrong.add(key);
    const a = Math.floor(key / vertices) * 3, b = (key % vertices) * 3;
    openLength += Math.hypot(v[a] - v[b], v[a + 1] - v[b + 1], v[a + 2] - v[b + 2]);
  }
  if (wrong.size > 0) {
    for (let c = 0; c < t.length; c++) {
      const f = Math.floor(c / 3);
      const a = t[c];
      const b = t[f * 3 + ((c + 1) % 3)];
      if (wrong.has(Math.min(a, b) * vertices + Math.max(a, b))) faces.add(f);
    }
  }
  for (let f = 0; f < count; f++) parent[f] = root(f);
  return { openLength, tangled, faces, parent };
}

function findBodies({ v, t }: Mesh, parent: Int32Array, bed: number) {
  const boxes = new Map<number, number[]>();
  for (let c = 0; c < t.length; c++) {
    const id = parent[Math.floor(c / 3)];
    let box = boxes.get(id);
    if (!box) boxes.set(id, (box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]));
    for (let k = 0; k < 3; k++) {
      box[k] = Math.min(box[k], v[t[c] * 3 + k]);
      box[k + 3] = Math.max(box[k + 3], v[t[c] * 3 + k]);
    }
  }
  const list = [...boxes.values()];
  const gap = 0.2;
  const touches = (a: number[], b: number[]) => [0, 1, 2].every((k) => a[k] <= b[k + 3] + gap && b[k] <= a[k + 3] + gap);
  // Damaged files can fall into thousands of pieces. Their holes are reported instead.
  const floating =
    list.length > 400 ? 0 : list.filter((a) => a[2] > bed + gap && !list.some((b) => a !== b && touches(a, b))).length;
  return { count: list.length, floating };
}

/**
 * Where bodies overlap, parts of their surfaces end up inside the plastic and can't
 * cause trouble. Returns null when nothing overlaps, which is most of the time.
 */
function findHidden({ v, t }: Mesh, normals: Float32Array, min: number[], size: number[]): Uint8Array | null {
  const step = Math.max(Math.max(...size) / 130, Math.cbrt(size[0] * size[1] * size[2]) / 130, 0.05);
  const n = size.map((side) => Math.ceil(side / step) + 5);
  const origin = [min[0] - step * 2.0137, min[1] - step * 2.0291, min[2] - step * 2.0173];
  const stride = [1, n[0], n[0] * n[1]];
  const inside = findInside({ v, t }, n, origin, step, stride, n[0] * n[1] * n[2]);
  if (!inside.includes(2)) return null;
  const hidden = new Uint8Array(t.length / 3);
  for (let f = 0; f < hidden.length; f++) {
    let cell = 0;
    for (let k = 0; k < 3; k++) {
      const middle = (v[t[f * 3] * 3 + k] + v[t[f * 3 + 1] * 3 + k] + v[t[f * 3 + 2] * 3 + k]) / 3;
      const at = Math.round((middle + normals[f * 3 + k] * step * 1.5 - origin[k]) / step);
      cell += Math.max(0, Math.min(n[k] - 1, at)) * stride[k];
    }
    if (inside[cell]) hidden[f] = 1;
  }
  return hidden;
}

/** Looks straight into the surface from many points and measures how soon it comes out. */
function measureWalls(
  { v, t }: Mesh,
  normals: Float32Array,
  areas: Float32Array,
  minWall: number,
  hidden: Uint8Array | null
) {
  const count = t.length / 3;
  const { min, size } = bounds(v);
  // Only the first few millimetres matter, so each look stays within a few boxes
  const cell = Math.max(minWall * 1.5, Math.max(...size) / 200);
  const n = size.map((side) => Math.floor(side / cell) + 1);
  const clamp = (value: number, axis: number) =>
    Math.max(0, Math.min(n[axis] - 1, Math.floor((value - min[axis]) / cell)));
  const start = new Uint32Array(n[0] * n[1] * n[2] + 1);
  const visit = (found: (box: number, face: number) => void) => {
    for (let f = 0; f < count; f++) {
      const a = t[f * 3] * 3, b = t[f * 3 + 1] * 3, c = t[f * 3 + 2] * 3;
      const lo = [0, 0, 0];
      const hi = [0, 0, 0];
      for (let k = 0; k < 3; k++) {
        lo[k] = clamp(Math.min(v[a + k], v[b + k], v[c + k]), k);
        hi[k] = clamp(Math.max(v[a + k], v[b + k], v[c + k]), k);
      }
      const big = (hi[0] - lo[0] + 1) * (hi[1] - lo[1] + 1) * (hi[2] - lo[2] + 1) > 8;
      for (let z = lo[2]; z <= hi[2]; z++) {
        for (let y = lo[1]; y <= hi[1]; y++) {
          for (let x = lo[0]; x <= hi[0]; x++) {
            if (big) {
              // Skip boxes that the triangle's flat side doesn't come near
              const away =
                (min[0] + (x + 0.5) * cell - v[a]) * normals[f * 3] +
                (min[1] + (y + 0.5) * cell - v[a + 1]) * normals[f * 3 + 1] +
                (min[2] + (z + 0.5) * cell - v[a + 2]) * normals[f * 3 + 2];
              if (Math.abs(away) > cell * 0.9) continue;
            }
            found(x + n[0] * (y + n[1] * z), f);
          }
        }
      }
    }
  };
  visit((box) => start[box + 1]++);
  for (let i = 1; i < start.length; i++) start[i] += start[i - 1];
  const list = new Uint32Array(start[start.length - 1]);
  const next = start.slice();
  visit((box, f) => (list[next[box]++] = f));

  const faces = new Uint8Array(count);
  const seen = new Int32Array(count).fill(-1);
  let look = 0;
  let area = 0;
  let thinnest = Infinity;
  const hits: { at: number; out: boolean }[] = [];

  /** Thickness below this point, or Infinity when it is comfortably thick */
  const thicknessAt = (px: number, py: number, pz: number, f: number): number => {
    const dx = -normals[f * 3], dy = -normals[f * 3 + 1], dz = -normals[f * 3 + 2];
    const reach = minWall * 1.02;
    const lo = [clamp(Math.min(px, px + dx * reach), 0), clamp(Math.min(py, py + dy * reach), 1), clamp(Math.min(pz, pz + dz * reach), 2)];
    const hi = [clamp(Math.max(px, px + dx * reach), 0), clamp(Math.max(py, py + dy * reach), 1), clamp(Math.max(pz, pz + dz * reach), 2)];
    look++;
    hits.length = 0;
    for (let z = lo[2]; z <= hi[2]; z++) {
      for (let y = lo[1]; y <= hi[1]; y++) {
        for (let x = lo[0]; x <= hi[0]; x++) {
          const box = x + n[0] * (y + n[1] * z);
          for (let k = start[box]; k < start[box + 1]; k++) {
            const g = list[k];
            if (g === f || seen[g] === look) continue;
            seen[g] = look;
            const facing = dx * normals[g * 3] + dy * normals[g * 3 + 1] + dz * normals[g * 3 + 2];
            if (Math.abs(facing) < 0.3) continue;
            const a = t[g * 3] * 3, b = t[g * 3 + 1] * 3, c = t[g * 3 + 2] * 3;
            const at =
              ((v[a] - px) * normals[g * 3] + (v[a + 1] - py) * normals[g * 3 + 1] + (v[a + 2] - pz) * normals[g * 3 + 2]) / facing;
            if (at < 1e-4 || at > reach) continue;
            const qx = px + dx * at, qy = py + dy * at, qz = pz + dz * at;
            const side = (i: number, j: number) =>
              ((v[j + 1] - v[i + 1]) * (qz - v[i + 2]) - (v[j + 2] - v[i + 2]) * (qy - v[i + 1])) * normals[g * 3] +
              ((v[j + 2] - v[i + 2]) * (qx - v[i]) - (v[j] - v[i]) * (qz - v[i + 2])) * normals[g * 3 + 1] +
              ((v[j] - v[i]) * (qy - v[i + 1]) - (v[j + 1] - v[i + 1]) * (qx - v[i])) * normals[g * 3 + 2];
            if (side(a, b) < -1e-9 || side(b, c) < -1e-9 || side(c, a) < -1e-9) continue;
            hits.push({ at, out: facing > 0 });
          }
        }
      }
    }
    hits.sort((a, b) => a.at - b.at);
    let layers = 1;
    let last = -1;
    for (const { at, out } of hits) {
      // An edge shared by two triangles is crossed once, not twice
      if (at - last < 1e-5) continue;
      last = at;
      layers += out ? -1 : 1;
      if (layers === 0) return at;
    }
    return Infinity;
  };

  for (let f = 0; f < count; f++) {
    if (areas[f] === 0 || hidden?.[f]) continue;
    const a = t[f * 3] * 3, b = t[f * 3 + 1] * 3, c = t[f * 3 + 2] * 3;
    // Large triangles are looked at in several places
    const rows = Math.min(6, Math.max(1, Math.ceil(Math.sqrt(areas[f]) / (minWall * 4))));
    let thin = 0;
    let looks = 0;
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < rows - i; j++) {
        const s = (i + 1 / 3) / rows, r = (j + 1 / 3) / rows;
        const d = thicknessAt(
          v[a] + s * (v[b] - v[a]) + r * (v[c] - v[a]),
          v[a + 1] + s * (v[b + 1] - v[a + 1]) + r * (v[c + 1] - v[a + 1]),
          v[a + 2] + s * (v[b + 2] - v[a + 2]) + r * (v[c + 2] - v[a + 2]),
          f
        );
        looks++;
        if (d >= minWall * 0.98) continue;
        thin++;
        thinnest = Math.min(thinnest, d);
      }
    }
    if (thin === 0) continue;
    area += (areas[f] * thin) / looks;
    if (thin * 3 >= looks) faces[f] = 1;
  }
  return { faces, area, thinnest: thinnest < Infinity ? thinnest : null };
}

