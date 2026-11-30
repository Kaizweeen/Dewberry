import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { Icon, vars } from '../ui';
import { mixColor } from './mix';
import { COLS, ROWS, dab, drag, emptyPalette, paintAt } from './paletteState';
import type { PaletteState } from './paletteState';
import { PAINTS } from './paints';

type Point = { x: number; y: number };

/** Where the pointer is on the mixing area, in cells. */
function cellAt(e: PointerEvent<HTMLCanvasElement>): Point {
  const r = e.currentTarget.getBoundingClientRect();
  if (r.width === 0 || r.height === 0) return { x: -1, y: -1 };
  return {
    x: ((e.clientX - r.left) / r.width) * COLS,
    y: ((e.clientY - r.top) / r.height) * ROWS,
  };
}

/**
 * The paint palette: six wells and Wipe, then the mixing area. Click a paint, click
 * another, swirl. `cell` is the size of one cell of the mixing area, in stage pixels.
 */
export function Palette(props: {
  color: string;
  cell: number;
  onChange: (hex: string) => void;
}) {
  // The paint lives in a ref, so pointer moves that arrive faster than React renders
  // are not lost. `shown` is the copy on the screen.
  const [first] = useState(emptyPalette);
  const paint = useRef(first);
  const [shown, setShown] = useState(first);
  const set = (next: PaletteState) => {
    paint.current = next;
    setShown(next);
  };

  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    // Bare cells are left clear, so the palette's own surface shows through.
    ctx.clearRect(0, 0, COLS, ROWS);
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const amounts = paintAt(shown, col, row);
        const hex = amounts === null ? null : mixColor(amounts);
        if (hex === null) continue;
        ctx.fillStyle = hex;
        ctx.fillRect(col, row, 1, 1);
      }
    }
  }, [shown]);

  /** The pen takes the color of the paint at this spot. Bare palette changes nothing. */
  const pick = (at: Point) => {
    const amounts = paintAt(paint.current, at.x, at.y);
    const hex = amounts === null ? null : mixColor(amounts);
    if (hex !== null) props.onChange(hex);
  };

  // Where the swirl last was, while the pointer is down on the mixing area.
  const last = useRef<Point | null>(null);
  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!e.isPrimary || e.button !== 0) return;
    last.current = cellAt(e);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Capture is a convenience; swirling still works without it.
    }
  };
  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const from = last.current;
    if (from === null) return;
    const to = cellAt(e);
    if (Math.hypot(to.x - from.x, to.y - from.y) < 0.5) return;
    last.current = to;
    set(drag(paint.current, from.x, from.y, to.x, to.y));
  };
  const onUp = (e: PointerEvent<HTMLCanvasElement>) => {
    if (last.current === null) return;
    last.current = null;
    pick(cellAt(e));
  };
  const onStop = () => {
    last.current = null;
  };

  return (
    <>
      <div className="wells">
        {PAINTS.map((p, i) => (
          <button
            key={p.name}
            className="px in chip"
            style={vars({ '--fill': p.hex })}
            aria-label={`${p.name} paint`}
            aria-pressed={props.color === p.hex}
            onClick={() => {
              set(dab(paint.current, i));
              props.onChange(p.hex);
            }}
          ></button>
        ))}
        <button
          className="px in btn"
          aria-label="Wipe the palette"
          onClick={() => set(emptyPalette())}
        >
          <Icon name="wipe" width={21} height={21} />
        </button>
      </div>
      <canvas
        ref={canvas}
        className="mix"
        width={COLS}
        height={ROWS}
        style={{ width: COLS * props.cell, height: ROWS * props.cell }}
        role="img"
        aria-label="Mixing area. Swirl to mix the paint, then tap a spot to draw with it."
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onStop}
        onLostPointerCapture={onStop}
      ></canvas>
    </>
  );
}
