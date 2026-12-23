# Wob Park

A co-op pixel platformer for Word Bomb where the pack wins together or flops together. Up to 8 dogs, or just you, stack into towers, heave crates as a team, balance on scales, tiptoe past a sleeping cat, stare down ghosts, freeze a friend and shove the ice cube over the spikes, pass a lit bomb around and flip the floor with every hop. If any dog falls, burns, gets caught or presses the big red button, the whole pack pops and the level starts over in a second. Six chapters of five levels go from a stroll in the meadow to a parade among the stars, with two music levels in between where the dogs run by themselves and play the song by jumping. Every level reshapes itself for the number of players: towers get taller, crates heavier, switches hungrier and ghosts more numerous as the pack grows, while a solo player gets crates to climb and to park on switches.

It's built on the SDK's real-time worlds: every dog is predicted on its own screen, so running, jumping, pushing and team restarts feel instant at any lag up to half a second, while this process runs every command once and stays the judge.

<img src="docs/tower.webp" width="480" alt="Eight dogs stacked into a tower beside a tall ledge with the key on top">

*Eight dogs stack into a tower to reach the key on the ledge.*

<img src="docs/ghosts.webp" width="480" alt="A shy ghost backing away behind the pack while one dog looks back at it">

*The ghost only comes closer while nobody is looking at it. One dog watches the back.*

<img src="docs/dont-press.webp" width="480" alt="The doghouse with paws showing who is inside, beside the DON'T PRESS button">

*The paws over the doghouse show who's inside. The button? Someone will press it. Then everyone pops.*

## Run it

You need Node 22.12 or newer.

1. Make an application at https://wordbomb.io/bots and turn on **Game mode** in its settings. Set its seats to 1 to 8.
2. Copy `.env.example` to `.env` and paste the application's key in:

   ```
   WORDBOMB_KEY=wbb_...
   ```

3. Install and start it:

   ```sh
   npm install
   npm start
   ```

4. In Word Bomb, open a room, pick **App** mode and your application in the room settings, and start the game.

`npm run dev` uploads `client/` again on every save, and open rooms reload the game right away. Restart the process after changing `client/world.js`, `client/levels.js` or `src/`: both halves must run the same world.

`npm run preview` plays the client alone in your browser at http://127.0.0.1:8790/ (add `?lv=5` to open another level), with no room and no process.

## Test it

```sh
npm test
npm run typecheck
```

The tests play real matches on `@wordbombio/sdk/testing` with a manual clock and simulated lag with jitter (up to 500 ms):

- Every level is cleared from start to finish by scripted packs of 1 to 8 dogs, and the harder ones again at 300 ms.
- Pushing: too few dogs never move a crate, enough always do, both sides cancel out, letting go is instant, and no screen ever shows a gap or an overlap between the dogs in line.
- Dogs are solid: two that meet stop where they meet, and two that end up inside each other come apart, at any lag.
- Every way to die kills the whole pack and starts the level over once, the other screens see it happen at the thing that did it, and everyone enters the next level alive.
- One test per mechanic: ghosts, scales, rafts, crumbling blocks, wind, ice, belts, frost jets, stompers, saws, bombs, letters, low gravity, flip blocks, team colours, portals and the tide.
- The music levels: one way of playing collects every note at any lag, a press 0.4 beats early or late is fine, somebody who never presses still arrives, every item sits exactly on its beat, and joining, leaving, voting and an app restart work in the middle of a song.
- Levels hold on to their idea: keys stay out of reach of a tower that is one dog short, gates stay shut for holders who are one short.
- Every tree, bush, fence, lamp and sign stands fully on solid ground at every player count.
- The door: a dog can step out and back in, the level clears the moment the last dog is in, and late joiners and spectators change the count.
- A chapter's time is saved once per player on the right leaderboard, and not at all when the pack changes.

## How it plays

- Arrow keys or A and D to run, Space, W or Up to jump. Phones get big buttons. R, or the restart button in Word Bomb's bar, asks the pack to start the level over.
- Everyone wins together: grab the key, open the doghouse, and the level clears the moment every dog is inside. Paws over the door show who's in. A dog can step back out with left or right while it waits, and a player who joins late or leaves changes how many dogs the door waits for. Anyone who dies takes the whole pack with them, and a little bubble shows who did it and how.
- Stand on a friend's head to reach higher. Whoever is below carries everyone on top, so towers are built from the top down: a pair hops onto a third dog, a three onto a fourth. A dog can't jump off a friend who is in mid-air.
- Walk into a crate to lean on it, and into the back of the line to join in. The paws on a crate light up in the colour of every dog that pushes, and the grey ones are the dogs still missing. With enough dogs it heaves and rolls; more dogs push it faster. A crate pushed into a pit becomes a bridge.
- Red switches show how many dogs must stand on them. A gate opens only while all of its switches are held, and it slams shut on whoever is underneath when a holder steps off.
- Shh: a sleeping cat wakes if anyone jumps near it. Walk through quietly.
- Ghosts come in five tempers. Shy ones creep while nobody looks, grumpy ones only wake when somebody does, moths go for whoever leaves the lantern's light, echoes walk the path the pack just walked, and the big one slows down only while enough dogs stare at it.
- In the snow a lone dog gets blown away: hide behind something or stack up to be heavy. A frost jet turns you into an ice cube: you keep your speed, spikes and water can't hurt you, friends can push you and ride you, and five taps on jump break you out.
- A lit bomb gets a fresh fuse every time it goes to another dog. Letters have to be bumped in order.
- Among the stars every hop of any dog flips the striped blocks, and painted bridges hold only the dogs of their colour.
- In the two bonus levels everyone runs by themselves, in time with the music. Tap jump to hop, hold it to leap and glide. The notes are the melody of the song, so it sounds full while you catch them and softer when you miss. Nobody dies there: a bubble carries you over a gap you fell into.
- Click or tap a friend's name tag to open their Word Bomb profile.
- Mischief for friends: a big DON'T PRESS button, a beehive that hates hops, a rotten plank that looks like a shortcut, and a bell that wakes the night. A careful pack just walks past.

## The park

| Chapter | Levels |
|---|---|
| Sunny Meadow | 1-1 Hello, Park, 1-2 Puppy Pile, 1-3 Heave Ho, 1-4 Hold the Gate, 1-5 Hayride |
| Puddle Pier | 2-1 Ferry Ride, 2-2 Shh, Cat Nap, 2-3 Tip the Scales, 2-4 Split Shift, 2-5 High Tide |
| Lantern Night | 3-1 Don't Blink, 3-2 Stay in the Light, 3-3 Both Ways, 3-4 Echo Alley, 3-5 The Big One |
| Bonus | Night Express, over the roofs of a circus train |
| Windy Peaks | 4-1 First Snow, 4-2 Hold On Tight, 4-3 Pupsicle, 4-4 Updraft, 4-5 Avalanche |
| Bonus | The Big Drill, through a crystal mine |
| Boom Works | 5-1 Assembly Line, 5-2 Hot Potato, 5-3 Spell It, 5-4 Short Fuse, 5-5 The Big Bomb |
| Starlight | 6-1 Moon Hop, 6-2 Flip Side, 6-3 True Colors, 6-4 Wormhole, 6-5 Grand Parade |

Every game starts at 1-1 and goes through the whole park. The host can turn **Hint signs** on or off in the room settings. The results show how many times the pack popped, and whose fault it mostly was.

## Best times

The application's profile on Word Bomb has four leaderboards, one per pack size: **Fastest alone**, **Fastest with 2 dogs**, **Fastest with 3 or 4 dogs** and **Fastest with 5 to 8 dogs**. Each has a list for every chapter of five levels; the two bonus levels take everyone the same time, so they have none. A chapter's time is its five level clocks added up, pops and restarts included and the breaks between levels left out. Every player in the pack gets the time the moment the chapter's last level clears.

A chapter counts only when the same pack cleared all five levels: a late joiner or someone leaving means no time for it, and the next chapter starts clean. When a player leaves on a chapter's first level, that level starts over anyway, so the chapter is timed from there for whoever is left. Guests have no entries.

## SDK features it uses

- Real-time worlds (`bot.mode({ world })`, `wb.world`): a predicted `step` for dogs that never rests (`awake`), an app-only `tick` for crates, scales, rafts, ghosts and bombs, a computed `at` kind for lifts and ferries, cues for sounds and effects, and `world.data` for the level and for team restarts scheduled on a world tick, so every screen restarts on the same tick with no corrections.
- `parent` for everything that moves together: a rider on a friend, a pusher in line on its crate, a pack on a raft. That is why nobody ever sees a gap between them.
- `speed` on the dogs and crates, so a portal or a restart cuts instead of sliding through walls, `w.tickOf(entity)` so two running dogs meet where they really are, and `entity.tick` so a hazard is drawn at the moment the dog next to it is drawn.
- Options: the hint signs (`def.options`, `game.options`, `wb.options`).
- Buttons in Word Bomb's bar (`wb.setButtons`): restart level, and name tags on or off.
- Popups: `wb.confirm` to ask the pack to restart, and `wb.ask` toasts for everyone else to vote, with the asker's avatar.
- `wb.avatar(sid)` and `wb.players` for the name tags with avatar pictures over every dog, and `wb.profile(sid)` when one is clicked.
- The game's own music looped with `wb.playLoop(file, { volume, start, end })`: one orchestral arrangement of Word Bomb's theme for every chapter. Its own effects play at `wb.volume`. The two songs of the music levels play through Web Audio instead, locked to `world.tick`.
- Leaderboards (`bot.boards`): the fastest clear of each chapter by pack size.
- Results: `game.end({ ranking, outcome: "win", scores })` with points for cleared levels.
- `wb.now()` for the level clock, and `@wordbombio/sdk/testing` with lag and jitter for the tests.

## Files

| File | What it does |
|---|---|
| `client/world.js` | The world definition both halves load: every kind of entity and its fields |
| `client/sim/` | The rules: `dog.js` moves a dog, `things.js` runs crates, ghosts, bombs and the rest, `boxes.js` finds what is solid, `motion.js` has everything that follows the clock, `runner.js` runs the music levels, `level.js` picks the level |
| `client/levels.js`, `client/levels/` | The physics numbers and the chapters, each level built for the player count with the helpers in `kit.js`. The music levels are laid out on the notes in `songs.js` with the helpers in `score.js` |
| `client/main.js` | Input, touch buttons, the camera, bar buttons and popups |
| `client/picture.js` | What every entity looks like at this moment, on this screen |
| `client/dogs.js`, `client/props.js`, `client/ghosts.js`, `client/hud.js` | Drawing the dogs, the things they use, the ghosts and the lantern light, and the pixel HUD |
| `client/runner.js`, `client/song.js` | Drawing the music levels, and playing their songs in time with the world |
| `client/view.js` | The canvas, the camera and the drawing helpers |
| `client/art/` | The pixel art: sprite atlases, one backdrop per level layout and the pixel font, indexed by `atlas.json` |
| `client/art.js`, `client/scene.js`, `client/font.js`, `client/sprites.js` | Load the atlases once and hand out sprites, level layers, the sky and pixel-font labels |
| `client/fx.js` | Particles from one preallocated pool |
| `client/tags.js` | Name tags with avatar pictures, rendered once per player |
| `client/sound.js`, `client/sounds/` | The game's own recorded sound effects, played through Web Audio at the player's volume, and one track per chapter (sources in `client/sounds/CREDITS.md`) |
| `src/park.ts` | The match: chapters, loading levels, seating players, team deaths and restarts, the door, votes, results |
| `src/times.ts` | The leaderboards and which one a chapter's time goes on |
| `test/play.ts` | The scripted dogs the tests play with |
| `preview.js` | Sets up a level for `npm run preview` |
