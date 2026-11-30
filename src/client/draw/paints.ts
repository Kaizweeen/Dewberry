/**
 * The six paints, in the order of the wells. Every other color in the game is mixed from these.
 *
 * `strength` is the pigment's tinting strength: how hard it pulls a mix toward itself.
 * The red leans to crimson and the blue is strong, because a warm red or a weak blue
 * turns red and blue into brown where a player expects purple.
 */
export const PAINTS = [
  { name: 'Red', hex: '#dc1f3c', strength: 1 },
  { name: 'Yellow', hex: '#ffd500', strength: 1 },
  { name: 'Blue', hex: '#1f3fb5', strength: 1.5 },
  { name: 'Green', hex: '#1f9a4a', strength: 1 },
  { name: 'Black', hex: '#1a1a1a', strength: 1 },
  { name: 'White', hex: '#ffffff', strength: 1 },
] as const;

/** The pen's first color. */
export const BLACK: string = PAINTS[4].hex;
