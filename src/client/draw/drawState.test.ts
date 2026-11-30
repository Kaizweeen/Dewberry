import { describe, it, expect } from 'vitest';
import {
  ERASE_RADIUS,
  MAX_USED_COLORS,
  drawReducer,
  emptyDraw,
  fromDraft,
  isFull,
  toEntry,
  usedColors,
} from './drawState';
import type { DrawAction, DrawState } from './drawState';
import {
  DOT_INK,
  MAX_ENTRY_CHARS,
  MIN_INK,
  MIN_STEP,
  SIZE,
  inkUsed,
  parseEntry,
  validateEntry,
} from '../../shared/entry';
import type { Drawing } from '../../shared/entry';

function run(actions: DrawAction[], from: DrawState = emptyDraw()): DrawState {
  return actions.reduce(drawReducer, from);
}

const start = (x: number, y: number): DrawAction => ({ type: 'start', x, y });
const move = (x: number, y: number): DrawAction => ({ type: 'move', x, y });
const end: DrawAction = { type: 'end' };
const undo: DrawAction = { type: 'undo' };
const eraser: DrawAction = { type: 'tool', tool: 'eraser' };

function withStrokes(strokes: Drawing): DrawState {
  const state = fromDraft(JSON.stringify(strokes));
  if (state === null) throw new Error('bad fixture');
  return state;
}

/** Zigzag lines across the sheet, one row each, until the paper refuses a new line. */
function fillPaper(): DrawState {
  let s = emptyDraw();
  for (let row = 0; row < SIZE; row++) {
    const next = drawReducer(s, start(0, row));
    if (next === s) break;
    s = next;
    for (let i = 1; i <= 60; i++) {
      s = drawReducer(s, move(i % 2 === 0 ? 0 : 250, row));
    }
    s = drawReducer(s, end);
  }
  return s;
}

describe('pen', () => {
  it('a tap makes a dot that costs DOT_INK', () => {
    const s = run([start(50, 60), end]);
    // the pen starts on the black paint
    expect(s.strokes).toEqual([{ c: '#1a1a1a', p: [50, 60, 50, 60] }]);
    expect(inkUsed(s.strokes)).toBe(DOT_INK);
    expect(s.active).toBe(false);
  });

  it('start then moves draw a line whose cost matches inkUsed', () => {
    const s = run([start(10, 10), move(40, 10), move(40, 50), end]);
    expect(s.strokes[0]?.p).toEqual([10, 10, 40, 10, 40, 50]);
    expect(inkUsed(s.strokes)).toBe(70);
  });

  it('ignores a move shorter than MIN_STEP', () => {
    const a = run([start(10, 10)]);
    expect(drawReducer(a, move(10 + MIN_STEP - 1, 10))).toBe(a);
  });

  it('the first real move replaces the dot second point', () => {
    const s = run([start(10, 10), move(30, 10)]);
    expect(s.strokes[0]?.p).toEqual([10, 10, 30, 10]);
  });

  it('has no line meter: one line can run far past the old daily limits', () => {
    // The largest meter there ever was held 2,000 units.
    const moves = Array.from({ length: 40 }, (_, i) =>
      move(i % 2 === 0 ? 250 : 0, 100)
    );
    const s = run([start(0, 100), ...moves, end]);
    expect(inkUsed(s.strokes)).toBe(40 * 250);
    expect(validateEntry(toEntry(s))).toEqual({ ok: true });
  });

  it('stops only when the stored drawing is full, and what is left can be submitted', () => {
    const s = fillPaper();
    expect(inkUsed(s.strokes)).toBeGreaterThan(100_000);
    expect(isFull(s.strokes, 38)).toBe(true);
    expect(drawReducer(s, start(5, 5))).toBe(s);
    expect(toEntry(s).length).toBeLessThanOrEqual(MAX_ENTRY_CHARS);
    expect(validateEntry(toEntry(s))).toEqual({ ok: true });
  });

  it('a line in progress stops growing when the paper is full', () => {
    // One line with as many points as fit, so the next point has no room.
    const p: number[] = [];
    while (JSON.stringify([{ c: '#333333', p }]).length + 8 <= MAX_ENTRY_CHARS)
      p.push(p.length % 4 === 0 ? 200 : 255, 255);
    const full = { ...withStrokes([{ c: '#333333', p }]), active: true };
    expect(isFull(full.strokes)).toBe(true);
    expect(drawReducer(full, move(100, 100))).toBe(full);
    expect(parseEntry(toEntry(full))).not.toBeNull();
  });

  it('a first move shorter than DOT_INK keeps the cost at DOT_INK', () => {
    const s = run([start(10, 10), move(10 + MIN_STEP, 10)]);
    expect(s.strokes[0]?.p).toEqual([10, 10, 13, 10]);
    expect(inkUsed(s.strokes)).toBe(DOT_INK);
  });

  it('a second start while active is ignored', () => {
    const a = run([start(10, 10)]);
    expect(drawReducer(a, start(80, 80))).toBe(a);
  });

  it('ignores non-finite coordinates', () => {
    const reduce = drawReducer;
    const e = emptyDraw();
    for (const bad of [NaN, Infinity, -Infinity]) {
      expect(reduce(e, start(bad, 5))).toBe(e);
      expect(reduce(e, start(5, bad))).toBe(e);
    }
    const a = run([start(10, 10)]);
    for (const bad of [NaN, Infinity, -Infinity]) {
      expect(reduce(a, move(bad, 50))).toBe(a);
      expect(reduce(a, move(50, bad))).toBe(a);
    }
  });

  it('takes far more than the old 200 lines', () => {
    const dots = Array.from({ length: 500 }, (_, i) => [
      start(i % SIZE, (i * 7) % SIZE),
      end,
    ]).flat();
    const s = run(dots);
    expect(s.strokes).toHaveLength(500);
    expect(validateEntry(toEntry(s))).toEqual({ ok: true });
  });

  it('ignores move while not active', () => {
    const a = emptyDraw();
    expect(drawReducer(a, move(50, 50))).toBe(a);
  });

  it('rounds and clamps coordinates', () => {
    const s = run([start(-20, 999), move(10.4, 300.6)]);
    expect(s.strokes[0]?.p).toEqual([0, SIZE - 1, 10, SIZE - 1]);
    const t = run([start(12.5, 7.4)]);
    expect(t.strokes[0]?.p).toEqual([13, 7, 13, 7]);
  });
});

describe('eraser', () => {
  const lines: Drawing = [
    { c: '#ff0000', p: [0, 100, 200, 100] },
    { c: '#00ff00', p: [10, 200, 10, 200] },
  ];

  it('removes a line touched mid segment and leaves a far line', () => {
    const base = withStrokes(lines);
    const s = run([eraser, start(100, 100 + ERASE_RADIUS - 1), end], base);
    expect(s.strokes.map((x) => x.c)).toEqual(['#00ff00']);
  });

  it('leaves a line farther than ERASE_RADIUS', () => {
    const base = withStrokes(lines);
    const s = run([eraser, start(100, 100 + ERASE_RADIUS + 5), end], base);
    expect(s.strokes).toHaveLength(2);
  });

  it('erases a dot', () => {
    const base = withStrokes(lines);
    const s = run([eraser, start(12, 202), end], base);
    expect(s.strokes.map((x) => x.c)).toEqual(['#ff0000']);
  });

  it('makes room on a full paper', () => {
    const full = fillPaper();
    const erased = run([eraser, start(100, 0), end], full);
    expect(erased.strokes.length).toBeLessThan(full.strokes.length);
    const pen: DrawAction = { type: 'tool', tool: 'pen' };
    expect(run([pen, start(5, 5)], erased).active).toBe(true);
  });

  it('erases on move within the same history step', () => {
    const base = withStrokes(lines);
    const s = run(
      [eraser, start(150, 150), move(100, 100), move(10, 200), end],
      base
    );
    expect(s.strokes).toHaveLength(0);
    expect(s.history).toHaveLength(1);
    expect(run([undo], s).strokes).toEqual(base.strokes);
  });

  it('a step that touches nothing leaves history unchanged after end', () => {
    const base = withStrokes(lines);
    const s = run([eraser, start(250, 250), move(240, 240), end], base);
    expect(s.history).toHaveLength(0);
    expect(s.strokes).toBe(base.strokes);
  });
});

describe('undo', () => {
  it('restores the drawing after a pen step', () => {
    const s = run([start(10, 10), move(50, 10), end, start(0, 0), end]);
    const u = run([undo], s);
    expect(u.strokes).toHaveLength(1);
    expect(u.history).toHaveLength(1);
    expect(u.active).toBe(false);
    expect(run([undo], u).strokes).toEqual([]);
  });

  it('restores the drawing after an eraser step', () => {
    const drawn = run([start(10, 10), move(80, 10), end]);
    const erased = run([eraser, start(40, 10), end], drawn);
    expect(erased.strokes).toHaveLength(0);
    expect(run([undo], erased).strokes).toEqual(drawn.strokes);
  });

  it('on empty history returns the same object', () => {
    const a = emptyDraw();
    expect(drawReducer(a, undo)).toBe(a);
  });
});

describe('color and tool', () => {
  it('rejects bad colors and keeps state', () => {
    const a = emptyDraw();
    const reduce = drawReducer;
    expect(reduce(a, { type: 'color', color: 'red' })).toBe(a);
    expect(reduce(a, { type: 'color', color: '#ABCDEF' })).toBe(a);
  });

  it('accepts a good color and switches to the pen', () => {
    const a = run([eraser]);
    expect(a.tool).toBe('eraser');
    const b = run([{ type: 'color', color: '#abcdef' }], a);
    expect(b.color).toBe('#abcdef');
    expect(b.tool).toBe('pen');
  });

  it('color and tool changes are ignored in the middle of a drag', () => {
    const reduce = drawReducer;
    const erasing = run(
      [eraser, start(5, 5)],
      withStrokes([{ c: '#ff0000', p: [100, 100, 150, 100] }])
    );
    const colored = reduce(erasing, { type: 'color', color: '#123456' });
    const after = reduce(colored, move(250, 250));
    expect(after.tool).toBe('eraser');
    expect(after.strokes).toEqual(erasing.strokes);
    const drawing = run([start(10, 10)]);
    expect(reduce(drawing, eraser)).toBe(drawing);
  });

  it('draws new lines in the chosen color', () => {
    const s = run([{ type: 'color', color: '#123456' }, start(5, 5), end]);
    expect(s.strokes[0]?.c).toBe('#123456');
  });
});

describe('purity', () => {
  it('never mutates the previous state or its arrays', () => {
    const actions: DrawAction[] = [
      start(10, 10),
      move(40, 10),
      move(70, 10),
      end,
      { type: 'color', color: '#112233' },
      start(0, 0),
      move(20, 20),
      end,
      eraser,
      start(40, 10),
      move(15, 15),
      end,
      undo,
    ];
    const reduce = drawReducer;
    let state = emptyDraw();
    for (const action of actions) {
      const frozen = JSON.stringify(state);
      const next = reduce(state, action);
      expect(JSON.stringify(state)).toBe(frozen);
      state = next;
    }
  });
});

describe('toEntry, fromDraft, usedColors', () => {
  it('toEntry passes validateEntry once the drawing costs MIN_INK', () => {
    const s = run([start(10, 10), move(10 + MIN_INK, 10), end]);
    expect(inkUsed(s.strokes)).toBeGreaterThanOrEqual(MIN_INK);
    expect(validateEntry(toEntry(s))).toEqual({ ok: true });
  });

  it('fromDraft returns null for a malformed string', () => {
    expect(fromDraft('nope')).toBeNull();
    expect(fromDraft('[{"c":"red","p":[1,2,3,4]}]')).toBeNull();
  });

  it('fromDraft restores a full paper', () => {
    const full = fillPaper();
    expect(fromDraft(toEntry(full))?.strokes).toEqual(full.strokes);
  });

  it('fromDraft restores a small valid draft', () => {
    const s = fromDraft('[{"c":"#ff0000","p":[1,1,1,1]}]', '#00ff00');
    expect(s).not.toBeNull();
    expect(s?.strokes).toEqual([{ c: '#ff0000', p: [1, 1, 1, 1] }]);
    expect(s?.color).toBe('#00ff00');
    expect(s?.history).toEqual([]);
    expect(s?.tool).toBe('pen');
    expect(s?.active).toBe(false);
  });

  it('usedColors orders by most recent without duplicates', () => {
    const s = withStrokes([
      { c: '#111111', p: [1, 1, 1, 1] },
      { c: '#222222', p: [1, 1, 1, 1] },
      { c: '#111111', p: [1, 1, 1, 1] },
      { c: '#333333', p: [1, 1, 1, 1] },
    ]);
    expect(usedColors(s)).toEqual(['#333333', '#111111', '#222222']);
  });

  it('usedColors stops at MAX_USED_COLORS', () => {
    const strokes: Drawing = Array.from(
      { length: MAX_USED_COLORS + 3 },
      (_, i) => ({ c: `#00000${i}`, p: [1, 1, 1, 1] })
    );
    const colors = usedColors(withStrokes(strokes));
    expect(colors).toHaveLength(MAX_USED_COLORS);
    expect(colors[0]).toBe(`#00000${MAX_USED_COLORS + 2}`);
  });
});
