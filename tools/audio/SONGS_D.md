# Songs with the orchestra kit

One Python module per song. It says what is played, REAPER plays it from real recordings in a real hall, the kit mixes, encodes and checks it. `songs_d_demo.py` is a complete small song that uses almost everything: copy it and change it.

Nobody can listen here. Never play a file, never open a REAPER window. Trust the checks and the picture.

## Your files

- Your module: `songs_<your letter>_<id>.py`. Don't change the `songs_d_*` files; if the kit has a bug, say so in your report.
- The kit writes to `work/d/<id>/`: stems, the picture `<id>.png`, `<id>_full.flac`, the two `.ogg` files and `<id>.js`. Nothing goes to the game until you say `publish`.

## Build

```
python songs_d_build.py songs_e_mysong notes                  only the harmony check, 1 to 2 s, run it all the time
python songs_d_build.py songs_e_mysong                        render, finish, check: about a minute for a song of 110 s when nothing else builds
python songs_d_build.py songs_e_mysong finish check           new mix from the same stems, about half a minute
python songs_d_build.py songs_e_mysong publish                copies the .ogg files and writes client/levels/songs/<id>.js
python songs_d_check.py songs_e_mysong players                loudness of every player in every part
python songs_d_check.py songs_e_mysong attacks                how tightly every player sits on the beat
python songs_d_credits.py songs_e_mysong                      the credit lines this song needs in CREDITS.md
```

Several songs can build at the same time. All builds together share four REAPERs (slots 9700 to 9703, locked for you), so builds get slower side by side: three songs of one minute at once took a bit over two minutes each. Run a build in the background or give it a timeout of 10 minutes.

## A song module

```python
import songs_d_score as sd

SEED = 7
LEVELS = {"Big drums": 2}
ROOMS = {"Flute": 3}
MIX = {}

def melody():
    t = sd.Lead()
    t.theme(0, "abac")
    t.add(16, 2, 81, "glide")
    t.row(18, .5, [76, 78, 80, 81], "step")
    return t

def score():
    return sd.sheet("mysong", "My Song", [(0, 120), (32, 132)], 48, 3, melody(),
                    [(0, "crash"), (16, "slam")], [(0, "start"), (16, "drums")], [(28, 32)], hall="hall")

def play(s):
    s.harmony(0, "A | F#m7 | D | E7")
    s.part = "start"
    s.lead((0, 4), [("Trumpets", 0, 0), ("Violins I", 1, -4)], vel=96)
```

- `sheet(id, title, tempo, bars, tail, lead, hits, parts, shoves)`: tempo is `(beat, bpm)`, bars have 4 beats, tail is seconds after the last beat, hits, parts and shoves count in beats. `hall="wide"` is a longer hall (2.2 s instead of 1.7 s) for slow and huge songs.
- Lead kinds: none, `glide`, `tile`, `drum`, `burst`, `pipe`, `step`, `ride`, `flip`. The lead is the melody the dogs collect: notes under half a beat can't be separate jumps, two notes can't overlap.
- `t.theme(bar, "abcd", key=69, minor=False, stretch=1, kind="")` writes the Word Bomb theme, one letter per bar.
- `(beat, kind)` in hits is what the level may use. Put a real, loud sound on every one: the check tells you when there is none.
- `LEVELS` and `ROOMS` add dB to a player or to its share of the hall.

## Writing

Beats count from 0 for the whole song in `note`, `hit`, `stab`, `rip`, `timpani` and friends. Functions with `bar` or `bars` take bars.

Harmony first: `s.harmony(bar, "A | F#m7 D | ...")` for the whole song, then hand `s.ch(from, to)` to the others. Chords: major, `m 7 m7 maj7 6 m6 dim dim7 m7b5 sus 7sus 5`, and `/bass`. A chord that is not written there can't be checked.

| Call | What it does |
|---|---|
| `s.lead(bars, [(player, octave, vel, art)], vel, shape=(0, 0))` | the melody, in its own file. Two or three players, one of them bright |
| `s.line(player, bar, text, vel, octave, art, shape)` | counter melody, written as text (below) |
| `s.pad(players, bar, chords, low, high, vel, swell, curve=[(beat, vel)])` | held chords with good voice leading, one voice per player from low to high |
| `s.choir(bar, chords, vel, vowel, swell, curve)` | four part choir, vowel `""` ah, `"o"` oh, `"u"` oo |
| `s.shout_choir(beat, chord, vel)` | short "ah!" |
| `s.bass([(player, lowest midi, vel)], bar, chords, [(beat, length)], vel, art, walk=(1,))` | bass on the chord's bass note, hits in `walk` take the fifth |
| `s.comp(players, bar, chords, low, high, [beats], vel, art, dur)` | chord stabs in rhythm, moves out of the melody's way |
| `s.stab(players, beat, chord, low, high, dur, vel)` | one big chord |
| `s.drive(player, bar, chords, floor, figure, vel, step)` | ostinato from chord tones 0 1 2, 3 is the root an octave up, None rests |
| `s.runs(player, bar, chords, scale, low, high, vel)` | sixteenth runs through the chords |
| `s.arpeggio(player, bar, chords, low, high, step, pattern, vel)` | harp and piano figures |
| `s.gliss(player, beat, beats, scale, low, high)`, `s.runup([(player, octave)], beat, scale, low, high)` | glissando; run that arrives exactly on the beat |
| `s.theme([(player, octave, vel)], bar, "ab", "A4", minor, stretch)` | the theme as a counter voice in the band |
| `s.rip("horns", beat, "A4")`, `s.fall(beat, "E4")` | whoop up to a note on the beat (horns, trumpets, trombones, tuba); trombone falling off |
| `s.cluster(players, beat, beats, low, high, vel, to)` | trembling cluster, not counted as wrong notes |
| `s.note(player, beat, dur, midi, vel, art, to=vel, curve=[(0..1, vel)])` | one note; `to` swells inside it, from a soft recording into a loud one |

Text for `line`: `A4/1` is note and beats, `r/1` a rest, `1/3` works as a length, `|` ends a bar. Dynamics stand between notes: `pp p mp mf f ff`, and `<` or `>` up to the next mark or to the end. Marks behind the note name: `.` short, `>` accent, `^` hard accent, `~` tremolo, `*` plucked, `+` muted trumpet, `,` breath after it, `_` keep the long sound on a fast note. Neighbours are slurred, every phrase gets an arch, held notes over a second breathe.

Velocity: 40 is pp, 64 mp, 76 mf, 90 f, 104 ff. It changes the recording and the level (about 11 dB from 48 to 100). Let quiet parts be quiet: the master keeps them.

Drums:

| Call | What it does |
|---|---|
| `s.hit(name, beat, vel, crew=1, rate, length)` | one stroke. `crew=4` is four players, a little apart and across the stage |
| `s.beatbox(name, bars, "7..5....", vel, step=.25, shape, swing, crew)` | pattern of digits 1 to 9, `step=1/3` for triplets |
| `s.tuned = [(0, dict(logdrum="A2", logdrumhi="E3")), (24, dict(...))]` | tunes drums with a clear pitch from a bar on, for `logdrum logdrumhi quinto tumba conga djembe darbukadum framesmall bongohi bongolo tomtomhi tomtomlo agogohi agogolo`. Their natural pitches stand in `DRUM_PITCH`; stay within 3 half steps. Without it nothing changes. Worth it where drums play alone: untuned, the two log drums are A and E flat |
| `s.kit(bars, kick="8...", snare=, side=, hat=, open=, ride=, bell=, crash=, hi=, lo=, floor=)` | drum kit |
| `s.fill(beat, "s s h l f k kc")` | k s h l f c kit, t b taiko and boom, T B orchestra toms, o O log drums |
| `s.timpani(beat, "A2", vel)`, `s.thunder(beat, beats, "A2", vel, to)` | stroke and roll |
| `s.roll(beat, beats, (30, 90))` | snare roll |
| `s.hit("swell", beat, vel, 4, at_peak=True)` | cymbal swell of 4 beats that ends on the beat, also `surge`, `quake` |
| `s.shout("hey", beat, vel)` | crowd: hey ho oi go ugh argh |
| `s.slide("slideup", beat, beats)` | slide whistle stretched to that length, also `slidedown` |

## Players

Range as the audit measured it. In tune there, except the piano above F#7 (sharp). The test cannot judge the tubular bells, their pitch comes from the strike tone.

| Player | Range | Good for |
|---|---|---|
| Violins I, Violins II | F3 to E6 | melody an octave above the brass, tremolo, spiccato drive. I has a solo violin on top when it leads |
| Violas, Celli | Bb2 to E6, Bb1 to G5 | the gallop, inner voices; celli sing around A3 |
| Basses | E1 to C#4 | floor of the orchestra, double them with Tuba or Bass guitar |
| Solo violin | F3 to B6 | fiddle tunes, lonely melody, `*` is a snapping pizzicato |
| Harp, Piano | D1 to G7, G0 to D8 | glitter, glissando, hard low octaves on the piano |
| Flute, Piccolo | Bb3 to D7, F5 to A7 | birds, runs; piccolo only above the tutti |
| Oboe, English horn, Clarinet | Ab3 to G6, D3 to C#6, C3 to G6 | tender lines, spooky lines, cheeky lines |
| Bass clarinet, Bassoon, Contrabassoon | B1 to C6, F2 to D5, Ab0 to Eb5 | sneaking, clowns, monsters |
| Horns | Bb1 to G5, best D3 to D5 | four players, the hero voice, also warm pads |
| Trumpets | Eb3 to D6 | three players, the best lead in a tutti. `+` muted |
| Trombones, Tuba | Ab1 to G4, Ab1 to E4 | slams, low riffs, oompah |
| Sopranos, Altos, Tenors, Bass voices | Bb3 to Ab5, Ab3 to F#5, Bb2 to Ab4, Ab2 to F#4 | use `s.choir` |
| Organ, Quiet organ | Bb0 to D6 | power, crypt |
| Celesta, Hand chimes, Tubular bells | Bb3 to A7, Bb3 to D7, Bb3 to F#5 | stars, magic, victory |
| Glockenspiel, Xylophone, Marimba, Vibraphone, Balafon | F5 to D8, F4 to D8, Eb2 to D7, Eb3 to F#6, Eb3 to G6 | sparkle, bones, jungle, night, wood |
| Tin whistle, Recorder, Ocarina | Bb4 to D7, Eb4 to F#6, A5 to D7 (short only) | shanty, folk, bird calls |
| Accordion, Harmonica | Bb3 to Ab6, Bb3 to D7 | sea, street, farm |
| Banjo, Mandolin, Nylon guitar, Steel guitar, Electric guitar | Bb2 to F#6, F3 to B6, F1 to D6, D2 to D6, Bb1 to Eb6 | farm, shanty, campfire, drive |
| Upright bass, Bass guitar | Bb0 to D4, G0 to D4 | sneaking and swing; drive under the kit |
| Kazoo | around C3, C2 to C4 | jokes, it is one recording |

Strokes for `hit` and `beatbox`:

- Huge: `taiko taikostick boom tenor surdo djun framebig framesmall tomtomhi tomtomlo tomstickhi tomsticklo quake`, `bdrum obass bassdrum`
- Orchestra: `snare sroll crash choke clashbig gong tamtam swell surge sizzle tri trimute tamb sleigh sleighshake belltree windchimes castanets wood claves whip`
- Metal: `anvil anvildeep ratchet ratchetcrank boiler`
- Jungle: `logdrum logdrumhi conga congamute quinto quintomute tumba tumbamute bongohi bongolo bongomute djembe darbukadum darbukatek darbukaslap cabasa bigshaker guiro guirohit agogohi agogolo shakdn shakup`
- Kit: `kick kitsnare kitside brush stir hat hatopen chik ride ridebell kitcrash kitswell stack kitchoke tomhi tomlo tomfl cowbell`
- Body and crowd: `clap clapcrowd stomp halfstomp fingersnap chest slapstick heycrowd cheer`
- Jokes: `clownhorn honk motorhorn squeaker boing springcoil springhit slidewhistle flexatone vibraslap washboard whistleball gull trainwhistle`

## What the checks say

- Semitone rubs and notes outside the chord: fix every one you didn't mean. A melody note that passes over a held neighbour for a quarter of a second is fine.
- Parts table: loudness of each part and the balance of the octaves. Quiet parts around -28 to -24, a tutti around -17. Four parts in a row at the same number means the song has no shape. "Away from the goal" is a warning for full orchestra; a celesta alone may be far away.
- Lead over the band: median at least +3 dB. Weak notes: move the band out of that octave, thin it, or give the lead a brighter partner. `MIX = {"lead": 2}` is the last resort.
- Attacks: about nine of ten lead notes and every beat you hand to the level as a hit need a clear attack within 12 ms. The number for 70 ms beside the beat shows what chance would give. `songs_d_check.py <module> attacks` tests every player alone.
- Length, lag 0 and true peak under -1.5 dBTP must hold. "Stems at the ceiling": turn that player down in `LEVELS`.
- Look at the picture: a wall without gaps is tiring, a dark hole where you wanted a big moment is a bug.

`MIX` keys: `target` loudness (-19.8, leave it, all songs match), `lead`, `low`, `mud`, `air` in dB, `duck` how far the band makes room for the lead, `rates` for Opus. The encoder lowers the rates by itself until band plus lead are under 1.2 MB.

## Making it sound like people

- Double. A melody on one instrument is a solo, a melody on two families an octave apart is an orchestra.
- Give every bar one thing that moves while the rest holds.
- Take players away before a big entry: one bar of near silence makes the next one twice as big.
- Bass and kick together, nothing else under 100 Hz. Trombones below C3 only one or two notes.
- Swells into the first beat: cymbal `swell`, `thunder`, a `runup`, a `rip`. Then the crash with `boom`, crew taikos and choir.
- Same figure for four bars at most, then change the register, the players or the drums.

## Where the sounds come from

`songs_d_fetch.py` downloads (775 MB in `sound-libraries/_downloads/wob-park-r3`, sources and licences in its `SOURCES.json`), `songs_d_samples.py` measures every recording, `songs_d_hall.py` prepares the hall, `songs_d_audit.py` plays every player through its range and measures pitch and level (`holds` and `drums` test long notes and strokes). `songs_d_credits.py` without a song proves that every sample has a source.
