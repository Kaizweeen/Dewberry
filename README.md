# Dewberry

Dewberry is a daily drawing game that runs inside a Reddit post. Each day at 12:00 UTC a new post goes up with one prompt, such as "a breakfast" or "a party hat". You draw it freehand, give hearts to other players' drawings, and come back the next day to see where yours placed. The winning drawings become food and clothes for everyone's pets.

It was built for Reddit's Game of the Day hackathon on [Devvit Web](https://developers.reddit.com/).

- **App listing:** [developers.reddit.com/apps/dewberry-daily](https://developers.reddit.com/apps/dewberry-daily)
- **Where it runs:** [r/dewberry_daily_dev](https://www.reddit.com/r/dewberry_daily_dev/)
- **Source:** [github.com/Kaizweeen/Dewberry](https://github.com/Kaizweeen/Dewberry)

## Contents

- [The idea](#the-idea)
- [How to play](#how-to-play)
- [How a day works](#how-a-day-works)
- [Drawing](#drawing)
- [Hearts and ranking](#hearts-and-ranking)
- [Pets and rewards](#pets-and-rewards)
- [Reporting a drawing](#reporting-a-drawing)
- [Removing your drawing](#removing-your-drawing)
- [For moderators](#for-moderators)
- [What the game stores](#what-the-game-stores)
- [How it is built](#how-it-is-built)
- [Running it yourself](#running-it-yourself)
- [Tests](#tests)
- [Known limits](#known-limits)
- [Problems and feedback](#problems-and-feedback)
- [Credits](#credits)
- [License](#license)

## The idea

Most daily games hand out rewards the developer made. In Dewberry the players make them. The top three drawings of each day turn into items, and everyone who drew that day collects the winner. A week in, your pet is eating a stranger's drawing of a waffle and wearing another stranger's party hat.

Everyone gets the same kit: one square sheet of paper, one pen width, six paints and five hearts. That keeps the drawings comparable, so the hearts go to the idea and the hand behind a drawing instead of the tools.

A day takes about two minutes. The reason to come back tomorrow is to see how your drawing placed and what your pet earned.

## How to play

1. Open the newest post titled "Dewberry day N" in [r/dewberry_daily_dev](https://www.reddit.com/r/dewberry_daily_dev/). You need to be logged in to Reddit.
2. Press **PLAY** on the post. The game opens in Reddit's expanded view.
3. The first time, pick a pet: Star, Slime or Angel.
4. Press **DRAW**, draw the day's prompt, and submit.
5. Give your five hearts in the gallery.
6. Come back after 12:00 UTC the next day. The old post shows the podium, and the new post hands you the items you earned.

**PETS** on the title menu takes you to your pet's home, where you can rename it, feed it, dress it and open the inventory.

## How a day works

1. **Draw.** Open the day's post and draw the prompt on one square sheet of paper. You get one drawing a day, and it cannot be changed after you submit it. You can remove it while the day is open (see [Removing your drawing](#removing-your-drawing)).
2. **Give hearts.** Once you have submitted, the gallery shows you other players' drawings, twelve at a time. You have five hearts a day, one per drawing, and none for your own.
3. **See the results.** When the next day's post goes up, the old day closes. Drawings are ranked by hearts, and the top three stand on the podium. The app pins a comment on the new post that names the three winners and links to the podium, and the new day's game has a Yesterday's winners button that opens it.

A day's post stays open until the next one is created, so every day lasts 24 hours. The home page has one main button that follows where you are in the day: draw, then give hearts, then look at your drawing.

## Drawing

- **The paper.** One square sheet, the same for everyone, with one pen width.
- **The paints.** There are six: red, yellow, blue, green, black and white. You click paint onto a mixing area, swirl it together, and pick the pen's color from any spot in the mix. Mixing follows real pigment, so blue and yellow make green, where a screen's color math would give grey.
- **Undo and erase.** Undo takes back the last line. The eraser removes a whole line at a time.
- **No line meter.** You can draw as much as you like. The one stop is the size of the saved drawing (24,000 characters), which is enough line to cover the sheet more than once. At that point the pen stops and the game says the paper is full.
- **A minimum.** A drawing needs a little line before it can be submitted, so an empty sheet or a single dot cannot be entered.
- **Drafts.** An unfinished drawing is kept on your device, so closing the post does not lose it.

Players' drawings are smooth freehand lines on warm paper. Everything else in the game is pixel art. The contrast is on purpose: the game is pixels, the player's hand is not.

## Hearts and ranking

- You can give hearts only after you have submitted your own drawing, and never to your own.
- The gallery shows drawings without names, so hearts go to the drawing and not to the account.
- The drawings that have been seen the least come up first, so a late entry still gets looked at. Drawings with equal views are ordered differently for each viewer.
- You are never shown the same drawing twice in a day.
- Ranking is by hearts. A tie goes to the earlier submission.

## Pets and rewards

You pick one of three pets when you start: Star, Slime or Angel. The other two unlock when your best streak reaches 7 and 30 days. A streak counts consecutive days on which you submitted a drawing.

**Items.** Each day's prompt is either a food or something to wear. When the day closes, its top three drawings become items:

| Who                                   | What they collect                       |
| ------------------------------------- | --------------------------------------- |
| Everyone who drew that day            | The winning drawing                     |
| Players who placed in the top quarter | The second and third place drawings too |
| The makers of the top three           | Their own drawing, wherever it placed   |

Items are collected the next time you open the game, on a card that shows your placing and what you earned.

**Feeding.** Every food has three servings. A pet's fullness runs from 0 to 3, drops by one each day, and goes up by one per serving. You can drag a food onto the pet or tap it and press Feed. A hungry pet only looks sleepy. It never loses anything.

**Clothes.** A pet wears one item at a time.

**Starter kit.** Everyone starts with a small kit of pixel art made for the game: five foods (cherry, cream, leaf, peanut, watermelon) and three accessories (band, fedora, sunglasses). They are labeled "from the Dewberry kit" so they are never mistaken for a player's drawing.

**Backgrounds.** Placing first in a day is a win, and each win earns a new background for your pet's home. The backgrounds are still being drawn, so for now the game records the win and tells you the art is on its way. The win counts as soon as the art is added.

**Inventory.** The waffle panel has four tabs: Food, Clothes, Scenery and Pets.

## Reporting a drawing

If a drawing in the gallery breaks the rules, press Report and tap it. It leaves your gallery, and once three different players have reported a drawing it is hidden from the gallery and the ranking for everyone. A report from a moderator of the subreddit hides it straight away.

Only players who have drawn that day can report, nobody can report their own drawing, and reports stop when the day closes.

## Removing your drawing

Changed your mind about what you drew? Open Your drawing from the pet's home and press Remove drawing. The game asks once, then deletes the drawing from the gallery and the ranking. It is deleted, not hidden. You cannot draw again that day, but your streak stays and you still collect the day's winning drawing. This works while the day is open. Once a day has closed, its drawings can no longer be removed.

## For moderators

Dewberry needs no setup. Installing it on a subreddit posts day 1 straight away. After that a new day's post goes up by itself at 12:00 UTC, and the day before closes.

- **Starting a day early.** The subreddit menu has "Dewberry: force a new day" for moderators. It closes the current day and posts the next one at once.
- **The winners comment.** When a day with drawings closes, the app comments on the new post with the top three (as u/name, so Reddit notifies them) and pins it. A day nobody drew on gets no comment. If the comment fails, the new day still opens.
- **Removing a drawing.** Use the same Report button as players. A moderator's report hides the drawing from the gallery and the ranking immediately. A hidden drawing cannot be brought back yet.
- **If the daily job runs twice.** Nothing happens. A second run within 12 hours is ignored, and a run that died halfway can be taken over by a later one once 10 minutes have passed.

## What the game stores

The game keeps each player's drawings, hearts, reports, streak, pet and collected items against their Reddit account id, and the username shown beside a winning drawing. It stores nothing else about players. It makes no requests outside Reddit, shows no ads, and takes no payments.

Nothing is generated while the game runs. The prompts are a fixed list in [src/shared/days.ts](src/shared/days.ts), and no drawing is ever made up or seeded on Reddit to make a day look busier than it is.

## How it is built

Dewberry is a Devvit Web app in three parts:

| Folder       | What it is                                                                   |
| ------------ | ---------------------------------------------------------------------------- |
| `src/client` | The React 19 client, styled with Tailwind 4, that runs inside the post       |
| `src/server` | A Hono server on Devvit's serverless Node runtime, with Devvit Redis         |
| `src/shared` | The game rules both sides use: entry format, ranking, streaks, pets, prompts |

```mermaid
flowchart LR
  feed["Post in the feed<br/>splash.html (inline)"] -->|PLAY| game["Expanded view<br/>game.html (React)"]
  game -->|"fetch /api/*"| server["Hono server"]
  cron["Scheduler<br/>12:00 UTC daily"] -->|"/internal/cron/daily"| server
  install["App install"] -->|"/internal/triggers/on-app-install"| server
  menu["Moderator menu"] -->|"/internal/menu/new-day"| server
  server --> rules["Game rules<br/>game.ts, pets.ts, src/shared"]
  rules --> redis[("Devvit Redis")]
  server -->|"submitCustomPost"| reddit["Reddit"]
```

### Devvit features used

| Feature        | How Dewberry uses it                                                                                                                                     |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Custom posts   | One post per day. `splash.html` is a light inline view for the feed, `game.html` is the expanded game.                                                   |
| Scheduler      | A cron job at `0 12 * * *` closes the day, ranks it, and creates the next post.                                                                          |
| Triggers       | `onAppInstall` posts day 1, so a new subreddit has a game without any setup.                                                                             |
| Menu items     | "Dewberry: force a new day", shown to moderators in the subreddit menu.                                                                                  |
| Redis          | All game state: entries, hearts, views, reports, rankings, items and player progress.                                                                    |
| Reddit API     | Creating the daily post, pinning a comment with the day before's winners, reading the player's username, and checking whether a reporter is a moderator. |
| Client helpers | `requestExpandedMode` to open the game, `exitExpandedMode` for QUIT, `navigateTo` to reach today's post.                                                 |

### The client

- **Two entry points.** The splash is kept small so the feed stays fast. It shows the sky, the logo and one PLAY button. The game loads only when the player asks for it.
- **Screens.** Menu, pet pick, home, draw, gallery, result, inventory, closed day, settings and the claim card, in [src/client/screens](src/client/screens). No screen scrolls.
- **Two stages.** A phone stage of 375 x 596 and a wide stage of 800 x 500. The game picks one from the window's shape and scales it to fit, and the sky and grass run to every edge of the window.
- **Drawings.** A drawing is a list of lines, each a color and a run of whole-number points on a 256 x 256 sheet. [DrawingArt.tsx](src/client/draw/DrawingArt.tsx) renders it as round-capped SVG lines at any size, so the same drawing is sharp on the paper, in a gallery thumbnail, in an inventory slot and on the pet.
- **Paint mixing.** [mix.ts](src/client/draw/mix.ts) uses Kubelka-Munk pigment mixing through spectral.js. A mix is always computed from the six pure paints and never from an earlier mix, so re-mixing cannot drift.
- **Pixel art.** The art is exported at its native resolution and scaled by whole numbers with `image-rendering: pixelated`, so pixels stay square and sharp.

### The server

Player routes sit under `/api`. The player and the post always come from Devvit's request context and never from the request body, so a player cannot act as someone else or on another day.

| Endpoint                 | Purpose                                                                                                  |
| ------------------------ | -------------------------------------------------------------------------------------------------------- |
| `GET /api/day`           | The post's day: prompt, open or closed, your entry, streak, hearts left, pet, and any rewards to collect |
| `POST /api/entry`        | Checks and stores your drawing, and updates your streak                                                  |
| `POST /api/entry/remove` | Deletes your own drawing from the open day                                                               |
| `GET /api/gallery`       | The next 12 drawings for you                                                                             |
| `POST /api/heart`        | Spends one heart on a drawing                                                                            |
| `POST /api/report`       | Reports a drawing. Hides it at 3 reports, or at once for a moderator                                     |
| `GET /api/results`       | For a closed day: the top three and your rank                                                            |
| `GET /api/pet`           | Your pet, its fullness, unlocked pets, what it wears, backgrounds and inventory                          |
| `POST /api/pet/update`   | Pick or switch pet, rename it, wear an item, feed it, or change the background                           |

Reddit calls three internal routes: `/internal/cron/daily`, `/internal/menu/new-day` and `/internal/triggers/on-app-install`.

The rules live in [game.ts](src/server/game.ts) and [pets.ts](src/server/pets.ts) and never import Devvit. They talk to a small `Store` type ([store.ts](src/server/store.ts)) that has two implementations: [redisStore.ts](src/server/redisStore.ts) over Devvit Redis for the real game, and [memoryStore.ts](src/server/memoryStore.ts) for the tests and the local copy. That is why the whole game can be tested and played without Reddit.

A few rules worth knowing:

- **Entries are checked on the server.** A submitted drawing must parse, match the stored format exactly, stay inside the sheet, and meet the minimum amount of line. The client's own check is only for quick feedback.
- **One entry per player.** The entry is written with `hSetNX`, so two submits at the same moment still leave one drawing.
- **Hearts cannot be overspent.** After a heart is written the server counts again and takes it back if parallel taps pushed the total past five.
- **A day is finalized once.** The ranking is written last, so a crash partway through makes the next run redo the whole day instead of leaving half a result.
- **Rewards are claimed lazily.** Opening the game collects every finished day you played and have not claimed. If the claim fails, the day is handed back so its items are not lost.

### Storage

Devvit Redis has no plain sets, so every "set" below is a hash with `'1'` values.

| Key                           | Type         | Holds                                                           |
| ----------------------------- | ------------ | --------------------------------------------------------------- |
| `day:current`                 | string       | The current day number                                          |
| `day:rolledAt`, `roll:claim`  | string, hash | When the day last rolled, and which run is posting the next one |
| `post:{postId}`               | string       | The day number for that post                                    |
| `daypost:{day}`               | string       | The post for that day                                           |
| `entry:{day}`                 | hash         | Player id to drawing                                            |
| `entryname:{day}`             | hash         | Player id to username at the time of drawing                    |
| `entrytime:{day}`             | sorted set   | Player id scored by submission time                             |
| `hearts:{day}`                | sorted set   | Player id scored by hearts received                             |
| `views:{day}`                 | sorted set   | Player id scored by times shown in a gallery                    |
| `hearted:{day}:{userId}`      | set          | Drawings this player has hearted                                |
| `served:{day}:{userId}`       | set          | Drawings this player has been shown                             |
| `reports:{day}:{entryUserId}` | set          | Players who reported this drawing                               |
| `hidden:{day}`                | set          | Drawings hidden by reports                                      |
| `removed:{day}`               | set          | Players who removed their own drawing that day                  |
| `final:{day}`                 | hash         | Entry count and each player's rank                              |
| `item:{day}:{rank}`           | hash         | A top three drawing: the drawing, category, maker and hearts    |
| `player:{userId}`             | hash         | Streak, last day played, pet, its name, clothes and fullness    |
| `played:{userId}`             | set          | Days the player drew on                                         |
| `claimed:{userId}`            | set          | Days whose rewards the player has collected                     |
| `items:{userId}`              | set          | Items the player owns                                           |
| `pets:{userId}`               | set          | Pets the player has unlocked                                    |
| `eaten:{userId}`              | sorted set   | Foods scored by servings eaten                                  |
| `wins:{userId}`               | set          | Days the player placed first                                    |

### Project layout

```
src/
  client/          React client
    screens/       One file per screen
    draw/          The sheet, the palette, paint mixing, drawing state
    splash.html    Inline view shown in the feed
    game.html      Expanded view
  server/
    index.ts       Routes: /api for players, /internal for Reddit
    game.ts        The daily loop: submit, gallery, hearts, reports, ranking, rollover
    pets.ts        Pets, items, feeding and claiming rewards
    store.ts       The Store type and every Redis key
  shared/          Rules used by both sides, plus the prompts in days.ts
public/art/        The pixel art
design/            The local test copy and the approved screen mockups
docs/              design-spec.md and devvit-notes.md
devvit.json        Entry points, scheduler, trigger and menu item
PRODUCT.md         What the game is for and what has been decided
DESIGN.md          The design system: "Paper in a pixel meadow"
```

## Running it yourself

You need Node 24 or later (`.nvmrc` says 24.18.0).

```
npm install
```

### In a browser, without Reddit

```
npx vite --config design/vite.config.mjs
```

Then open [http://localhost:3410/src/client/game.html](http://localhost:3410/src/client/game.html).

This is the real client playing against the real rules, with the in-memory store standing in for Redis and one local player. So that the gallery has something to show, the local copy also submits 20 simple made-up drawings from players named `sample_player_1` to `sample_player_20`. These exist only in the local copy and never on Reddit.

A few addresses move the local game along:

| Address           | What it does                                                                   |
| ----------------- | ------------------------------------------------------------------------------ |
| `/dev/next-day`   | Closes the current day and opens the next. The page keeps showing the old post |
| `/dev/view-today` | Switches the page to the current day's post                                    |
| `/dev/hearts`     | Gives your drawing three hearts from the sample players                        |
| `/dev/streak`     | Sets your best streak (POST `{ "best": 7 }`) to try pet unlocks                |
| `/dev/reset`      | Starts over from day 1                                                         |

To see a full day: draw and submit, open `/dev/hearts`, then `/dev/next-day`, and reload the game to see the closed day's podium. Open `/dev/view-today` and reload again to collect your items in the new day.

### On Reddit

```
npm run login
npm run dev
```

`npm run dev` starts a live playtest in the subreddit named under `dev` in `devvit.json`. Change that to a subreddit you moderate.

### Commands

| Command              | What it does                                                   |
| -------------------- | -------------------------------------------------------------- |
| `npm install`        | Installs dependencies                                          |
| `npm test`           | Runs the unit tests (Vitest)                                   |
| `npm run test:types` | Type checks the client, server and shared code                 |
| `npm run lint`       | Runs ESLint                                                    |
| `npm run build`      | Builds the client and the server with Vite                     |
| `npm run dev`        | Starts a live playtest on Reddit (needs `npm run login` first) |
| `npm run deploy`     | Type checks, lints, and uploads a new version                  |
| `npm run launch`     | Deploys, then submits the app to Reddit for review             |

## Tests

There are more than 300 unit tests in 22 files, run with Vitest. They cover the rules and leave the pixels to playtests:

- Entry checking: every way a drawing can be rejected, and that a long drawing is accepted up to the size limit
- Ranking, tie-breaks, and the top quarter cutoff at small entry counts
- Streaks across consecutive, repeated and missed days, and pet unlocks at 7 and 30
- Rewards: who collects what, and that claiming twice gives nothing new
- Gallery order: least seen first, your own and hidden drawings left out, nothing shown twice
- Reporting and removing a drawing
- The daily rollover, including a second run and a run that died halfway
- Paint mixing and the palette
- The prompts file and the game's copy

The server tests run the real rules on the in-memory store, so they need no Reddit account and no network.

## Known limits

- You need a Reddit account. Logged-out viewers cannot play.
- Drawing needs a mouse or a finger. Every other control works from the keyboard.
- The eraser removes a whole line at a time.
- There is no sound yet. The switches in Settings are remembered for when there is.
- There are 40 days of prompts. After day 40 they start again from day 1.
- No backgrounds are drawn yet, so a first place finish is recorded and paid out later.
- Three players acting together can hide a rival's drawing, and a hidden drawing cannot be restored yet.
- A drawing that has already won and become an item cannot be taken back out of inventories.
- Hearts given to a drawing that is later removed are not handed back.
- Stored data is not deleted on a schedule yet. A day's drawings and hearts stay in Redis after the day closes.
- The game cannot prove a submitted color was mixed from the six paints.
- The game has been played on Reddit in a desktop browser. It has not been tried in the Reddit phone app.

## Problems and feedback

If you find a bug, message the moderators of the subreddit you are playing in, or open an issue at [github.com/Kaizweeen/Dewberry](https://github.com/Kaizweeen/Dewberry/issues).

## Credits

- Game and pixel art by [Kaizweeen](https://github.com/Kaizweeen). The pets, sky, grass, waffle panel, podium, menu and starter kit are original art drawn for Dewberry.
- Started from Reddit's [devvit-template-react](https://github.com/reddit/devvit-template-react).
- Paint mixing by [spectral.js](https://github.com/rvanwijnen/spectral.js).
- Type set in [Silkscreen](https://fonts.google.com/specimen/Silkscreen).

The product and design decisions behind the game are written down in [PRODUCT.md](PRODUCT.md), [DESIGN.md](DESIGN.md) and [docs/design-spec.md](docs/design-spec.md).

## License

BSD-3-Clause. See [LICENSE](LICENSE).
