# Wob Park

A co-op pixel platformer for Word Bomb where the pack wins together or flops together. Up to 8 dogs, or just you, stack into towers, push heavy crates as a team, hold switches while a runner fetches the key, tiptoe past a sleeping cat and stare down ghosts. If any dog falls in the water, lands on spikes, gets caught or presses the big red button, the whole pack pops and the level starts over in a second. Three chapters of four levels, and every level reshapes itself for the number of players: towers get taller, crates heavier, switches hungrier and ghosts more numerous as the pack grows, while a solo player gets crates to climb and to park on switches.

It's built on the SDK's real-time worlds: every dog is predicted on its own screen, so running, jumping, pushing and team restarts feel instant at any lag up to half a second, while this process runs every command once and stays the judge.

<img src="docs/tower.webp" width="480" alt="Eight dogs stacked into a tower beside a tall ledge with the key on top">

*Eight dogs stack into a tower to reach the key on the ledge.*

<img src="docs/ghosts.webp" width="480" alt="A shy ghost frozen behind the pack while one dog looks back at it">

*The ghost only moves while nobody is looking at it. One dog watches the back.*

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

The tests play real matches on `@wordbombio/sdk/testing` with a manual clock and simulated lag with jitter (100, 300 and 500 ms):

- No corrections for a solo push into a pit, a team push, riding a pushed crate, jumping onto one, random play on five levels, or a team restart.
- Every way to die kills the whole pack and starts the level over once, with the level clock still running.
- Ghosts creep while nobody looks, freeze while someone does, can't be watched through walls, and are predicted on the own screen.
- Every tree, bush, fence, lamp and sign stands fully on solid ground at every player count, never over a gap, edge, pit, water or a moving platform.
- The door: a dog can step out and back in, the level clears the moment the last dog is in, and late joiners and spectators change the count.
- A reachability search replays the dogs' physics over every level for 1 to 8 players, walking past every trap and nap zone, and proves the key, the door and the way home for everyone can be reached with only what that pack has: jumps, springs, lifts, crates for a solo player and towers of up to n-1 helpers. It also proves no single dog can jump a team-crate pit.
- A chapter's time is saved once per player on the right leaderboard, and not at all after a skip or when the pack changes.
- Regression tests for everything found in play: two dogs landing on each other, riders carried into walls, chain jumps, crates wedged in gates, the last dog outside leaving.

## How it plays

- Arrow keys or A and D to run, Space, W or Up to jump. Phones get big buttons. R, or the restart button in Word Bomb's bar, asks the pack to start the level over.
- Everyone wins together: grab the key, open the doghouse, and the level clears the moment every dog is inside. Paws over the door show who's in. A dog can step back out with left or right while it waits, and a player who joins late or leaves changes how many dogs the door waits for. Anyone who dies takes the whole pack with them, and a little bubble shows who did it and how.
- Stand on a friend's head to reach higher. Whoever is below carries everyone on top, so towers are built from the top down: a pair hops onto a third dog, a three onto a fourth. A dog can't jump off a friend who is in mid-air.
- Crates show how many dogs they need. Line up behind each other and push together; a crate pushed into a pit fills it and becomes a bridge. The pits are too wide for any one dog.
- Red switches show how many dogs must stand on them. A gate opens only while all of its switches are held, and it slams shut on whoever is underneath when a holder steps off.
- Shh: a sleeping cat wakes if anyone jumps near it. Walk through quietly.
- Ghosts creep after the nearest dog while nobody looks at them, and freeze while any dog faces them. Someone has to watch the back.
- Click or tap a friend's name tag to open their Word Bomb profile.
- Mischief for friends: a big DON'T PRESS button, a beehive that hates hops, a rotten plank that looks like a shortcut, and a bell that wakes the night. A careful pack just walks past.

## The park

| Chapter | Levels |
|---|---|
| Sunny Meadow | 1-1 Hello, Park (run, jump, the key, the door and the DON'T PRESS button), 1-2 Puppy Pile (a tower to the key, under a beehive), 1-3 Heavy Lifting (a team crate into a spike pit), 1-4 Hold the Gate (switch holders and a runner, and a gate that squashes) |
| Puddle Pier | 2-1 Ferry Ride (two ferries and a cat napping on the island), 2-2 Shh, Cat Nap (a spring over a rotten shortcut, then a team crate pushed past the cat without a single hop), 2-3 Up We Go (a tower on a rising lift), 2-4 Two Switches (split the pack across two switches that must both be held) |
| Lantern Night | 3-1 Night Bridge (three team crates while ghosts creep up), 3-2 Don't Look Away (a long run over spike pits with ghosts closing in from both ends and from above, and a tower to the key), 3-3 Tower of Barks (ghosts drop from the sky while the pack climbs to the tallest tower, then heads back down to the door), 3-4 Grand Parade (everything at once) |

The host picks **Trip** in the room settings: the whole park or one chapter, and **Hint signs** on or off. The results show how many times the pack popped, and whose fault it mostly was.

## Best times

The application's profile on Word Bomb has two leaderboards, **Fastest solo chapter** and **Fastest pack chapter**. A chapter's time is its four level clocks added up, pops and restarts included and the breaks between levels left out. Every player in the pack gets the time the moment the chapter's last level clears, whether the host picked that chapter or the whole park. Levels change with the number of dogs, so packs of 2, 3, 4 and 5 to 8 are ranked apart.

A chapter counts only when the same pack cleared all four levels: a skipped level, a late joiner or someone leaving means no time for it, and the next chapter starts clean. When a player leaves on a chapter's first level, that level starts over anyway, so the chapter is timed from there for whoever is left. Guests have no entries.

## SDK features it uses

- Real-time worlds (`bot.mode({ world })`, `wb.world`): a predicted `step` for dogs that never rests (`awake`), held changes for crates, keys, ghosts and the door, `parent` for riding dogs, crates and lifts, a computed `at` kind for lifts and ferries, cues for sounds and effects, and `world.data` for the level and for team restarts scheduled on a world tick, so every screen restarts on the same tick with no corrections.
- Options: the trip and the hint signs (`def.options`, `game.options`, `wb.options`).
- Buttons in Word Bomb's bar (`wb.setButtons`): restart level, name tags on or off, and skip level.
- Popups: `wb.confirm` to ask the pack to restart or skip, and `wb.ask` toasts for everyone else to vote, with the asker's avatar.
- `wb.avatar(sid)` and `wb.players` for the name tags with avatar pictures over every dog, and `wb.profile(sid)` when one is clicked.
- The game's own music file looped with `wb.playLoop(file, { volume, start, end })`: a quick platformer arrangement of Word Bomb's theme. Word Bomb's own sounds (`wb.playSound`) for deaths, next to the game's own effects played at `wb.volume`.
- Leaderboards (`bot.boards`): the fastest clear of each chapter, alone and by pack size.
- Results: `game.end({ ranking, outcome: "win", scores })` with points for cleared levels.
- `wb.now()` for the level clock, and `@wordbombio/sdk/testing` with lag and jitter for the tests.

## Files

| File | What it does |
|---|---|
| `client/world.js` | The world definition both halves load: dog physics, stacking, pushing and dropping crates, springs, switches and gates, traps, cat naps, ghosts, team deaths and restarts, the key and the door |
| `client/levels.js` | The physics numbers and the three chapters of levels, each built for the player count |
| `client/main.js` | A camera that keeps the whole pack in view, input, touch buttons, drawing, the team-death animation, name tags, HUD, bar buttons and popups |
| `client/art/` | The pixel art: sprite atlases, one backdrop per level layout and the pixel font, indexed by `atlas.json` |
| `client/art.js`, `client/scene.js`, `client/font.js`, `client/sprites.js` | Load the atlases once and hand out sprites, level layers, the sky and pixel-font labels |
| `client/fx.js` | Particles from one preallocated pool |
| `client/tags.js` | Name tags with avatar pictures, rendered once per player |
| `client/sound.js`, `client/sounds/` | The game's own recorded sound effects, played through Web Audio at the player's volume (sources in `client/sounds/CREDITS.md`), and the music loop |
| `src/park.ts` | The match: chapters, loading levels, seating players, team deaths and restarts, the door, votes, results |
| `src/times.ts` | The leaderboards and which one a chapter's time goes on |
| `test/reach.ts` | The reachability search the level tests use |
| `preview.js` | Sets up a level for `npm run preview` |
