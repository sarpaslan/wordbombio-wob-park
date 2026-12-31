# Wob Park

A co-op pixel platformer for Word Bomb where the pack wins together or flops together. Up to 8 dogs, or just you, stack into towers, swing on vines, climb a rope they are all tied to, jump into barrel cannons, skip rope with two rabbits, stretch into a bridge, steer a balloon, stare down ghosts, freeze a friend and shove the ice cube over the spikes, and walk on the ceiling. If any dog falls, burns, gets caught or presses the big red button, the whole pack pops and the level starts over in a second.

Eight worlds of five levels go from a stroll in the meadow to a walk upside down among the stars, and every level brings something new. After each world comes a music level: the dogs run by themselves and play an orchestra's melody by jumping, from a farm parade that gets out of hand to a clockwork symphony. Every level reshapes itself for the number of players: towers get taller, crates heavier, switches hungrier and ghosts more numerous as the pack grows, while a solo player gets crates to climb and to park on switches.

It's built on the SDK's real-time worlds: every dog is predicted on its own screen, so running, jumping, swinging, pushing and team restarts feel instant at any lag up to half a second, while this process runs every command once and stays the judge.

<img src="docs/rope.webp" width="480" alt="Four dogs tied together on a rope, two hold on at the edge while two hang in the gap">

*Tied Together: whoever stands holds whoever hangs.*

<img src="docs/skipping.webp" width="480" alt="Two rabbits turn a long skipping rope at a fair, eight dogs jump over it and one holds the key">

*Jump Rope: everybody clears it, or it starts over.*

<img src="docs/temple.webp" width="480" alt="A giant stone ball rolls after four dogs through a jungle temple, parrots fly ahead and notes lead down a wooden stair">

*Temple Run, the music level after Vine Valley. Every note is a note of the song.*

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

`npm run dev` uploads `client/` again on every save, and open rooms reload the game right away. Restart the process after changing `client/world.js`, `client/levels.js`, `client/sim/` or `src/`: both halves must run the same world.

### Without Word Bomb

```sh
npm run play
```

plays the whole game on your machine, with the real process behind it and no key: open http://127.0.0.1:8790/ and press Start. Every tab you open is another dog. Add `?level=3-2` (or a music level such as `?level=temple`) to begin somewhere else, and run `npm run play -- --lag 300` to feel it at 300 ms.

`npm run preview` shows the client alone, one level at a time (`?lv=5`), for work on the pictures.

## Test it

```sh
npm test
npm run typecheck
```

The tests play real matches on `@wordbombio/sdk/testing` with a manual clock and simulated lag:

- Every level is cleared from start to finish by scripted packs of 1, 3 and 8 dogs, and by 4 dogs at 300 ms with jitter. They press the same three buttons a player has.
- One test per mechanic, from ghosts, scales, ice and portals to the rope, vines, barrels, bubbles and the balloon.
- Netcode: packs that swing, climb, push and ride at 0, 300 and 500 ms are hardly ever corrected, no screen shows a gap or an overlap between dogs, and nobody stands inside a friend.
- The music levels: one way of playing collects every note, a player who is a bit early or late gets nearly all, nobody dies, and joining, leaving and a restart of the app work in the middle of a song.
- The rules of a match: clearing, restarting, joining late, picking up after a restart of the app, and world times.
- Every level has a spawn, a key, a door and scenery on solid ground at every player count.

## How it plays

- Arrow keys or A and D to run, Space, W or Up to jump. Phones get big buttons. R, or the restart button in Word Bomb's bar, asks the pack to start the level over. There are no other buttons: grabbing, climbing, pushing and steering all come from where you go and when you jump.
- Everyone wins together: grab the key, open the doghouse, and the level clears the moment every dog is inside. Paws over the door show who's in. A dog can step back out with left or right while it waits, and a player who joins late or leaves changes how many dogs the door waits for. Anyone who dies takes the whole pack with them, and a little bubble shows who did it and how.
- Stand on a friend's head to reach higher. Whoever is below carries everyone on top, so towers are built from the top down: a pair hops onto a third dog, a three onto a fourth. A dog can't jump off a friend who is in mid-air.
- Walk into a crate to lean on it, and into the back of the line to join in. The paws on a crate light up in the colour of every dog that pushes, and the grey ones are the dogs still missing. With enough dogs it heaves and rolls; more dogs push it faster. A crate pushed into a pit becomes a bridge.
- Red switches show how many dogs must stand on them. A gate opens only while all of its switches are held, and it slams shut on whoever is underneath when a holder steps off. Other gates wait for bones, a word, a totem or clean jumps over a rope.
- **The rope** ties the pack together. A dog that falls hangs from its neighbour and swings, the holder walks away from the edge to pull it up, and a friend who stands still gets dragged along. Alone you hang from posts.
- Vines catch a dog in mid-air, and the moment you let go decides how far you fly. Barrels shoot you where they point, and the big one waits for the whole pack. A stone face turns whoever moves into stone while its eyes are open. A totem wants the right dog at the bottom.
- A bubble carries one dog and whoever stands on it, until a gull finds it. Rafts sink when too many board, scales weigh the pack, and the tide only goes up. Shh: a sleeping cat wakes if anyone jumps near it.
- Ghosts come in five tempers. Shy ones creep up on whoever looks away, grumpy ones wake up and go for whoever looks at them, moths go for whoever leaves the lantern's light, echoes walk the path their own dog just walked, and the big one slows down only while enough dogs stare at it.
- In the snow a lone dog gets blown away: hide behind something or stack up to be heavy. A frost jet turns you into an ice cube: you keep your speed, spikes and water can't hurt you, friends can push you and ride you, and five taps on jump break you out.
- At the fair two rabbits turn a skipping rope for everybody at once, magic curtains make a dog long enough to be a bridge, a friend's jump gives you the hiccups, the balloon flies where most dogs stand, and one snack makes one dog huge.
- A lit bomb gets a fresh fuse every time it goes to another dog. Letters have to be bumped in order. Green and blue floors take turns with the clock.
- Among the stars every hop of any dog flips the striped blocks, painted bridges hold only the dogs of their colour, and a gate decides which way is down.
- Golden bones hide off the main way, one or two in every level. Each one is worth points for the whole pack.
- In the music levels everyone runs by themselves, in time with the song. Tap jump to hop, hold it to leap and glide. The notes are the melody, so it sounds full while you catch them and softer when you miss. Nobody dies there: a bubble carries you over a gap you fell into, and the melody waits until you're back.
- Click or tap a friend's name tag to open their Word Bomb profile.
- Mischief for friends: a big DON'T PRESS button, a beehive that hates hops, a rotten plank that looks like a shortcut, and a bell that wakes the night. A careful pack just walks past.

## The park

| World | Levels | Music level |
|---|---|---|
| Sunny Meadow | 1-1 Hello, Park, 1-2 Puppy Pile, 1-3 Heave Ho, 1-4 Hold the Gate, 1-5 Fetch! | Barnyard Parade |
| Puddle Pier | 2-1 Ferry Ride, 2-2 Shh, Cat Nap, 2-3 Tip the Scales, 2-4 Bubble Trouble, 2-5 High Tide | Kraken Shanty |
| Vine Valley | 3-1 Swing Time, 3-2 Tied Together, 3-3 Barrel Blast, 3-4 Freeze!, 3-5 Totem | Temple Run |
| Lantern Night | 4-1 Don't Blink, 4-2 Stay in the Light, 4-3 Both Ways, 4-4 Echo Alley, 4-5 The Big One | Night Express |
| Windy Peaks | 5-1 First Snow, 5-2 Hold On Tight, 5-3 Pupsicle, 5-4 Updraft, 5-5 Avalanche | The Big Drill |
| Wob Fair | 6-1 Jump Rope, 6-2 Long Dog, 6-3 Hiccups, 6-4 Up, Up and Away, 6-5 Big Dog | Circus Gallop |
| Boom Works | 7-1 Assembly Line, 7-2 Hot Potato, 7-3 Spell It, 7-4 Tick Tock, 7-5 The Big Bomb | Clockwork Symphony |
| Starlight | 8-1 Moon Hop, 8-2 Flip Side, 8-3 True Colors, 8-4 Wormhole, 8-5 Upside Down | Grand Finale |

Every game starts at 1-1 and goes through the whole park. The host can turn **Hint signs** on or off in the room settings. The results show how many times the pack popped, whose fault it mostly was, and how many golden bones it found.

## Best times

The application's profile on Word Bomb has four leaderboards, one per pack size: **Fastest alone**, **Fastest with 2 dogs**, **Fastest with 3 or 4 dogs** and **Fastest with 5 to 8 dogs**. Each has a list for every world; the music levels take everyone the same time, so they have none. A world's time is its five level clocks added up, pops and restarts included and the breaks between levels left out. Every player in the pack gets the time the moment the world's last level clears.

A world counts only when the same pack cleared all five levels: a late joiner or someone leaving means no time for it, and the next world starts clean. When a player leaves on a world's first level, that level starts over anyway, so the world is timed from there for whoever is left. Guests have no entries.

## How it stays smooth at 300 ms

- **Every screen predicts its own dog completely**, with the same code the process runs. The process replays each command with the world as that player saw it, so a dog that acts on what is on its screen is never corrected.
- **What moves together is tied together.** A rider's `parent` is the friend below it, a pusher's is its crate, a dangling dog's is a knot of the vine. A screen draws the child from the parent as shown there, so there is never a gap.
- **One owner for everything that is shared.** Two dogs that both correct themselves against each other's old position swing forever, so on the rope the dog that hangs moves and the one that holds doesn't. A dog knows the lowest point its friend can still fall to, and stops one rope below it, before any news of the catch arrives.
- **Draw the rule, not the packet.** A dog on a rope or a vine is placed from the thing it hangs on, as that screen shows it, so ropes never stretch.
- **Clockwork is a function of the tick**: swings, stompers, gulls, the skipping rope, floors that take turns. Nothing is sent for them.
- **What the process decides together with everybody** is announced for a tick that hasn't happened yet: a big barrel that fires, the first pass of the skipping rope, a team restart. By then every screen knows.
- Whoever gets hurt is right: a hazard only counts when the dog's own screen saw it.

## SDK features it uses

- Real-time worlds (`bot.mode({ world })`, `wb.world`): a predicted `step` for dogs that never rests (`awake`), an app-only `tick` for crates, scales, rafts, ghosts, bombs and the balloon, a computed `at` kind for lifts, ferries and the knots of vines, cues for sounds and effects, and `world.data` for the level and for team restarts scheduled on a world tick, so every screen restarts on the same tick with no corrections.
- `parent` for everything that moves together: a rider on a friend, a pusher in line on its crate, a pack on a raft, a dog on a vine.
- `speed` on the dogs and crates, so a portal or a restart cuts instead of sliding through walls, `w.tickOf(entity)` so two running dogs meet where they really are, and `entity.tick` so a hazard is drawn at the moment the dog next to it is drawn.
- Options: the hint signs (`def.options`, `game.options`, `wb.options`).
- Buttons in Word Bomb's bar (`wb.setButtons`): restart level, name tags on or off, and music on or off.
- Popups: `wb.confirm` to ask the pack to restart, and `wb.ask` toasts for everyone else to vote, with the asker's avatar.
- `wb.avatar(sid)` and `wb.players` for the name tags with avatar pictures over every dog, and `wb.profile(sid)` when one is clicked.
- The game's own music looped with `wb.playLoop(file, { volume, start, end, music })`: one orchestral arrangement of Word Bomb's theme for every world. Its own effects play at `wb.volume`. The songs of the music levels play through Web Audio instead, locked to `world.tick`. All music starts at the player's Music level in Word Bomb (`music: true`, `wb.musicVolume`), and from the first click on the Music button that button decides, against `wb.masterVolume`.
- Leaderboards (`bot.boards`): the fastest clear of each world by pack size.
- Results: `game.end({ ranking, outcome: "win", scores })` with points for cleared levels and golden bones, which a player who leaves and comes back during the match keeps.
- `wb.now()` for the level clock, and `@wordbombio/sdk/testing` with lag and jitter for the tests.

## Files

| File | What it does |
|---|---|
| `client/world.js` | The world definition both halves load: every kind of entity and its fields |
| `client/sim/` | The rules: `dog.js` moves a dog, `rope.js` is the rope, `gear.js` the vines, barrels, bubbles, stone faces, sizes and the balloon, `things.js` runs crates, ghosts, bombs and the rest, `boxes.js` finds what is solid, `motion.js` has everything that follows the clock, `runner.js` runs the music levels, `level.js` picks the level |
| `client/levels.js`, `client/levels/` | The physics numbers and the worlds, each level built for the player count with the helpers in `kit.js`. The music levels are laid out with `score.js` on the notes in `levels/songs/` |
| `client/main.js` | Input, touch buttons, the camera, bar buttons and popups |
| `client/picture.js` | What every entity looks like at this moment, on this screen |
| `client/dogs.js`, `client/props.js`, `client/toys.js`, `client/ropes.js`, `client/ghosts.js`, `client/hud.js` | Drawing the dogs, the things they use, the rope, the ghosts and the lantern light, and the pixel HUD |
| `client/runner.js`, `client/song.js`, `client/shows.js`, `client/shows/` | Drawing the music levels, playing their songs in time with the world, and everything that dances along: one show per level, loaded with it |
| `client/view.js` | The canvas, the camera and the drawing helpers |
| `client/art/` | The pixel art: sprite atlases, one sheet per show, one backdrop per level layout and the pixel font, indexed by `atlas.json` |
| `client/art.js`, `client/scene.js`, `client/font.js`, `client/sprites.js` | Load the atlases once and hand out sprites, level layers, the sky and pixel-font labels |
| `client/fx.js` | Particles from one preallocated pool |
| `client/tags.js` | Name tags with avatar pictures, rendered once per player |
| `client/sound.js`, `client/opus.js`, `client/sounds/` | The game's own recorded sound effects, played through Web Audio at the player's volume, one track per world, and the music on and off switch (sources in `client/sounds/CREDITS.md`) |
| `src/park.ts` | The match: worlds, loading levels, seating players, team deaths and restarts, the door, votes, results |
| `src/times.ts` | The leaderboards and which one a world's time goes on |
| `test/play.ts` | The scripted dogs the tests play with |
| `play.ts` | The whole game on your machine for `npm run play` |
| `preview.js` | Sets up a level for `npm run preview` |
| `tools/art/`, `tools/audio/` | The code that draws every picture and builds every song and sound. Playing or changing the game never needs them |
| `plans/` | How the game, its levels, its music and its netcode are designed, and what is still open |
