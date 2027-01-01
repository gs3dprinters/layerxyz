/**
 * Writes a triangle model as a STEP file (ISO 10303-21, AP214), which CAD programs
 * open as a solid. Triangles that lie in one plane become a single flat face, so a
 * box comes out with six faces. Curves stay as many small flat faces, because an
 * STL no longer knows that they were round.
 */

import { MeshToolError, bounds, compressModel, prepare, unweld, type Mesh } from './mesh-tools';

/** CAD programs struggle well before this */
const TOO_MANY = 40_000;

export interface StepResult {
  step: string;
  faces: number;
  solids: number;
  /** The surface has holes, so it is saved as a surface and not a solid */
  isOpen: boolean;
  /** The model was simplified to stay under the face limit */
  simplified: boolean;
  /** How far simplifying moved the surface, in millimetres */
  shift: number;
}

interface Face {
  /** A point on the plane and the direction it faces */
  origin: number[];
  normal: number[];
  /** Outline first, then holes. Vertex numbers, counter-clockwise seen from outside. */
  loops: number[][];
  body: number;
}

export function exportStep(positions: Float32Array, mmPerUnit: number, name: string, maxFaces: number): StepResult {
  let mesh = prepare(positions, mmPerUnit);
  let faces = mergeFlatFaces(mesh);
  let simplified = false;
  let shift = 0;

  if (faces.length > maxFaces) {
    const small = compressModel(unweld(mesh), Math.min(1, maxFaces / (mesh.t.length / 3)));
    mesh = prepare(small.positions, 1);
    faces = mergeFlatFaces(mesh);
    simplified = true;
    shift = small.shift;
    // Simplifying stops where it would spoil the shape, which can be above the limit
    if (faces.length > TOO_MANY) {
      throw new MeshToolError('This model is too detailed to be useful as a STEP file. CAD programs could not open it.');
    }
  }
  if (faces.length === 0) throw new MeshToolError('No 3D shape was found in this file.');
  return { ...writeStep(mesh, faces, name), faces: faces.length, simplified, shift };
}

/** Groups neighbouring triangles that lie in one plane, and traces each group's outline. */
function mergeFlatFaces({ v, t }: Mesh): Face[] {
  const count = t.length / 3;
  const vertices = v.length / 3;
  const { size } = bounds(v);
  const flat = Math.max(0.0005, Math.max(...size) * 1e-6);

  const normals = new Float64Array(count * 3);
  const areas = new Float64Array(count);
  for (let f = 0; f < count; f++) {
    const a = t[f * 3] * 3, b = t[f * 3 + 1] * 3, c = t[f * 3 + 2] * 3;
    const ux = v[b] - v[a], uy = v[b + 1] - v[a + 1], uz = v[b + 2] - v[a + 2];
    const wx = v[c] - v[a], wy = v[c + 1] - v[a + 1], wz = v[c + 2] - v[a + 2];
    const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    areas[f] = Math.hypot(nx, ny, nz);
    if (areas[f] > 0) normals.set([nx / areas[f], ny / areas[f], nz / areas[f]], f * 3);
  }

  // The triangle across each edge. Edges shared by more than two are paired up in turn.
  const across = new Int32Array(t.length).fill(-1);
  const waiting = new Map<number, number[]>();
  for (let c = 0; c < t.length; c++) {
    const f = Math.floor(c / 3);
    const a = t[c];
    const b = t[f * 3 + ((c + 1) % 3)];
    const partner = waiting.get(b * vertices + a);
    if (partner?.length) {
      const other = partner.pop()!;
      across[c] = other;
      across[other] = c;
    } else {
      const key = a * vertices + b;
      const list = waiting.get(key);
      if (list) list.push(c);
      else waiting.set(key, [c]);
    }
  }

  // Bodies: everything joined through shared edges
  const body = new Int32Array(count).fill(-1);
  let bodies = 0;
  for (let first = 0; first < count; first++) {
    if (body[first] !== -1) continue;
    const queue = [first];
    body[first] = bodies;
    for (let k = 0; k < queue.length; k++) {
      for (let e = 0; e < 3; e++) {
        const other = across[queue[k] * 3 + e];
        if (other === -1) continue;
        const g = Math.floor(other / 3);
        if (body[g] !== -1) continue;
        body[g] = bodies;
        queue.push(g);
      }
    }
    bodies++;
  }

  const order = Array.from({ length: count }, (_, f) => f).sort((a, b) => areas[b] - areas[a]);
  const group = new Int32Array(count).fill(-1);
  const seeds: number[] = [];
  for (const seed of order) {
    if (group[seed] !== -1) continue;
    const id = seeds.length;
    seeds.push(seed);
    group[seed] = id;
    const o = t[seed * 3] * 3;
    const nx = normals[seed * 3], ny = normals[seed * 3 + 1], nz = normals[seed * 3 + 2];
    const queue = [seed];
    for (let k = 0; k < queue.length; k++) {
      for (let e = 0; e < 3; e++) {
        const other = across[queue[k] * 3 + e];
        if (other === -1) continue;
        const g = Math.floor(other / 3);
        if (group[g] !== -1) continue;
        // Triangles with no area have no direction, so only their place counts
        if (areas[g] > 0 && normals[g * 3] * nx + normals[g * 3 + 1] * ny + normals[g * 3 + 2] * nz < 0.999999) continue;
        const inPlane = [0, 1, 2].every((corner) => {
          const p = t[g * 3 + corner] * 3;
          return Math.abs((v[p] - v[o]) * nx + (v[p + 1] - v[o + 1]) * ny + (v[p + 2] - v[o + 2]) * nz) < flat;
        });
        if (!inPlane) continue;
        group[g] = id;
        queue.push(g);
      }
    }
  }

  // Edges between two groups form the outlines
  const outline: Map<number, number[]>[] = seeds.map(() => new Map());
  const links = new Map<number, Set<number>>();
  const link = (a: number, b: number) => {
    const known = links.get(a);
    if (known) known.add(b);
    else links.set(a, new Set([b]));
  };
  for (let c = 0; c < t.length; c++) {
    const f = Math.floor(c / 3);
    if (across[c] !== -1 && group[Math.floor(across[c] / 3)] === group[f]) continue;
    const a = t[c];
    const b = t[f * 3 + ((c + 1) % 3)];
    const edges = outline[group[f]];
    const list = edges.get(a);
    if (list) list.push(b);
    else edges.set(a, [b]);
    link(a, b);
    link(b, a);
  }

  /** A vertex partway along a straight edge, which every face using it can leave out */
  const isSpare = (id: number): boolean => {
    const near = links.get(id)!;
    if (near.size !== 2) return false;
    const [a, b] = near;
    const ux = v[id * 3] - v[a * 3], uy = v[id * 3 + 1] - v[a * 3 + 1], uz = v[id * 3 + 2] - v[a * 3 + 2];
    const wx = v[b * 3] - v[id * 3], wy = v[b * 3 + 1] - v[id * 3 + 1], wz = v[b * 3 + 2] - v[id * 3 + 2];
    const along = ux * wx + uy * wy + uz * wz;
    const off = Math.hypot(uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx);
    return along > 0 && off < along * 1e-5;
  };
  const spare = new Map<number, boolean>();
  for (const id of links.keys()) spare.set(id, isSpare(id));

  const faces: Face[] = [];
  outline.forEach((edges, id) => {
    const seed = seeds[id];
    if (areas[seed] === 0) return;
    const normal = [normals[seed * 3], normals[seed * 3 + 1], normals[seed * 3 + 2]];
    const loops = traceOutline(edges)
      .map((loop) => loop.filter((vertex) => !spare.get(vertex)))
      .filter((loop) => loop.length >= 3)
      .map((loop) => ({ loop, area: areaAlong(loop, normal, v) }))
      .sort((a, b) => b.area - a.area)
      .map(({ loop }) => loop);
    if (loops.length === 0) return;
    const o = t[seed * 3] * 3;
    faces.push({ origin: [v[o], v[o + 1], v[o + 2]], normal, loops, body: body[seed] });
  });
  return faces;
}

function traceOutline(edges: Map<number, number[]>): number[][] {
  const loops: number[][] = [];
  for (const start of edges.keys()) {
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
        const loop = path.splice(seen);
        for (const id of loop) place.delete(id);
        loops.push(loop);
        if (path.length === 0) break;
        place.set(next, path.length);
        path.push(next);
      }
    }
  }
  return loops;
}

function areaAlong(loop: number[], normal: number[], v: Float32Array): number {
  let sum = 0;
  const o = loop[0] * 3;
  for (let i = 1; i + 1 < loop.length; i++) {
    const a = loop[i] * 3, b = loop[i + 1] * 3;
    const ux = v[a] - v[o], uy = v[a + 1] - v[o + 1], uz = v[a + 2] - v[o + 2];
    const wx = v[b] - v[o], wy = v[b + 1] - v[o + 1], wz = v[b + 2] - v[o + 2];
    sum += (uy * wz - uz * wy) * normal[0] + (uz * wx - ux * wz) * normal[1] + (ux * wy - uy * wx) * normal[2];
  }
  return sum / 2;
}

/** STEP numbers always carry a decimal point */
function real(value: number, places = 6): string {
  const text = value.toFixed(places).replace(/0+$/, '');
  return text === '-0.' ? '0.' : text;
}

function writeStep({ v }: Mesh, faces: Face[], name: string): Pick<StepResult, 'step' | 'solids' | 'isOpen'> {
  const label = (name.replace(/[^\x20-\x7e]/g, '_').replace(/\\/g, '_') || 'model').replace(/'/g, "''");
  const lines: string[] = [];
  const add = (text: string): number => lines.push(text);
  const triple = (values: number[], places?: number) => `(${values.map((value) => real(value, places)).join(',')})`;

  add("APPLICATION_CONTEXT('core data for automotive mechanical design processes')");
  add("APPLICATION_PROTOCOL_DEFINITION('international standard','automotive_design',2000,#1)");
  add("PRODUCT_CONTEXT('',#1,'mechanical')");
  add(`PRODUCT('${label}','${label}','',(#3))`);
  add("PRODUCT_RELATED_PRODUCT_CATEGORY('part',$,(#4))");
  add("PRODUCT_DEFINITION_FORMATION('','',#4)");
  add("PRODUCT_DEFINITION_CONTEXT('part definition',#1,'design')");
  add("PRODUCT_DEFINITION('design','',#6,#7)");
  add("PRODUCT_DEFINITION_SHAPE('','',#8)");
  add('(LENGTH_UNIT()NAMED_UNIT(*)SI_UNIT(.MILLI.,.METRE.))');
  add('(NAMED_UNIT(*)PLANE_ANGLE_UNIT()SI_UNIT($,.RADIAN.))');
  add('(NAMED_UNIT(*)SI_UNIT($,.STERADIAN.)SOLID_ANGLE_UNIT())');
  add("UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(1.E-03),#10,'distance_accuracy_value','confusion accuracy')");
  add(
    "(GEOMETRIC_REPRESENTATION_CONTEXT(3)GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT((#13))GLOBAL_UNIT_ASSIGNED_CONTEXT((#10,#11,#12))REPRESENTATION_CONTEXT('Context #1','3D Context with UNIT and UNCERTAINTY'))"
  );
  add("CARTESIAN_POINT('',(0.,0.,0.))");
  add("DIRECTION('',(0.,0.,1.))");
  add("DIRECTION('',(1.,0.,0.))");
  const axes = add("AXIS2_PLACEMENT3D('',#15,#16,#17)");

  const points = new Map<number, { point: number; vertex: number }>();
  const pointOf = (id: number) => {
    let known = points.get(id);
    if (!known) {
      const point = add(`CARTESIAN_POINT('',${triple([v[id * 3], v[id * 3 + 1], v[id * 3 + 2]])})`);
      points.set(id, (known = { point, vertex: add(`VERTEX_POINT('',#${point})`) }));
    }
    return known;
  };

  /** Edges written so far that still need their other side */
  const halfUsed = new Map<string, number[]>();
  const openBodies = new Set<number>();
  const shells = new Map<number, number[]>();
  const volumes = new Map<number, number>();
  const bodyOfEdge = new Map<number, number>();

  for (const { origin, normal, loops, body } of faces) {
    const bounds = loops.map((loop, index) => {
      const edges = loop.map((a, i) => {
        const b = loop[(i + 1) % loop.length];
        const partner = halfUsed.get(`${b},${a}`);
        if (partner?.length) {
          const curve = partner.pop()!;
          bodyOfEdge.delete(curve);
          return `#${add(`ORIENTED_EDGE('',*,*,#${curve},.F.)`)}`;
        }
        const from = pointOf(a), to = pointOf(b);
        const way = [0, 1, 2].map((k) => v[b * 3 + k] - v[a * 3 + k]);
        const length = Math.hypot(...way);
        const direction = add(`DIRECTION('',${triple(way.map((d) => d / length), 9)})`);
        const vector = add(`VECTOR('',#${direction},1.)`);
        const line = add(`LINE('',#${from.point},#${vector})`);
        const curve = add(`EDGE_CURVE('',#${from.vertex},#${to.vertex},#${line},.T.)`);
        const list = halfUsed.get(`${a},${b}`);
        if (list) list.push(curve);
        else halfUsed.set(`${a},${b}`, [curve]);
        bodyOfEdge.set(curve, body);
        return `#${add(`ORIENTED_EDGE('',*,*,#${curve},.T.)`)}`;
      });
      const chain = add(`EDGE_LOOP('',(${edges.join(',')}))`);
      return `#${add(`${index === 0 ? 'FACE_OUTER_BOUND' : 'FACE_BOUND'}('',#${chain},.T.)`)}`;
    });
    // Any direction that lies in the plane will do for its own X axis
    const flattest = normal.map(Math.abs).indexOf(Math.min(...normal.map(Math.abs)));
    const side = [0, 1, 2].map((k) => (k === flattest ? 1 : 0) - normal[flattest] * normal[k]);
    const length = Math.hypot(...side);
    const at = add(`CARTESIAN_POINT('',${triple(origin)})`);
    const up = add(`DIRECTION('',${triple(normal, 9)})`);
    const across = add(`DIRECTION('',${triple(side.map((d) => d / length), 9)})`);
    const placement = add(`AXIS2_PLACEMENT3D('',#${at},#${up},#${across})`);
    const plane = add(`PLANE('',#${placement})`);
    const face = add(`ADVANCED_FACE('',(${bounds.join(',')}),#${plane},.T.)`);
    const list = shells.get(body);
    if (list) list.push(face);
    else shells.set(body, [face]);
    const area = loops.reduce((sum, loop) => sum + areaAlong(loop, normal, v), 0);
    const height = origin[0] * normal[0] + origin[1] * normal[1] + origin[2] * normal[2];
    volumes.set(body, (volumes.get(body) ?? 0) + (area * height) / 3);
  }
  for (const body of bodyOfEdge.values()) openBodies.add(body);

  let representation: number;
  let solids = 0;
  const isOpen = openBodies.size > 0;
  if (isOpen) {
    const list = [...shells].map(
      ([body, members]) =>
        `#${add(`${openBodies.has(body) ? 'OPEN_SHELL' : 'CLOSED_SHELL'}('',(${members.map((id) => `#${id}`).join(',')}))`)}`
    );
    const surface = add(`SHELL_BASED_SURFACE_MODEL('',(${list.join(',')}))`);
    representation = add(`MANIFOLD_SURFACE_SHAPE_REPRESENTATION('${label}',(#${axes},#${surface}),#14)`);
  } else {
    const closed = [...shells].map(([body, members]) => ({
      shell: add(`CLOSED_SHELL('',(${members.map((id) => `#${id}`).join(',')}))`),
      volume: volumes.get(body)!,
      box: boxOf(faces.filter((face) => face.body === body), v),
      hollows: [] as number[],
    }));
    const outer = closed.filter(({ volume }) => volume >= 0).sort((a, b) => a.volume - b.volume);
    for (const inner of closed) {
      if (inner.volume >= 0) continue;
      // The hollow inside a solid belongs to the smallest body round it
      const home = outer.find(({ box }) => [0, 1, 2].every((k) => box[k] <= inner.box[k] && box[k + 3] >= inner.box[k + 3]));
      if (home) home.hollows.push(add(`ORIENTED_CLOSED_SHELL('',*,#${inner.shell},.T.)`));
    }
    const list = outer.map(({ shell, hollows }) =>
      hollows.length > 0
        ? `#${add(`BREP_WITH_VOIDS('',#${shell},(${hollows.map((id) => `#${id}`).join(',')}))`)}`
        : `#${add(`MANIFOLD_SOLID_BREP('',#${shell})`)}`
    );
    solids = list.length;
    representation = add(`ADVANCED_BREP_SHAPE_REPRESENTATION('${label}',(#${axes},${list.join(',')}),#14)`);
  }
  add(`SHAPE_DEFINITION_REPRESENTATION(#9,#${representation})`);

  const now = new Date().toISOString().slice(0, 19);
  const head = [
    'ISO-10303-21;',
    'HEADER;',
    "FILE_DESCRIPTION(('Faceted solid converted from a mesh'),'2;1');",
    `FILE_NAME('${label}.step','${now}',(''),('LAYER XYZ'),'LAYER XYZ STL to STEP Converter','layerxyz','');`,
    "FILE_SCHEMA(('AUTOMOTIVE_DESIGN { 1 0 10303 214 1 1 1 1 }'));",
    'ENDSEC;',
    'DATA;',
  ].join('\n');
  const body = lines.map((text, index) => `#${index + 1}=${text};`).join('\n');
  return { step: `${head}\n${body}\nENDSEC;\nEND-ISO-10303-21;\n`, solids, isOpen };
}

function boxOf(faces: Face[], v: Float32Array): number[] {
  const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (const { loops } of faces) {
    for (const loop of loops) {
      for (const id of loop) {
        for (let k = 0; k < 3; k++) {
          box[k] = Math.min(box[k], v[id * 3 + k]);
          box[k + 3] = Math.max(box[k + 3], v[id * 3 + k]);
        }
      }
    }
  }
  return box;
}
