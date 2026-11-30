import { describe, expect, it } from 'vitest';
import {
  DOT_INK,
  MAX_ENTRY_CHARS,
  MIN_INK,
  inkUsed,
  parseEntry,
  strokeCost,
  strokeLength,
  toEntryString,
  validateEntry,
} from './entry';

/** Lines of at most 200 units each, adding up to exactly `length`. */
const line = (length: number, color = '#333333') => {
  const strokes = [];
  for (let left = length, y = 10; left > 0; left -= 200, y += 10) {
    strokes.push({ c: color, p: [10, y, 10 + Math.min(left, 200), y] });
  }
  return JSON.stringify(strokes);
};

describe('strokeLength', () => {
  it('measures a 3-4-5 segment', () => {
    expect(strokeLength([0, 0, 3, 4])).toBe(5);
  });
  it('sums every segment of a longer line', () => {
    expect(strokeLength([0, 0, 3, 4, 3, 14])).toBe(15);
  });
  it('is zero for a dot', () => {
    expect(strokeLength([5, 5, 5, 5])).toBe(0);
  });
});

describe('strokeCost', () => {
  it('charges a dot the minimum', () => {
    expect(strokeCost([5, 5, 5, 5])).toBe(DOT_INK);
  });
  it('charges a long line its length', () => {
    expect(strokeCost([0, 0, 100, 0])).toBe(100);
  });
});

describe('inkUsed', () => {
  it('sums the cost of every line, dots included', () => {
    expect(
      inkUsed([
        { c: '#000000', p: [0, 0, 100, 0] },
        { c: '#000000', p: [5, 5, 5, 5] },
      ])
    ).toBe(100 + DOT_INK);
  });
});

describe('parseEntry', () => {
  it('reads a valid two-line entry', () => {
    const drawing = [
      { c: '#ff0000', p: [0, 0, 255, 255] },
      { c: '#00ff00', p: [1, 2, 3, 4, 5, 6] },
    ];
    expect(parseEntry(JSON.stringify(drawing))).toEqual(drawing);
  });
  it('accepts a dot', () => {
    expect(
      parseEntry(JSON.stringify([{ c: '#000000', p: [7, 7, 7, 7] }]))
    ).toEqual([{ c: '#000000', p: [7, 7, 7, 7] }]);
  });

  const bad = (c: string, p: unknown) => JSON.stringify([{ c, p }]);
  it.each([
    ['a non-string', 42],
    ['invalid JSON', '[{'],
    ['a non-array', '{"c":"#000000","p":[0,0,1,1]}'],
    ['an uppercase color', bad('#FFAA00', [0, 0, 1, 1])],
    ['a short color', bad('#fa0', [0, 0, 1, 1])],
    ['an odd number of coordinates', bad('#000000', [0, 0, 1, 1, 2])],
    ['a single point', bad('#000000', [4, 4])],
    ['a coordinate of 256', bad('#000000', [0, 0, 256, 1])],
    ['a coordinate of -1', bad('#000000', [0, -1, 1, 1])],
    ['a fractional coordinate', bad('#000000', [0, 0.5, 1, 1])],
  ])('rejects %s', (_name, input) => {
    expect(parseEntry(input)).toBeNull();
  });

  it('rejects a well-formed entry only because it is too long', () => {
    // The stored size is the one limit on how much a drawing can hold.
    const lines = (count: number) =>
      JSON.stringify(
        Array.from({ length: count }, () => ({
          c: '#000000',
          p: Array.from({ length: 28 }, () => 255),
        }))
      );
    expect(lines(200).length).toBeGreaterThan(MAX_ENTRY_CHARS);
    expect(parseEntry(lines(200))).toBeNull();
    expect(lines(100).length).toBeLessThanOrEqual(MAX_ENTRY_CHARS);
    expect(parseEntry(lines(100))).toHaveLength(100);
  });

  it('has no limit on the number of lines or points, only on the size', () => {
    // 600 dots and one line of 2,400 points: both were refused by the old limits.
    const dots = Array.from({ length: 600 }, () => ({
      c: '#000000',
      p: [1, 1, 1, 1],
    }));
    expect(parseEntry(JSON.stringify(dots))).toHaveLength(600);
    const long = [{ c: '#000000', p: Array.from({ length: 4800 }, () => 1) }];
    expect(JSON.stringify(long).length).toBeLessThanOrEqual(MAX_ENTRY_CHARS);
    expect(parseEntry(JSON.stringify(long))).toHaveLength(1);
  });
});

describe('toEntryString', () => {
  it('is compact JSON with keys in the order c, p', () => {
    expect(toEntryString([{ c: '#000000', p: [1, 2, 3, 4] }])).toBe(
      '[{"c":"#000000","p":[1,2,3,4]}]'
    );
  });
});

describe('validateEntry', () => {
  it('accepts a drawing longer than any old line meter', () => {
    // 20 lines of 200 units: twice the largest meter there ever was.
    expect(validateEntry(line(4000))).toEqual({ ok: true });
  });
  it('rejects below the minimum', () => {
    expect(validateEntry(line(MIN_INK - 1))).toEqual({
      ok: false,
      reason: 'Draw a little more before you submit.',
    });
  });
  it('accepts exactly the minimum', () => {
    expect(validateEntry(line(MIN_INK))).toEqual({ ok: true });
  });
  it('rejects an extra field on a line', () => {
    const s = JSON.stringify([{ c: '#000000', p: [0, 0, 60, 0], x: 1 }]);
    expect(validateEntry(s)).toEqual({
      ok: false,
      reason: 'That drawing could not be read.',
    });
  });
  it('rejects spaces in the JSON', () => {
    const s = JSON.stringify([{ c: '#000000', p: [0, 0, 60, 0] }], null, 1);
    expect(validateEntry(s)).toEqual({
      ok: false,
      reason: 'That drawing could not be read.',
    });
  });
  it.each([
    ['exponent notation', '[{"c":"#000000","p":[0,0,6e1,0]}]'],
    ['negative zero', '[{"c":"#000000","p":[-0,0,60,0]}]'],
    ['a repeated key', '[{"c":"#ffffff","c":"#000000","p":[0,0,60,0]}]'],
  ])('rejects %s, which is not the compact form', (_name, s) => {
    expect(validateEntry(s)).toEqual({
      ok: false,
      reason: 'That drawing could not be read.',
    });
  });
  it('rejects a non-string', () => {
    expect(validateEntry(42)).toEqual({
      ok: false,
      reason: 'That drawing could not be read.',
    });
  });
});
