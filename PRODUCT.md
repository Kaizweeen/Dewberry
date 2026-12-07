# Product

## Platform

web

## Users

Redditors who meet the day's post in a subreddit feed and play inside the post, on reddit.com or in the Reddit phone app. They are casual players with a couple of minutes, not pixel artists. A second audience is the judging panel of Reddit's Game of the Day Hackathon (Devpost, November 11 to December 8, 2026).

## Product Purpose

A daily drawing game for redditors. Draw the day's prompt freehand in about two minutes, in colors you mix yourself from six paints, with as much line as you like, give five hearts to other players' drawings, and the day's top three drawings become food and clothes for players' pets. The player who places #1 also wins one of the owner's pixel-art backgrounds. (Confirmed by the owner on 2026-11-16, with scenery changed to a #1 background on 2026-11-29. The owner changed drawing from an 8x8 pixel grid to freehand lines the same day, then chose free colors with one shared line meter. On 2026-11-30 the owner removed the line meter, so drawing is not limited.)

Success is a player coming back tomorrow: to see how their drawing placed, to collect what their pet earned, and to draw again.

## Positioning

The rewards are made by the players. Each day's winning drawings become the items every pet can own, so the community's own art fills the game over time. A fixed kit (one square sheet of paper, one pen width) keeps every entry comparable. Everyone starts from the same six paints. The colors mixed from them, and how much to draw, are the player's own choice.

## Operating Context

- Runs as a Devvit Web app inside a Reddit post. One post per day, created at 12:00 UTC. A day's post stays open until the next one is created.
- The post shows a light inline view in the feed and an expanded view for play.
- Players are identified by their Reddit account. Logged-out viewers cannot play.
- Design order chosen by the owner: desktop first, matching the Figma frames, then adapted to the phone.

## Capabilities and Constraints

- Drawing is freehand: smooth lines on paper. Colors come from a paint palette (owner's decision on 2026-11-30, checked in the local test copy with a mouse only): six paints, red, yellow, blue, green, black and white, which the player clicks onto a mixing area and swirls together. The mixing follows real paint (blue and yellow make green), and the pen takes the color at the spot the player picks. The owner asked for red, blue, green, black and white, and added yellow because those five paints cannot make yellow or orange. The game cannot prove a submitted color was mixed, and the mixing area is not saved when the post is reopened. There is no line meter (removed by the owner on 2026-11-30, checked in the local test copy only): a player draws as much as they like. The one stop is the size of the saved drawing, 24,000 characters, which is enough line to cover the sheet more than once. At that point the pen stops and the game says the paper is full. The eraser removes a whole line.
- One final entry per player per day. A drawing needs a minimum amount of line. Entries cannot be edited after submitting.
- Five hearts per player per day, one per entry, never for your own entry, only after submitting.
- Ranking is by hearts, then by earlier submission. The top 25 percent and the top three matter for rewards.
- Three pets: Star, Slime, Angel. The player picks one at the start. The others unlock at streaks of 7 and 30 days.
- No content is generated at runtime. Prompts and palettes are hand authored. No placeholder or seeded entries are ever shown. The one exception is the owner's starter kit (below), which is the owner's own art and is labeled as such.
- Built so far: the whole daily loop (Draw, Gallery, Result, and the closed day), played by the owner in a Reddit test subreddit on 2026-11-16. Also built, and played through in the local test copy only: the pet pick, pet names, rewards and the claim card, the waffle inventory with its four tabs, the pet's home page, and feeding. Not built yet: a moderator's restore for a hidden drawing, revoking an item that already won, and winner flair. The pet system, the home page, and feeding have not been played on Reddit yet, and nothing has been tried in the Reddit phone app.
- Reporting, chosen by the owner on 2026-12-03 ("Report for everyone") and tried in the local test copy only: the gallery has a Report button. A player who has drawn that day presses it and taps a drawing that breaks the rules. The drawing leaves their gallery, and three reports from different players hide it from the gallery and the ranking for everyone. A report from a moderator of the subreddit hides it at once. Known limits: three players acting together can hide a rival's drawing, a hidden drawing cannot be restored, and the moderator check has not been tried on Reddit.
- Removing your own drawing, approved by the owner on 2026-12-03 and tried in the local test copy only. The Devvit Rules ask that players can remove what they made. The page that shows your drawing has a small Remove drawing button, which asks once before it deletes. The drawing is deleted from the gallery and the ranking, not hidden, and the player cannot draw again that day. Their streak and their rewards for the day stay. Known limits: it works only while the day is open, hearts other players gave the drawing are not handed back, and a drawing that already won stays in inventories.
- Yesterday's winners, approved by the owner on 2026-12-08 ("Yes, build both") so that a first visit shows the payoff. Two parts. A Yesterday's winners button, on the result page and in a gallery with nothing left to show, opens the post of the day before, whose page is the podium. It is offered only when that day had drawings. And when a day with drawings closes, the app pins a comment on the new post naming the top three with a link to the podium. The names are written as u/name (Claude's choice, not yet confirmed by the owner), so Reddit notifies the winners. The button was tried in the local test copy on both stages. The comment's text is unit tested, but the comment itself cannot run in the local copy and has not run on Reddit yet.
- Prompts, 2026-12-03: 40 days are in the file. Days 1 to 7 are the owner's. Days 8 to 40 were drafted by Claude and wait for the owner's approval. After day 40 the prompts start again from day 1.
- Animation pass, approved by the owner on 2026-11-18 and tried in the local test copy only: the pets blink, breathe, sleep when hungry, and all three eat when fed. The sky drifts, the bush rustles, a ladybug walks the grass, and the result page shows the player's drawing on the owner's easel, redrawing itself. The owner's ladybug art was exported with soft edges and is used as exported until a crisp copy replaces it.
- Starter kit, chosen by the owner on 2026-11-20 and tried in the local test copy only: every player owns the owner's pixel art from day one, beside the winning drawings they earn. Foods: cherry, cream, leaf, peanut, watermelon (3 servings each, like any food). Accessories: band, fedora, sunglasses, worn on the pet one at a time in the clothes slot. They are labeled "from the Dewberry kit" and sort after earned items. The accessories are drawn at two thirds of a pet's pixel size and placed by hand on each pet. Not decided: whether a used-up starter food should come back.
- Desktop layouts, asked for by the owner on 2026-11-25 ("maximize the space and leave no gaps") and tried in the local test copy only. The game has two stages: the phone's 375 x 596 and a wide 800 x 500, chosen by the window's shape (wide from 1.15 times wider than tall) and scaled to fit. The owner's sky and grass run past either stage to every window edge, using mirrored copies of the owner's pictures and fills in their own top and bottom colors, so there are no flat bands. Every screen has a wide layout: pet pick, home, result, draw (a bigger sheet with the controls in a column), gallery (a bigger waffle panel), inventory, closed day, settings, claim card, and the menu and splash that already filled the window. The wide layouts use the same art and copy as the phone's. Not tried in the Reddit app, or on a screen wider than about 2.3 times its height.
- Drag to feed, asked for by the owner on 2026-11-25 and tried in the local test copy with a mouse only: on the Food tab the pet waits on the plate under the panel, and the player drags a food onto it. The pet holds its mouth wide open while a food is held over it (the big-mouth frame of its own strip), and eats when the food is let go. A full pet does not open its mouth and says it is full. Tapping a food and pressing Feed still works, for anyone who cannot drag. Not tried on a touch screen.
- Podium and settings, built from the owner's art on 2026-11-25 and tried in the local test copy only. The closed-day page shows the day's top three drawings on the owner's pillars, on the curtain stage, with each drawing standing on its pillar under the pillar's floating number. The owner also drew a stacked-block podium that is not used. The Settings screen (a small button in the menu's corner) is the owner's panel with MUSIC, SFX and QUIT. The two switches are remembered on the device, but the game has no sound yet, so the panel says so. QUIT leaves the expanded view. The panel draws its knobs on the left; a knob on the right is read as on.
- Main menu, asked for by the owner on 2026-11-18 with their own art, and tried in the local test copy only: an open day now starts at a full-window menu with two buttons, DRAW and PETS (the owner redrew the second button as PETS on 2026-11-29 after a playtest read UR PET as a different message). It replaces the pet's home as the landing page, and the pet's home is one tap away. It is laid out for desktop and phone. The other screens are not laid out for desktop yet: they sit in a centered column. The inline view in the feed (the splash) uses the same sky, land, and logo with one PLAY button and no pet. The owner's art has no PLAY button, so it is the owner's blank button with the letters L and Y drawn in the same pixel font, until the owner supplies their own.
- Feeding, decided by the owner on 2026-11-17: food is a reward from the drawing competition and gets used up. Each food has 3 servings. The pet's fullness runs from 0 to 3, drops by 1 each new day, and rises by 1 per serving. Drawing does not feed the pet. A hungry pet only looks sleepy: it never loses anything. The numbers (3 servings, 1 a day) are a first setting and have not been tuned with real players.
- The pet's home is the landing page of every open day (owner's choice, 2026-11-17): the pet, its fullness, today's prompt, one main button that follows the day, and Feed and Inventory.
- The game is called Dewberry (chosen by the owner on 2026-11-16).
- Decided by the owner on 2026-11-16: the four dot groups on the inventory panel are the tabs Food, Clothes, Scenery, Pets. Everyone who drew on a day collects that day's winning drawing, and the top 25 percent also collect second and third place.
- Scenery as a background, decided by the owner on 2026-11-29 and tried in the local test copy only: scenery is no longer a prompt category (prompts are food or clothes), and old scenery drawings no longer show. Placing #1 in a day is a win. A player owns the Meadow plus one of the owner's backgrounds per win, in the owner's order, and picks one in the Scenery tab; it replaces the sky and grass behind every screen except the title menu. No backgrounds are drawn yet, so a win says the background is still being drawn, and it is owned as soon as the art is added. Each background is a sky and a grass picture, 96 x 32 art pixels each like Sky.png and Grass.png, in a Drive folder `Backgrounds/<Name>/`.

## Brand Commitments

- The owner's Figma file is the visual authority and is never edited: https://www.figma.com/design/U5b3iV8Gsk5qgOEUDZAegB/Untitled?node-id=0-1
- The pets, sky, grass, and waffle inventory panel are the owner's own pixel art and are used as drawn.
- Players' drawings are smooth freehand lines, not pixel art. The contrast with the pixel scene is the owner's choice.
- No em dashes or en dashes in any copy.

## Evidence on Hand

- Three desktop frames in the Figma file (1440 x 1024), one per pet, each with the sky, grass, a pet, and the inventory panel.
- The owner's raster art for Star, Slime, Angel, the backdrop, and the panel.
- The Figma file shows no type, buttons, or other screens. Those are designed in this project and need the owner's approval.
- There are no players, entries, testimonials, or numbers yet. None may be invented.

## Product Principles

1. Two minutes, every day. Nothing between opening the post and drawing should cost more than a tap.
2. The drawing is the hero. Players' drawings are shown large, on their paper, and unaltered.
3. Honesty over polish. Never fake activity, entries, or results. Say plainly what is closed, missing, or still to come.
4. Fair by construction. Everyone gets the same kit, the same number of hearts, and an equal chance to be seen.
5. The pet is the reason to return. Rewards are visible on the pet, not buried in a list.

## Accessibility & Inclusion

- Players choose their own colors, so a drawing may rely on color differences that some viewers cannot see, and very pale lines are hard to see on the paper. These are known limits of free color choice.
- Drawing must work by touch and mouse. Freehand drawing needs a pointer, so a keyboard-only player can use every other control but cannot draw. This is a known limit.
- Text and controls must meet WCAG AA contrast over the pastel backdrop.
