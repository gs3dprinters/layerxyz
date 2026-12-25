/**
 * Estimates the plastic a print uses with Bambu Studio's "0.20mm Standard @BBL A1"
 * profile and Tree Organic supports. The numbers below come from that profile and
 * from Bambu Studio's organic support code. Lengths are in millimetres.
 */

import type { ModelStats } from './model-analysis';

export const A1_PROFILE = {
  layerHeight: 0.2,
  wallLineWidths: [0.42, 0.45],
  topShell: 1.0, // 5 layers
  bottomShell: 0.6, // 3 layers
  support: {
    /** Surfaces flatter than this get support, measured from the print bed */
    thresholdAngle: 45,
    lineWidth: 0.42,
    interfaceLayers: 2,
    interfaceSpacing: 0.5,
    topGap: 0.2,
    branchDiameter: 2,
    /** Branches widen towards the bed by this angle */
    branchDiameterAngle: 5,
    /** Lean branches use to join each other, and the most they may lean to avoid the model */
    joinAngle: 25,
    maxAngle: 45,
    /** Branches wider than this are printed with two walls */
    doubleWallDiameter: 10,
  },
} as const;

const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** A printed line has rounded sides, so it fills slightly less than its full width */
const filledWidth = (lineWidth: number) => lineWidth - A1_PROFILE.layerHeight * (1 - Math.PI / 4);

const WALL = A1_PROFILE.wallLineWidths.reduce((sum, width) => sum + filledWidth(width), 0);

/** The model seen from above: every solid stretch along a grid of vertical lines, in file units. */
export interface Columns {
  grid: number;
  stepX: number;
  stepY: number;
  /** Stretches of line `i` are start[i] up to start[i + 1] */
  start: Uint32Array;
  bottom: Float32Array;
  top: Float32Array;
  /** Steepness (tangent of the angle from the bed) of the surface at each end */
  bottomSlope: Float32Array;
  topSlope: Float32Array;
}

/** Horizontal cross-sections, evenly spaced from bottom to top, in file units. */
export interface Sections {
  area: Float64Array;
  perimeter: Float64Array;
}

export interface PrintVolume {
  model: number;
  support: number;
}

const GRID = 220;
const SECTIONS = 240;

export function traceColumns(
  p: Float32Array,
  min: [number, number, number],
  size: [number, number, number],
  grid = GRID
): Columns {
  const stepX = size[0] / grid;
  const stepY = size[1] / grid;
  // Uneven offsets keep the lines from running exactly along model edges
  const startX = min[0] + stepX * 0.4837;
  const startY = min[1] + stepY * 0.5291;

  const visit = (hit: (line: number, z: number, direction: number, slope: number) => void) => {
    for (let i = 0; i + 8 < p.length; i += 9) {
      const x0 = p[i], y0 = p[i + 1], z0 = p[i + 2];
      const x1 = p[i + 3] - x0, y1 = p[i + 4] - y0, z1 = p[i + 5] - z0;
      const x2 = p[i + 6] - x0, y2 = p[i + 7] - y0, z2 = p[i + 8] - z0;
      const nz = x1 * y2 - x2 * y1;
      if (nz === 0) continue;
      const slope = Math.hypot(y1 * z2 - z1 * y2, z1 * x2 - x1 * z2) / Math.abs(nz);
      const firstX = Math.max(0, Math.ceil((x0 + Math.min(0, x1, x2) - startX) / stepX));
      const lastX = Math.min(grid - 1, Math.floor((x0 + Math.max(0, x1, x2) - startX) / stepX));
      const firstY = Math.max(0, Math.ceil((y0 + Math.min(0, y1, y2) - startY) / stepY));
      const lastY = Math.min(grid - 1, Math.floor((y0 + Math.max(0, y1, y2) - startY) / stepY));
      for (let gx = firstX; gx <= lastX; gx++) {
        const dx = startX + gx * stepX - x0;
        for (let gy = firstY; gy <= lastY; gy++) {
          const dy = startY + gy * stepY - y0;
          const s = (dx * y2 - x2 * dy) / nz;
          const t = (x1 * dy - dx * y1) / nz;
          if (s < 0 || t < 0 || s + t > 1) continue;
          hit(gx * grid + gy, z0 + s * z1 + t * z2 - min[2], nz > 0 ? -1 : 1, slope);
        }
      }
    }
  };

  const lines = grid * grid;
  const offset = new Uint32Array(lines + 1);
  visit((line) => offset[line + 1]++);
  for (let line = 0; line < lines; line++) offset[line + 1] += offset[line];
  const count = offset[lines];
  const depth = new Float32Array(count);
  const direction = new Int8Array(count);
  const steepness = new Float32Array(count);
  const next = offset.slice();
  visit((line, z, dir, slope) => {
    let slot = next[line]++;
    while (slot > offset[line] && depth[slot - 1] > z) {
      depth[slot] = depth[slot - 1];
      direction[slot] = direction[slot - 1];
      steepness[slot] = steepness[slot - 1];
      slot--;
    }
    depth[slot] = z;
    direction[slot] = dir;
    steepness[slot] = slope;
  });

  const start = new Uint32Array(lines + 1);
  const bottom: number[] = [];
  const top: number[] = [];
  const bottomSlope: number[] = [];
  const topSlope: number[] = [];
  const touching = Math.hypot(...size) * 1e-5;

  for (let line = 0; line < lines; line++) {
    const from = offset[line];
    const to = offset[line + 1];
    const first = bottom.length;
    let total = 0;
    for (let k = from; k < to; k++) total += direction[k];
    // A line that slips through a hole in the mesh says nothing useful
    if (total === 0) {
      let layers = 0;
      for (let k = from; k < to; k++) {
        const wasInside = layers !== 0;
        layers += direction[k];
        if (!wasInside && layers !== 0) {
          if (bottom.length > first && depth[k] - top[top.length - 1] <= touching) {
            top.pop();
            topSlope.pop();
          } else {
            bottom.push(depth[k]);
            bottomSlope.push(steepness[k]);
          }
        } else if (wasInside && layers === 0) {
          top.push(depth[k]);
          topSlope.push(steepness[k]);
        }
      }
    }
    start[line + 1] = bottom.length;
  }

  return {
    grid,
    stepX,
    stepY,
    start,
    bottom: Float32Array.from(bottom),
    top: Float32Array.from(top),
    bottomSlope: Float32Array.from(bottomSlope),
    topSlope: Float32Array.from(topSlope),
  };
}

export function traceSections(
  p: Float32Array,
  columns: Columns,
  min: [number, number, number],
  size: [number, number, number],
  /** Volume and share of the surface that is left once overlapping bodies are fused */
  volume: number,
  outerShare: number,
  count = SECTIONS
): Sections {
  const step = size[2] / count;
  const area = new Float64Array(count);
  const perimeter = new Float64Array(count);

  for (let i = 0; i + 8 < p.length; i += 9) {
    const z = [p[i + 2] - min[2], p[i + 5] - min[2], p[i + 8] - min[2]];
    const first = Math.max(0, Math.ceil(Math.min(z[0], z[1], z[2]) / step - 0.5));
    const last = Math.min(count - 1, Math.floor(Math.max(z[0], z[1], z[2]) / step - 0.5));
    for (let k = first; k <= last; k++) {
      const level = (k + 0.5) * step;
      let points = 0;
      let ax = 0, ay = 0, bx = 0, by = 0;
      for (let a = 0; a < 3; a++) {
        const b = (a + 1) % 3;
        if (z[a] < level === z[b] < level) continue;
        const t = (level - z[a]) / (z[b] - z[a]);
        const x = p[i + a * 3] + t * (p[i + b * 3] - p[i + a * 3]);
        const y = p[i + a * 3 + 1] + t * (p[i + b * 3 + 1] - p[i + a * 3 + 1]);
        if (points++ === 0) {
          ax = x;
          ay = y;
        } else {
          bx = x;
          by = y;
        }
      }
      if (points === 2) perimeter[k] += Math.hypot(bx - ax, by - ay) * outerShare;
    }
  }

  const cell = columns.stepX * columns.stepY;
  for (let k = 0; k < columns.bottom.length; k++) {
    const first = Math.max(0, Math.ceil(columns.bottom[k] / step - 0.5));
    const last = Math.min(count - 1, Math.floor(columns.top[k] / step - 0.5));
    for (let s = first; s <= last; s++) area[s] += cell;
  }
  // The grid is coarse, so the areas are scaled to add up to the exact volume
  const traced = area.reduce((sum, value) => sum + value, 0) * step;
  if (traced > 0) for (let k = 0; k < count; k++) area[k] *= volume / traced;
  return { area, perimeter };
}

/** Plastic in mm³ for the model itself: walls, top and bottom skins, and the infill between them. */
function modelPlastic(stats: ModelStats, scale: number, infill: number): number {
  const { columns, sections, size } = stats;
  const count = sections.area.length;
  const step = (size[2] * scale) / count;
  const volume = stats.volume * scale ** 3;

  // Share of each cross-section that the walls take up
  const wallShare = new Float64Array(count);
  let walls = 0;
  for (let k = 0; k < count; k++) {
    const area = sections.area[k] * scale ** 2;
    const perimeter = sections.perimeter[k] * scale;
    if (area <= 0) continue;
    const corners = Math.min(4, perimeter ** 2 / (4 * area)) * WALL ** 2;
    const inside = perimeter * WALL >= 2 * area ? 0 : area - perimeter * WALL + corners;
    wallShare[k] = 1 - Math.min(1, Math.max(0, inside / area));
    walls += area * wallShare[k] * step;
  }

  // On a slope the walls already cover part of the skin
  const skin = (thickness: number, slope: number) => Math.max(0, thickness - WALL * slope);
  const insideShare = (z: number) =>
    1 - wallShare[Math.min(count - 1, Math.max(0, Math.floor((z * scale) / step)))];
  const cell = columns.stepX * columns.stepY * scale ** 2;
  let skins = 0;
  for (let k = 0; k < columns.bottom.length; k++) {
    const length = (columns.top[k] - columns.bottom[k]) * scale;
    const up = skin(A1_PROFILE.topShell, columns.topSlope[k]);
    const down = skin(A1_PROFILE.bottomShell, columns.bottomSlope[k]);
    const middle = insideShare((columns.top[k] + columns.bottom[k]) / 2);
    skins += Math.min(length, up + down) * middle * cell;
  }

  const solid = Math.min(volume, walls + skins);
  return solid + (volume - solid) * infill;
}

interface Branch {
  x: number;
  y: number;
  /** How far this branch has come down from its highest tip */
  length: number;
}

/**
 * Plastic in mm³ for Tree Organic supports. Tips start under every overhang, lean
 * towards each other and join on the way down, and widen until they reach the bed
 * or rest on the model.
 */
function supportPlastic(stats: ModelStats, scale: number): number {
  const { columns } = stats;
  const { grid, start } = columns;
  const settings = A1_PROFILE.support;
  const stepX = columns.stepX * scale;
  const stepY = columns.stepY * scale;
  // Bambu Studio adds one degree so that the threshold itself is included
  const steepest = Math.tan(radians(settings.thresholdAngle + 1));

  const line = filledWidth(settings.lineWidth);
  const interfaceDensity = line / (line + settings.interfaceSpacing);
  const interfaceDepth = settings.interfaceLayers * A1_PROFILE.layerHeight * interfaceDensity;
  const pitch = Math.max(settings.branchDiameter, stepX, stepY);

  // Tips, at most one for each patch the width of a branch
  const tips: { x: number; y: number; z: number }[] = [];
  const taken = new Set<string>();
  let plastic = 0;
  for (let index = 0; index < grid * grid; index++) {
    for (let k = start[index]; k < start[index + 1]; k++) {
      if (columns.bottomSlope[k] >= steepest) continue;
      const z = columns.bottom[k] * scale;
      const below = k > start[index] ? columns.top[k - 1] * scale : 0;
      if (z - below < settings.topGap + A1_PROFILE.layerHeight) continue;
      plastic += interfaceDepth * stepX * stepY;
      const x = Math.floor(index / grid) * stepX;
      const y = (index % grid) * stepY;
      const patch = `${Math.floor(x / pitch)},${Math.floor(y / pitch)},${Math.floor(z / pitch)}`;
      if (taken.has(patch)) continue;
      taken.add(patch);
      tips.push({ x, y, z: z - settings.topGap });
    }
  }
  if (tips.length === 0) return 0;
  tips.sort((a, b) => b.z - a.z);

  const blocked = (x: number, y: number, z: number) => {
    const gx = Math.round(x / stepX);
    const gy = Math.round(y / stepY);
    if (gx < 0 || gy < 0 || gx >= grid || gy >= grid) return false;
    const index = gx * grid + gy;
    for (let k = start[index]; k < start[index + 1]; k++) {
      if (z >= columns.bottom[k] * scale && z <= columns.top[k] * scale) return true;
    }
    return false;
  };

  /** Nearest open spot the branch could have leaned to on its way down */
  const findWayRound = (branch: Branch, z: number) => {
    const reach = branch.length * Math.tan(radians(settings.maxAngle));
    const ring = Math.max(stepX, stepY);
    for (let distance = ring; distance <= reach; distance += ring) {
      const directions = Math.min(24, Math.max(8, Math.ceil((2 * Math.PI * distance) / ring)));
      for (let d = 0; d < directions; d++) {
        const angle = (2 * Math.PI * d) / directions;
        const x = branch.x + Math.cos(angle) * distance;
        const y = branch.y + Math.sin(angle) * distance;
        if (!blocked(x, y, z)) return { x, y };
      }
    }
    return null;
  };

  // Finer steps for small prints, and at most 300 of them so huge sizes stay quick
  const step = Math.max(A1_PROFILE.layerHeight, Math.min(1, tips[0].z / 60), tips[0].z / 300);
  const lean = Math.tan(radians(settings.joinAngle)) * step;
  const widen = Math.tan(radians(settings.branchDiameterAngle));
  let branches: Branch[] = [];
  let nextTip = 0;

  for (let z = tips[0].z; z > 0; z -= step) {
    while (nextTip < tips.length && tips[nextTip].z >= z) {
      branches.push({ x: tips[nextTip].x, y: tips[nextTip].y, length: 0 });
      nextTip++;
    }

    branches = joinNeighbours(branches, lean);
    const standing: Branch[] = [];
    for (const branch of branches) {
      if (blocked(branch.x, branch.y, z)) {
        const way = findWayRound(branch, z);
        // No way round: the branch rests on the model here
        if (!way) continue;
        branch.x = way.x;
        branch.y = way.y;
      }
      branch.length += step;
      standing.push(branch);
    }
    branches = standing;

    const diameters = branches.map(({ length }) => settings.branchDiameter + 2 * widen * length);
    const exposed = exposedShare(branches, diameters);
    branches.forEach((_, index) => {
      const diameter = diameters[index];
      const wallsPrinted = diameter > settings.doubleWallDiameter ? 2 : 1;
      plastic +=
        Math.PI *
        (diameter - settings.lineWidth * wallsPrinted) *
        line *
        wallsPrinted *
        exposed[index] *
        Math.min(step, z);
    });
  }
  return plastic;
}

/**
 * Branches are hollow, and where they overlap only the outline around the group is
 * printed. This is the share of each branch's own outline that is left.
 */
function exposedShare(branches: Branch[], diameters: number[]): number[] {
  const BOX = 4;
  const POINTS = 12;
  const boxes = new Map<number, number[]>();
  const keyOf = (bx: number, by: number) => (bx + 5000) * 10000 + by + 5000;
  branches.forEach(({ x, y }, index) => {
    const key = keyOf(Math.floor(x / BOX), Math.floor(y / BOX));
    const list = boxes.get(key);
    if (list) list.push(index);
    else boxes.set(key, [index]);
  });
  return branches.map(({ x, y }, index) => {
    const bx = Math.floor(x / BOX);
    const by = Math.floor(y / BOX);
    const close: number[] = [];
    for (let cx = bx - 1; cx <= bx + 1; cx++) {
      for (let cy = by - 1; cy <= by + 1; cy++) {
        for (const other of boxes.get(keyOf(cx, cy)) ?? []) {
          const gap = Math.hypot(branches[other].x - x, branches[other].y - y);
          if (other !== index && gap < (diameters[other] + diameters[index]) / 2) close.push(other);
        }
      }
    }
    if (close.length === 0) return 1;
    let open = 0;
    for (let k = 0; k < POINTS; k++) {
      const angle = (2 * Math.PI * k) / POINTS;
      const px = x + (Math.cos(angle) * diameters[index]) / 2;
      const py = y + (Math.sin(angle) * diameters[index]) / 2;
      if (close.every((o) => Math.hypot(branches[o].x - px, branches[o].y - py) >= diameters[o] / 2)) open++;
    }
    return open / POINTS;
  });
}

/** Moves each branch towards its nearest neighbour and joins the ones that meet. */
function joinNeighbours(branches: Branch[], lean: number): Branch[] {
  if (branches.length < 2) return branches;
  let left = Infinity, right = -Infinity, front = Infinity, back = -Infinity;
  for (const { x, y } of branches) {
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < front) front = y;
    if (y > back) back = y;
  }
  // About one branch per box keeps the search quick
  const box = Math.max(2 * lean, Math.sqrt(((right - left + 1) * (back - front + 1)) / branches.length));
  const across = Math.floor((right - left) / box) + 1;
  const along = Math.floor((back - front) / box) + 1;
  const boxes = new Map<number, number[]>();
  const boxOf = branches.map(({ x, y }, index) => {
    const key = Math.floor((x - left) / box) * along + Math.floor((y - front) / box);
    const list = boxes.get(key);
    if (list) list.push(index);
    else boxes.set(key, [index]);
    return key;
  });

  const nearest = branches.map((branch, index) => {
    const bx = Math.floor(boxOf[index] / along);
    const by = boxOf[index] % along;
    let best = -1;
    let bestDistance = Infinity;
    // A match found in ring r can still be beaten by one in ring r + 1
    for (let ring = 0, last = Math.max(across, along); ring <= last; ring++) {
      for (let cx = bx - ring; cx <= bx + ring; cx++) {
        if (cx < 0 || cx >= across) continue;
        const edge = Math.abs(cx - bx) === ring;
        for (let cy = by - ring; cy <= by + ring; cy += edge || ring === 0 ? 1 : 2 * ring) {
          if (cy < 0 || cy >= along) continue;
          for (const other of boxes.get(cx * along + cy) ?? []) {
            if (other === index) continue;
            const distance = Math.hypot(branches[other].x - branch.x, branches[other].y - branch.y);
            if (distance < bestDistance) {
              bestDistance = distance;
              best = other;
            }
          }
        }
      }
      if (best !== -1) last = Math.min(last, ring + 1, Math.ceil(bestDistance / box));
    }
    return { best, distance: bestDistance };
  });

  // Closest pairs first. Without pairing, evenly spaced branches would all chase
  // the next one along and never meet.
  const moved = branches.map((branch) => ({ ...branch }));
  const paired = new Uint8Array(branches.length);
  const gone = new Uint8Array(branches.length);
  const order = nearest.map((_, index) => index).sort((a, b) => nearest[a].distance - nearest[b].distance);
  const moveTowards = (index: number, target: number, distance: number) => {
    if (distance === 0) return;
    const share = Math.min(lean, distance / 2) / distance;
    moved[index].x += (branches[target].x - branches[index].x) * share;
    moved[index].y += (branches[target].y - branches[index].y) * share;
  };
  for (const index of order) {
    const { best, distance } = nearest[index];
    if (best === -1 || paired[index]) continue;
    paired[index] = 1;
    moveTowards(index, best, distance);
    if (paired[best]) continue;
    paired[best] = 1;
    moveTowards(best, index, distance);
    if (distance <= 2 * lean) {
      moved[index].length = Math.max(branches[index].length, branches[best].length);
      gone[best] = 1;
    }
  }
  return moved.filter((_, index) => !gone[index]);
}

const supportCache = new WeakMap<ModelStats, Map<number, number>>();

/** Plastic in mm³. `scale` is millimetres per file unit and `infill` runs from 0 to 1. */
export function getPrintVolume(stats: ModelStats, scale: number, infill: number): PrintVolume {
  // Supports take the longest and do not depend on infill, so they are worked out once per size
  let sizes = supportCache.get(stats);
  if (!sizes) supportCache.set(stats, (sizes = new Map()));
  let support = sizes.get(scale);
  if (support === undefined) sizes.set(scale, (support = supportPlastic(stats, scale)));
  return { model: modelPlastic(stats, scale, infill), support };
}
