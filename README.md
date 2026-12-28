# BizSim-b1.0

Immersive RPG-style business simulator to learn business skills and strategic thinking in context.

So far: a walkable office. You are the CEO's apprentice, and you can explore the
lobby, executive office, conference room, break room and three departments.

## Play it

1. On this page, click the green **Code** button, then **Download ZIP**.
2. Unzip the download.
3. Double-click `index.html`. It opens in your browser; there is nothing to install.

Walk with **WASD** or the **arrow keys** (hold two for diagonals), hold **Shift** to
hurry, or click where you want to go. Walk into a doorway to change rooms. When a
small key floats over something (a seat, a chart, the coffee machine), press **Enter**.

## What's where

| Path | What it is |
| --- | --- |
| `index.html`, `src/style.css` | The page around the game |
| `src/game.js` | Drawing, controls, changing rooms, using furniture |
| `src/staff.js` | What colleagues do: work, get up, take breaks, chat |
| `src/furniture.js` | What you can use and what it says: edit this to change the words |
| `src/world.js` | Obstacles, doorways, walking and route-finding |
| `assets/` | The room and character art, made by the scripts below |
| `tools/art/rooms.py` | The layout of each room: edit this to move furniture |
| `tools/art/kit.py` | The palette, furniture and characters the rooms are drawn from |
| `tests/` | Checks that doorways work, nothing blocks the way and everyone has a desk |

After changing the art, redraw it with `python3 tools/art/build.py` (needs Python and
[Pillow](https://pypi.org/project/pillow/)). Run the checks with `node --test`.
