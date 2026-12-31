"""Draw every room and character, and write them to assets/.

Run from anywhere:  python3 tools/art/build.py   (needs Pillow)
"""

import base64
import io
import json
from pathlib import Path

from PIL import Image

import kit
from rooms import ROOMS

ASSETS = Path(__file__).resolve().parents[2] / "assets"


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


def data_url(image):
    """An image as text, because a page opened from disk may not read the pixels of a
    file, and src/looks.js has to recolour these."""
    raw = io.BytesIO()
    image.save(raw, "PNG")
    return "data:image/png;base64," + base64.b64encode(raw.getvalue()).decode()


def main():
    ASSETS.mkdir(exist_ok=True)
    rooms = {}
    for name, (title, draw) in ROOMS.items():
        room = draw()
        kit.canvas.save(ASSETS / f"{name}.png")
        pack(room["fronts"]).save(ASSETS / f"{name}-front.png")
        rooms[name] = {"title": title, **room}
    figures = {
        "people": kit.walk_sheet(),
        "heads": kit.head_sheet(),
        "seated": kit.seat_sheet(),
        "carry": kit.carry_sheet(),
    }
    (ASSETS / "figures.js").write_text(
        "// Written by tools/art/build.py. Do not edit by hand.\n"
        f"globalThis.FIGURES = {json.dumps({k: data_url(v) for k, v in figures.items()}, indent=0)};\n",
        encoding="utf-8",
    )
    data = {
        "cell": kit.CELL,
        "headCell": kit.HEAD_CELL,
        "headroom": kit.HEADROOM,
        "seatCell": kit.SEAT_CELL,
        "seatColumns": kit.SEAT_COLUMNS,
        "gestureFrames": kit.GESTURES,
        "carryCell": kit.CARRY_CELL,
        "rooms": rooms,
    }
    (ASSETS / "data.js").write_text(
        "// Written by tools/art/build.py. Do not edit by hand.\n"
        f"globalThis.BIZSIM = {json.dumps(data, ensure_ascii=False)};\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
