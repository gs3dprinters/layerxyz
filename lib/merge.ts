/** Places several models together so that they can be saved as one file. Millimetres throughout. */

export type Turn = readonly [number, number, number, number, number, number, number, number, number];

export interface MergePart {
  positions: Float32Array;
  mmPerUnit: number;
  /** Rotation in steps of 90°, row by row */
  turn: Turn;
  /** Extra move on top of the layout */
  move: readonly [number, number, number];
}

export type MergeLayout = 'keep' | 'row';

export const NO_TURN: Turn = [1, 0, 0, 0, 1, 0, 0, 0, 1];

const QUARTERS: Turn[] = [
  [1, 0, 0, 0, 0, -1, 0, 1, 0],
  [0, 0, 1, 0, 1, 0, -1, 0, 0],
  [0, -1, 0, 1, 0, 0, 0, 0, 1],
];

/** One more quarter turn round an axis, after the turns already made */
export function turnAgain(turn: Turn, axis: 0 | 1 | 2): Turn {
  const q = QUARTERS[axis];
  return Array.from({ length: 9 }, (_, i) => {
    const row = Math.floor(i / 3) * 3;
    const column = i % 3;
    return q[row] * turn[column] + q[row + 1] * turn[column + 3] + q[row + 2] * turn[column + 6];
  }) as unknown as Turn;
}

interface Box {
  min: number[];
  max: number[];
}

export function boxOf(p: Float32Array): Box {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.length; i++) {
    const axis = i % 3;
    if (p[i] < min[axis]) min[axis] = p[i];
    if (p[i] > max[axis]) max[axis] = p[i];
  }
  return { min, max };
}

/** Where each part ends up. The results share one set of coordinates. */
export function placeParts(parts: MergePart[], layout: MergeLayout, gap: number): Float32Array[] {
  const turned = parts.map(({ positions, mmPerUnit, turn }) => {
    const box = boxOf(positions);
    // Turned round its own middle, and kept standing at the height it had
    const middle = box.min.map((low, axis) => (low + box.max[axis]) / 2);
    const half = box.max.map((high, axis) => (high - box.min[axis]) / 2);
    const newHalf = [0, 1, 2].map((row) =>
      [0, 1, 2].reduce((sum, column) => sum + Math.abs(turn[row * 3 + column]) * half[column], 0)
    );
    const centre = [middle[0], middle[1], box.min[2] + newHalf[2]];
    return {
      positions,
      mmPerUnit,
      turn,
      middle,
      centre,
      size: newHalf.map((side) => side * 2 * mmPerUnit),
    };
  });

  const spots = layout === 'row' ? sideBySide(turned.map(({ size }) => size), gap) : null;
  return turned.map(({ positions, mmPerUnit, turn, middle, centre, size }, index) => {
    const spot = spots?.[index];
    const to = spot
      ? [spot[0] + size[0] / 2, spot[1] + size[1] / 2, size[2] / 2]
      : centre.map((value) => value * mmPerUnit);
    const { move } = parts[index];
    const out = new Float32Array(positions.length);
    for (let i = 0; i < positions.length; i += 3) {
      const x = (positions[i] - middle[0]) * mmPerUnit;
      const y = (positions[i + 1] - middle[1]) * mmPerUnit;
      const z = (positions[i + 2] - middle[2]) * mmPerUnit;
      out[i] = turn[0] * x + turn[1] * y + turn[2] * z + to[0] + move[0];
      out[i + 1] = turn[3] * x + turn[4] * y + turn[5] * z + to[1] + move[1];
      out[i + 2] = turn[6] * x + turn[7] * y + turn[8] * z + to[2] + move[2];
    }
    return out;
  });
}

/** Lines parts up in rows that together make a roughly square block. Returns front left corners. */
function sideBySide(sizes: number[][], gap: number): [number, number][] {
  const floor = sizes.reduce((sum, [width, depth]) => sum + (width + gap) * (depth + gap), 0);
  const widest = Math.max(...sizes.map(([width]) => width));
  const limit = Math.max(widest, Math.sqrt(floor) * 1.15);
  let x = 0;
  let y = 0;
  let rowDepth = 0;
  return sizes.map(([width, depth]) => {
    if (x > 0 && x + width > limit + 1e-6) {
      x = 0;
      y += rowDepth + gap;
      rowDepth = 0;
    }
    const spot: [number, number] = [x, y];
    x += width + gap;
    rowDepth = Math.max(rowDepth, depth);
    return spot;
  });
}

/** Whether the boxes round any two parts run into each other */
export function anyOverlap(parts: Float32Array[]): boolean {
  const boxes = parts.map(boxOf);
  return boxes.some((a, i) =>
    boxes.slice(i + 1).some((b) => [0, 1, 2].every((k) => a.min[k] < b.max[k] - 1e-3 && b.min[k] < a.max[k] - 1e-3))
  );
}

export function joinParts(parts: Float32Array[]): Float32Array {
  const out = new Float32Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}
