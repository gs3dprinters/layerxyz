/**
 * Turns the brightness of a photo into the thickness of a thin panel. Lit from
 * behind, thin areas glow and thick areas stay dark, so the photo appears.
 */

export type LithophaneShape = 'flat' | 'curved' | 'cylinder';

export interface LithophaneOptions {
  shape: LithophaneShape;
  /** Width along the surface, in millimetres. For a cylinder, the way round. */
  width: number;
  height: number;
  /** Thickness of the brightest and darkest areas */
  thin: number;
  thick: number;
  /** Width of the plain rim, which is as thick as the darkest areas. 0 for none. */
  border: number;
}

/** How quickly white PLA swallows light, per millimetre. Rough, for the preview only. */
const FADE = 1.3;

/** A third of a full turn, which stands up by itself */
const CURVE = (Math.PI * 2) / 3;

/**
 * @param light brightness from 0 to 1, row by row from the top left, `columns` wide
 * @returns triangles standing upright with the picture facing forwards (-Y), and a
 * colour for each corner that shows how the panel looks with a lamp behind it
 */
export function makeLithophane(
  light: Float32Array,
  columns: number,
  rows: number,
  { shape, width, height, thin, thick, border }: LithophaneOptions
): { positions: Float32Array; glow: Uint8Array } {
  const wraps = shape === 'cylinder';
  const across = wraps ? columns : columns - 1;
  const up = rows - 1;
  const stepX = width / across;
  const stepZ = height / up;
  const turn = shape === 'curved' ? CURVE : Math.PI * 2;
  const radius = width / turn;

  const thickness = (i: number, j: number): number => {
    const x = (i % columns) * stepX;
    const z = j * stepZ;
    // A cylinder has no left and right rim
    const edge = Math.min(z, height - z, wraps ? Infinity : Math.min(x, width - x));
    if (border > 0 && edge < border) return thick;
    return thick - (thick - thin) * light[(up - j) * columns + (i % columns)];
  };

  /** A place on the panel: `out` is the distance in front of its smooth back */
  const place = (i: number, j: number, out: number): [number, number, number] => {
    const x = i * stepX;
    const z = j * stepZ;
    if (shape === 'flat') return [x - width / 2, -out, z];
    const angle = (x / width - 0.5) * turn;
    const r = radius + out;
    return [r * Math.sin(angle), -r * Math.cos(angle), z];
  };

  const triangles = across * up * 2 + across * 2 + across * 4 + (wraps ? 0 : up * 4 + (up - 1) * 2);
  const positions = new Float32Array(triangles * 9);
  const glow = new Uint8Array(triangles * 9);
  let at = 0;
  const brightest = Math.exp(-thin * FADE);
  const corner = (p: [number, number, number], depth: number | null) => {
    // Light fades with every bit of plastic it passes through
    const shine = depth === null ? 0.1 : Math.exp(-depth * FADE) / brightest;
    glow[at] = 255 * shine;
    glow[at + 1] = 232 * shine;
    glow[at + 2] = 196 * shine;
    positions[at++] = p[0];
    positions[at++] = p[1];
    positions[at++] = p[2];
  };

  // Positions are worked out once per grid point so that neighbours match exactly
  const wrap = (i: number) => (wraps ? i % columns : i);
  const front = (i: number, j: number) => {
    const depth = thickness(wrap(i), j);
    corner(place(wrap(i), j, depth), depth);
  };
  const back = (i: number, j: number) => corner(place(wrap(i), j, 0), null);

  for (let j = 0; j < up; j++) {
    for (let i = 0; i < across; i++) {
      // Cut each square along the flatter diagonal, which keeps edges in the photo crisp
      const a = thickness(wrap(i), j), b = thickness(wrap(i + 1), j);
      const c = thickness(wrap(i + 1), j + 1), d = thickness(wrap(i), j + 1);
      if (Math.abs(a - c) <= Math.abs(b - d)) {
        front(i, j); front(i + 1, j); front(i + 1, j + 1);
        front(i, j); front(i + 1, j + 1); front(i, j + 1);
      } else {
        front(i, j); front(i + 1, j); front(i, j + 1);
        front(i + 1, j); front(i + 1, j + 1); front(i, j + 1);
      }
    }
  }

  for (let i = 0; i < across; i++) {
    // Smooth back. On an open panel, the outer two strips meet the finer side walls.
    const isFirst = !wraps && i === 0;
    const isLast = !wraps && i === across - 1;
    if (!isFirst && !isLast) {
      back(i, 0); back(i + 1, up); back(i + 1, 0);
      back(i, 0); back(i, up); back(i + 1, up);
    } else {
      if (isFirst) {
        for (let j = 0; j < up; j++) {
          back(0, j); back(0, j + 1); back(1, isLast ? j : 0);
          if (isLast) {
            back(1, j); back(0, j + 1); back(1, j + 1);
          }
        }
        if (!isLast) {
          back(0, up); back(1, up); back(1, 0);
        }
      } else {
        for (let j = 0; j < up; j++) {
          back(i + 1, j); back(i, 0); back(i + 1, j + 1);
        }
        back(i + 1, up); back(i, 0); back(i, up);
      }
    }
    // Bottom and top rims
    back(i, 0); back(i + 1, 0); front(i + 1, 0);
    back(i, 0); front(i + 1, 0); front(i, 0);
    back(i, up); front(i + 1, up); back(i + 1, up);
    back(i, up); front(i, up); front(i + 1, up);
  }
  if (!wraps) {
    for (let j = 0; j < up; j++) {
      back(0, j); front(0, j); front(0, j + 1);
      back(0, j); front(0, j + 1); back(0, j + 1);
      back(across, j); front(across, j + 1); front(across, j);
      back(across, j); back(across, j + 1); front(across, j + 1);
    }
  }
  return { positions: positions.slice(0, at), glow: glow.slice(0, at) };
}

/** Widest side of the finished piece, for checking that it fits a printer. */
export function lithophaneFootprint({ shape, width, thick }: LithophaneOptions): [number, number] {
  if (shape === 'flat') return [width, thick];
  if (shape === 'cylinder') {
    const across = width / Math.PI + thick * 2;
    return [across, across];
  }
  const r = width / CURVE + thick;
  const inner = width / CURVE;
  return [2 * r * Math.sin(CURVE / 2), r - inner * Math.cos(CURVE / 2)];
}
