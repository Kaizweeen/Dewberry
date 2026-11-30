import { PAINTS } from './paints';

// The mixing area: a grid of cells of wet paint. Pure functions, no DOM.
// A cell holds how much of each paint is in it. The amounts add up to how well the
// cell is covered: 0 is bare palette, 1 is a full coat. A cell's color comes from the
// proportions of its paints (see mix.ts), so it never drifts however long it is swirled.

export const COLS = 39;
export const ROWS = 13;
const N = PAINTS.length;

const DAB_RADIUS = 2.5; // a dab is a disc 5 cells across
const DAB_ROW = 6;
// Where dabs land, in order: left to right, so each new dab touches the one before it
// and two clicks always put two paints side by side.
const DAB_COLS = [4, 9, 14, 19, 24, 29, 34];

const BRUSH_RADIUS = 2; // covers 13 cells
/** The share of the difference a cell trades with the brush at each step. Tuned by hand. */
const RATE = 0.3;
/**
 * How many cells' worth of paint the brush holds. Smaller means the brush takes on the color
 * under it faster and carries less to the next spot. RATE * 13 must stay below it.
 */
export const HOLDS = 6;
/** A cell with less paint than this is drawn as bare palette. */
const MIN_COVER = 0.04;

export type PaletteState = {
  cells: Float32Array; // COLS * ROWS * N amounts, row by row
  brush: number[]; // what the brush is loaded with, N amounts. It stays dirty between swirls.
  dabs: number; // how many dabs have been dropped, which picks the next spot
};

export function emptyPalette(): PaletteState {
  return {
    cells: new Float32Array(COLS * ROWS * N),
    brush: new Array<number>(N).fill(0),
    dabs: 0,
  };
}

/** Calls `each` with the offset into `cells` of every cell whose center is within `radius` of (x, y). */
function under(
  x: number,
  y: number,
  radius: number,
  each: (offset: number) => void
): void {
  const top = Math.max(0, Math.floor(y - radius));
  const bottom = Math.min(ROWS - 1, Math.ceil(y + radius));
  const left = Math.max(0, Math.floor(x - radius));
  const right = Math.min(COLS - 1, Math.ceil(x + radius));
  for (let row = top; row <= bottom; row++) {
    for (let col = left; col <= right; col++) {
      if (Math.hypot(col + 0.5 - x, row + 0.5 - y) <= radius) {
        each((row * COLS + col) * N);
      }
    }
  }
}

/** Drops a dab of one paint on the next spot. Paint already there keeps half its amount. */
export function dab(state: PaletteState, paint: number): PaletteState {
  if (!Number.isInteger(paint) || paint < 0 || paint >= N) return state;
  const cells = state.cells.slice();
  const col = DAB_COLS[state.dabs % DAB_COLS.length] ?? 0;
  under(col + 0.5, DAB_ROW + 0.5, DAB_RADIUS, (offset) => {
    let kept = 0;
    for (let i = 0; i < N; i++) {
      const half = (cells[offset + i] ?? 0) / 2;
      cells[offset + i] = half;
      kept += half;
    }
    cells[offset + paint] = (cells[offset + paint] ?? 0) + 1 - kept;
  });
  return { ...state, cells, dabs: state.dabs + 1 };
}

/**
 * Swirls the brush in a straight line from (x0, y0) to (x1, y1), in cell units.
 * At each step every cell under the brush moves toward the brush's load, and the brush
 * gives up exactly what the cells took. No paint is made or lost.
 */
export function drag(
  state: PaletteState,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): PaletteState {
  if (![x0, y0, x1, y1].every(Number.isFinite)) return state;
  const cells = state.cells.slice();
  const brush = state.brush.slice();
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
  const took = new Array<number>(N).fill(0);
  for (let step = 1; step <= steps; step++) {
    const t = step / steps;
    took.fill(0);
    under(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, BRUSH_RADIUS, (offset) => {
      for (let i = 0; i < N; i++) {
        const cell = cells[offset + i] ?? 0;
        const given = ((brush[i] ?? 0) - cell) * RATE;
        cells[offset + i] = cell + given;
        took[i] = (took[i] ?? 0) + given;
      }
    });
    for (let i = 0; i < N; i++) {
      brush[i] = (brush[i] ?? 0) - (took[i] ?? 0) / HOLDS;
    }
  }
  return { ...state, cells, brush };
}

/** The paint amounts in a cell, or null when the cell is bare or outside the palette. */
export function paintAt(
  state: PaletteState,
  col: number,
  row: number
): number[] | null {
  if (!(col >= 0 && col < COLS && row >= 0 && row < ROWS)) return null;
  const offset = (Math.floor(row) * COLS + Math.floor(col)) * N;
  const amounts = Array.from(state.cells.subarray(offset, offset + N));
  return amounts.reduce((sum, a) => sum + a, 0) < MIN_COVER ? null : amounts;
}
