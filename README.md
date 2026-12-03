# Dewberry

Dewberry is a daily drawing game that runs inside a Reddit post. Each day at 12:00 UTC a new post goes up with one prompt, such as "a breakfast" or "a party hat". You draw it freehand, give hearts to other players' drawings, and come back the next day to see where yours placed.

## How a day works

1. **Draw.** Open the day's post and draw the prompt on one square sheet of paper. You mix your own colors from six paints (red, yellow, blue, green, black and white), and they blend the way real paint does, so blue and yellow make green. You get one drawing a day, and it cannot be changed after you submit it. You can remove it while the day is open (see below).
2. **Give hearts.** Once you have submitted, the gallery shows you other players' drawings, twelve at a time. You have five hearts a day, one per drawing, and none for your own. The drawings that have been seen the least come up first, so a late entry still gets looked at.
3. **See the results.** When the next day's post goes up, the old day closes. Drawings are ranked by hearts, and a tie goes to the earlier submission. The top three stand on the podium.

## Reporting a drawing

If a drawing in the gallery breaks the rules, press Report and tap it. It leaves your gallery, and once three different players have reported a drawing it is hidden from the gallery and the ranking for everyone. A report from a moderator of the subreddit hides it straight away.

## Removing your drawing

Changed your mind about what you drew? Open Your drawing from the pet's home and press Remove drawing. The game asks once, then deletes the drawing from the gallery and the ranking. You cannot draw again that day, but your streak stays and you still collect the day's winning drawing. This works while the day is open. Once a day has closed, its drawings can no longer be removed.

## Pets and rewards

You pick one of three pets when you start: Star, Slime or Angel. The other two unlock at streaks of 7 and 30 days.

The rewards are made by the players. Each day's winning drawing becomes an item that everyone who drew that day collects. A food prompt gives your pet something to eat, and a clothes prompt gives it something to wear. Players in the top quarter also collect the second and third place drawings.

Every food has three servings. A pet's fullness drops by one each day and goes up by one per serving. A hungry pet only looks sleepy. It never loses anything.

Everyone also starts with a small kit of pixel art made for the game: five foods and three accessories.

Placing first in a day is a win, and each win earns a new background for your pet's home. The backgrounds are still being drawn, so for now the game records the win and tells you the art is on its way.

## For moderators

Dewberry needs no setup. Installing it on a subreddit posts day 1 straight away. After that a new day's post goes up by itself at 12:00 UTC, and the day before closes.

- **Starting a day early.** The subreddit menu has "Dewberry: force a new day" for moderators. It closes the current day and posts the next one at once.
- **Removing a drawing.** Use the same Report button as players. A moderator's report hides the drawing from the gallery and the ranking immediately. A hidden drawing cannot be brought back yet.
- **What is stored.** The game keeps each player's drawings, hearts, streak, pet and collected items against their Reddit account id, and the username shown beside a winning drawing. It stores nothing else about players and sends nothing outside Reddit.

## Problems and feedback

If you find a bug, message the moderators of the subreddit you are playing in, or open an issue at [github.com/Kaizweeen/Dewberry](https://github.com/Kaizweeen/Dewberry/issues).

## Known limits

- You need a Reddit account. Logged-out viewers cannot play.
- Drawing needs a mouse or a finger. Every other control works from the keyboard.
- The eraser removes a whole line at a time.
- There is no sound yet. The switches in Settings are remembered for when there is.
- There are 40 days of prompts. After day 40 they start again from day 1.

## Development

Dewberry is a [Devvit Web](https://developers.reddit.com/) app: a React client in `src/client`, a Hono server in `src/server`, and the game rules they share in `src/shared`. It needs Node 24 or later.

| Command              | What it does                                                   |
| -------------------- | -------------------------------------------------------------- |
| `npm install`        | Installs dependencies                                          |
| `npm test`           | Runs the unit tests (Vitest)                                   |
| `npm run test:types` | Type checks the client, server and shared code                 |
| `npm run lint`       | Runs ESLint                                                    |
| `npm run dev`        | Starts a live playtest on Reddit (needs `npm run login` first) |
| `npm run deploy`     | Type checks, lints, and uploads a new version                  |
| `npm run launch`     | Deploys, then submits the app to Reddit for review             |

The product and design decisions behind the game are written down in [PRODUCT.md](PRODUCT.md), [DESIGN.md](DESIGN.md) and [docs/design-spec.md](docs/design-spec.md).

## License

BSD-3-Clause. See [LICENSE](LICENSE).
