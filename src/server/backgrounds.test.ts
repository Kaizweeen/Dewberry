import { describe, expect, it, vi } from 'vitest';
import { rollover, submitEntry } from './game';
import { memoryStore } from './memoryStore';
import { claimRewards, getPetView, updatePet } from './pets';
import type { Store } from './store';

// The owner has drawn one background, so the first win owns it and a second
// win waits for the next one.
vi.mock('../shared/backgrounds', async (importOriginal) => {
  const real = await importOriginal<typeof import('../shared/backgrounds')>();
  return {
    ...real,
    BACKGROUNDS: [{ ...real.MEADOW, id: 'sunset', name: 'Sunset' }],
  };
});

const createPost = async (day: number) => `post${day}`;
const roll = (store: Store, now: number) =>
  rollover(store, { now, force: true, createPost });

/** u1 draws alone on `day`, so u1 places #1 when the day closes. */
async function winDay(store: Store, day: number) {
  await submitEntry(store, {
    day,
    userId: 'u1',
    username: 'name-u1',
    entry: JSON.stringify([{ c: '#333333', p: [10, 10, 90, 10] }]),
    now: day * 10,
  });
  await roll(store, day * 10 + 1);
}

describe('backgrounds the owner has drawn', () => {
  it('are won in order, and a win with none left waits for the next', async () => {
    const store = memoryStore();
    await roll(store, 0);
    await winDay(store, 1);
    expect((await claimRewards(store, 'u1'))?.backgrounds).toEqual(['Sunset']);
    expect((await getPetView(store, 'u1')).backgrounds).toEqual([
      'meadow',
      'sunset',
    ]);
    await winDay(store, 2);
    expect((await claimRewards(store, 'u1'))?.backgrounds).toEqual([null]);
  });

  it('can be put in use once won', async () => {
    const store = memoryStore();
    await roll(store, 0);
    await winDay(store, 1);
    await claimRewards(store, 'u1');
    expect(
      await updatePet(store, {
        userId: 'u1',
        action: { type: 'background', id: 'sunset' },
      })
    ).toMatchObject({ ok: true, pet: { background: 'sunset' } });
  });
});
