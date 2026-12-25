/**
 * Estimates the plastic a print uses with Bambu Studio's "0.20mm Standard @BBL A1"
 * profile and Tree Organic supports. The numbers below come from that profile and
 * from Bambu Studio's organic support code. Lengths are in millimetres.
 */

import type { ModelStats } from './model-analysis';

export const A1_PROFILE = {
  layerHeight: 0.2,
  wallLineWidths: [0.42, 0.45],
  topLayers: 5,
  bottomLayers: 3,
  /** Infill reaches this far into the inner wall, as a share of its line width */
  infillOverlap: 0.15,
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
    /** A branch spreads by this much where it stands on the bed, up to the widest foot */
    footSpread: 1.2,
    footAngle: 12,
    maxFootDiameter: 7.5,
    /** Each outline ends in a short tail that anchors the seam, counted in line spacings */
    seamTail: 6,
    /** Lean branches use to join each other, and the most they may lean to avoid the model */
    joinAngle: 25,
    maxAngle: 45,
    /** Branches, or groups of touching branches, larger than this circle get two walls */
    doubleWallDiameter: 10,
    /** Every support above this height gets two walls */
    doubleWallHeight: 100,
  },
} as const;

const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** A printed line has rounded sides, so it fills slightly less than its full width */
const filledWidth = (lineWidth: number) => lineWidth - A1_PROFILE.layerHeight * (1 - Math.PI / 4);

const WALL = A1_PROFILE.wallLineWidths.reduce((sum, width) => sum + filledWidth(width), 0);
const INFILL_LINE = filledWidth(0.45);

/**
 * Bambu Studio joins the ends of neighbouring infill lines along the wall. The joins
 * cover about a quarter of the infill's edge, measured on sliced shapes.
 */
const JOINED_EDGE = 0.27;
const NARROWEST_INFILL = 0.48;
const MOST_TIPS = 6000;

/** The model seen from above: every solid stretch along a grid of vertical lines, in file units. */
export interface Columns {
  countX: number;
  countY: number;
  /** Distance between lines */
  step: number;
  /** Stretches of line `i` are start[i] up to start[i + 1] */
  start: Uint32Array;
  bottom: Float32Array;
  top: Float32Array;
  /** Steepness (tangent of the angle from the bed) of the surface at the bottom end */
  bottomSlope: Float32Array;
}

/** Horizontal cross-sections, evenly spaced from bottom to top, in file units. */
export interface Sections {
  area: Float64Array;
  perimeter: Float64Array;
  /** The part of the perimeter that belongs to slanted surfaces */
  slanted: Float64Array;
}

export interface PrintVolume {
  model: number;
  support: number;
}

/** Lines along the longer side of the model */
const GRID = 300;
const SECTIONS = 240;
/** Steeper than this (a tangent), solid layers behind the wall are too thin to matter */
const NEARLY_UPRIGHT = 8;

export function traceColumns(
  p: Float32Array,
  min: [number, number, number],
  size: [number, number, number],
  grid = GRID
): Columns {
  const step = Math.max(size[0], size[1]) / grid;
  const countX = Math.max(1, Math.ceil(size[0] / step - 1e-6));
  const countY = Math.max(1, Math.ceil(size[1] / step - 1e-6));
  // Uneven offsets keep the lines from running exactly along model edges
  const startX = min[0] + Math.min(step, size[0]) * 0.4837;
  const startY = min[1] + Math.min(step, size[1]) * 0.5291;

  const visit = (hit: (line: number, z: number, direction: number, slope: number) => void) => {
    for (let i = 0; i + 8 < p.length; i += 9) {
      const x0 = p[i], y0 = p[i + 1], z0 = p[i + 2];
      const x1 = p[i + 3] - x0, y1 = p[i + 4] - y0, z1 = p[i + 5] - z0;
      const x2 = p[i + 6] - x0, y2 = p[i + 7] - y0, z2 = p[i + 8] - z0;
      const nz = x1 * y2 - x2 * y1;
      if (nz === 0) continue;
      const slope = Math.hypot(y1 * z2 - z1 * y2, z1 * x2 - x1 * z2) / Math.abs(nz);
      const firstX = Math.max(0, Math.ceil((x0 + Math.min(0, x1, x2) - startX) / step));
      const lastX = Math.min(countX - 1, Math.floor((x0 + Math.max(0, x1, x2) - startX) / step));
      const firstY = Math.max(0, Math.ceil((y0 + Math.min(0, y1, y2) - startY) / step));
      const lastY = Math.min(countY - 1, Math.floor((y0 + Math.max(0, y1, y2) - startY) / step));
      for (let gx = firstX; gx <= lastX; gx++) {
        const dx = startX + gx * step - x0;
        for (let gy = firstY; gy <= lastY; gy++) {
          const dy = startY + gy * step - y0;
          const s = (dx * y2 - x2 * dy) / nz;
          const t = (x1 * dy - dx * y1) / nz;
          if (s < 0 || t < 0 || s + t > 1) continue;
          hit(gx * countY + gy, z0 + s * z1 + t * z2 - min[2], nz > 0 ? -1 : 1, slope);
        }
      }
    }
  };

  const lines = countX * countY;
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
          } else {
            bottom.push(depth[k]);
            bottomSlope.push(steepness[k]);
          }
        } else if (wasInside && layers === 0) {
          top.push(depth[k]);
        }
      }
    }
    start[line + 1] = bottom.length;
  }

  return {
    countX,
    countY,
    step,
    start,
    bottom: Float32Array.from(bottom),
    top: Float32Array.from(top),
    bottomSlope: Float32Array.from(bottomSlope),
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
  const slanted = new Float64Array(count);

  for (let i = 0; i + 8 < p.length; i += 9) {
    const z = [p[i + 2] - min[2], p[i + 5] - min[2], p[i + 8] - min[2]];
    const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = z[1] - z[0];
    const vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = z[2] - z[0];
    const steep = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz);
    const isSlanted = steep < Math.abs(ux * vy - uy * vx) * NEARLY_UPRIGHT;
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
      if (points !== 2) continue;
      const length = Math.hypot(bx - ax, by - ay) * outerShare;
      perimeter[k] += length;
      if (isSlanted) slanted[k] += length;
    }
  }

  const cell = columns.step ** 2;
  for (let k = 0; k < columns.bottom.length; k++) {
    const first = Math.max(0, Math.ceil(columns.bottom[k] / step - 0.5));
    const last = Math.min(count - 1, Math.floor(columns.top[k] / step - 0.5));
    for (let s = first; s <= last; s++) area[s] += cell;
  }
  // The grid is coarse, so the areas are scaled to add up to the exact volume
  const traced = area.reduce((sum, value) => sum + value, 0) * step;
  if (traced > 0) for (let k = 0; k < count; k++) area[k] *= volume / traced;
  return { area, perimeter, slanted };
}

interface Interior {
  /** Space inside the walls, and the part of it that is left for infill, in mm³ */
  inside: number;
  sparse: number;
  /** Area of the upright edge around the infill, in mm² */
  edge: number;
}

/**
 * Looks inside the walls. A spot is inside when the model also surrounds it at `radius`
 * lines away in every direction. Solid layers are then taken off the top and bottom.
 */
function measureInterior({ columns }: ModelStats, scale: number, radius: number): Interior {
  const { countX, countY, start, bottom, top } = columns;
  const layer = A1_PROFILE.layerHeight / scale;
  // Bambu Studio counts solid layers from the infill above and below as well as from the
  // surface, so slopes get them behind the walls and not only on flat areas
  const topInside = (A1_PROFILE.topLayers - 1) * layer;
  const topSurface = A1_PROFILE.topLayers * layer;
  const bottomInside = (A1_PROFILE.bottomLayers - 1) * layer;
  const bottomSurface = A1_PROFILE.bottomLayers * layer;

  const around: [number, number][] = [];
  const seen = new Set<string>();
  const directions = Math.min(16, 8 * radius);
  for (let d = 0; d < directions; d++) {
    const dx = Math.round(Math.cos((2 * Math.PI * d) / directions) * radius);
    const dy = Math.round(Math.sin((2 * Math.PI * d) / directions) * radius);
    if (!seen.has(`${dx},${dy}`)) around.push([dx, dy]);
    seen.add(`${dx},${dy}`);
  }

  let inside = 0;
  let sparse = 0;
  let edge = 0;
  let from: number[] = [];
  let to: number[] = [];
  // Infill found on the previous row and on the line before, as [low, high, low, high, …]
  let previousRow: number[][] = [];
  const height = (spans: number[]) => {
    let sum = 0;
    for (let i = 0; i < spans.length; i += 2) sum += spans[i + 1] - spans[i];
    return sum;
  };
  const difference = (a: number[], b: number[]) => {
    let shared = 0;
    for (let i = 0; i < a.length; i += 2) {
      for (let j = 0; j < b.length; j += 2) {
        shared += Math.max(0, Math.min(a[i + 1], b[j + 1]) - Math.max(a[i], b[j]));
      }
    }
    return height(a) + height(b) - 2 * shared;
  };
  const none: number[] = [];
  for (let gx = 0; gx < countX; gx++) {
    const row: number[][] = [];
    for (let gy = 0; gy < countY; gy++) {
      const index = gx * countY + gy;
      const found: number[] = [];
      for (let k = start[index]; k < start[index + 1]; k++) {
        from = [bottom[k]];
        to = [top[k]];
        for (const [dx, dy] of around) {
          const nx = gx + dx;
          const ny = gy + dy;
          if (nx < 0 || ny < 0 || nx >= countX || ny >= countY) {
            from = [];
            break;
          }
          const neighbour = nx * countY + ny;
          const nextFrom: number[] = [];
          const nextTo: number[] = [];
          for (let j = 0; j < from.length; j++) {
            for (let n = start[neighbour]; n < start[neighbour + 1]; n++) {
              const low = Math.max(from[j], bottom[n]);
              const high = Math.min(to[j], top[n]);
              if (high > low) {
                nextFrom.push(low);
                nextTo.push(high);
              }
            }
          }
          from = nextFrom;
          to = nextTo;
          if (from.length === 0) break;
        }
        for (let j = 0; j < from.length; j++) {
          inside += to[j] - from[j];
          const high = Math.min(to[j] - topInside, top[k] - topSurface);
          const low = Math.max(from[j] + bottomInside, bottom[k] + bottomSurface);
          if (high > low) found.push(low, high);
        }
      }
      sparse += height(found);
      edge += difference(found, previousRow[gy] ?? none) + difference(found, row[gy - 1] ?? none);
      row.push(found.length > 0 ? found : none);
    }
    previousRow = row;
  }
  const unit = columns.step ** 2 * scale ** 3;
  return {
    inside: inside * unit,
    sparse: sparse * unit,
    // Stair steps on a grid are longer than the true outline by 4/π on average
    edge: edge * (Math.PI / 4) * columns.step * scale ** 2,
  };
}

interface ModelParts {
  volume: number;
  /** Space filled with infill, and the area of its upright edge */
  sparse: number;
  sparseEdge: number;
  /** Area where solid layers meet the walls */
  solidEdge: number;
}

/** Splits the model into solid plastic and infill. */
function measureParts(stats: ModelStats, scale: number): ModelParts {
  const { columns, sections, size } = stats;
  const count = sections.area.length;
  const step = (size[2] * scale) / count;
  const volume = stats.volume * scale ** 3;

  // The outline of each cross-section gives the walls exactly
  let inside = 0;
  let solidEdge = 0;
  for (let k = 0; k < count; k++) {
    const area = sections.area[k] * scale ** 2;
    const perimeter = sections.perimeter[k] * scale;
    if (area <= 0 || perimeter * WALL >= 2 * area) continue;
    const corners = Math.min(4, perimeter ** 2 / (4 * area));
    const left = Math.min(area, Math.max(0, area - perimeter * WALL + corners * WALL ** 2));
    inside += left * step;
    if (left > 0) {
      const shrunk = Math.max(0, perimeter - 2 * corners * WALL) / perimeter;
      solidEdge += sections.slanted[k] * scale * shrunk * step;
    }
  }

  // The grid gives the share of the inside that solid layers take up
  const lines = WALL / (columns.step * scale);
  // Walls wider than the whole model leave no inside at all
  if (inside === 0 || lines > GRID) return { volume, sparse: 0, sparseEdge: 0, solidEdge: 0 };
  const near = Math.floor(lines);
  const mix = lines - near;
  const [a, b] = [near, near + 1].map((radius) => measureInterior(stats, scale, radius));
  const share = ({ inside, sparse }: Interior) => (inside > 0 ? sparse / inside : 0);
  const sparse = inside * (share(a) * (1 - mix) + share(b) * mix);
  const sparseEdge = a.edge * (1 - mix) + b.edge * mix;
  // Gaps too narrow for infill are filled solid
  if (sparse < (sparseEdge / 2) * NARROWEST_INFILL) return { volume, sparse: 0, sparseEdge: 0, solidEdge };
  return { volume, sparse, sparseEdge, solidEdge };
}

/** Plastic in mm³ for the model itself. */
function modelPlastic(parts: ModelParts, infill: number): number {
  const { volume, sparse, sparseEdge, solidEdge } = parts;
  if (infill >= 1) return volume;
  // Infill lines stop half a line short of the wall and are joined along it
  const edge = JOINED_EDGE * INFILL_LINE - (INFILL_LINE / 2) * infill;
  const overlap = A1_PROFILE.infillOverlap * 0.45;
  const plastic = volume - sparse * (1 - infill) + sparseEdge * edge + solidEdge * overlap;
  return Math.min(volume * 1.02, plastic);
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
  const { countX, countY, start } = columns;
  const settings = A1_PROFILE.support;
  const cell = columns.step * scale;
  // Bambu Studio adds one degree so that the threshold itself is included
  const steepest = Math.tan(radians(settings.thresholdAngle + 1));

  const line = filledWidth(settings.lineWidth);
  const interfaceDensity = line / (line + settings.interfaceSpacing);
  const interfaceDepth = settings.interfaceLayers * A1_PROFILE.layerHeight * interfaceDensity;
  const needsSupport = (index: number, k: number) => {
    const below = k > start[index] ? columns.top[k - 1] : 0;
    const gap = (columns.bottom[k] - below) * scale;
    return columns.bottomSlope[k] < steepest && gap >= settings.topGap + A1_PROFILE.layerHeight;
  };
  let overhangs = 0;
  for (let index = 0; index < countX * countY; index++) {
    for (let k = start[index]; k < start[index + 1]; k++) if (needsSupport(index, k)) overhangs++;
  }
  // Very large overhangs use wider spacing to keep the page quick
  const pitch = Math.max(settings.branchDiameter, cell, Math.sqrt((overhangs * cell ** 2) / MOST_TIPS));

  // Tips, at most one for each patch the width of a branch
  const tips: { x: number; y: number; z: number }[] = [];
  const taken = new Set<string>();
  let plastic = 0;
  for (let index = 0; index < countX * countY; index++) {
    for (let k = start[index]; k < start[index + 1]; k++) {
      if (!needsSupport(index, k)) continue;
      const z = columns.bottom[k] * scale;
      plastic += interfaceDepth * cell ** 2;
      const x = Math.floor(index / countY) * cell;
      const y = (index % countY) * cell;
      const patch = `${Math.floor(x / pitch)},${Math.floor(y / pitch)},${Math.floor(z / pitch)}`;
      if (taken.has(patch)) continue;
      taken.add(patch);
      tips.push({ x, y, z: z - settings.topGap });
    }
  }
  if (tips.length === 0) return 0;
  tips.sort((a, b) => b.z - a.z);

  const blocked = (x: number, y: number, z: number) => {
    const gx = Math.round(x / cell);
    const gy = Math.round(y / cell);
    if (gx < 0 || gy < 0 || gx >= countX || gy >= countY) return false;
    const index = gx * countY + gy;
    for (let k = start[index]; k < start[index + 1]; k++) {
      if (z >= columns.bottom[k] * scale && z <= columns.top[k] * scale) return true;
    }
    return false;
  };

  /** Nearest open spot the branch could have leaned to on its way down */
  const findWayRound = (branch: Branch, z: number) => {
    const reach = branch.length * Math.tan(radians(settings.maxAngle));
    const ring = Math.max(cell, 0.5);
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
  const footHeight = settings.footSpread / Math.tan(radians(settings.footAngle));
  const doubleWallArea = (Math.PI / 4) * settings.doubleWallDiameter ** 2;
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

    const height = Math.min(step, z);
    const diameters = branches.map(({ length }) => {
      const trunk = settings.branchDiameter + 2 * widen * length;
      if (z >= footHeight || trunk >= settings.maxFootDiameter) return trunk;
      const spread = 2 * settings.footSpread * (1 - z / footHeight) ** 2;
      return Math.min(settings.maxFootDiameter, trunk + spread);
    });
    for (const group of groupTouching(branches, diameters)) {
      const twoWalls = group.area > doubleWallArea || z > settings.doubleWallHeight;
      const walls = twoWalls ? 2 : 1;
      const outline = Math.max(0, group.outline - Math.PI * settings.lineWidth * walls) * walls;
      plastic += (outline + settings.seamTail * line) * line * height;
      // The layer on the bed is filled in
      if (z <= step) plastic += group.area * A1_PROFILE.layerHeight;
    }
  }
  return plastic;
}

/**
 * Branches are hollow, and where they touch only the outline around the whole group is
 * printed. Returns the outline length and area of each group.
 */
function groupTouching(branches: Branch[], diameters: number[]): { outline: number; area: number }[] {
  const POINTS = 12;
  // Reduced, not spread: a large model can have more branches than a call takes arguments
  const box = Math.min(12, Math.max(4, diameters.reduce((most, d) => Math.max(most, d), 0)));
  const boxes = new Map<string, number[]>();
  branches.forEach(({ x, y }, index) => {
    const key = `${Math.floor(x / box)},${Math.floor(y / box)}`;
    const list = boxes.get(key);
    if (list) list.push(index);
    else boxes.set(key, [index]);
  });

  const parent = branches.map((_, index) => index);
  const rootOf = (index: number) => {
    while (parent[index] !== index) index = parent[index] = parent[parent[index]];
    return index;
  };
  const outline = new Float64Array(branches.length);
  const area = new Float64Array(branches.length);
  branches.forEach(({ x, y }, index) => {
    const bx = Math.floor(x / box);
    const by = Math.floor(y / box);
    const radius = diameters[index] / 2;
    const touching: number[] = [];
    for (let cx = bx - 1; cx <= bx + 1; cx++) {
      for (let cy = by - 1; cy <= by + 1; cy++) {
        for (const other of boxes.get(`${cx},${cy}`) ?? []) {
          if (other === index) continue;
          if (Math.hypot(branches[other].x - x, branches[other].y - y) < radius + diameters[other] / 2) {
            touching.push(other);
            parent[rootOf(other)] = rootOf(index);
          }
        }
      }
    }
    // Sample the edge for the outline and the disc for the area, sharing what overlaps
    let open = 0;
    let shared = 0;
    for (let k = 0; k < POINTS; k++) {
      const angle = (2 * Math.PI * k) / POINTS;
      const covers = (reach: number) => {
        const px = x + Math.cos(angle) * radius * reach;
        const py = y + Math.sin(angle) * radius * reach;
        return touching.filter((o) => Math.hypot(branches[o].x - px, branches[o].y - py) < diameters[o] / 2).length;
      };
      if (covers(1) === 0) open++;
      shared += 1 / (1 + covers(0.7));
    }
    outline[index] = 2 * Math.PI * radius * (open / POINTS);
    area[index] = Math.PI * radius ** 2 * (shared / POINTS);
  });

  const groups = new Map<number, { outline: number; area: number }>();
  branches.forEach((_, index) => {
    const root = rootOf(index);
    const group = groups.get(root) ?? { outline: 0, area: 0 };
    group.outline += outline[index];
    group.area += area[index];
    groups.set(root, group);
  });
  return [...groups.values()];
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

const cache = new WeakMap<ModelStats, Map<number, { parts: ModelParts; support: number }>>();

/** Plastic in mm³. `scale` is millimetres per file unit and `infill` runs from 0 to 1. */
export function getPrintVolume(stats: ModelStats, scale: number, infill: number): PrintVolume {
  // The slow part does not depend on infill, so it is worked out once per size
  let sizes = cache.get(stats);
  if (!sizes) cache.set(stats, (sizes = new Map()));
  let measured = sizes.get(scale);
  if (!measured) {
    measured = { parts: measureParts(stats, scale), support: supportPlastic(stats, scale) };
    sizes.set(scale, measured);
  }
  return { model: modelPlastic(measured.parts, infill), support: measured.support };
}
