import { describe, expect, it } from 'vitest';
import {
  COLS,
  HOLDS,
  ROWS,
  dab,
  drag,
  emptyPalette,
  paintAt,
} from './paletteState';
import type { PaletteState } from './paletteState';

const RED = 0;
const BLUE = 2;
const WHITE = 5;
const MID = 6; // the row dabs land on

const sum = (a: ArrayLike<number>): number => {
  let t = 0;
  for (let i = 0; i < a.length; i++) t += a[i] ?? 0;
  return t;
};

/** All the paint there is: in the cells, plus what the brush holds (HOLDS cells' worth). */
const allPaint = (s: PaletteState): number =>
  sum(s.cells) + HOLDS * sum(s.brush);

// Dabs run left to right along the middle row. The first is centered on column 4, the second on 9.
const A = 4;
const B = 9;

/** A few loops of swirling over the first two dabs. */
function swirl(state: PaletteState, loops: number): PaletteState {
  let s = state;
  for (let i = 0; i < loops; i++) {
    s = drag(s, B + 0.5, 6.5, A + 0.5, 5.5);
    s = drag(s, A + 0.5, 5.5, A + 0.5, 7.5);
    s = drag(s, A + 0.5, 7.5, B + 0.5, 6.5);
  }
  return s;
}

describe('palette', () => {
  it('starts bare everywhere', () => {
    const s = emptyPalette();
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) expect(paintAt(s, c, r)).toBeNull();
    }
  });

  it('is 39 by 13 cells', () => {
    expect([COLS, ROWS]).toEqual([39, 13]);
  });

  it('a dab is a disc 5 cells across of one pure paint, on the middle row', () => {
    const s = dab(emptyPalette(), RED);
    expect(paintAt(s, A, MID)).toEqual([1, 0, 0, 0, 0, 0]);
    expect(paintAt(s, A - 2, MID)).toEqual([1, 0, 0, 0, 0, 0]);
    expect(paintAt(s, A + 2, MID)).toEqual([1, 0, 0, 0, 0, 0]);
    expect(paintAt(s, A, MID - 2)).toEqual([1, 0, 0, 0, 0, 0]);
    expect(paintAt(s, A, MID + 2)).toEqual([1, 0, 0, 0, 0, 0]);
    expect(paintAt(s, A - 3, MID)).toBeNull();
    expect(paintAt(s, A + 3, MID)).toBeNull();
    expect(paintAt(s, A, MID - 3)).toBeNull();
    // the corners of the 5 by 5 square are outside the disc
    expect(paintAt(s, A - 2, MID - 2)).toBeNull();
  });

  it('a second dab lands beside the first, touching it', () => {
    const s = dab(dab(emptyPalette(), RED), BLUE);
    expect(paintAt(s, A + 2, MID)).toEqual([1, 0, 0, 0, 0, 0]);
    expect(paintAt(s, B - 2, MID)).toEqual([0, 0, 1, 0, 0, 0]);
    expect(paintAt(s, B + 2, MID)).toEqual([0, 0, 1, 0, 0, 0]);
  });

  it('every new dab touches the one before it, so two clicks are always side by side', () => {
    let s = emptyPalette();
    for (let n = 0; n < 7; n++) {
      s = dab(s, n % 2 === 0 ? RED : BLUE);
      const centre = A + n * 5;
      const mine = n % 2 === 0 ? RED : BLUE;
      expect(paintAt(s, centre, MID)?.[mine]).toBe(1);
      // the cell just left of this dab's edge belongs to the dab before it
      if (n > 0) expect(paintAt(s, centre - 3, MID)?.[mine]).toBe(0);
    }
  });

  it('seven dabs fill the row, and none falls off the palette', () => {
    let s = emptyPalette();
    for (let i = 0; i < 7; i++) s = dab(s, WHITE);
    expect(sum(s.cells)).toBeCloseTo(7 * 21, 3);
    expect(paintAt(s, 2, MID)).not.toBeNull();
    expect(paintAt(s, 36, MID)).not.toBeNull();
  });

  it('a dab on paint that is already there keeps half of it', () => {
    let s = emptyPalette();
    for (let i = 0; i < 7; i++) s = dab(s, RED);
    s = dab(s, BLUE); // the eighth lands on the first spot again
    expect(paintAt(s, A, MID)).toEqual([0.5, 0, 0.5, 0, 0, 0]);
  });

  it('swirling between two dabs leaves cells that hold both paints', () => {
    const s = swirl(dab(dab(emptyPalette(), RED), BLUE), 3);
    const cell = paintAt(s, A + 2, MID);
    expect(cell).not.toBeNull();
    expect(cell?.[RED]).toBeGreaterThan(0.05);
    expect(cell?.[BLUE]).toBeGreaterThan(0.05);
  });

  it('the more you swirl, the more even the mix', () => {
    const start = dab(dab(emptyPalette(), RED), BLUE);
    const share = (s: PaletteState, col: number): number => {
      const p = paintAt(s, col, MID) ?? [0, 0, 0, 0, 0, 0];
      return (p[RED] ?? 0) / Math.max(sum(p), 1e-9);
    };
    const gap = (s: PaletteState) => Math.abs(share(s, A) - share(s, B - 1));
    expect(gap(start)).toBe(1);
    const some = gap(swirl(start, 2));
    const lots = gap(swirl(start, 12));
    expect(some).toBeLessThan(1);
    expect(lots).toBeLessThan(some);
    expect(lots).toBeLessThan(0.2);
  });

  it('swirling drags paint onto the bare palette', () => {
    const s = drag(dab(emptyPalette(), RED), A + 0.5, 6.5, A + 0.5, 11.5);
    expect(paintAt(s, A, 11)).not.toBeNull();
  });

  it('swirling never makes or loses paint', () => {
    const start = dab(dab(emptyPalette(), RED), BLUE);
    const end = swirl(start, 20);
    expect(allPaint(end)).toBeCloseTo(allPaint(start), 2);
    expect(sum(end.cells)).toBeLessThanOrEqual(sum(start.cells) + 1e-3);
  });

  it('the brush stays dirty between swirls', () => {
    const s = swirl(dab(emptyPalette(), RED), 2);
    expect(sum(s.brush)).toBeGreaterThan(0);
    const smudged = drag(s, 30.5, 2.5, 34.5, 2.5);
    expect(paintAt(smudged, 33, 2)?.[RED]).toBeGreaterThan(0);
  });

  it('reads no paint outside the palette', () => {
    const s = dab(emptyPalette(), RED);
    expect(paintAt(s, -1, MID)).toBeNull();
    expect(paintAt(s, COLS, MID)).toBeNull();
    expect(paintAt(s, 19, ROWS)).toBeNull();
    expect(paintAt(s, NaN, MID)).toBeNull();
  });

  it('ignores a paint that does not exist and a drag to nowhere', () => {
    const s = dab(emptyPalette(), RED);
    expect(dab(s, 9)).toBe(s);
    expect(dab(s, -1)).toBe(s);
    expect(drag(s, NaN, 0, 1, 1)).toBe(s);
  });

  it('never changes the state it was given', () => {
    const a = dab(emptyPalette(), RED);
    const before = Array.from(a.cells);
    const brush = [...a.brush];
    dab(a, BLUE);
    swirl(a, 2);
    expect(Array.from(a.cells)).toEqual(before);
    expect(a.brush).toEqual(brush);
    expect(a.dabs).toBe(1);
  });
});
