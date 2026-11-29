/**
 * Scenery is a background: a sky and a grass picture that the stage draws
 * behind every screen. The Meadow is everyone's. The owner's backgrounds are
 * won by placing #1 in a day, in the order listed here, so a win before a
 * background is drawn still counts once it is added.
 */
export type Background = {
  id: string;
  name: string;
  /** 96 x 32 art pixels, like the Meadow's, drawn at 12 times. */
  sky: string;
  grass: string;
  /** The colors that fill past the pictures: above the sky, below the grass. */
  skyTop: string;
  grassBottom: string;
};

export const MEADOW: Background = {
  id: 'meadow',
  name: 'Meadow',
  sky: '/art/sky.png',
  grass: '/art/grass.png',
  skyTop: '#83dbfe',
  grassBottom: '#95d85f',
};

/** The owner's backgrounds, in the order they are won. Empty until the first is drawn. */
export const BACKGROUNDS: Background[] = [];

/** The Meadow, then one background from `list` (BACKGROUNDS) per win, in order. */
export function ownedBackgrounds(
  wins: number,
  list: Background[]
): Background[] {
  return [MEADOW, ...list.slice(0, Math.max(0, wins))];
}

/** The owned background with this id, or the Meadow. */
export function backgroundById(
  id: string | undefined,
  owned: Background[]
): Background {
  return owned.find((b) => b.id === id) ?? MEADOW;
}
