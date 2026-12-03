/** "Streak: 3 days", "Streak: 1 day", or "No streak yet". */
export function streakText(streak: number): string {
  if (streak <= 0) return 'No streak yet';
  return `Streak: ${streak} ${streak === 1 ? 'day' : 'days'}`;
}

/** "27 drawings" or "1 drawing". */
export function drawingsText(count: number): string {
  return `${count} ${count === 1 ? 'drawing' : 'drawings'}`;
}

export type HomeStep = 'draw' | 'hearts' | 'mine' | 'out';

/**
 * What the home page's main button leads to: drawing, then giving hearts, then
 * your drawing. A player who removed their drawing is out until tomorrow.
 */
export function homeStep(v: {
  myEntry: string | null;
  heartsLeft: number;
  removed?: boolean;
}): HomeStep {
  if (v.removed === true) return 'out';
  if (v.myEntry === null) return 'draw';
  return v.heartsLeft > 0 ? 'hearts' : 'mine';
}

/** The line under the prompt on the home page: where the player's day stands. */
export function homeLine(step: HomeStep, heartsLeft: number): string {
  if (step === 'out') return 'You removed your drawing. Draw again tomorrow.';
  if (step === 'draw') return 'Mix your own colors. Draw as much as you want.';
  if (step === 'hearts')
    return `Your drawing is in. You have ${heartsLeft} ${
      heartsLeft === 1 ? 'heart' : 'hearts'
    } to give.`;
  return 'Your drawing is in. Results at 12:00 UTC.';
}

/** What the inventory says about a chosen food. */
type Made = { day: number; maker: string; name?: string };

/** "Day 3, by u/mia." or, for the owner's starter items, "Cherry, from the Dewberry kit." */
export function itemByLine(item: Made): string {
  return item.name === undefined
    ? `Day ${item.day}, by u/${item.maker}.`
    : `${item.name}, from the Dewberry kit.`;
}

/** What a screen reader hears for an item: "Food by u/mia" or "Cherry". */
export function itemLabel(item: {
  category: string;
  maker: string;
  name?: string;
}): string {
  return item.name ?? `${petLabel(item.category)} by u/${item.maker}`;
}

export function foodLine(
  food: Made,
  servings: number,
  petName: string,
  full: boolean
): string {
  if (full) return `${petName} is full. Come back tomorrow.`;
  return `${itemByLine(food)} ${servings} ${
    servings === 1 ? 'serving' : 'servings'
  } left.`;
}

/** "Star", from a pet id. */
export function petLabel(pet: string): string {
  return pet.charAt(0).toUpperCase() + pet.slice(1);
}

const DAY_LINES = 3;
const ITEMS_SHOWN = 6;

/** One line per day for the claim card: "Day 3: you placed 14 of 80." At most three, then "and 2 more days". */
export function claimLines(
  days: { day: number; rank: number | null; count: number }[]
): string[] {
  const lines = days
    .slice(0, DAY_LINES)
    .map((d) =>
      d.rank === null
        ? `Day ${d.day}: ${drawingsText(d.count)}.`
        : `Day ${d.day}: you placed ${d.rank} of ${d.count}.`
    );
  const more = days.length - DAY_LINES;
  if (more > 0) lines.push(`and ${more} more ${more === 1 ? 'day' : 'days'}`);
  return lines;
}

/** How many items the claim card shows, and the "and 2 more" line for the rest (or null). */
export function claimItemsShown(total: number): {
  shown: number;
  more: string | null;
} {
  const shown = Math.min(total, ITEMS_SHOWN);
  return {
    shown,
    more: total > shown ? `and ${total - shown} more` : null,
  };
}

/** Pockets on one page of the waffle panel. */
export const PER_PAGE = 12;

/** How many pages `total` items need. An empty tab still has one page. */
export function pageCount(total: number): number {
  return Math.max(1, Math.ceil(total / PER_PAGE));
}

/** The items on page `page` (counting from 0). A page out of range is pulled back in. */
export function pageSlice<T>(items: T[], page: number): T[] {
  const p = Math.min(Math.max(page, 0), pageCount(items.length) - 1);
  return items.slice(p * PER_PAGE, (p + 1) * PER_PAGE);
}

/** The claim card's line for a #1 finish: the background won, or that it is still being drawn. */
export function winLine(background: string | null): string {
  return background === null
    ? 'Your new background is still being drawn. It shows up in Scenery when it is ready.'
    : `You won the ${background} background.`;
}

/** Why a locked pet cannot be picked yet, from how many pets the streak allows. */
export function unlockLine(slots: number): string {
  return slots >= 2
    ? 'Reach a 30 day streak to unlock another pet.'
    : 'Reach a 7 day streak to unlock another pet.';
}

/** The comments page of a post, from its t3_ id. */
export function postUrl(postId: string): string {
  return `https://www.reddit.com/comments/${postId.replace(/^t3_/, '')}`;
}
