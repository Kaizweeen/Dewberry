import type { Category } from './content';
import type { Results } from './types';

/** The comments page of a post, from its t3_ id. */
export function postUrl(postId: string): string {
  return `https://www.reddit.com/comments/${postId.replace(/^t3_/, '')}`;
}

const REWARD: Record<Category, string> = {
  food: 'as food for their pet',
  clothes: 'as something for their pet to wear',
};

/**
 * The comment the app leaves on a new day's post about the day that just
 * closed, in Reddit markdown. Null when nobody drew: an empty day gets no comment.
 */
export function winnersComment(a: {
  day: number;
  prompt: string;
  category: Category;
  top: Results['top'];
  podiumPostId: string | null;
}): string | null {
  if (a.top.length === 0) return null;
  const lines = [
    `**Day ${a.day} winners: ${a.prompt}**`,
    '',
    ...a.top.map(
      (t) =>
        `${t.rank}. u/${t.username}, ${t.hearts} ${t.hearts === 1 ? 'heart' : 'hearts'}`
    ),
    '',
    `Everyone who drew that day collects the winning drawing ${REWARD[a.category]}.`,
  ];
  if (a.podiumPostId !== null) {
    lines.push('', `[See the podium](${postUrl(a.podiumPostId)})`);
  }
  return lines.join('\n');
}
