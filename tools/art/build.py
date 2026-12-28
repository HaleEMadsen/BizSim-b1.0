"""Draw every room and character, and write them to assets/.

Run from anywhere:  python3 tools/art/build.py   (needs Pillow)
"""

import json
from pathlib import Path

from PIL import Image

import kit
from rooms import ROOMS

ASSETS = Path(__file__).resolve().parents[2] / "assets"

# hair, skin, jacket, trousers, tie. The first row is the player.
JACKETS = dict(
    mustard=("br1", "br0"), green=("g1", "g0"), navy=("navy2", "navy"), russet=("le1", "le0")
)
NAVY, BROWN = ("navy", "navy2"), ("wal1", "wal2")
PEOPLE = [
    ("brown", 0, JACKETS["mustard"], NAVY, "g2"),
    ("dark", 1, JACKETS["green"], BROWN, "br1"),
    ("blond", 0, JACKETS["navy"], BROWN, "le1"),
    ("red", 0, JACKETS["green"], NAVY, "g2"),
    ("grey", 0, JACKETS["russet"], BROWN, "g2"),
    ("dark", 2, JACKETS["navy"], BROWN, "br1"),
    ("brown", 1, JACKETS["russet"], NAVY, "br1"),
]


def pack(fronts):
    """Stack the walk-behind cutouts into one image and note where each landed."""
    sheet = Image.new(
        "RGBA", (max(f["art"].width for f in fronts), sum(f["art"].height for f in fronts))
    )
    y = 0
    for f in fronts:
        art = f.pop("art")
        sheet.paste(art, (0, y))
        f.update(w=art.width, h=art.height, sy=y)
        y += art.height
    return sheet


def main():
    ASSETS.mkdir(exist_ok=True)
    data = {}
    for name, (title, draw) in ROOMS.items():
        room = draw()
        kit.canvas.save(ASSETS / f"{name}.png")
        pack(room["fronts"]).save(ASSETS / f"{name}-front.png")
        data[name] = {"title": title, **room}
    kit.walk_sheet(PEOPLE).save(ASSETS / "people.png")
    out = json.dumps({"cell": kit.CELL, "people": len(PEOPLE), "rooms": data}, ensure_ascii=False)
    (ASSETS / "data.js").write_text(
        "// Written by tools/art/build.py. Do not edit by hand.\n" f"globalThis.BIZSIM = {out};\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
