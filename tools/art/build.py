"""Draw every room and character, and write them to assets/.

Run from anywhere:  python3 tools/art/build.py   (needs Pillow)
"""

import json
import random
from pathlib import Path

from PIL import Image

import kit
from rooms import ROOMS

ASSETS = Path(__file__).resolve().parents[2] / "assets"

# hair, skin, coat, trousers, tie, long hair
NAMED = {
    "player": ("brown", 0, "mustard", "navy", "g2", False),
    "ceo": ("grey", 0, "green", "brown", "le1", False),
    "receptionist": ("brown", 1, "green", "navy", "br1", True),
    "cfo": ("blond", 0, "navy", "brown", "le1", False),
    "coo": ("dark", 2, "mustard", "navy", "g1", False),
    "cao": ("red", 0, "russet", "brown", "br1", True),
}


def hire(count):
    """That many staff, no two alike."""
    hair_for = {
        0: ["brown", "blond", "red", "grey", "dark"],
        1: ["dark", "brown", "grey"],
        2: ["dark", "grey"],
    }
    looks = [
        (hair, skin, coat, trousers, tie, long)
        for skin, hairs in hair_for.items()
        for hair in hairs
        for coat, trousers, tie in (
            ("green", "navy", "br1"),
            ("navy", "brown", "le1"),
            ("russet", "navy", "br1"),
            ("brown", "navy", "g2"),
        )
        for long in (False, True)
    ]
    random.Random(7).shuffle(looks)
    return looks[:count]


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


def seat_everyone(rooms):
    """Give each desk an owner's number, or None if it is spare. Returns the people."""
    people = list(NAMED.values())
    seats = [s for room in rooms.values() for s in room["seats"]]
    people += hire(sum(s["who"] == "staff" for s in seats))
    next_hire = len(NAMED)
    for s in seats:
        who = s.pop("who")
        if who == "staff":
            s["person"], next_hire = next_hire, next_hire + 1
        else:
            s["person"] = None if who == "spare" else list(NAMED).index(who)
            s["role"] = who
    return people


def main():
    ASSETS.mkdir(exist_ok=True)
    rooms = {}
    for name, (title, draw) in ROOMS.items():
        room = draw()
        kit.canvas.save(ASSETS / f"{name}.png")
        pack(room["fronts"]).save(ASSETS / f"{name}-front.png")
        rooms[name] = {"title": title, **room}
    people = seat_everyone(rooms)
    kit.walk_sheet(people).save(ASSETS / "people.png")
    kit.head_sheet(people).save(ASSETS / "heads.png")
    kit.seat_sheet(people).save(ASSETS / "seated.png")
    kit.carry_sheet(people).save(ASSETS / "carry.png")
    data = {
        "cell": kit.CELL,
        "headCell": kit.HEAD_CELL,
        "seatCell": kit.SEAT_CELL,
        "seatColumns": kit.SEAT_COLUMNS,
        "gestureFrames": kit.GESTURES,
        "carryCell": kit.CARRY_CELL,
        "people": len(people),
        "rooms": rooms,
    }
    (ASSETS / "data.js").write_text(
        "// Written by tools/art/build.py. Do not edit by hand.\n"
        f"globalThis.BIZSIM = {json.dumps(data, ensure_ascii=False)};\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
