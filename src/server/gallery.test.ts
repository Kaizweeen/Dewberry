import { beforeEach, describe, expect, it } from 'vitest';
import {
  finalizeDay,
  getDayView,
  getGalleryPage,
  heartEntry,
  removeEntry,
  reportEntry,
  submitEntry,
} from './game';
import { memoryStore } from './memoryStore';
import { keys, type Store } from './store';

const lineEntry = (length = 60) =>
  JSON.stringify([{ c: '#333333', p: [10, 10, 10 + length, 10] }]);
const submit = (store: Store, userId: string) =>
  submitEntry(store, {
    day: 1,
    userId,
    username: `name-${userId}`,
    entry: lineEntry(),
    now: 1000,
  });

async function dayWith(users: string[]): Promise<Store> {
  const store = memoryStore();
  await store.set(keys.currentDay, '1');
  for (const u of users) await submit(store, u);
  return store;
}

const others = (n: number) => Array.from({ length: n }, (_, i) => `o${i}`);

/** Reads hLen at once but returns it a macrotask later, so parallel calls interleave like real Redis round trips. */
function interleaving(store: Store): Store {
  return {
    ...store,
    async hLen(key) {
      const n = await store.hLen(key);
      await new Promise((r) => setTimeout(r, 0));
      return n;
    },
  };
}

describe('getGalleryPage', () => {
  it('is locked until the viewer submits', async () => {
    const store = await dayWith(['a']);
    expect(
      await getGalleryPage(store, { day: 1, userId: 'viewer' })
    ).toBeNull();
  });

  it('never shows the viewer their own entry', async () => {
    const store = await dayWith(['viewer', 'a', 'b']);
    const page = await getGalleryPage(store, { day: 1, userId: 'viewer' });
    expect(page?.entries.map((e) => e.id).sort()).toEqual(['a', 'b']);
    expect(page?.heartsLeft).toBe(5);
  });

  it('is empty when the viewer is the only player', async () => {
    const store = await dayWith(['viewer']);
    expect(
      (await getGalleryPage(store, { day: 1, userId: 'viewer' }))?.entries
    ).toEqual([]);
  });

  it('serves pages of 12 and never repeats an entry', async () => {
    const store = await dayWith(['viewer', ...others(15)]);
    const p1 = await getGalleryPage(store, { day: 1, userId: 'viewer' });
    const p2 = await getGalleryPage(store, { day: 1, userId: 'viewer' });
    const p3 = await getGalleryPage(store, { day: 1, userId: 'viewer' });
    expect(p1?.entries).toHaveLength(12);
    expect(p2?.entries).toHaveLength(3);
    expect(p3?.entries).toHaveLength(0);
    const seen = [...(p1?.entries ?? []), ...(p2?.entries ?? [])].map(
      (e) => e.id
    );
    expect(new Set(seen).size).toBe(15);
  });

  it('shows the least seen entries first', async () => {
    const all = others(20);
    const store = await dayWith(['viewer', ...all]);
    const busy = all.slice(0, 8);
    for (const id of busy) await store.zAdd(keys.views(1), id, 5);
    const page = await getGalleryPage(store, { day: 1, userId: 'viewer' });
    const ids = page?.entries.map((e) => e.id) ?? [];
    expect(ids).toHaveLength(12);
    for (const id of busy) expect(ids).not.toContain(id);
  });

  it('gives parallel requests from one viewer different entries', async () => {
    const raced = interleaving(await dayWith(['viewer', ...others(30)]));
    const pages = await Promise.all([
      getGalleryPage(raced, { day: 1, userId: 'viewer' }),
      getGalleryPage(raced, { day: 1, userId: 'viewer' }),
    ]);
    const ids = pages.flatMap((p) => p?.entries.map((e) => e.id) ?? []);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(await raced.zScore(keys.views(1), id)).toBe(1);
  });

  it('skips hidden entries', async () => {
    const store = await dayWith(['viewer', 'a', 'b']);
    await store.hSet(keys.hidden(1), { a: '1' });
    const page = await getGalleryPage(store, { day: 1, userId: 'viewer' });
    expect(page?.entries.map((e) => e.id)).toEqual(['b']);
  });
});

describe('heartEntry', () => {
  let store: Store;
  beforeEach(async () => {
    store = await dayWith(['viewer', ...others(6)]);
  });

  it('adds a heart and counts down', async () => {
    expect(
      await heartEntry(store, { day: 1, userId: 'viewer', targetId: 'o0' })
    ).toEqual({
      ok: true,
      heartsLeft: 4,
    });
    expect(await store.zScore(keys.hearts(1), 'o0')).toBe(1);
  });

  it('refuses a second heart on the same entry', async () => {
    await heartEntry(store, { day: 1, userId: 'viewer', targetId: 'o0' });
    expect(
      await heartEntry(store, { day: 1, userId: 'viewer', targetId: 'o0' })
    ).toEqual({
      ok: false,
      error: 'already',
    });
    expect(await store.zScore(keys.hearts(1), 'o0')).toBe(1);
  });

  it('refuses a sixth heart', async () => {
    for (let i = 0; i < 5; i++)
      await heartEntry(store, { day: 1, userId: 'viewer', targetId: `o${i}` });
    expect(
      await heartEntry(store, { day: 1, userId: 'viewer', targetId: 'o5' })
    ).toEqual({
      ok: false,
      error: 'none-left',
    });
  });

  it('never spends more than 5 hearts when requests run in parallel', async () => {
    for (let i = 0; i < 4; i++)
      await heartEntry(store, { day: 1, userId: 'viewer', targetId: `o${i}` });
    const raced = interleaving(store);
    const results = await Promise.all([
      heartEntry(raced, { day: 1, userId: 'viewer', targetId: 'o4' }),
      heartEntry(raced, { day: 1, userId: 'viewer', targetId: 'o5' }),
    ]);
    const spent = await store.hLen(keys.hearted(1, 'viewer'));
    expect(spent).toBeLessThanOrEqual(5);
    const given =
      ((await store.zScore(keys.hearts(1), 'o4')) ?? 0) +
      ((await store.zScore(keys.hearts(1), 'o5')) ?? 0);
    expect(given).toBe(results.filter((r) => r.ok).length);
  });

  it('refuses your own entry', async () => {
    expect(
      await heartEntry(store, { day: 1, userId: 'viewer', targetId: 'viewer' })
    ).toEqual({
      ok: false,
      error: 'own',
    });
  });

  it('refuses players who have not submitted', async () => {
    expect(
      await heartEntry(store, { day: 1, userId: 'lurker', targetId: 'o0' })
    ).toEqual({
      ok: false,
      error: 'not-submitted',
    });
  });

  it('refuses an entry that does not exist', async () => {
    expect(
      await heartEntry(store, { day: 1, userId: 'viewer', targetId: 'nobody' })
    ).toEqual({
      ok: false,
      error: 'missing',
    });
  });

  it('refuses a closed day', async () => {
    await store.set(keys.currentDay, '2');
    expect(
      await heartEntry(store, { day: 1, userId: 'viewer', targetId: 'o0' })
    ).toEqual({
      ok: false,
      error: 'closed',
    });
  });
});

describe('reportEntry', () => {
  let store: Store;
  beforeEach(async () => {
    store = await dayWith(['viewer', 'a', 'b', 'r1', 'r2', 'r3']);
  });
  const report = (userId: string, targetId: string, moderator = false) =>
    reportEntry(store, { day: 1, userId, targetId, moderator });
  const hidden = async (id: string) =>
    id in (await store.hGetAll(keys.hidden(1)));

  it('counts a report without hiding the drawing', async () => {
    expect(await report('r1', 'a')).toEqual({ ok: true, hidden: false });
    expect(await hidden('a')).toBe(false);
  });

  it('hides a drawing for everyone at three reports from different players', async () => {
    await report('r1', 'a');
    await report('r2', 'a');
    expect(await report('r3', 'a')).toEqual({ ok: true, hidden: true });
    const page = await getGalleryPage(store, { day: 1, userId: 'viewer' });
    expect(page?.entries.map((e) => e.id)).not.toContain('a');
    expect(await hidden('b')).toBe(false);
  });

  it('counts one player once however often they report', async () => {
    await report('r1', 'a');
    await report('r1', 'a');
    expect(await report('r1', 'a')).toEqual({ ok: true, hidden: false });
    expect(await hidden('a')).toBe(false);
  });

  it("hides at once on a moderator's report", async () => {
    expect(await report('r1', 'a', true)).toEqual({ ok: true, hidden: true });
    expect(await hidden('a')).toBe(true);
  });

  it('refuses your own entry', async () => {
    expect(await report('a', 'a', true)).toEqual({ ok: false, error: 'own' });
    expect(await hidden('a')).toBe(false);
  });

  it('refuses players who have not submitted', async () => {
    expect(await report('lurker', 'a')).toEqual({
      ok: false,
      error: 'not-submitted',
    });
  });

  it('refuses an entry that does not exist', async () => {
    expect(await report('r1', 'nobody')).toEqual({
      ok: false,
      error: 'missing',
    });
  });

  it('refuses a closed day', async () => {
    await store.set(keys.currentDay, '2');
    expect(await report('r1', 'a')).toEqual({ ok: false, error: 'closed' });
  });
});

describe('removeEntry', () => {
  let store: Store;
  beforeEach(async () => {
    store = await dayWith(['a', 'viewer']);
  });

  const remove = (userId: string) => removeEntry(store, { day: 1, userId });
  const viewOf = (userId: string) =>
    getDayView(store, { day: 1, userId, postId: 'post1' });

  it('deletes the drawing from the gallery and the count', async () => {
    expect(await remove('a')).toEqual({ ok: true });
    const page = await getGalleryPage(store, { day: 1, userId: 'viewer' });
    expect(page?.entries).toEqual([]);
    expect((await viewOf('viewer')).entryCount).toBe(1);
  });

  it('leaves nothing of the drawing in the day', async () => {
    await heartEntry(store, { day: 1, userId: 'viewer', targetId: 'a' });
    await remove('a');
    expect(await store.hGet(keys.entries(1), 'a')).toBeUndefined();
    expect(await store.hGet(keys.names(1), 'a')).toBeUndefined();
    for (const key of [keys.hearts(1), keys.times(1), keys.views(1)]) {
      expect(await store.zScore(key, 'a')).toBeUndefined();
    }
  });

  it('keeps the drawing out of the ranking', async () => {
    await remove('a');
    await finalizeDay(store, 1);
    expect(await store.hGetAll(keys.final(1))).toEqual({
      count: '1',
      'rank:viewer': '1',
    });
  });

  it('tells the player their drawing is removed', async () => {
    await remove('a');
    expect(await viewOf('a')).toMatchObject({ myEntry: null, removed: true });
    expect((await viewOf('viewer')).removed).toBe(false);
  });

  it('does not let the player draw again that day', async () => {
    await remove('a');
    expect(await submit(store, 'a')).toMatchObject({
      ok: false,
      error: 'invalid',
    });
    expect(await store.hGet(keys.entries(1), 'a')).toBeUndefined();
  });

  it('refuses a player with no drawing', async () => {
    expect(await remove('nobody')).toEqual({ ok: false, error: 'missing' });
  });

  it('refuses a closed day', async () => {
    await store.set(keys.currentDay, '2');
    expect(await remove('a')).toEqual({ ok: false, error: 'closed' });
  });
});
