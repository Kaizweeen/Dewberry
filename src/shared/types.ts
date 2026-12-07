import type { Category } from './content';
import type { PetId } from './pets';

export type DayView = {
  day: number;
  postId: string;
  open: boolean;
  todayPostId: string | null;
  /** The post of the day before, when that day had drawings. Its page shows the podium. */
  winnersPostId: string | null;
  prompt: string;
  category: Category;
  entryCount: number;
  myEntry: string | null;
  /** True when the player removed their drawing today. They draw again tomorrow. */
  removed: boolean;
  myHearts: number;
  streak: number;
  heartsLeft: number;
  pet: PetId | null;
  petName: string;
  /** 0 to FULL_MAX. Drops by one each new day, rises by one per serving fed. */
  fullness: number;
  placed: Placed;
  /** The background in use, drawn behind every screen. */
  background: string;
  claim: Claim | null;
};

export type SubmitResult =
  | { ok: true; entry: string; streak: number }
  | { ok: false; error: 'closed' | 'invalid'; reason: string };

export type GalleryPage = {
  entries: { id: string; entry: string }[];
  heartsLeft: number;
};

export type HeartResult =
  | { ok: true; heartsLeft: number }
  | {
      ok: false;
      error:
        | 'closed'
        | 'not-submitted'
        | 'own'
        | 'missing'
        | 'already'
        | 'none-left';
    };

/** `hidden` is true when the report took the drawing out of the day for everyone. */
export type ReportResult =
  | { ok: true; hidden: boolean }
  | { ok: false; error: 'closed' | 'not-submitted' | 'own' | 'missing' };

export type RemoveResult =
  { ok: true } | { ok: false; error: 'closed' | 'missing' };

export type Results = {
  count: number;
  myRank: number | null;
  top: { rank: number; username: string; entry: string; hearts: number }[];
};

export type Item = {
  id: string;
  day: number;
  rank: number;
  category: Category;
  entry: string;
  maker: string;
  /** Set on the owner's starter items: the picture's name in /art/items. They have no entry. */
  art?: string;
  name?: string;
};

export type Placed = {
  clothes: Item | null;
};

export type Claim = {
  days: { day: number; rank: number | null; count: number }[];
  items: Item[];
  /** One per #1 day: the background won, or null when it is not drawn yet. */
  backgrounds: (string | null)[];
};

export type PetView = {
  pet: PetId | null;
  name: string;
  unlocked: PetId[];
  slots: number;
  fullness: number;
  placed: Placed;
  /** Owned background ids, the Meadow first. */
  backgrounds: string[];
  /** The background in use. */
  background: string;
  items: Item[];
  /** Servings left on each owned food, by item id. */
  servings: Record<string, number>;
};

export type PetAction =
  | { type: 'pick'; pet: PetId }
  | { type: 'name'; name: string }
  | { type: 'toggle'; itemId: string }
  | { type: 'feed'; itemId: string }
  | { type: 'background'; id: string };

export type PetResult =
  { ok: true; pet: PetView } | { ok: false; reason: string };
