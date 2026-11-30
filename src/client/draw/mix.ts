import spectral from 'spectral.js';
import { PAINTS } from './paints';

// Each paint as a pigment: a reflectance curve across the visible spectrum.
const pigments = PAINTS.map((paint) => {
  const pigment = new spectral.Color(paint.hex);
  pigment.tintingStrength = paint.strength;
  return pigment;
});

// Proportions are rounded to 1/48 before mixing, so mixes too close to tell apart share one color.
const STEPS = 48;
const cache = new Map<string, string>();

/**
 * The color of a mix of the six paints, as '#rrggbb'. `amounts` is how much of each paint,
 * in the order of PAINTS. Only the proportions matter. Null when there is no paint.
 *
 * The mix is Kubelka-Munk pigment mixing, so blue and yellow make green. It is always
 * computed from the pure paints, never from an earlier mix, so re-mixing cannot drift.
 */
export function mixColor(amounts: readonly number[]): string | null {
  const clean = pigments.map((_, i) => {
    const a = amounts[i] ?? 0;
    return a > 0 && Number.isFinite(a) ? a : 0;
  });
  const total = clean.reduce((sum, a) => sum + a, 0);
  if (total <= 0) return null;
  const parts = clean.map((a) => Math.round((a / total) * STEPS));
  const key = parts.join(',');
  const known = cache.get(key);
  if (known !== undefined) return known;

  const used = pigments.flatMap((pigment, i): [typeof pigment, number][] => {
    const part = parts[i] ?? 0;
    return part > 0 ? [[pigment, part]] : [];
  });
  const only = used.length === 1 ? parts.findIndex((part) => part > 0) : -1;
  const hex =
    PAINTS[only]?.hex ??
    spectral
      .mix(...used)
      .toString()
      .toLowerCase();
  cache.set(key, hex);
  return hex;
}
