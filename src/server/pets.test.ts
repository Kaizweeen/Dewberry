import { describe, expect, it } from 'vitest';
import { getDayView, heartEntry, rollover, submitEntry } from './game';
import { memoryStore } from './memoryStore';
import { claimRewards, getPetView, updatePet } from './pets';
import { starterItems } from '../shared/starter';
import { keys, type Store } from './store';
import type { PetAction } from '../shared/types';

const lineEntry = (length = 60) =>
  JSON.stringify([{ c: '#333333', p: [10, 10, 10 + length, 10] }]);
const entryFor = (now: number) => lineEntry(60 + (now % 50));
const createPost = async (day: number) => `post${day}`;
const roll = (store: Store, now = 0) =>
  rollover(store, { now, force: true, createPost });

async function startedStore(): Promise<Store> {
  const store = memoryStore();
  await roll(store);
  return store;
}

const submit = (store: Store, day: number, userId: string, now: number) =>
  submitEntry(store, {
    day,
    userId,
    username: `name-${userId}`,
    entry: entryFor(now),
    now,
  });

/** Day 1 with u1..u4 submitting in order, so ranks follow the order. Day 1 is then closed. */
async function closedDayOfFour(): Promise<Store> {
  const store = await startedStore();
  for (const [i, id] of ['u1', 'u2', 'u3', 'u4'].entries())
    await submit(store, 1, id, 100 + i);
  await roll(store, 1);
  return store;
}

const ids = (items: { id: string }[]) => items.map((i) => i.id);
/** Without the starter kit every player owns: only what was earned. */
const earned = <T extends { id: string }>(items: T[]) =>
  items.filter((i) => !i.id.startsWith('starter:'));
const update = (store: Store, action: PetAction | unknown, userId = 'u1') =>
  updatePet(store, { userId, action });

describe('a claim that fails part way', () => {
  it('can be claimed again once the store works', async () => {
    const store = await closedDayOfFour();
    let failing = true;
    const flaky: Store = {
      ...store,
      hSet: (key, fields) =>
        failing && key === keys.items('u4')
          ? Promise.reject(new Error('store down'))
          : store.hSet(key, fields),
    };
    await expect(claimRewards(flaky, 'u4')).rejects.toThrow('store down');
    failing = false;
    const claim = await claimRewards(flaky, 'u4');
    expect(ids(claim?.items ?? [])).toEqual(['1:1']);
  });
});

describe('the reward table', () => {
  it('gives the maker of each top three item that item, and everyone rank 1', async () => {
    const store = await closedDayOfFour();
    // 4 entries: the top 25 percent is rank 1 only.
    const got = async (u: string) =>
      ids((await claimRewards(store, u))?.items ?? []).sort();
    expect(await got('u1')).toEqual(['1:1', '1:2', '1:3']);
    expect(await got('u2')).toEqual(['1:1', '1:2']);
    expect(await got('u3')).toEqual(['1:1', '1:3']);
    expect(await got('u4')).toEqual(['1:1']);
  });

  it('works through hearts: more hearts means a better rank', async () => {
    const store = await startedStore();
    for (const [i, id] of ['u1', 'u2', 'u3', 'u4'].entries())
      await submit(store, 1, id, 100 + i);
    await heartEntry(store, { day: 1, userId: 'u1', targetId: 'u4' });
    await heartEntry(store, { day: 1, userId: 'u2', targetId: 'u4' });
    await roll(store, 1);
    const claim = await claimRewards(store, 'u4');
    expect(claim?.days).toEqual([{ day: 1, rank: 1, count: 4 }]);
    expect(ids(claim?.items ?? [])).toEqual(['1:1', '1:2', '1:3']);
    expect(claim?.items[0]).toMatchObject({
      day: 1,
      rank: 1,
      category: 'food',
      maker: 'name-u4',
      entry: entryFor(103),
    });
  });

  it('gives nothing to someone who did not play', async () => {
    const store = await closedDayOfFour();
    expect(await claimRewards(store, 'stranger')).toBeNull();
  });
});

describe('claimRewards', () => {
  it('hands out a claim once', async () => {
    const store = await closedDayOfFour();
    expect(await claimRewards(store, 'u1')).not.toBeNull();
    expect(await claimRewards(store, 'u1')).toBeNull();
    expect(earned((await getPetView(store, 'u1')).items)).toHaveLength(3);
  });

  it('skips a day that is not finalized and claims it later', async () => {
    const store = await closedDayOfFour();
    await submit(store, 2, 'u1', 200);
    const first = await claimRewards(store, 'u1');
    expect(first?.days.map((d) => d.day)).toEqual([1]);
    await roll(store, 2);
    const second = await claimRewards(store, 'u1');
    expect(second?.days).toEqual([{ day: 2, rank: 1, count: 1 }]);
    expect(ids(second?.items ?? [])).toEqual(['2:1']);
  });

  it('combines several days, ascending, in one claim', async () => {
    const store = await closedDayOfFour();
    await submit(store, 2, 'u1', 200);
    await roll(store, 2);
    const claim = await claimRewards(store, 'u1');
    expect(claim?.days.map((d) => d.day)).toEqual([1, 2]);
  });

  it('gives one claim when two calls run at once', async () => {
    const store = await closedDayOfFour();
    const results = await Promise.all([
      claimRewards(store, 'u1'),
      claimRewards(store, 'u1'),
    ]);
    expect(results.filter((r) => r !== null)).toHaveLength(1);
    expect(await store.hLen(keys.items('u1'))).toBe(3);
  });

  it('is part of the day view, once', async () => {
    const store = await closedDayOfFour();
    const args = { day: 2, userId: 'u1', postId: 'post2' };
    const first = await getDayView(store, args);
    expect(ids(first.claim?.items ?? [])).toEqual(['1:1', '1:2', '1:3']);
    expect((await getDayView(store, args)).claim).toBeNull();
  });
});

/**
 * Two foods and two clothes owned by u1, who has picked Star, plus a scenery
 * item stored before scenery became a background, which is no longer an item.
 */
async function seed(store: Store) {
  const made: [string, string][] = [
    ['1:1', 'food'],
    ['1:2', 'food'],
    ['2:1', 'clothes'],
    ['2:2', 'clothes'],
    ['3:1', 'scenery'],
  ];
  for (const [id, category] of made) {
    const [day, rank] = id.split(':');
    await store.hSet(keys.item(Number(day), Number(rank)), {
      entry: lineEntry(),
      category,
      maker: 'm',
      makerId: 'x',
    });
    await store.hSet(keys.items('u1'), { [id]: '1' });
  }
  await update(store, { type: 'pick', pet: 'star' });
}

describe('fullness', () => {
  const fullness = async (store: Store) =>
    (await getPetView(store, 'u1')).fullness;

  it('starts full, drops by one each new day, and stops at zero', async () => {
    const store = await startedStore();
    await update(store, { type: 'pick', pet: 'star' });
    expect(await fullness(store)).toBe(3);
    await roll(store, 1);
    expect(await fullness(store)).toBe(2);
    for (const now of [2, 3, 4]) await roll(store, now);
    expect(await fullness(store)).toBe(0);
  });

  it('is in the day view, and drawing does not change it', async () => {
    const store = await startedStore();
    await update(store, { type: 'pick', pet: 'star' });
    await roll(store, 1);
    const args = { day: 2, userId: 'u1', postId: 'post2' };
    expect((await getDayView(store, args)).fullness).toBe(2);
    await submit(store, 2, 'u1', 300);
    expect((await getDayView(store, args)).fullness).toBe(2);
  });

  it('starts full for a pet picked before fullness existed', async () => {
    const store = await startedStore();
    await store.hSet(keys.player('u1'), { pet: 'slime' });
    expect(await fullness(store)).toBe(3);
    await roll(store, 1);
    expect(await fullness(store)).toBe(2);
  });
});

describe('feed', () => {
  const feed = (store: Store, itemId: unknown) =>
    update(store, { type: 'feed', itemId });
  const hungry = (store: Store, full = 0) =>
    store.hSet(keys.player('u1'), { full: String(full), fullDay: '0' });

  it('adds one to fullness and uses one serving', async () => {
    const store = memoryStore();
    await seed(store);
    expect((await getPetView(store, 'u1')).servings).toMatchObject({
      '1:1': 3,
      '1:2': 3,
    });
    await hungry(store);
    expect(await feed(store, '1:1')).toMatchObject({
      ok: true,
      pet: { fullness: 1, servings: { '1:1': 2, '1:2': 3 } },
    });
  });

  it('takes a food away after its third serving', async () => {
    const store = memoryStore();
    await seed(store);
    await hungry(store);
    await feed(store, '1:1');
    await feed(store, '1:1');
    const last = await feed(store, '1:1');
    expect(last).toMatchObject({ ok: true, pet: { fullness: 3 } });
    const view = await getPetView(store, 'u1');
    expect(ids(view.items)).not.toContain('1:1');
    expect(view.servings['1:1']).toBeUndefined();
    expect(view.servings['1:2']).toBe(3);
    await hungry(store);
    expect(await feed(store, '1:1')).toEqual({
      ok: false,
      reason: 'That item is not yours.',
    });
  });

  it('refuses when the pet is full, and keeps the serving', async () => {
    const store = memoryStore();
    await seed(store);
    expect(await feed(store, '1:1')).toEqual({
      ok: false,
      reason: 'Star is full.',
    });
    expect((await getPetView(store, 'u1')).servings['1:1']).toBe(3);
  });

  it('refuses clothes, items of other players, and nonsense', async () => {
    const store = memoryStore();
    await seed(store);
    await hungry(store);
    expect(await feed(store, '2:1')).toEqual({
      ok: false,
      reason: 'Only food can be eaten.',
    });
    expect(await feed(store, '9:1')).toEqual({
      ok: false,
      reason: 'That item is not yours.',
    });
    expect(await feed(store, 5)).toMatchObject({ ok: false });
  });

  it('needs a pet', async () => {
    expect(await feed(memoryStore(), '1:1')).toMatchObject({ ok: false });
  });

  it('gives the serving back when the store fails', async () => {
    const store = memoryStore();
    await seed(store);
    await hungry(store);
    const flaky: Store = {
      ...store,
      hSet: (key, fields) =>
        key === keys.player('u1')
          ? Promise.reject(new Error('store down'))
          : store.hSet(key, fields),
    };
    await expect(feed(flaky, '1:1')).rejects.toThrow('store down');
    expect((await getPetView(store, 'u1')).servings['1:1']).toBe(3);
  });

  it('counts hunger from the day the pet was fed', async () => {
    const store = await startedStore();
    await seed(store);
    for (const now of [1, 2, 3]) await roll(store, now);
    expect(await feed(store, '1:1')).toMatchObject({
      ok: true,
      pet: { fullness: 1 },
    });
    await roll(store, 4);
    expect((await getPetView(store, 'u1')).fullness).toBe(0);
  });
});

describe('getPetView', () => {
  it('starts with no pet and no name', async () => {
    const view = await getPetView(memoryStore(), 'u1');
    expect(view).toEqual({
      pet: null,
      name: '',
      unlocked: [],
      slots: 1,
      fullness: 3,
      placed: { clothes: null },
      backgrounds: ['meadow'],
      background: 'meadow',
      items: starterItems,
      servings: Object.fromEntries(
        starterItems.filter((i) => i.category === 'food').map((i) => [i.id, 3])
      ),
    });
  });

  it('names a pet after itself until renamed, and orders items newest first', async () => {
    const store = await closedDayOfFour();
    await submit(store, 2, 'u1', 200);
    await roll(store, 2);
    await claimRewards(store, 'u1');
    await update(store, { type: 'pick', pet: 'slime' });
    const view = await getPetView(store, 'u1');
    expect(view.name).toBe('Slime');
    expect(ids(earned(view.items))).toEqual(['2:1', '1:1', '1:2', '1:3']);
    // The starter kit comes after everything earned.
    expect(ids(view.items).slice(4)).toEqual(ids(starterItems));
  });

  it('leaves out an owned item with no entry', async () => {
    const store = memoryStore();
    await store.hSet(keys.items('u1'), { '9:1': '1' });
    expect(earned((await getPetView(store, 'u1')).items)).toEqual([]);
  });
});

describe('the starter kit', () => {
  const hungry = (store: Store) =>
    store.hSet(keys.player('u1'), { full: '0', fullDay: '0' });
  const withPet = async () => {
    const store = memoryStore();
    await update(store, { type: 'pick', pet: 'star' });
    return store;
  };

  it('is owned by every player from the first day', async () => {
    const view = await getPetView(memoryStore(), 'u9');
    expect(ids(view.items)).toEqual(ids(starterItems));
    expect(view.items.every((i) => i.art !== undefined)).toBe(true);
  });

  it('feeds a food three times, then it is gone', async () => {
    const store = await withPet();
    await hungry(store);
    const feed = () =>
      update(store, { type: 'feed', itemId: 'starter:cherry' });
    expect(await feed()).toMatchObject({
      ok: true,
      pet: { fullness: 1, servings: { 'starter:cherry': 2 } },
    });
    await feed();
    await feed();
    const view = await getPetView(store, 'u1');
    expect(ids(view.items)).not.toContain('starter:cherry');
    await hungry(store);
    expect(await feed()).toEqual({
      ok: false,
      reason: 'That item is not yours.',
    });
    // Another player still has theirs.
    expect(ids((await getPetView(store, 'u2')).items)).toContain(
      'starter:cherry'
    );
  });

  it('wears an accessory, swaps it, and takes it off', async () => {
    const store = await withPet();
    const wear = (itemId: string) => update(store, { type: 'toggle', itemId });
    expect(await wear('starter:fedora')).toMatchObject({
      ok: true,
      pet: { placed: { clothes: { id: 'starter:fedora' } } },
    });
    expect(await wear('starter:sunglasses')).toMatchObject({
      pet: { placed: { clothes: { id: 'starter:sunglasses' } } },
    });
    expect(await wear('starter:sunglasses')).toMatchObject({
      pet: { placed: { clothes: null } },
    });
  });

  it('refuses to wear a food and to eat an accessory', async () => {
    const store = await withPet();
    await hungry(store);
    expect(
      await update(store, { type: 'toggle', itemId: 'starter:cherry' })
    ).toEqual({ ok: false, reason: 'Food is for eating.' });
    expect(
      await update(store, { type: 'feed', itemId: 'starter:band' })
    ).toEqual({ ok: false, reason: 'Only food can be eaten.' });
  });
});

describe('pick', () => {
  it('picks a first pet, and a switch needs no slot', async () => {
    const store = memoryStore();
    const r = await update(store, { type: 'pick', pet: 'star' });
    expect(r).toMatchObject({
      ok: true,
      pet: { pet: 'star', unlocked: ['star'] },
    });
    await update(store, { type: 'name', name: 'Bean' });
    const same = await update(store, { type: 'pick', pet: 'star' });
    expect(same).toMatchObject({ ok: true, pet: { name: 'Bean' } });
  });

  it('refuses a second pet until the best streak is 7, then 30', async () => {
    const store = memoryStore();
    await update(store, { type: 'pick', pet: 'star' });
    const refusal = {
      ok: false,
      reason: 'Keep your streak going to unlock another pet.',
    };
    expect(await update(store, { type: 'pick', pet: 'slime' })).toEqual(
      refusal
    );
    await store.hSet(keys.player('u1'), { best: '7' });
    const two = await update(store, { type: 'pick', pet: 'slime' });
    expect(two).toMatchObject({
      ok: true,
      pet: { pet: 'slime', unlocked: ['star', 'slime'], slots: 2 },
    });
    expect(await update(store, { type: 'pick', pet: 'angel' })).toEqual(
      refusal
    );
    await store.hSet(keys.player('u1'), { best: '30' });
    const three = await update(store, { type: 'pick', pet: 'angel' });
    expect(three).toMatchObject({
      ok: true,
      pet: { pet: 'angel', unlocked: ['star', 'slime', 'angel'] },
    });
    // Back to an unlocked pet.
    expect(await update(store, { type: 'pick', pet: 'star' })).toMatchObject({
      ok: true,
      pet: { pet: 'star' },
    });
  });

  it('clears the name when a different pet is picked', async () => {
    const store = memoryStore();
    await store.hSet(keys.player('u1'), { best: '7' });
    await update(store, { type: 'pick', pet: 'star' });
    await update(store, { type: 'name', name: 'Bean' });
    const r = await update(store, { type: 'pick', pet: 'slime' });
    expect(r).toMatchObject({ ok: true, pet: { name: 'Slime' } });
  });
});

describe('name', () => {
  it('needs a pet', async () => {
    expect(
      await update(memoryStore(), { type: 'name', name: 'Bean' })
    ).toMatchObject({
      ok: false,
    });
  });

  it('trims a good name and refuses a bad one', async () => {
    const store = memoryStore();
    await update(store, { type: 'pick', pet: 'angel' });
    expect(await update(store, { type: 'name', name: ' Bean ' })).toMatchObject(
      {
        ok: true,
        pet: { name: 'Bean' },
      }
    );
    for (const name of ['', 'way too long name', 'a!', 7]) {
      expect(await update(store, { type: 'name', name })).toEqual({
        ok: false,
        reason: 'Use 1 to 10 letters or numbers.',
      });
    }
    expect((await getPetView(store, 'u1')).name).toBe('Bean');
  });
});

describe('toggle', () => {
  const toggle = (store: Store, itemId: string) =>
    update(store, { type: 'toggle', itemId });
  const placed = async (store: Store) =>
    (await getPetView(store, 'u1')).placed.clothes?.id ?? null;

  it('refuses food, which is eaten and never placed', async () => {
    const store = memoryStore();
    await seed(store);
    expect(await toggle(store, '1:1')).toEqual({
      ok: false,
      reason: 'Food is for eating.',
    });
  });

  it('refuses an item the player does not own', async () => {
    const store = memoryStore();
    await seed(store);
    // A real item that someone else owns, so only the ownership check can refuse it.
    await store.hSet(keys.item(4, 1), {
      entry: lineEntry(),
      category: 'food',
      maker: 'm',
      makerId: 'x',
    });
    expect(await toggle(store, '4:1')).toEqual({
      ok: false,
      reason: 'That item is not yours.',
    });
  });

  it('places, replaces, and removes clothes', async () => {
    const store = memoryStore();
    await seed(store);
    await toggle(store, '2:1');
    expect(await placed(store)).toBe('2:1');
    await toggle(store, '2:2');
    expect(await placed(store)).toBe('2:2');
    await toggle(store, '2:2');
    expect(await placed(store)).toBeNull();
  });

  it('treats an old scenery item as gone: not listed, not placeable', async () => {
    const store = memoryStore();
    await seed(store);
    expect(ids((await getPetView(store, 'u1')).items)).not.toContain('3:1');
    expect(await toggle(store, '3:1')).toEqual({
      ok: false,
      reason: 'That item is not yours.',
    });
  });

  it('does not show a placed item that is no longer owned', async () => {
    const store = memoryStore();
    await seed(store);
    await toggle(store, '2:1');
    await store.hDel(keys.items('u1'), ['2:1']);
    expect(await placed(store)).toBeNull();
  });
});

describe('backgrounds', () => {
  it('counts a #1 finish as a win, once, with no background drawn yet', async () => {
    const store = await closedDayOfFour();
    const claim = await claimRewards(store, 'u1');
    expect(claim?.backgrounds).toEqual([null]);
    expect(await store.hLen(keys.wins('u1'))).toBe(1);
    expect(await claimRewards(store, 'u1')).toBeNull();
    expect(await store.hLen(keys.wins('u1'))).toBe(1);
  });

  it('gives no win for any other place', async () => {
    const store = await closedDayOfFour();
    expect((await claimRewards(store, 'u2'))?.backgrounds).toEqual([]);
    expect(await store.hLen(keys.wins('u2'))).toBe(0);
  });

  it('switches to an owned background and refuses one not owned', async () => {
    const store = memoryStore();
    expect(
      await update(store, { type: 'background', id: 'meadow' })
    ).toMatchObject({ ok: true, pet: { background: 'meadow' } });
    expect(await update(store, { type: 'background', id: 'sunset' })).toEqual({
      ok: false,
      reason: 'That background is not yours.',
    });
    expect(await update(store, { type: 'background', id: 7 })).toEqual({
      ok: false,
      reason: 'That did not work. Try again.',
    });
  });

  it('falls back to the Meadow when the stored one is not owned', async () => {
    const store = memoryStore();
    await store.hSet(keys.player('u1'), { background: 'sunset' });
    expect((await getPetView(store, 'u1')).background).toBe('meadow');
  });

  it('is in the day view', async () => {
    const store = await startedStore();
    const view = await getDayView(store, {
      day: 1,
      userId: 'u1',
      postId: 'post1',
    });
    expect(view.background).toBe('meadow');
  });
});

describe('bad actions', () => {
  it('refuses anything else', async () => {
    const store = memoryStore();
    const bad = { ok: false, reason: 'That did not work. Try again.' };
    for (const a of [
      null,
      'pick',
      {},
      { type: 'pick', pet: 'dog' },
      { type: 'toggle', itemId: 5 },
      { type: 'fly' },
    ])
      expect(await update(store, a)).toEqual(bad);
  });
});
