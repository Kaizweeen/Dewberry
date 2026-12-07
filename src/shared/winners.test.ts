import { describe, expect, it } from 'vitest';
import { postUrl, winnersComment } from './winners';

const place = (rank: number, username: string, hearts: number) => ({
  rank,
  username,
  hearts,
  entry: '[]',
});

describe('postUrl', () => {
  it('builds the comments page from a t3_ id', () => {
    expect(postUrl('t3_abc')).toBe('https://www.reddit.com/comments/abc');
  });
});

describe('winnersComment', () => {
  it('names the top three and links the podium', () => {
    expect(
      winnersComment({
        day: 3,
        prompt: 'a breakfast',
        category: 'food',
        top: [place(1, 'mia', 5), place(2, 'tom', 3), place(3, 'lee', 1)],
        podiumPostId: 't3_abc',
      })
    ).toBe(
      [
        '**Day 3 winners: a breakfast**',
        '',
        '1. u/mia, 5 hearts',
        '2. u/tom, 3 hearts',
        '3. u/lee, 1 heart',
        '',
        'Everyone who drew that day collects the winning drawing as food for their pet.',
        '',
        '[See the podium](https://www.reddit.com/comments/abc)',
      ].join('\n')
    );
  });

  it('says clothes on a clothes day and lists only the places there are', () => {
    const text = winnersComment({
      day: 4,
      prompt: 'a party hat',
      category: 'clothes',
      top: [place(1, 'mia', 0)],
      podiumPostId: 't3_abc',
    });
    expect(text).toContain('1. u/mia, 0 hearts');
    expect(text).not.toContain('2.');
    expect(text).toContain('as something for their pet to wear.');
  });

  it('leaves the link out when the old post is unknown', () => {
    const text = winnersComment({
      day: 4,
      prompt: 'a party hat',
      category: 'clothes',
      top: [place(1, 'mia', 2)],
      podiumPostId: null,
    });
    expect(text).not.toContain('podium');
  });

  it('is null when nobody drew, so nothing is posted', () => {
    expect(
      winnersComment({
        day: 3,
        prompt: 'a breakfast',
        category: 'food',
        top: [],
        podiumPostId: 't3_abc',
      })
    ).toBeNull();
  });

  it('has no em or en dashes', () => {
    const text = winnersComment({
      day: 3,
      prompt: 'a breakfast',
      category: 'food',
      top: [place(1, 'mia', 5)],
      podiumPostId: 't3_abc',
    });
    expect(text).not.toMatch(/[–—]/);
  });
});
