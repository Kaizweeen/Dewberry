import { describe, expect, it } from 'vitest';
import { contentForDay, DAYS } from './content';

describe('daily content', () => {
  it('has the 40 days the spec asks for before launch', () => {
    expect(DAYS.length).toBeGreaterThanOrEqual(40);
  });

  it.each(DAYS.map((d, i) => [i + 1, d] as const))(
    'day %i is well formed',
    (_n, d) => {
      expect(d.prompt.trim().length).toBeGreaterThan(0);
      expect(['food', 'clothes']).toContain(d.category);
    }
  );

  it('gives every category at least twice in any seven days', () => {
    for (let start = 0; start < DAYS.length; start++) {
      const window = Array.from(
        { length: 7 },
        (_, i) => DAYS[(start + i) % DAYS.length]?.category
      );
      for (const c of ['food', 'clothes']) {
        expect(window.filter((w) => w === c).length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('looks up by day number and wraps', () => {
    expect(contentForDay(1)).toBe(DAYS[0]);
    expect(contentForDay(DAYS.length + 1)).toBe(DAYS[0]);
  });
});
