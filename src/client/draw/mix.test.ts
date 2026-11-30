import { describe, expect, it } from 'vitest';
import { mixColor } from './mix';
import { PAINTS } from './paints';

const RED = 0;
const YELLOW = 1;
const BLUE = 2;
const GREEN = 3;
const BLACK = 4;
const WHITE = 5;

/** Six amounts, with the given [paint, amount] pairs set and the rest zero. */
function parts(...pairs: [number, number][]): number[] {
  const amounts = [0, 0, 0, 0, 0, 0];
  for (const [paint, amount] of pairs) amounts[paint] = amount;
  return amounts;
}

/** Hue 0..360, saturation and lightness 0..100, and the spread between the channels 0..255. */
function look(hex: string | null) {
  if (hex === null || !/^#[0-9a-f]{6}$/.test(hex)) {
    throw new Error(`not a color: ${hex}`);
  }
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const max = Math.max(r ?? 0, g ?? 0, b ?? 0);
  const min = Math.min(r ?? 0, g ?? 0, b ?? 0);
  const d = max - min;
  const light = (max + min) / 510;
  let hue = 0;
  if (d !== 0) {
    if (max === r) hue = (((g ?? 0) - (b ?? 0)) / d + 6) % 6;
    else if (max === g) hue = ((b ?? 0) - (r ?? 0)) / d + 2;
    else hue = ((r ?? 0) - (g ?? 0)) / d + 4;
  }
  const sat = d === 0 ? 0 : d / 255 / (1 - Math.abs(2 * light - 1));
  return { hue: hue * 60, sat: sat * 100, light: light * 100, spread: d };
}

describe('mixColor', () => {
  it('has six paints', () => {
    expect(PAINTS.map((p) => p.name)).toEqual([
      'Red',
      'Yellow',
      'Blue',
      'Green',
      'Black',
      'White',
    ]);
  });

  it.each(PAINTS.map((p, i) => [p.name, i, p.hex] as const))(
    '%s alone is exactly its own value, in any amount',
    (_name, paint, hex) => {
      expect(mixColor(parts([paint, 1]))).toBe(hex);
      expect(mixColor(parts([paint, 0.07]))).toBe(hex);
    }
  );

  it('blue and yellow make a green', () => {
    const c = look(mixColor(parts([BLUE, 1], [YELLOW, 1])));
    expect(c.hue).toBeGreaterThan(85);
    expect(c.hue).toBeLessThan(155);
    expect(c.sat).toBeGreaterThan(20);
  });

  it('red and yellow make an orange', () => {
    const c = look(mixColor(parts([RED, 1], [YELLOW, 1])));
    expect(c.hue).toBeGreaterThan(8);
    expect(c.hue).toBeLessThan(40);
    expect(c.sat).toBeGreaterThan(70);
  });

  it('red and blue make a purple', () => {
    const c = look(mixColor(parts([RED, 1], [BLUE, 1])));
    expect(c.hue).toBeGreaterThan(250);
    expect(c.hue).toBeLessThan(310);
    expect(c.sat).toBeGreaterThan(20);
  });

  it('red and white make a pink, lighter than red', () => {
    const pink = look(mixColor(parts([RED, 1], [WHITE, 1])));
    const red = look(mixColor(parts([RED, 1])));
    expect(pink.light).toBeGreaterThan(red.light + 10);
    expect(pink.hue).toBeGreaterThan(330);
    expect(pink.sat).toBeGreaterThan(50);
  });

  it('black and white make a neutral grey', () => {
    const c = look(mixColor(parts([BLACK, 1], [WHITE, 1])));
    expect(c.spread).toBeLessThanOrEqual(2);
    expect(c.light).toBeGreaterThan(25);
    expect(c.light).toBeLessThan(85);
  });

  it('green keeps its hue when white lightens it', () => {
    const tint = look(mixColor(parts([GREEN, 1], [WHITE, 1])));
    const green = look(mixColor(parts([GREEN, 1])));
    expect(tint.light).toBeGreaterThan(green.light);
    expect(Math.abs(tint.hue - green.hue)).toBeLessThan(25);
  });

  it('all six together are dark and dull', () => {
    const c = look(mixColor([1, 1, 1, 1, 1, 1]));
    expect(c.light).toBeLessThan(50);
    expect(c.sat).toBeLessThan(40);
  });

  it('depends only on proportions, not on how much paint there is', () => {
    const small = mixColor(parts([RED, 1], [BLUE, 2], [WHITE, 1]));
    expect(mixColor(parts([RED, 2], [BLUE, 4], [WHITE, 2]))).toBe(small);
    expect(mixColor(parts([RED, 0.01], [BLUE, 0.02], [WHITE, 0.01]))).toBe(
      small
    );
  });

  it('more of a paint pulls the mix toward it', () => {
    const even = look(mixColor(parts([BLUE, 1], [WHITE, 1])));
    const pale = look(mixColor(parts([BLUE, 1], [WHITE, 4])));
    expect(pale.light).toBeGreaterThan(even.light);
  });

  it('is null when there is no paint', () => {
    expect(mixColor([0, 0, 0, 0, 0, 0])).toBeNull();
    expect(mixColor([])).toBeNull();
    expect(mixColor([NaN, -1, 0, 0, 0, 0])).toBeNull();
  });
});
