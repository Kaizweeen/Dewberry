import { describe, expect, it } from 'vitest';
import { MEADOW, backgroundById, ownedBackgrounds } from './backgrounds';
import type { Background } from './backgrounds';

const art = (id: string): Background => ({
  id,
  name: id,
  sky: `/art/bg/${id}-sky.png`,
  grass: `/art/bg/${id}-grass.png`,
  skyTop: '#000000',
  grassBottom: '#000000',
});
const list = [art('sunset'), art('night')];
const idsOf = (bgs: Background[]) => bgs.map((b) => b.id);

describe('ownedBackgrounds', () => {
  it('is only the Meadow with no wins', () => {
    expect(ownedBackgrounds(0, list)).toEqual([MEADOW]);
  });

  it('owns the owner backgrounds in order, one per win', () => {
    expect(idsOf(ownedBackgrounds(1, list))).toEqual(['meadow', 'sunset']);
  });

  it('owns every background once wins outnumber them', () => {
    expect(idsOf(ownedBackgrounds(9, list))).toEqual([
      'meadow',
      'sunset',
      'night',
    ]);
  });
});

describe('backgroundById', () => {
  const owned = ownedBackgrounds(1, list);

  it('finds an owned background', () => {
    expect(backgroundById('sunset', owned).id).toBe('sunset');
  });

  it('falls back to the Meadow for one not owned, unknown, or unset', () => {
    expect(backgroundById('night', owned)).toBe(MEADOW);
    expect(backgroundById('nope', owned)).toBe(MEADOW);
    expect(backgroundById(undefined, owned)).toBe(MEADOW);
  });
});
