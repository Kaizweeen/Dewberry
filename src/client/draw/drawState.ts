import {
  MAX_ENTRY_CHARS,
  MIN_STEP,
  SIZE,
  parseEntry,
  toEntryString,
} from '../../shared/entry';
import type { Drawing } from '../../shared/entry';
import { BLACK } from './paints';

export const ERASE_RADIUS = 10; // paper units: how close the eraser must come to a line to remove it
export const MAX_USED_COLORS = 6;

export type Tool = 'pen' | 'eraser';
export type DrawState = {
  strokes: Drawing; // the drawing so far
  history: Drawing[]; // snapshots for undo, oldest first
  color: string; // current pen color, '#rrggbb' lowercase
  tool: Tool;
  active: boolean; // true between pointer down and pointer up
};
export type DrawAction =
  | { type: 'start'; x: number; y: number }
  | { type: 'move'; x: number; y: number }
  | { type: 'end' }
  | { type: 'undo' }
  | { type: 'color'; color: string }
  | { type: 'tool'; tool: Tool };

export function emptyDraw(color = BLACK): DrawState {
  return { strokes: [], history: [], color, tool: 'pen', active: false };
}

// The most one more point (",255,255") or one new dot can add to the stored string.
const POINT_CHARS = 8;
const DOT_CHARS = 38;

/** True when the stored drawing has no room for `chars` more characters. The paper is full. */
export function isFull(strokes: Drawing, chars = POINT_CHARS): boolean {
  return toEntryString(strokes).length + chars > MAX_ENTRY_CHARS;
}

export function toEntry(state: DrawState): string {
  return toEntryString(state.strokes);
}

/** Restores a saved draft. Returns null unless the string parses with parseEntry. A draft may be below MIN_INK. */
export function fromDraft(entry: string, color?: string): DrawState | null {
  const strokes = parseEntry(entry);
  if (strokes === null) return null;
  return { ...emptyDraw(color), strokes };
}

/** Distinct colors in the drawing, most recently drawn first, at most MAX_USED_COLORS. */
export function usedColors(state: DrawState): string[] {
  const out: string[] = [];
  for (let i = state.strokes.length - 1; i >= 0; i--) {
    const c = state.strokes[i]?.c;
    if (c !== undefined && !out.includes(c)) out.push(c);
    if (out.length === MAX_USED_COLORS) break;
  }
  return out;
}

const clampCoord = (n: number): number =>
  Math.min(SIZE - 1, Math.max(0, Math.round(n)));

/** Smallest distance from (x, y) to any segment of the line. A dot is a zero-length segment. */
function distanceToLine(p: number[], x: number, y: number): number {
  let best = Infinity;
  for (let i = 0; i + 3 < p.length; i += 2) {
    const ax = p[i] ?? 0;
    const ay = p[i + 1] ?? 0;
    const dx = (p[i + 2] ?? 0) - ax;
    const dy = (p[i + 3] ?? 0) - ay;
    const len2 = dx * dx + dy * dy;
    const t =
      len2 === 0
        ? 0
        : Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / len2));
    const ex = x - (ax + t * dx);
    const ey = y - (ay + t * dy);
    best = Math.min(best, Math.sqrt(ex * ex + ey * ey));
  }
  return best;
}

/** Removes lines near the point. Returns the same array when nothing is removed. */
function erase(strokes: Drawing, x: number, y: number): Drawing {
  const kept = strokes.filter((s) => distanceToLine(s.p, x, y) > ERASE_RADIUS);
  return kept.length === strokes.length ? strokes : kept;
}

export function drawReducer(state: DrawState, action: DrawAction): DrawState {
  switch (action.type) {
    case 'start': {
      if (
        state.active ||
        !Number.isFinite(action.x) ||
        !Number.isFinite(action.y)
      ) {
        return state;
      }
      const x = clampCoord(action.x);
      const y = clampCoord(action.y);
      if (state.tool === 'eraser') {
        return {
          ...state,
          history: [...state.history, state.strokes],
          strokes: erase(state.strokes, x, y),
          active: true,
        };
      }
      if (isFull(state.strokes, DOT_CHARS)) return state;
      return {
        ...state,
        history: [...state.history, state.strokes],
        strokes: [...state.strokes, { c: state.color, p: [x, y, x, y] }],
        active: true,
      };
    }
    case 'move': {
      if (
        !state.active ||
        !Number.isFinite(action.x) ||
        !Number.isFinite(action.y)
      ) {
        return state;
      }
      const x = clampCoord(action.x);
      const y = clampCoord(action.y);
      if (state.tool === 'eraser') {
        const strokes = erase(state.strokes, x, y);
        return strokes === state.strokes ? state : { ...state, strokes };
      }
      const last = state.strokes[state.strokes.length - 1];
      if (last === undefined) return state;
      const n = last.p.length;
      const lx = last.p[n - 2] ?? 0;
      const ly = last.p[n - 1] ?? 0;
      const dx = x - lx;
      const dy = y - ly;
      if (Math.sqrt(dx * dx + dy * dy) < MIN_STEP) return state;
      if (isFull(state.strokes)) return state;
      const isDot = n === 4 && last.p[0] === lx && last.p[1] === ly;
      const p = isDot ? [lx, ly, x, y] : [...last.p, x, y];
      return {
        ...state,
        strokes: [...state.strokes.slice(0, -1), { c: last.c, p }],
      };
    }
    case 'end': {
      if (!state.active) return state;
      const prev = state.history[state.history.length - 1];
      // An eraser step that removed nothing leaves its snapshot equal to the drawing.
      const unchanged = prev === state.strokes;
      return {
        ...state,
        active: false,
        history: unchanged ? state.history.slice(0, -1) : state.history,
      };
    }
    case 'undo': {
      const prev = state.history[state.history.length - 1];
      if (prev === undefined) return state;
      return {
        ...state,
        strokes: prev,
        history: state.history.slice(0, -1),
        active: false,
      };
    }
    case 'color':
      if (state.active || !/^#[0-9a-f]{6}$/.test(action.color)) return state;
      return { ...state, color: action.color, tool: 'pen' };
    case 'tool':
      if (state.active) return state;
      return { ...state, tool: action.tool };
  }
}
