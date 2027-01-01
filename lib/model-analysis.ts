/**
 * Reads a customer's 3D file in the browser and measures it.
 * Every format is reduced to a flat list of triangles (9 numbers each), so the
 * measuring, the price and the 3D preview all work from the same data.
 */

import { traceColumns, traceSections, type Columns, type Sections } from './print-weight';

export interface ModelStats {
  /** Volume and surface area in file units (³ and ²) */
  volume: number;
  area: number;
  size: [number, number, number];
  min: [number, number, number];
  triangles: number;
  /** True when the mesh has holes, which makes its volume unreliable */
  hasGaps: boolean;
  columns: Columns;
  sections: Sections;
}

export interface ParsedModel {
  positions: Float32Array;
  stats: ModelStats;
  /** 3MF files state their own units. STL and OBJ files do not. */
  hasOwnUnits: boolean;
}

export class ModelReadError extends Error {}

export const PRICEABLE_FORMATS = ['.stl', '.3mf', '.obj'];

export function getExtension(fileName: string): string {
  const dot = fileName.lastIndexOf('.');
  return dot === -1 ? '' : fileName.slice(dot).toLowerCase();
}

/** With `allowFlat`, a surface with no thickness opens too, with a volume of 0. */
export async function readModelFile(file: File, allowFlat = false): Promise<ParsedModel> {
  const positions = await readTriangles(file);
  return { positions, stats: measure(positions, allowFlat), hasOwnUnits: getExtension(file.name) === '.3mf' };
}

/** Only the triangles, without checking that they make a solid. */
export async function readTriangles(file: File): Promise<Float32Array> {
  const ext = getExtension(file.name);
  const buffer = await file.arrayBuffer();
  let positions: Float32Array;

  try {
    if (ext === '.stl') positions = await readStl(buffer);
    else if (ext === '.obj') positions = await readObj(buffer);
    else if (ext === '.3mf') positions = await read3mf(buffer);
    else throw new ModelReadError('This file type can’t be priced here.');
  } catch (error) {
    if (error instanceof ModelReadError) throw error;
    throw new ModelReadError(
      'This file couldn’t be read. It may be damaged. Export it again and retry.'
    );
  }

  return positions;
}

async function readStl(buffer: ArrayBuffer): Promise<Float32Array> {
  const { STLLoader } = await import('three/examples/jsm/loaders/STLLoader.js');
  const geometry = new STLLoader().parse(buffer);
  const attribute = geometry.getAttribute('position');
  return attribute ? new Float32Array(attribute.array) : new Float32Array(0);
}

async function readObj(buffer: ArrayBuffer): Promise<Float32Array> {
  const { OBJLoader } = await import('three/examples/jsm/loaders/OBJLoader.js');
  const group = new OBJLoader().parse(new TextDecoder().decode(buffer));
  const chunks: ArrayLike<number>[] = [];
  group.traverse((child) => {
    const mesh = child as unknown as {
      isMesh?: boolean;
      geometry?: { getAttribute(name: string): { array: ArrayLike<number> } | undefined };
    };
    if (!mesh.isMesh) return;
    const attribute = mesh.geometry?.getAttribute('position');
    if (attribute) chunks.push(attribute.array);
  });
  return concat(chunks);
}

function concat(chunks: ArrayLike<number>[]): Float32Array {
  const out = new Float32Array(chunks.reduce((sum, chunk) => sum + chunk.length, 0));
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

/* ---------------------------------- 3MF ---------------------------------- */

/**
 * Bambu Studio and Orca save each part in its own file inside the 3MF and reuse
 * the same object ids across those files. three's own 3MF loader mixes those ids
 * up, so parts are looked up here by file path and id together.
 */

const MM_PER_UNIT: Record<string, number> = {
  micron: 0.001,
  millimeter: 1,
  centimeter: 10,
  inch: 25.4,
  foot: 304.8,
  meter: 1000,
};

type Transform = number[];
interface PartRef {
  path: string;
  id: string;
  transform: Transform | null;
}
interface MeshObject {
  type: string;
  name: string;
  vertices: number[];
  triangles: number[];
  components: PartRef[];
}
interface ModelPart {
  scale: number;
  objects: Map<string, MeshObject>;
  items: PartRef[];
}

const TAG = /<(\/?)(?:[\w.-]+:)?([\w.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*\/?>/g;

function readAttributes(source: string): Record<string, string> {
  const attributes: Record<string, string> = {};
  for (const match of source.matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
    attributes[match[1].replace(/^.*:/, '')] = match[2] ?? match[3] ?? '';
  }
  return attributes;
}

function readText(value: string): string {
  return value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, '’')
    .replace(/&amp;/g, '&');
}

function normalisePath(path: string): string {
  return path.replace(/^\/+/, '').toLowerCase();
}

function readTransform(value: string | undefined): Transform | null {
  if (!value) return null;
  const numbers = value.trim().split(/\s+/).map(Number);
  return numbers.length === 12 && numbers.every(Number.isFinite) ? numbers : null;
}

export function parseModelXml(xml: string, path: string): ModelPart {
  const part: ModelPart = { scale: 1, objects: new Map(), items: [] };
  let current: MeshObject | null = null;
  const clean = xml.includes('<!--') ? xml.replace(/<!--[\s\S]*?-->/g, '') : xml;

  for (const [, closing, tag, rawAttributes] of clean.matchAll(TAG)) {
    if (closing) {
      if (tag === 'object') current = null;
      continue;
    }
    if (tag === 'vertex' && current) {
      const a = readAttributes(rawAttributes);
      current.vertices.push(Number(a.x), Number(a.y), Number(a.z));
    } else if (tag === 'triangle' && current) {
      const a = readAttributes(rawAttributes);
      current.triangles.push(Number(a.v1), Number(a.v2), Number(a.v3));
    } else if (tag === 'object') {
      const a = readAttributes(rawAttributes);
      current = { type: a.type || 'model', name: readText(a.name || ''), vertices: [], triangles: [], components: [] };
      part.objects.set(a.id, current);
    } else if (tag === 'component' && current) {
      const a = readAttributes(rawAttributes);
      current.components.push({
        path: a.path ? normalisePath(a.path) : path,
        id: a.objectid,
        transform: readTransform(a.transform),
      });
    } else if (tag === 'item') {
      const a = readAttributes(rawAttributes);
      if (a.printable === '0') continue;
      part.items.push({
        path: a.path ? normalisePath(a.path) : path,
        id: a.objectid,
        transform: readTransform(a.transform),
      });
    } else if (tag === 'model') {
      part.scale = MM_PER_UNIT[readAttributes(rawAttributes).unit] ?? 1;
    }
  }
  return part;
}

/** Applies `inner` first, then `outer` (3MF row-vector convention). */
function combine(inner: Transform | null, outer: Transform | null): Transform | null {
  if (!inner) return outer;
  if (!outer) return inner;
  const out: number[] = [];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      let value = row === 3 ? outer[9 + col] : 0;
      for (let k = 0; k < 3; k++) value += inner[row * 3 + k] * outer[k * 3 + col];
      out.push(value);
    }
  }
  return out;
}

async function read3mf(buffer: ArrayBuffer): Promise<Float32Array> {
  const { parts, rootPath } = await open3mf(buffer);
  return flatten3mf(parts, rootPath);
}

export interface NamedModel {
  /** As named in the file, or empty */
  name: string;
  positions: Float32Array;
}

/** Each object on the plate by itself, in millimetres. */
export async function read3mfObjects(buffer: ArrayBuffer): Promise<NamedModel[]> {
  const { parts, rootPath, names } = await open3mf(buffer);
  const objects = flattenItems(parts, rootPath)
    .map(({ id, positions }) => ({
      name: names.get(id) || parts.get(rootPath)?.objects.get(id)?.name || '',
      positions,
    }))
    .filter(({ positions }) => positions.length > 0);
  if (objects.length === 0) {
    throw new ModelReadError(
      'This 3MF has no 3D shape in it. It may hold only sliced printer instructions. Save the project as 3MF and try that file.'
    );
  }
  return objects;
}

async function open3mf(buffer: ArrayBuffer) {
  // @ts-ignore: bundled with three, but not covered by its published types
  const fflate = (await import('three/examples/jsm/libs/fflate.module.js')) as unknown as {
    unzipSync(
      data: Uint8Array,
      options: { filter(file: { name: string }): boolean }
    ): Record<string, Uint8Array>;
  };
  const zip = fflate.unzipSync(new Uint8Array(buffer), {
    filter: ({ name }) =>
      /\.model$/i.test(name) || /^\/?_rels\/\.rels$/i.test(name) || /model_settings\.config$/i.test(name),
  });

  const decoder = new TextDecoder();
  const parts = new Map<string, ModelPart>();
  /** Bambu Studio and Orca keep object names in a settings file */
  const names = new Map<string, string>();
  let rootPath = '3d/3dmodel.model';

  for (const [name, bytes] of Object.entries(zip)) {
    if (/\.rels$/i.test(name)) {
      const target = decoder.decode(bytes).match(/Target\s*=\s*["']([^"']+\.model)["']/i);
      if (target) rootPath = normalisePath(target[1]);
    } else if (/\.config$/i.test(name)) {
      const objects = decoder.decode(bytes).matchAll(/<object\s+id="(\d+)"[^>]*>\s*<metadata\s+key="name"\s+value="([^"]*)"/g);
      for (const [, id, label] of objects) names.set(id, readText(label));
    } else {
      const path = normalisePath(name);
      parts.set(path, parseModelXml(decoder.decode(bytes), path));
    }
  }
  return { parts, rootPath, names };
}

export function flatten3mf(parts: Map<string, ModelPart>, rootPath: string): Float32Array {
  return concat(flattenItems(parts, rootPath).map(({ positions }) => positions));
}

function flattenItems(parts: Map<string, ModelPart>, rootPath: string): { id: string; positions: Float32Array }[] {
  const root = parts.get(rootPath);
  if (!root) throw new ModelReadError('This 3MF file has no model in it.');

  let out: number[] = [];
  const addObject = (ref: PartRef, outer: Transform | null, depth: number) => {
    const object = parts.get(ref.path)?.objects.get(ref.id);
    // Support blockers, modifiers and similar helpers are not printed as parts
    if (!object || depth > 16 || /^(support|solidsupport|other)$/.test(object.type)) return;

    const t = combine(ref.transform, outer);
    const { vertices: v, triangles, components } = object;
    // A mirrored part needs its triangles flipped so its volume stays positive
    const mirrored =
      t !== null &&
      t[0] * (t[4] * t[8] - t[5] * t[7]) -
        t[1] * (t[3] * t[8] - t[5] * t[6]) +
        t[2] * (t[3] * t[7] - t[4] * t[6]) <
        0;

    for (let i = 0; i < triangles.length; i += 3) {
      const corners = mirrored
        ? [triangles[i], triangles[i + 2], triangles[i + 1]]
        : [triangles[i], triangles[i + 1], triangles[i + 2]];
      for (const corner of corners) {
        const x = v[corner * 3];
        const y = v[corner * 3 + 1];
        const z = v[corner * 3 + 2];
        for (let axis = 0; axis < 3; axis++) {
          const value = t
            ? x * t[axis] + y * t[3 + axis] + z * t[6 + axis] + t[9 + axis]
            : [x, y, z][axis];
          out.push(value * root.scale);
        }
      }
    }
    for (const component of components) addObject(component, t, depth + 1);
  };

  return root.items.map((item) => {
    out = [];
    addObject(item, null, 0);
    return { id: item.id, positions: new Float32Array(out) };
  });
}

/* ------------------------------- Measuring ------------------------------- */

export function measure(p: Float32Array, allowFlat = false): ModelStats {
  const triangles = Math.floor(p.length / 9);
  if (triangles === 0) throw new ModelReadError('No 3D shape was found in this file.');

  const min: [number, number, number] = [Infinity, Infinity, Infinity];
  const max: [number, number, number] = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < triangles * 9; i++) {
    const axis = i % 3;
    if (!Number.isFinite(p[i])) {
      throw new ModelReadError('This file has invalid points in it. Export it again and retry.');
    }
    if (p[i] < min[axis]) min[axis] = p[i];
    if (p[i] > max[axis]) max[axis] = p[i];
  }
  const size: [number, number, number] = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
  const [ox, oy, oz] = [0, 1, 2].map((axis) => (min[axis] + max[axis]) / 2);

  let volume = 0;
  let area = 0;
  for (let i = 0; i < triangles * 9; i += 9) {
    const ax = p[i] - ox, ay = p[i + 1] - oy, az = p[i + 2] - oz;
    const bx = p[i + 3] - ox, by = p[i + 4] - oy, bz = p[i + 5] - oz;
    const cx = p[i + 6] - ox, cy = p[i + 7] - oy, cz = p[i + 8] - oz;
    volume += ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx);
    const ux = bx - ax, uy = by - ay, uz = bz - az;
    const vx = cx - ax, vy = cy - ay, vz = cz - az;
    area += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
  }
  const boxVolume = size[0] * size[1] * size[2];
  volume = Math.abs(volume) / 6;
  area /= 2;

  if (!(volume > boxVolume * 1e-6)) {
    if (allowFlat) {
      // Nothing to weigh, so the slices that the price is worked out from stay empty
      const none = { columns: undefined, sections: undefined } as unknown as Pick<ModelStats, 'columns' | 'sections'>;
      return { volume: 0, area, size, min, triangles, hasGaps: true, ...none };
    }
    throw new ModelReadError(
      'This model is a surface with no thickness, so it has no weight to price. Give it thickness and export it again.'
    );
  }

  // Bodies that overlap are fused when printed, so hidden plastic is not counted
  const fused = measureFusedShare(p, triangles, min, size);
  volume = Math.min(volume * fused.volume, boxVolume);
  area *= fused.area;

  const openLength = measureOpenEdges(p, triangles);
  const columns = traceColumns(p, min, size);
  return {
    volume,
    area,
    size,
    min,
    triangles,
    hasGaps: openLength > Math.hypot(...size) * 0.01,
    columns,
    sections: traceSections(p, columns, min, size, volume, fused.area),
  };
}

/**
 * Many statues are saved as several solid bodies pushed into each other. Slicers
 * fuse them, but a plain volume sum counts the overlap twice.
 *
 * This looks straight through the model along each axis on a grid of lines and
 * compares every surface crossed with only the outer ones. The result is the
 * share of volume and surface left after fusing: exactly 1 for a single body.
 */
function measureFusedShare(
  p: Float32Array,
  triangles: number,
  min: [number, number, number],
  size: [number, number, number]
): { volume: number; area: number } {
  const GRID = 200;
  const touching = Math.hypot(...size) * 1e-5;
  let allCrossings = 0;
  let outerCrossings = 0;
  let allLength = 0;
  let fusedLength = 0;

  for (let axis = 0; axis < 3; axis++) {
    const u = (axis + 1) % 3;
    const v = (axis + 2) % 3;
    const stepU = size[u] / GRID;
    const stepV = size[v] / GRID;
    // Uneven offsets keep the lines from running exactly along model edges
    const startU = min[u] + stepU * 0.4837;
    const startV = min[v] + stepV * 0.5291;

    const visit = (hit: (line: number, depth: number, direction: number) => void) => {
      for (let i = 0; i < triangles * 9; i += 9) {
        const u0 = p[i + u], v0 = p[i + v], d0 = p[i + axis];
        const u1 = p[i + 3 + u], v1 = p[i + 3 + v];
        const u2 = p[i + 6 + u], v2 = p[i + 6 + v];
        const det = (u1 - u0) * (v2 - v0) - (u2 - u0) * (v1 - v0);
        if (det === 0) continue;
        const firstU = Math.max(0, Math.ceil((Math.min(u0, u1, u2) - startU) / stepU));
        const lastU = Math.min(GRID - 1, Math.floor((Math.max(u0, u1, u2) - startU) / stepU));
        const firstV = Math.max(0, Math.ceil((Math.min(v0, v1, v2) - startV) / stepV));
        const lastV = Math.min(GRID - 1, Math.floor((Math.max(v0, v1, v2) - startV) / stepV));
        for (let gu = firstU; gu <= lastU; gu++) {
          for (let gv = firstV; gv <= lastV; gv++) {
            const du = startU + gu * stepU - u0;
            const dv = startV + gv * stepV - v0;
            const s = (du * (v2 - v0) - (u2 - u0) * dv) / det;
            const t = ((u1 - u0) * dv - du * (v1 - v0)) / det;
            if (s < 0 || t < 0 || s + t > 1) continue;
            const depth = d0 + s * (p[i + 3 + axis] - d0) + t * (p[i + 6 + axis] - d0);
            hit(gu * GRID + gv, depth, det > 0 ? -1 : 1);
          }
        }
      }
    };

    const start = new Uint32Array(GRID * GRID + 1);
    visit((line) => start[line + 1]++);
    for (let line = 0; line < GRID * GRID; line++) start[line + 1] += start[line];
    const depths = new Float32Array(start[GRID * GRID]);
    const directions = new Int8Array(depths.length);
    const next = start.slice();
    // Insert in depth order as they arrive
    visit((line, depth, direction) => {
      let slot = next[line]++;
      while (slot > start[line] && depths[slot - 1] > depth) {
        depths[slot] = depths[slot - 1];
        directions[slot] = directions[slot - 1];
        slot--;
      }
      depths[slot] = depth;
      directions[slot] = direction;
    });

    for (let line = 0; line < GRID * GRID; line++) {
      const from = start[line];
      const to = start[line + 1];
      let layers = 0;
      for (let k = from; k < to; k++) layers += directions[k];
      // Lines that pass through a hole in the mesh say nothing useful
      if (from === to || layers !== 0) continue;

      let lineAll = 0;
      let lineFused = 0;
      let spans = 0;
      let lastEnd = -Infinity;
      for (let k = from; k < to; k++) {
        const wasInside = layers !== 0;
        if (k > from) {
          const length = depths[k] - depths[k - 1];
          lineAll += length * layers;
          if (wasInside) lineFused += length;
        }
        layers += directions[k];
        if (!wasInside && layers !== 0 && depths[k] - lastEnd > touching) spans++;
        if (wasInside && layers === 0) lastEnd = depths[k];
      }
      const weight = stepU * stepV;
      allCrossings += (to - from) * weight;
      outerCrossings += spans * 2 * weight;
      allLength += Math.abs(lineAll) * weight;
      fusedLength += lineFused * weight;
    }
  }

  return {
    volume: allLength > 0 ? Math.min(1, fusedLength / allLength) : 1,
    area: allCrossings > 0 ? Math.min(1, outerCrossings / allCrossings) : 1,
  };
}

/**
 * In a closed mesh every edge is walked once in each direction. Adding +1 and -1
 * per edge therefore leaves zero, and whatever is left over borders a hole.
 */
function measureOpenEdges(p: Float32Array, triangles: number): number {
  let slots = 16;
  while (slots < triangles * 6) slots *= 2;
  const mask = slots - 1;

  // Pass 1: give corners that share a position the same number
  const firstCorner = new Int32Array(slots).fill(-1);
  const corner = new Int32Array(triangles * 3);
  const bits = new Int32Array(p.buffer, p.byteOffset, p.length);
  for (let c = 0; c < corner.length; c++) {
    const i = c * 3;
    // -0 and 0 are the same place but have different bits
    if (p[i] === 0) p[i] = 0;
    if (p[i + 1] === 0) p[i + 1] = 0;
    if (p[i + 2] === 0) p[i + 2] = 0;
    let h = Math.imul(bits[i], 73856093) ^ Math.imul(bits[i + 1], 19349663) ^ Math.imul(bits[i + 2], 83492791);
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
    let slot = (h ^ (h >>> 13)) & mask;
    for (;;) {
      const other = firstCorner[slot];
      if (other === -1) {
        firstCorner[slot] = c;
        corner[c] = c;
        break;
      }
      const j = other * 3;
      if (p[i] === p[j] && p[i + 1] === p[j + 1] && p[i + 2] === p[j + 2]) {
        corner[c] = other;
        break;
      }
      slot = (slot + 1) & mask;
    }
  }

  // Pass 2: tally each edge by direction
  const edgeA = firstCorner.fill(-1);
  const edgeB = new Int32Array(slots);
  const tally = new Int32Array(slots);
  for (let c = 0; c < corner.length; c++) {
    const from = corner[c];
    const to = corner[c % 3 === 2 ? c - 2 : c + 1];
    if (from === to) continue;
    const a = Math.min(from, to);
    const b = Math.max(from, to);
    let h = Math.imul(a, 0x9e3779b1) ^ Math.imul(b, 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
    let slot = (h ^ (h >>> 13)) & mask;
    while (edgeA[slot] !== -1 && (edgeA[slot] !== a || edgeB[slot] !== b)) slot = (slot + 1) & mask;
    edgeA[slot] = a;
    edgeB[slot] = b;
    tally[slot] += from < to ? 1 : -1;
  }

  let length = 0;
  for (let slot = 0; slot < slots; slot++) {
    if (tally[slot] === 0) continue;
    const i = edgeA[slot] * 3;
    const j = edgeB[slot] * 3;
    length += Math.hypot(p[i] - p[j], p[i + 1] - p[j + 1], p[i + 2] - p[j + 2]);
  }
  return length;
}
