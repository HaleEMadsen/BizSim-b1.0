# BizSim-b1.0

Immersive RPG-style business simulator to learn business skills and strategic thinking in context.

So far: a walkable office. You are the CEO's apprentice, and you can explore the
lobby, executive office, conference room, break room and four departments. One of them
has a server room, and hides a storage closet. Every new game hires a different 46 colleagues, with characters,
politics, allies and enemies of their own. [How they work](docs/people.md) (spoilers).

## Play it

1. On this page, click the green **Code** button, then **Download ZIP**.
2. Unzip the download.
3. Double-click `index.html`. It opens in your browser; there is nothing to install.

Walk with **WASD** or the **arrow keys** (hold two for diagonals), hold **Shift** to
hurry, or click where you want to go. Walk into a doorway to change rooms. When a
small key floats over something (a seat, a chart, the coffee machine), press **Enter**.
Press **G** to greet whoever is nearest, and **E** to say "excuse me": an apology after
a bump, or a way to get somebody's attention. Press **C** to talk to them: type in the
bubble, **Enter** to say it, **Esc** to leave. Real conversation needs the version on
claude.ai; a downloaded copy only makes small talk. Run or hang about, and people notice.
The note in the top right corner, or **M**, turns the sound off and on.

## What's where

| Path | What it is |
| --- | --- |
| `index.html`, `src/style.css` | The page around the game |
| `src/game.js` | Drawing, controls, changing rooms, using furniture |
| `src/people.js` | Who works here: the org chart, traits and politics, rolled for each game |
| `src/relations.js` | Allies, enemies, gossip and who knows what about whom |
| `src/looks.js` | What each of them looks like |
| `src/staff.js` | What colleagues do: work, get up, take breaks, chat, meet, react to rank |
| `src/manners.js` | How they take to you: greetings, and patience with loiterers |
| `src/repute.js` | What people think and hear about you |
| `src/talk.js` | Conversations: what Claude is told about a character, and what comes of the answer |
| `src/title.js` | The title screen and the choices that start a game |
| `src/chat.js` | The bubble you talk in |
| `src/remarks.js` | Several hundred things they say about it, by temperament |
| `src/printing.js` | The office printers: queues, jams and rushes |
| `src/desks.js` | Papers, cups and clutter on each desk, which build up according to the job |
| `src/scenery.js` | The fire, the lobby clock, the sky outside and the printers |
| `src/sound.js` | The music, room noise and effects, all generated; no audio files |
| `src/company.js` | The company's figures. Game events should change them here, and every board follows |
| `src/boards.js` | The pages you can read on boards, cabinets and shelves |
| `src/orgchart.js` | The org chart in the lobby |
| `src/orgplan.js` | How the org chart changes with headcount, from 30 people to 200. For the rounds to use, never shown to the player |
| `src/furniture.js` | Seats, appliances and curiosities, and what they say |
| `src/world.js` | Obstacles, doorways, walking and route-finding |
| `assets/` | The room and character art, made by the scripts below |
| `tools/art/rooms.py` | The layout of each room: edit this to move furniture |
| `tools/art/kit.py` | The palette, furniture and characters the rooms are drawn from |
| `tests/` | Checks that doorways work, nothing blocks the way and everyone has a desk |

After changing the art, redraw it with `python3 tools/art/build.py` (needs Python and
[Pillow](https://pypi.org/project/pillow/)). Run the checks with `node --test`.
