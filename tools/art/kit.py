"""Pixel-art drawing kit for BizSim: palette, furniture, walls and people.

Everything draws onto one module-level canvas, opened with begin(). Colours are
palette names, and all sizes are native pixels (the game scales them up).
"""

import random
from math import sin

from PIL import Image, ImageDraw

WALL = 16  # thickness of the side and bottom walls
KEY = (255, 0, 255)  # stands for "transparent" while a prop is drawn on its own

canvas = None
pen = None
W = H = 0
room = None


PAL = dict(
    ink="2e1d17",
    wal0="452a1f",
    wal1="5e3a28",
    wal2="7a4d33",
    wal3="966343",
    oak0="a8744a",
    oak1="bd8857",
    oak2="c89562",
    oak3="d6a873",
    cr0="cdb78e",
    cr1="e6d6b0",
    cr2="f3e9cd",
    g0="26392c",
    g1="38543c",
    g2="4f7150",
    g3="74946a",
    g4="9db587",
    br0="8c6424",
    br1="c79a3e",
    br2="eccf7c",
    le0="5b2b20",
    le1="84412c",
    le2="a85c3c",
    tc0="8f4a30",
    tc1="b9683f",
    tc2="d58a5c",
    st0="6d5d52",
    st1="8e7c6c",
    st2="ab9a86",
    fire1="d9662b",
    fire2="f3b445",
    sk0="c98d66",
    sk1="edbf94",
    navy="2f4050",
    navy2="456075",
    sky="a9c3c0",
    hair="8d8478",
    hair2="b8b0a0",
)
PAL = {k: tuple(bytes.fromhex(v)) for k, v in PAL.items()}


SHADE = {
    "oak0": "wal3",
    "oak1": "oak0",
    "oak2": "oak0",
    "oak3": "oak1",
    "g1": "g0",
    "g2": "g1",
    "g3": "g2",
    "cr1": "cr0",
    "br1": "br0",
    "cr0": "oak0",
    "wal1": "wal0",
    "le1": "le0",
    "le2": "le1",
    "tc0": "le1",
    "st1": "st0",
    "st2": "st1",
}
SHADE = {PAL[a]: PAL[b] for a, b in SHADE.items()}


def begin(w, h):
    """Open a blank canvas and start collecting a room's collision data."""
    global canvas, pen, W, H, room
    random.seed(4)  # keeps the wood grain the same on every build
    W, H = w, h
    canvas = Image.new("RGB", (w, h), PAL["wal0"])
    pen = ImageDraw.Draw(canvas)
    room = {"w": w, "h": h, "solids": [], "exits": [], "fronts": [], "uses": [], "seats": []}


def cutout(w, h, draw):
    """Run `draw` on an empty canvas and return just what it painted, with transparency."""
    global canvas, pen
    kept = canvas, pen
    canvas = Image.new("RGB", (w, h), KEY)
    pen = ImageDraw.Draw(canvas)
    draw()
    art = canvas.convert("RGBA")
    art.putdata([(0, 0, 0, 0) if p[:3] == KEY else p for p in art.getdata()])
    canvas, pen = kept
    return art


def place(draw, base, *solids):
    """Draw a prop the player can walk behind, and return its number.

    `base` is the y where the prop meets the floor: anyone standing above it is
    hidden behind the prop. `solids` are the (x, y, w, h) areas that block walking.
    """
    draw()
    art = cutout(W, H, draw)
    box_ = art.getbbox()
    room["fronts"].append({"base": base, "x": box_[0], "y": box_[1], "art": art.crop(box_)})
    room["solids"] += [list(s) for s in solids]
    return len(room["fronts"]) - 1


def use(kind, area, front=None, at=None, sit=None, focus=None, info=None):
    """Something people use. `at` is where to stand. The player can use it too if it has
    words in src/furniture.js, or if `info` names a page in src/boards.js.

    `sit` is (pose, x, y, z): how to draw someone sitting there, and their depth.
    """
    x, y, w, h = area
    room["uses"].append(
        {"kind": kind, "area": list(area), "at": at or [x + w // 2, y + h + 7]}
        | ({"front": front} if front is not None else {})
        | ({"sit": sit} if sit else {})
        | ({"focus": focus} if focus else {})
        | ({"info": info} if info else {})
    )


def nook(kind, front, top, spots=()):
    """Where the department holds its small meetings: at the seats of this `kind`, or
    standing at `spots`. Papers lie on `top`, the table numbered `front`."""
    room["nook"] = {"kind": kind, "front": front, "top": top, "spots": spots}


def seat(who, pose, x, y, z, stand, aisle, visit, area, behind=None, rise=None, team=None, rank=1):
    """A desk chair with an owner: "staff", "spare" or a name from build.py.

    The owner gets up from `stand` to `aisle`, or to `rise` if they only stand for a
    moment; a visitor talks to them from `visit`, where they can be seen. `behind` is
    for looking over a shoulder.
    """
    room["seats"].append(
        dict(role=who, pose=pose, x=x, y=y, z=z, stand=stand, aisle=aisle, visit=visit, area=area)
        | dict(team=team, rank=rank, rise=rise, behind=behind)
    )


def rect(x, y, w, h, c):
    """Filled rectangle."""
    if w > 0 and h > 0:
        pen.rectangle([x, y, x + w - 1, y + h - 1], fill=PAL[c])


def dot(x, y, c):
    canvas.putpixel((x, y), PAL[c])


def box(x, y, w, h, f, o="ink"):
    """Outlined rectangle with its corner pixels knocked off."""
    rect(x + 1, y, w - 2, h, o)
    rect(x, y + 1, w, h - 2, o)
    rect(x + 1, y + 1, w - 2, h - 2, f)


def shadow(x, y, w, h):
    """Darken the floor under a prop, one palette step."""
    for j in range(y, y + h):
        for i in range(x, x + w):
            if (j in (y, y + h - 1)) and (i in (x, x + w - 1)):
                continue
            c = canvas.getpixel((i, j))
            canvas.putpixel((i, j), SHADE.get(c, c))


def sprite(x, y, s, key):
    """Draw ASCII art; characters missing from `key` are transparent."""
    for j, row in enumerate(s.strip("\n").split("\n")):
        for i, c in enumerate(row):
            if c in key:
                dot(x + i, y + j, key[c])


def stones(x, y, w, h):
    """Staggered stonework."""
    for r in range(0, h, 6):
        i = -(r // 6 % 2) * 5
        while i < w:
            a = max(i, 0)
            b = min(i + 9, w)
            hh = min(5, h - r)
            if b > a:
                rect(x + a, y + r, b - a, hh, "st2" if (i + r) % 4 == 0 else "st1")
                rect(x + b, y + r, 1, hh, "st0") if b < w else 0
            i += 10
        if r + 5 < h:
            rect(x, y + r + 5, w, 1, "st0")


def leather(x, y, w, h):
    """Leather panel with a lit top edge."""
    box(x, y, w, h, "le1")
    rect(x + 2, y + 1, w - 4, 2, "le2")
    rect(x + 1, y + 3, 1, h - 5, "le2")


def desk(x, y, w, top, front, a, b, c, e):
    """Desk or table seen from above: a top surface and a front face."""
    shadow(x + 1, y + top + front - 1, w + 2, 4)
    box(x, y, w, top + front, b)
    rect(x + 1, y + 1, w - 2, top - 1, a)
    rect(x + 2, y + 2, w - 4, top - 4, a)
    rect(x + 1, y + 1, w - 2, 1, c)
    rect(x + 1, y + top - 1, w - 2, 1, c)
    rect(x + 1, y + top, w - 2, 1, e)


def lamp(x, y):
    """Brass banker's lamp."""
    rect(x + 3, y + 5, 2, 6, "br1")
    rect(x + 4, y + 5, 1, 6, "br0")
    box(x, y + 10, 8, 3, "br1")
    rect(x + 1, y + 10, 6, 1, "br2")
    box(x - 2, y, 12, 6, "g2")
    rect(x, y + 1, 7, 1, "g4")
    rect(x - 1, y + 4, 10, 1, "br2")


def chair_front(x, y):
    """Chair facing the viewer."""
    leather(x, y, 20, 24)
    rect(x + 4, y + 4, 1, 1, "br1")
    rect(x + 15, y + 4, 1, 1, "br1")
    box(x + 1, y + 15, 18, 8, "le1")
    rect(x + 2, y + 16, 16, 2, "le2")


def chair_back(x, y):
    """Chair seen from behind."""
    shadow(x + 1, y + 20, 21, 4)
    rect(x + 3, y + 18, 2, 5, "ink")
    rect(x + 15, y + 18, 2, 5, "ink")
    box(x, y, 20, 20, "le1")
    rect(x + 2, y + 1, 16, 2, "le2")
    rect(x + 1, y + 16, 18, 3, "le0")
    for a in range(x + 3, x + 18, 4):
        rect(a, y + 15, 1, 1, "br1")


def globe(cx, y):
    """Standing globe."""
    shadow(cx - 7, y + 24, 18, 4)
    rect(cx - 1, y + 18, 3, 7, "wal2")
    box(cx - 7, y + 23, 15, 4, "wal2")
    rect(cx - 6, y + 24, 13, 1, "wal3")
    pen.ellipse([cx - 10, y - 1, cx + 10, y + 19], fill=PAL["ink"])
    pen.ellipse([cx - 9, y, cx + 9, y + 18], fill=PAL["br1"])
    pen.ellipse([cx - 7, y + 2, cx + 7, y + 16], fill=PAL["navy2"])
    for a, b, w, h in ((-5, 5, 5, 3), (-4, 8, 3, 4), (1, 4, 4, 3), (2, 7, 4, 5), (-1, 13, 3, 2)):
        rect(cx + a, y + b, w, h, "g4")
    rect(cx - 10, y + 9, 21, 2, "wal3")
    rect(cx - 10, y + 11, 21, 1, "ink")


def pot(cx, y, w, h):
    """Terracotta pot."""
    x = cx - w // 2
    shadow(x - 1, y + h - 3, w + 5, 5)
    box(x + 1, y + 3, w - 2, h - 3, "tc1")
    rect(x + 2, y + 5, 2, h - 7, "tc2")
    rect(x + w - 5, y + 5, 3, h - 6, "tc0")
    box(x - 1, y, w + 2, 5, "tc1")
    rect(x, y + 1, w, 1, "tc2")
    rect(x + 1, y + 2, w - 2, 1, "wal0")


def snake(cx, T):
    """Potted snake plant."""
    pot(cx, T + 65, 16, 14)
    for dx, t, l in (
        (-5, T + 54, -3),
        (5, T + 55, 3),
        (-2, T + 49, -1),
        (2, T + 51, 1),
        (0, T + 57, 0),
    ):
        pts = []
        for y in range(t, T + 67):
            f = (T + 67 - y) / (T + 67 - t)
            w = 1 if y < t + 2 else 2 if y < t + 4 else 4
            pts.append((cx + dx + round(l * f * f * 1.6) - w // 2, y, w))
        rect(pts[0][0], t - 1, 1, 1, "g0")
        for x, y, w in pts:
            rect(x - 1, y, w + 2, 1, "g0")
        for x, y, w in pts:
            rect(x, y, w, 1, "g3")
            rect(x, y, 1, 1, "g4")
            if w == 4:
                rect(x + 3, y, 1, 1, "g2")
                if (y + dx) % 5 == 0:
                    rect(x + 1, y, 2, 1, "g2")


def ficus(cx, T):
    """Potted ficus tree."""
    pot(cx, T + 203, 18, 15)
    rect(cx - 2, T + 190, 4, 15, "ink")
    rect(cx - 1, T + 190, 2, 15, "wal3")
    bl = [
        (0, T + 174, 9),
        (-7, T + 181, 7),
        (7, T + 181, 7),
        (-3, T + 186, 6),
        (5, T + 186, 6),
        (0, T + 180, 10),
    ]
    for a, b, r in bl:
        pen.ellipse([cx + a - r - 1, b - r - 1, cx + a + r + 1, b + r + 1], fill=PAL["g0"])
    for a, b, r in bl:
        pen.ellipse([cx + a - r, b - r, cx + a + r, b + r], fill=PAL["g1"])
    for r, y in enumerate(range(T + 166, T + 192, 5)):
        for x in range(cx - 15 + (r % 2) * 3, cx + 15, 6):
            if all(
                canvas.getpixel((x + i, y + j)) == PAL["g1"]
                for i, j in ((0, 3), (3, 0), (3, 3), (0, 0))
            ):
                q = (x - cx) + (y - T - 179) * 1.3
                a, b = ("g4", "g3") if q < -9 else ("g3", "g2") if q < 8 else ("g2", "g2")
                rect(x + 1, y, 3, 1, a)
                rect(x, y + 1, 4, 1, a)
                rect(x, y + 2, 3, 1, b)
                rect(x, y + 3, 1, 1, b)


def shelf(x, y, k0=0):
    """Bookcase against a back wall."""
    shadow(x + 1, y + 48, 40, 3)
    box(x, y, 38, 49, "wal1")
    rect(x + 1, y + 1, 36, 5, "wal3")
    rect(x + 1, y + 5, 36, 1, "wal0")
    cols = ["le1", "g1", "br0", "g2", "le0", "cr0", "navy", "le1", "g1", "tc0"]
    for s in range(3):
        yy = y + 8 + s * 13
        rect(x + 3, yy, 32, 11, "ink")
        i = x + 4
        k = s * 3 + k0
        while i < x + 33:
            w = [3, 2, 3, 4, 2, 3][k % 6]
            h = [8, 9, 7, 9, 8][k % 5]
            if (s, k % 7) in ((1, 5), (2, 1)):
                i += 4
                k += 1
                continue
            w = min(w, x + 34 - i)
            rect(i, yy + 11 - h, w, h, cols[(k * 3 + s) % 10])
            if w >= 3:
                rect(i, yy + 13 - h, w, 1, "br1")
            i += w
            k += 1
        rect(x + 3, yy + 11, 32, 1, "wal3")


def fireplace(cx, y):
    """Stone fireplace."""
    x = cx - 21
    shadow(x - 1, y + 65, 44, 3)
    rect(x + 4, y + 8, 34, 20, "ink")
    stones(x + 5, y + 8, 32, 19)
    box(x + 1, y + 32, 40, 33, "st1")
    stones(x + 2, y + 32, 38, 30)
    box(x - 2, y + 26, 46, 7, "wal2")
    rect(x - 1, y + 27, 44, 2, "wal3")
    box(x + 9, y + 38, 24, 25, "ink")
    rect(x + 12, y + 57, 18, 3, "wal1")
    rect(x + 13, y + 57, 16, 1, "wal3")
    sprite(
        x + 14,
        y + 42,
        """
......o.......
......oo......
...o..ooo.....
...oo.oyo..o..
..ooo.oyoo.o..
..oyoooyyo.oo.
.ooyoooyyoooo.
.oyyooyyyyoyo.
.oyyyoyyyyoyo.
.ooyyyyyyyyyo.
..oyyyyyyyyo..
..ooyyccyyoo..
...ooyccyoo...
....oooooo....
""",
        dict(o="fire1", y="fire2", c="cr2"),
    )

    box(x - 2, y + 62, 46, 5, "st2")
    rect(x - 1, y + 65, 44, 1, "st0")


def cabinet(x, y):
    """Two-drawer filing cabinet."""
    shadow(x + 1, y + 34, 26, 4)
    box(x, y, 26, 36, "oak0")
    rect(x + 1, y + 1, 24, 8, "oak1")
    rect(x + 1, y + 1, 24, 1, "oak3")
    rect(x + 1, y + 9, 24, 1, "wal1")
    for b in (11, 23):
        box(x + 3, y + b, 20, 11, "oak1", "wal1")
        rect(x + 11, y + b + 4, 4, 2, "br2")
        rect(x + 11, y + b + 6, 4, 1, "br0")


def laptop(x, y):
    """Laptop seen from behind its lid."""
    box(x, y, 16, 10, "st1")
    rect(x + 1, y + 1, 14, 1, "st2")
    rect(x + 7, y + 4, 2, 2, "cr2")
    rect(x - 1, y + 10, 18, 2, "ink")
    rect(x, y + 10, 16, 1, "st2")


def paper(x, y):
    """Sheet of paper."""
    rect(x, y, 8, 7, "cr2")
    rect(x, y + 6, 8, 1, "cr0")
    rect(x + 2, y + 2, 4, 1, "cr0")


def crate(x, y, w=26, h=22):
    """Shipping crate."""
    shadow(x + 1, y + h - 2, w, 4)
    box(x, y, w, h, "oak1")
    rect(x + 1, y + 1, w - 2, 6, "oak3")
    rect(x + 1, y + 7, w - 2, 1, "oak0")
    rect(x + w // 2 - 2, y + 1, 4, h - 2, "cr0")
    rect(x + 1, y + h - 6, w - 2, 1, "oak0")


def stool(cx, y):
    """Low stool."""
    shadow(cx - 7, y + 12, 17, 3)
    rect(cx - 5, y + 5, 2, 9, "ink")
    rect(cx + 4, y + 5, 2, 9, "ink")
    box(cx - 8, y, 17, 8, "le1")
    rect(cx - 6, y + 1, 13, 2, "le2")


def table(cx, y):
    """Round table with flowers, a plate of biscuits and a stool at each side."""
    shadow(cx - 12, y + 33, 30, 4)
    rect(cx - 3, y + 20, 7, 15, "ink")
    rect(cx - 2, y + 20, 5, 14, "wal2")
    box(cx - 11, y + 32, 23, 4, "wal2")
    pen.ellipse([cx - 27, y, cx + 27, y + 28], fill=PAL["ink"])
    pen.ellipse([cx - 26, y + 1, cx + 26, y + 27], fill=PAL["oak0"])
    pen.ellipse([cx - 26, y, cx + 26, y + 24], fill=PAL["oak1"])
    for dx, dy, length in ((-20, 14, 9), (-8, 20, 14), (2, 5, 12)):
        rect(cx + dx, y + dy, length, 1, "oak0")
    # Everything sits to one side of the middle, or the table grows a face.
    box(cx - 17, y + 4, 5, 7, "sky")
    for dx, dy, colour in ((-19, 0, "tc2"), (-15, -2, "br2"), (-12, 1, "tc2")):
        rect(cx + dx, y + dy + 1, 1, 4, "g1")
        rect(cx + dx - 1, y + dy - 1, 3, 3, colour)
    pen.ellipse([cx + 2, y + 12, cx + 15, y + 20], fill=PAL["ink"])
    pen.ellipse([cx + 3, y + 12, cx + 14, y + 19], fill=PAL["cr2"])
    for dx, dy in ((5, 15), (8, 14), (9, 16)):
        rect(cx + dx, y + dy, 3, 2, "oak0")
    stool(cx - 34, y + 14)
    stool(cx + 34, y + 14)


def ellipse(x0, y0, x1, y1, c):
    pen.ellipse([x0, y0, x1, y1], fill=PAL[c])


def polygon(points, c):
    pen.polygon(points, fill=PAL[c])


# ---- on the walls


def window(cx, y):
    """Paned window in a back wall."""
    x = cx - 17
    box(x, y + 20, 34, 25, "wal2")
    rect(x + 1, y + 21, 32, 1, "wal3")
    rect(x + 3, y + 23, 28, 19, "sky")
    for i in range(28):
        h = int(5 + 2 * sin(i / 4 + cx))
        rect(x + 3 + i, y + 42 - h, 1, h, "g3")
    rect(x + 3, y + 23, 28, 3, "cr1")
    rect(x + 16, y + 23, 2, 19, "wal2")
    rect(x + 3, y + 31, 28, 2, "wal2")
    box(x - 2, y + 43, 38, 4, "wal3")


def picture(cx, y, v=0, w=38):
    """Framed landscape; `v` varies the hills, 0 adds the barn."""
    x = cx - w // 2
    box(x, y + 20, w, 23, "br1")
    rect(x + 1, y + 21, w - 2, 1, "br2")
    rect(x + 2, y + 22, w - 4, 19, "br0")
    rect(x + 3, y + 23, w - 6, 17, "sky")
    rect(x + 3, y + 23, w - 6, 3, "cr1")
    for i in range(w - 6):
        h = int(5 + 3 * sin(i / 5 + v))
        rect(x + 3 + i, y + 35 - h, 1, h + 5, "g3")
        h = int(3 + 2 * sin(i / 7 + 3 + v))
        rect(x + 3 + i, y + 38 - h, 1, h + 2, "g2")
    rect(x + 3, y + 38, w - 6, 2, "g1")
    if v == 0:
        box(x + 22, y + 30, 8, 8, "le2", "le1")
        rect(x + 21, y + 30, 10, 2, "le0")
        rect(x + 25, y + 34, 2, 4, "cr2")
    rect(x + 8, y + 29, 5, 6, "g1")
    rect(x + 9, y + 28, 3, 8, "g1")
    rect(x + 10, y + 36, 1, 3, "wal1")


def chartboard(cx, y):
    """Whiteboard with the axes of a chart; src/boards.js draws the bars."""
    box(cx - 20, y + 20, 40, 24, "wal2")
    rect(cx - 18, y + 22, 36, 20, "cr2")
    rect(cx - 15, y + 39, 30, 1, "wal0")
    rect(cx - 15, y + 24, 1, 16, "wal0")


def kanban(cx, y):
    """Cork planning board in three columns; src/boards.js pins up the cards."""
    box(cx - 22, y + 20, 44, 24, "wal2")
    rect(cx - 20, y + 22, 40, 20, "oak3")
    for i in (1, 2):
        rect(cx - 20 + i * 13, y + 22, 1, 20, "oak0")


def certs(cx, y):
    """Three framed certificates."""
    for a in (-22, -6, 10):
        box(cx + a, y + 23, 13, 17, "br1")
        rect(cx + a + 2, y + 25, 9, 13, "cr2")
        rect(cx + a + 4, y + 28, 5, 1, "cr0")
        rect(cx + a + 4, y + 30, 5, 1, "cr0")
        rect(cx + a + 5, y + 33, 3, 3, "le1")


def safe(x, y):
    """Safe against a back wall."""
    shadow(x + 1, y + 28, 26, 4)
    box(x, y, 26, 30, "navy")
    rect(x + 1, y + 1, 24, 5, "navy2")
    box(x + 3, y + 8, 20, 18, "navy2")
    pen.ellipse([x + 8, y + 12, x + 17, y + 21], fill=PAL["br1"])
    rect(x + 12, y + 13, 2, 8, "br0")
    rect(x + 9, y + 16, 8, 2, "br0")


# ---- walls and doorways


def floor(x0, y0, w, h):
    """Oak boards."""
    x1 = x0 + w

    def F(x, y, w, h, c):
        a = max(x, x0)
        b = min(x + w, x1)
        rect(a, y, b - a, h, c)

    for r, y in enumerate(range(y0, y0 + h, 8)):
        F(x0, y, w, 8, "oak2")
        F(x0, y + 7, w, 1, "oak1")
        x = x0 + [20, 52, 4, 36][r % 4] - 64
        while x < x1:
            t = random.random()
            if t < 0.13:
                F(x + 1, y, 63, 7, "oak3")
            F(x, y, 1, 7, "oak1")
            for _ in range(2):
                F(
                    x + random.randint(6, 44),
                    y + random.randint(2, 5),
                    random.randint(5, 11),
                    1,
                    "oak1" if t >= 0.13 else "oak2",
                )
            x += 64


def backwall(x0, y, w, posts):
    """Beams, plaster, wainscot and timber posts."""
    x1 = x0 + w
    rect(x0, y, w, 8, "wal0")
    rect(x0, y + 7, w, 1, "ink")
    rect(x0, y + 8, w, 8, "wal2")
    rect(x0, y + 8, w, 1, "wal3")
    rect(x0, y + 15, w, 1, "ink")
    for _ in range(w // 11):
        a = random.randint(x0 + 2, x1 - 18)
        rect(a, y + random.randint(10, 13), random.randint(6, 16), 1, "wal1")
    rect(x0, y + 16, w, 30, "cr2")
    rect(x0, y + 16, w, 2, "cr0")
    for _ in range(w // 13):
        rect(
            random.randint(x0 + 2, x1 - 7),
            y + random.randint(20, 42),
            random.randint(2, 4),
            1,
            "cr1",
        )
    rect(x0, y + 45, w, 1, "wal0")
    rect(x0, y + 46, w, 2, "wal3")
    rect(x0, y + 48, w, 8, "g2")
    for x in range(x0, x1, 14):
        ww = min(10, x1 - x - 2)
        rect(x + 2, y + 49, ww, 5, "g1")
        rect(x + 3, y + 50, ww - 1, 4, "g2")
    rect(x0, y + 53, w, 2, "wal1")
    rect(x0, y + 53, w, 1, "wal2")
    rect(x0, y + 55, w, 1, "ink")
    for p in posts:
        x = min(max(p - 4, x0), x1 - 8)
        rect(x, y + 8, 8, 48, "ink")
        rect(x + 1, y + 8, 6, 47, "wal2")
        rect(x + 1, y + 8, 1, 47, "wal3")
        rect(x + 6, y + 8, 1, 47, "wal1")
        for yy in (20, 34, 45):
            rect(x + 3, y + yy, 1, 6, "wal1")
        rect(x + 3, y + 12, 2, 2, "ink")
    shadow(x0, y + 56, w, 4)


ICON = dict(
    cfo="""........oo.
........oo.
.....oo.oo.
.....oo.oo.
..oo.oo.oo.
..oo.oo.oo.
.oooooooooo""",
    coo="""....ooo....
..o.ooo.o..
..ooooooo..
.ooo...ooo.
.ooo...ooo.
..ooooooo..
..o.ooo.o..
....ooo....""",
    sales=""".........oo
.......oooo
.oo.ooooooo
.oo.ooooooo
.oo.ooooooo
...oo..oooo
...oo....oo""",
    hr="""..oooooo...
..o....oo..
..o.oo..o..
..o.....o..
..o.ooo.o..
..o.....o..
..ooooooo..""",
    ceo=""".o...o...o.
.o..ooo..o.
.oo.ooo.oo.
.ooooooooo.
.ooooooooo.
...........
.ooooooooo.""",
    srv=""".ooooooooo.
.oo.o.o.oo.
.ooooooooo.
...........
.ooooooooo.
.oo.o.o.oo.
.ooooooooo.""",
    conf=""".oooooo....
.oooooo....
.oooooo.oo.
.oooooo.oo.
..o...oooo.
.....ooooo.
........o..""",
    brk="""...o..o....
....o..o...
...........
.ooooooo...
.oooooooooo
.ooooooo..o
.oooooooooo
..ooooo....""",
)


def plaque(x, y, k):
    """Brass plaque with a room symbol."""
    box(x, y, 15, 13, "br1", "wal0")
    rect(x + 1, y + 1, 13, 1, "br2")
    ic = ICON[k]
    sprite(x + 2, y + (3 if ic.count(chr(10)) < 7 else 3), ic, {"o": "wal0"})


def door(cx, y, k):
    """Door in a back wall."""
    x = cx - 16
    box(x, y + 14, 32, 42, "wal1")
    rect(x + 1, y + 15, 30, 1, "wal3")
    rect(x + 1, y + 15, 2, 40, "wal2")
    rect(x + 4, y + 18, 24, 38, "ink")
    rect(x + 5, y + 19, 22, 36, "oak0")
    rect(x + 5, y + 19, 22, 1, "oak2")
    rect(x + 5, y + 19, 1, 36, "oak1")
    rect(x + 12, y + 20, 1, 35, "wal3")
    rect(x + 19, y + 20, 1, 35, "wal3")
    for yy in (21, 49):
        rect(x + 5, y + yy, 22, 3, "wal2")
        rect(x + 5, y + yy, 22, 1, "wal3")
    plaque(x + 8, y + 28, k)
    rect(x + 24, y + 43, 2, 3, "br2")
    rect(x + 24, y + 46, 2, 1, "br0")
    rect(x + 4, y + 55, 24, 3, "wal2")
    rect(x + 4, y + 57, 24, 1, "wal0")


def rug(x, y, w, h, pal="g"):
    """Fringed rug: g green, r russet, c cream."""
    shadow(x, y + 2, w + 1, h)
    for i in range(y + 1, y + h - 1, 2):
        rect(x - 2, i, 2, 1, "cr1")
        rect(x + w, i, 2, 1, "cr1")
    a, b, c, e = dict(
        g=("g0", "g1", "g2", "g1"), r=("le0", "tc0", "le1", "tc0"), c=("g0", "g1", "cr0", "oak3")
    )[pal]
    rect(x, y, w, h, a)
    rect(x + 1, y + 1, w - 2, h - 2, b)
    rect(x + 4, y + 4, w - 8, h - 8, "br1" if pal == "g" else "cr0")
    rect(x + 5, y + 5, w - 10, h - 10, c)
    for r, j in enumerate(range(y + 10, y + h - 8, 5)):
        for i in range(x + 10 + (r % 2) * 4, x + w - 10, 8):
            rect(i, j, 2, 1, e)


def shell(posts):
    """Floor and outer walls of a room."""
    floor(WALL, 56, W - 2 * WALL, H - 56 - WALL)
    room_walls(posts)


def tiled_shell(posts):
    """Like shell(), with the break room's checked tiles."""
    for j in range(56, H - WALL, 8):
        for i in range(WALL, W - WALL, 8):
            rect(i, j, 8, 8, "cr0" if (i + j) // 8 % 2 else "cr1")
    room_walls(posts)


def vented_shell(posts):
    """Like shell(), with the raised metal floor that machines stand on."""
    for j in range(56, H - WALL, 16):
        for i in range(WALL, W - WALL, 16):
            w, h = min(16, W - WALL - i), min(16, H - WALL - j)
            rect(i, j, w, h, "st1")
            rect(i, j, w - 1, h - 1, "st2")
            if (i // 16 + j // 16 * 2) % 5 == 0:  # cold air comes up through these
                for dy in range(4, h - 3, 3):
                    rect(i + 4, j + dy, w - 8, 1, "st0")
    room_walls(posts)


def room_walls(posts):
    shadow(WALL, 60, 3, H - 60 - WALL)
    backwall(WALL, 0, W - 2 * WALL, posts)
    for x in (0, W - WALL):
        rect(x, 0, WALL, H, "wal1")
        rect(x + (1 if x == 0 else 14), 1, 1, H - 2, "wal2")
        rect(WALL - 1 if x == 0 else x, 8, 1, H - 8 - WALL, "ink")
    rect(0, H - WALL, W, WALL, "wal1")
    rect(WALL - 1, H - WALL, W - 2 * WALL + 2, 1, "ink")
    rect(1, H - 3, W - 2, 1, "wal2")
    rect(0, 0, W, 1, "ink")
    room["solids"].append([0, 0, W, 56])


def block(x, y, w, h):
    """Something that can't be walked on, and that nobody can stand behind."""
    room["solids"].append([x, y, w, h])


def add_exit(to, face, zone, arrive, hit):
    """`zone` triggers the exit, `arrive` is where people enter, `hit` is clickable."""
    room["exits"].append({"to": to, "face": face, "zone": zone, "arrive": arrive, "hit": hit})


def back_door(cx, to, symbol):
    door(cx, 0, symbol)
    add_exit(to, "up", [cx - 10, 56, 20, 8], [cx, 72], [cx - 16, 14, 32, 46])


def hidden_door(cx, to, cover):
    """A gap in the back wall behind front number `cover`, which slides out of the way
    when somebody walks up to it."""
    x = cx - 14
    rect(x, 18, 28, 38, "ink")
    rect(x + 2, 20, 24, 36, "wal0")
    for y in (28, 40):  # shelves in the gloom
        rect(x + 4, y, 20, 1, "wal1")
        for dx, w in ((5, 6), (13, 9)):
            rect(x + dx, y - 5, w, 5, "wal1")
    add_exit(to, "up", [cx - 10, 56, 20, 8], [cx, 74], [cx - 19, 14, 38, 48])
    room["exits"][-1]["cover"] = cover


def south_exit(cx, to):
    """Doorway in the bottom wall, with a mat."""
    top = H - WALL
    rect(cx - 16, top, 32, WALL, "oak2")
    for j in (7, 15):
        rect(cx - 16, top + j, 32, 1, "oak1")
    rect(cx - 16, top, 32, 1, "wal1")
    rect(cx - 16, top + 1, 32, 3, "wal3")
    rect(cx - 16, top + 4, 32, 1, "wal1")
    for x in (cx - 24, cx + 15):
        box(x, top - 6, 9, WALL + 6, "wal2")
        rect(x + 1, top - 5, 7, 1, "wal3")
    box(cx - 15, top - 18, 30, 13, "g1", "g0")
    rect(cx - 13, top - 16, 26, 9, "g2")
    rect(cx - 12, top - 15, 24, 7, "g1")
    add_exit(to, "down", [cx - 16, H - 7, 32, 7], [cx, top - 6], [cx - 20, top - 18, 40, 34])


def side_exit(side, y, to, symbol=None, tile=False):
    """Doorway 32px tall in a side wall, with an optional hanging sign."""
    left = side == "left"
    x = 0 if left else W - WALL
    # The lintel: one plain beam across the top of the opening.
    rect(x, y - 16, WALL, 16, "wal2")
    rect(x, y - 16, WALL, 1, "ink")
    rect(x, y - 15, WALL, 2, "wal3")
    for grain, length in ((-10, 7), (-6, 5)):
        rect(x + 4, y + grain, length, 1, "wal1")
    rect(x, y - 3, WALL, 2, "wal1")
    rect(x, y - 1, WALL, 1, "ink")
    for j in range(0, 32, 8):
        rect(x, y + j, WALL, 8, "oak2")
        rect(x, y + j + 7, WALL, 1, "oak1")
        if tile:
            for i in (0, 8):
                rect(x + i, y + j, 8, 8, "cr0" if (i + j) // 8 % 2 else "cr1")
    rect(x, y, WALL, 3, "cr0" if tile else "oak0")
    step = x + WALL - 5 if left else x
    rect(step, y, 5, 32, "wal3")
    rect(step, y, 1, 32, "wal1")
    rect(step + 4, y, 1, 32, "wal1")
    rect(x, y + 32, WALL, 1, "ink")
    post = WALL - 8 if left else x - 2
    box(post, y - 21, 10, 6, "wal2")
    rect(post + 1, y - 20, 8, 1, "wal3")
    box(post, y + 31, 10, 8, "wal2")
    rect(post + 1, y + 32, 8, 1, "wal3")
    if symbol:
        place(lambda: hanging_sign(left, x, y, symbol), 9999)
    add_exit(
        to,
        side,
        [0 if left else W - 7, y, 7, 32],
        [28 if left else W - 28, y + 22],
        [0 if left else W - 26, y - 18, 26, 54],
    )


def hanging_sign(left, x, y, symbol):
    sx = WALL + 4 if left else x - 19
    rect(WALL - 4 if left else sx + 1, y - 37, 22, 2, "ink")
    rect(sx + 2, y - 35, 1, 3, "br0")
    rect(sx + 13, y - 35, 1, 3, "br0")
    box(sx - 1, y - 33, 18, 17, "wal2")
    plaque(sx + 1, y - 31, symbol)


def finish():
    """Close the walls around the exits and return the room."""
    gaps = {e["face"]: [] for e in room["exits"]}
    for e in room["exits"]:
        gaps[e["face"]].append(e["zone"])
    for face, x in (("left", 0), ("right", W - WALL)):
        y = 0
        for zone in sorted(gaps.get(face, []), key=lambda z: z[1]):
            room["solids"].append([x, y, WALL, zone[1] - y])
            y = zone[1] + zone[3]
        room["solids"].append([x, y, WALL, H - y])
    x = 0
    for zone in sorted(gaps.get("down", [])):
        room["solids"].append([x, H - WALL, zone[0] - x, WALL])
        x = zone[0] + zone[2]
    room["solids"].append([x, H - WALL, W - x, WALL])
    return room


# ---- people


# Everyone is drawn once, in stand-in colours that the game swaps for each person's own:
# see src/looks.js. These are the letters the character art uses for them.
STAND_INS = "aAsScCGnNrm"
for n, letter in enumerate(STAND_INS):
    PAL["as_" + letter] = (1, 254, 100 + n * 10)
FIGURE = dict(k="ink", w="cr2", l="le1") | {c: "as_" + c for c in STAND_INS}
# The desk portrait names hair and jacket differently.
FIGURE |= dict(h=FIGURE["a"], H=FIGURE["A"], g=FIGURE["c"], W="st0")


SEATED = """
....kkkkkkkk....
...khhhhhhhhk...
..khHHHHhhhhhk..
..khHHhhhhhhhk..
.khhhhhhhhhhhhk.
.khhsssssssshhk.
.khssssssssssHk.
.kSsskssssksSSk.
.kSsskssssksSsk.
..kssssssssssk..
..kSssssssssSk..
...kSSssssSSk...
..kkkwwrrwwkkk..
.kggkwwrrwwkggk.
kgGggkwrrwkggggk
kgGgggkrrkgggggk
kgGgggkrrkgggggk
kgggkggkkggkgggk
kgggkggggggkgggk
kssgkggggggkgssk
"""


SEATED_LONG = SEATED.split("\n")
SEATED_LONG = "\n".join(
    [
        (
            r
            if not 6 <= i <= 15
            else {
                6: "kkhssssssssssHkk",
                7: "khhhssssssssshhk",
                8: "khSsskssssksSShk",
                9: "khSsskssssksSshk",
                10: "khhssssssssssHhk",
                11: "khhSssssssssShhk",
                12: "khhhSSssssSShhhk",
                13: "khhkkwwggwwkkhhk",
                14: ".khgkkwwwwkkghk.",
            }.get(i, r)
        )
        for i, r in enumerate(SEATED_LONG)
    ]
)


SIDE = """
....kkkkkkk....
...kaaaaaaakk..
..kaaAAAaaaaak.
.kaaAAaaaaaaak.
.kaaaaaaaaaaaak
.kaasaaaaaaaaak
.kassssaasaaaak
.ksksssasSsaaak
.ksksssssSsaak.
.kssssssssaaak.
.kSsssssssaak..
..kSssssSSkk...
...kkkSSSkk....
...kwwkcccck...
...krwkccccck..
...krwkckCcck..
...krwkckCcck..
...kwwkckCcck..
...kkkkkskkkk..
....knnnknnk...
....knnnknnk...
....knNnknnk...
...kllkkllkk...
...kkkkkkkkk...
"""


BACK = """
....kkkkkkk....
...kaaaaaaak...
..kaaAAAaaaak..
.kaaAAaaaaaaak.
.kaaaaaaaaaaak.
.kaaaaaaaaaaak.
.kaaaaaaaaaaak.
.ksaaaaaaaaask.
.kkaaaaaaaaakk.
..kaaaaaaaaak..
..kkaaaaaaakk..
...kkaaaaakk...
...kcckkkcck...
..kcccccccccck.
..kcccccccccck.
..kckcccccckck.
..kckcccccckck.
..kckcccccckck.
..kskCCCCCCksk.
...kknnknnkk...
....knnknnk....
....knnknnk....
...kllkkkllk...
...kkkk.kkkk...
"""


FRONT = """
....kkkkkkk....
...kaaaaaaak...
..kaaAAAaaaak..
.kaaAAaaaaaaak.
.kaaaaaaaaaaak.
.kaasssssssaak.
.kasssssssssak.
.ksskssssskssk.
.kSskssssskSsk.
..ksssssssssk..
..kSsssssssSk..
...kkSSSSSkk...
...kcwwrwwck...
..kccwwrwwcck..
..kcckwrwkcck..
..kckcwrwckck..
..kckccrcckck..
..kskCCCCCksk..
...kknnknnkk...
....knnknnk....
....knnknnk....
....knnknnk....
...kllkkkllk...
...kkkk.kkkk...
"""
FRONT_LEFT = """
....kkkkkkk....
...kaaaaaaakk..
..kaaAAAaaaaak.
.kaaAAaaaaaaak.
.kaaaaaaaaaaaak
.kasssssaaaaaak
.kssssssssaaaak
.kskssssksaSaak
.kskssssksSsaak
.kssssssssssak.
.kSsssssssSaak.
..kkSSSSSSkkk..
...kwwrwcccck..
..kcwwrwccccck.
..kcwrrwkcccck.
..kckwrwckccck.
..kckwrcckccck.
..kskCCCCCksk..
...kknnknnkk...
....knnknnk....
....knnknnk....
....knnknnk....
...kllkkllk....
...kkkkkkkk....
"""
BACK_LEFT = """
....kkkkkkk....
...kaaaaaaakk..
..kaaAAAaaaaak.
.kaaAAaaaaaaak.
.kaaaaaaaaaaaak
.kaaaaaaaaaaaak
.ksaaaaaaaaaaak
.kssaaaaaaaaaak
.kssSaaaaaaaaak
..ksSaaaaaaaak.
..kkaaaaaaaaak.
...kkkaaaaakk..
...kcccckkcck..
..kcccccccccck.
..kcckccccccck.
..kcckccccckck.
..kcckccccckck.
..kskCCCCCCksk.
...kknnknnkk...
....knnknnk....
....knnknnk....
....knnknnk....
...kllkkllk....
...kkkkkkkk....
"""
CELL = (17, 24)  # one walking frame


def step_frame(rows, facing, phase):
    """Legs mid-stride: phase 0 stands, 1 and 2 lift opposite feet."""
    rows = [" " + r.replace(".", " ") + " " for r in rows]
    if phase == 0:
        return rows
    body, legs = rows[:19], rows[19:]
    a, b = [r[:8] for r in legs], [r[8:] for r in legs]
    blank = " " * 8, " " * 9
    if facing == "side":
        if phase == 1:
            a = [r[1:] + " " for r in a]
            b = [" " + r[:-1] for r in b[1:]] + [blank[1]]
        else:
            a = a[1:] + [blank[0]]
    elif phase == 1:
        a = a[2:] + [blank[0]] * 2
    else:
        b = b[2:] + [blank[1]] * 2
    return body + [p + q for p, q in zip(a, b)]


# art, how its legs move, mirrored: in the order the game's POSES list expects
POSES = [
    (FRONT, "front", False),
    (BACK, "front", False),
    (SIDE, "side", False),
    (SIDE, "side", True),
    (FRONT_LEFT, "front", False),
    (FRONT_LEFT, "front", True),
    (BACK_LEFT, "front", False),
    (BACK_LEFT, "front", True),
]


LONG_HAIR = {  # rows that change when hair reaches the shoulders
    id(FRONT): {
        9: ".kaasssssssaak.",
        10: ".kaaSsssssSaak.",
        11: ".kaakSSSSSkaak.",
        12: ".kaakwwrwwkaak.",
        13: "..kakwwrwwkak..",
    },
    id(BACK): {
        10: "..kaaaaaaaaak..",
        11: "..kaaaaaaaaak..",
        12: "..kaaaaaaaaak..",
        13: "..kkaaaaaaakck.",
        14: "..kckaaaaakcck.",
    },
    id(SIDE): {
        10: ".kSssssssaaak..",
        11: "..kSssssSaaak..",
        12: "...kkkSSkaaak..",
        13: "...kwwkckaaak..",
        14: "...krwkcckaakk.",
    },
    id(FRONT_LEFT): {
        10: ".kSsssssssaaak.",
        11: "..kkSSSSSSaaak.",
        12: "...kwwrwckaaak.",
        13: "..kcwwrwckaakk.",
    },
    id(BACK_LEFT): {
        10: "..kkaaaaaaaaak.",
        11: "...kaaaaaaaaak.",
        12: "...kcaaaaaaaak.",
        13: "..kcckaaaaaakk.",
    },
}


def rows_of(art, long):
    rows = art.strip("\n").split("\n")
    for n, row in LONG_HAIR.get(id(art), {}).items() if long else ():
        rows[n] = row
    return rows


HEAD = 12  # rows of a figure that are head; long hair hangs a little lower
HEADROOM = 3  # rows above the skull, for a bun or a good deal of hair
HEAD_CELL = (17, 16 + HEADROOM)


def bald_body(rows):
    """The figure from the collar down, without any hair, ready for a separate head."""
    return ["." * len(rows[0])] * HEAD + rows[HEAD:]


def head_only(rows, short):
    """The head and whatever hair falls over the shoulders. `short` is the same art with
    short hair: below the collar, only what differs from it is hair."""
    hair = [
        "".join(a if a != b and a in "khHaA" else "." for a, b in zip(row, plain))
        for row, plain in zip(rows[HEAD:16], short[HEAD:])
    ]
    return rows[:HEAD] + hair


# What a face does, as in the game's EXPRESSIONS. Each is a few pixels: you have to look.
EXPRESSIONS = ["plain", "shut", "happy", "laugh", "upset", "irritated", "startled"]


def with_expression(rows, kind):
    """Redraw a head's brows, eyes and mouth. An eye is dark with skin on both sides."""
    eyes = [
        i
        for i in range(1, len(rows[7]) - 1)
        if rows[7][i] == "k" and rows[7][i - 1] in "sS" and rows[7][i + 1] in "sS"
    ]
    if kind == "plain" or not eyes:
        return rows
    out = [list(r) for r in rows]

    def put(row, col, letter):
        if out[row][col] in "sSkhm":
            out[row][col] = letter

    # The mouth sits between the eyes, or under the only one we see.
    middle = sum(eyes) // len(eyes)
    mouth = [middle - 1, middle, middle + 1] if len(eyes) > 1 else [middle - 1, middle]
    if kind != "shut":
        for i in mouth:
            put(10, i, "s")
    for i in eyes:
        inward = 1 if i < middle else -1
        if kind in ("shut", "laugh"):
            put(7, i, "s")
            put(8, i, "S" if kind == "shut" else "k")
        elif kind == "happy":  # cheeks push the eyes narrow
            put(8, i, "S")
        elif kind == "upset":  # eyes down, brows up in the middle
            put(7, i, "s")
            put(6, i + inward, "S")
        elif kind == "irritated":  # brows down in the middle
            put(6, i - inward, "k")
        elif kind == "startled":
            put(6, i, "k")
    corners = [mouth[-1] + 1] + ([mouth[0] - 1] if len(eyes) > 1 else [])
    if kind in ("happy", "laugh"):
        for i in mouth:
            put(10, i, "S" if kind == "happy" else "m")
        for i in corners:
            put(9, i, "S")
    elif kind == "upset":
        for i in mouth[1:-1] or mouth[:1]:
            put(9, i, "S")
        put(10, mouth[0], "S")
        put(10, mouth[-1], "S")
    elif kind == "irritated":
        for i in mouth:
            put(10, i, "S")
    elif kind == "startled":
        put(10, middle, "k")
    return ["".join(r) for r in out]


# How a head of hair can be cut, as in src/looks.js.
HAIRSTYLES = ["short", "long", "bob", "bun", "bald", "curly", "cropped"]
HAIRY = "aAhH"


def as_grid(rows):
    """A head as lists of letters, a blank column each side and headroom above."""
    wide = [list("." + r.ljust(16, ".")) for r in rows]
    return [["."] * 17 for _ in range(HEADROOM)] + wide


def cut_hair(style, art):
    """One of the HAIRSTYLES on one of the heads: a figure from POSES, or SEATED."""
    seated = art is SEATED
    plain = SEATED.strip("\n").split("\n") if seated else rows_of(art, False)
    if style in ("long", "bob"):
        flowing = SEATED_LONG.strip("\n").split("\n") if seated else rows_of(art, True)
        if style == "bob":
            flowing = flowing[:HEAD] + plain[HEAD:]
        return as_grid(head_only(flowing, plain))
    grid = as_grid(head_only(plain, plain))
    # Which way the face points, so that hair recedes from it: columns that stay hairy.
    behind = {id(SIDE): range(10, 17), id(FRONT_LEFT): range(11, 17)}.get(id(art), ())
    from_front = art in (FRONT, FRONT_LEFT, SIDE, SEATED)
    sides = () if behind else (2, 3, 13, 14) if not seated else (2, 3, 13, 14, 15)
    top = HEADROOM
    if style == "bald":
        for y in range(top + 1, top + (6 if from_front else 5)):
            for x, letter in enumerate(grid[y]):
                kept = y > top + 3 and (x in behind or x in sides)
                if letter in HAIRY and not kept:
                    grid[y][x] = "S" if y == top + 1 and x > 9 else "s"
    elif style == "cropped":
        for y in range(top, top + HEAD):
            for x, letter in enumerate(grid[y]):
                if letter in "AH":
                    grid[y][x] = "a"
        if from_front:
            for x in range(4, 12 if not behind else 8):
                if grid[top + 4][x] in HAIRY:
                    grid[top + 4][x] = "s"
    elif style == "curly":
        hair = {(x, y) for y in range(top, top + 8) for x in range(17) if grid[y][x] in HAIRY}
        grown = {(x + dx, y + dy) for x, y in hair for dx in (-1, 0, 1) for dy in (-2, -1, 0)}
        grown = {(x, y) for x, y in grown if grid[y][x] in ".k" and 0 < x < 16 and y > 0}
        for x, y in grown:
            if grid[y][x] == "." or y < top + 6 and not (from_front and y > top + 4 and 3 < x < 13 and not behind):
                grid[y][x] = "a"
        for x, y in sorted(hair | grown):  # curls catch the light here and there
            if grid[y][x] in HAIRY:
                grid[y][x] = "A" if (x * 3 + y * 5) % 7 == 0 and y < top + 6 else "a"
        for x, y in hair | grown:
            for dx, dy in ((-1, 0), (1, 0), (0, -1)):
                if 0 <= x + dx < 17 and y + dy >= 0 and grid[y + dy][x + dx] == ".":
                    grid[y + dy][x + dx] = "k"
    elif style == "bun":
        middle = {id(SIDE): 11, id(FRONT_LEFT): 9, id(BACK_LEFT): 9}.get(id(art), 8)
        knot = (".kkk.", "kaAak", "kaaak", "kaaak")
        for dy, row in enumerate(knot):
            for dx, letter in enumerate(row):
                if letter != ".":
                    grid[dy][middle - 2 + dx] = letter
    return grid


# What sets one face apart from the next, laid over any of the haircuts.
FEATURES = ["messy", "aged", "stubble", "beard", "lovely", "handsome", "plain", "glasses", "heavy"]


def add_feature(name, grid, eyes):
    """Change a face for one of the FEATURES. `eyes` are the columns the eyes are in."""
    top = HEADROOM

    def put(x, row, letter, over="sS"):
        if 0 <= x < 17 and grid[top + row][x] in over:
            grid[top + row][x] = letter

    if name == "messy":  # tufts that would not lie down
        for x, row in ((5, 0), (6, -1), (9, 0), (12, 0), (13, 1)):
            if grid[top + row][x] in "k.":
                grid[top + row][x] = "a"
                if grid[top + row - 1][x] == ".":
                    grid[top + row - 1][x] = "k"
        return
    if not eyes:
        return
    if name == "heavy":  # full in the jaw, with a second chin under it
        jaw = [x for x in range(17) if grid[top + 11][x] in "sS"]
        left, right = min(jaw) - 1, max(jaw) + 1
        for x in range(left, right + 1):
            put(x, 11, "s" if left < x < right else "S", "sSkaA")
            if left < x < right:
                grid[top + 12][x] = "S"
        return
    middle = sum(eyes) // len(eyes)
    both = len(eyes) > 1
    chin = range(middle - 2, middle + (3 if both else 2))
    for x in eyes:
        out = -1 if x < middle or not both else 1
        if name == "aged":
            put(x, 9, "S")
            put(x - out, 9, "S")
            put(x + out, 6, "S")
        elif name == "lovely":
            put(x + out, 7, "k")  # lashes
            put(x + out, 9, "S")
        elif name == "handsome":
            put(x, 5, "a")  # a good brow, and cheekbones
            put(x - out, 5, "a")
            put(x + out, 9, "S")
            put(x + out, 10, "S")
        elif name == "plain":
            put(x, 9, "S")
            put(x - out, 6, "S")
            put(x + out, 10, "S")
        elif name == "glasses":
            for dx, row in ((-1, 8), (1, 8), (-1, 9), (0, 9), (1, 9)):
                put(x + dx, row, "W")
            if both:
                for bridge in range(min(eyes) + 2, max(eyes) - 1):
                    put(bridge, 7, "W")
    if name == "lovely":
        for x in range(middle - 1, middle + (2 if both else 1)):
            put(x, 10, "m")
    elif name == "plain":
        put(middle + 1, 8, "S")
        put(middle, 9, "S")
        put(middle + 2, 5, "S")
    elif name in ("stubble", "beard"):
        shade = "S" if name == "stubble" else "a"
        for x in chin:
            put(x, 11, shade, "sSm")
            if name == "beard" and x in (min(chin), max(chin)) or name == "stubble":
                put(x, 10, shade, "sS")
            if name == "beard":
                put(x, 9, shade)


def head_sheet():
    """A row for each of HAIRSTYLES, then one of overlays for each of FEATURES. Across:
    heads for each of POSES and the one used behind a desk, in each of the EXPRESSIONS."""
    w, h = HEAD_CELL
    heads = [(art, mirror) for art, _, mirror in POSES] + [(SEATED, False)]

    def eyes_of(grid):
        row = grid[HEADROOM + 7]
        return [x for x in range(1, 16) if row[x] == "k" and row[x - 1] in "sS" and row[x + 1] in "sS"]

    def draw():
        for e, kind in enumerate(EXPRESSIONS):
            for p, (art, mirror) in enumerate(heads):
                x = (p + e * len(heads)) * w

                def face(style):
                    grid = cut_hair(style, art)
                    lower = ["".join(r) for r in grid[HEADROOM:]]
                    return grid[:HEADROOM] + [list(r) for r in with_expression(lower, kind)]

                def show(row, grid):
                    rows = ["".join(r[::-1] if mirror else r) for r in grid]
                    for dy, letters in enumerate(rows):
                        for dx, letter in enumerate(letters):
                            if letter in FIGURE:
                                dot(x + dx, row * h + dy, FIGURE[letter])

                for n, style in enumerate(HAIRSTYLES):
                    show(n, face(style))
                before = face("short")
                for n, name in enumerate(FEATURES):
                    after = [list(r) for r in before]
                    add_feature(name, after, eyes_of(cut_hair("short", art)))
                    changed = [
                        [a if a != b else "." for a, b in zip(new, old)] for new, old in zip(after, before)
                    ]
                    show(len(HAIRSTYLES) + n, changed)

    return cutout(w * len(EXPRESSIONS) * len(heads), h * (len(HAIRSTYLES) + len(FEATURES)), draw)


# What people wear below the collar: in a skirt or not, turned out neatly or not. Then all
# of it again, let out for the heavily built.
OUTFITS = [(skirt, untidy, heavy) for heavy in (False, True) for untidy in (False, True) for skirt in (False, True)]


def let_out(rows, side, first=HEAD):
    """The same figure with more of them: wider from the chest down, most at the belt."""
    out = list(rows)
    size = len(rows[0])
    for n in range(first + 1, len(rows)):
        row = rows[n]
        inked = [i for i, c in enumerate(row) if c not in ". "]
        if not inked:
            continue
        left, right = inked[0], inked[-1]
        legs = n > 18
        if side:  # the belly goes out in front, which is to the left
            front, back = (0, 0) if n > 19 else (1, 0) if n == first + 1 or n == 19 else (2, 1)
            split = left + 1
            fill = "n" if legs else "w"  # shirt, and never a wider tie
        else:
            front = back = 1 if n < first + 3 or legs else 2
            split = left + (3 if not legs and n > first + 3 else 1)
            fill = "n" if legs else "c"
        front = min(front, left)
        back = min(back, size - 1 - right)
        if legs and not side:
            # Each leg is thicker, on the outside.
            body = row[left] + row[left + 1] * front + row[left + 1 : right] + row[right - 1] * back + row[right]
        elif side:
            body = row[left] + fill * front + row[left + 1 : right] + row[right - 1] * back + row[right]
        else:
            other = right - (split - left)
            body = row[left : split + 1] + fill * front + row[split + 1 : other] + fill * back + row[other : right + 1]
        out[n] = row[: left - front] + body + row[right + back + 1 :]
    return out


def dress(rows, skirt, untidy, heavy=False, side=False):
    """A figure from the collar down, in one of the OUTFITS."""
    rows = bald_body(rows)
    if skirt and len(rows) > 22:
        rows[19] = rows[19].replace("nkn", "nnn")
        rows[20:22] = [r.replace("n", "s").replace("N", "S") for r in rows[20:22]]
    if untidy:  # a shirt tail out, a tie gone sideways
        rows = [r.replace("CCCCC", "CwwCC").replace("wwrww", "wrwww").replace("wwrrww", "wrrwww") for r in rows]
    return let_out(rows, side) if heavy else rows


def walk_sheet():
    """One row per outfit, a column of three frames for each of POSES. No heads."""
    w, h = CELL

    def draw():
        for n, outfit in enumerate(OUTFITS):
            for p, (art, facing, mirror) in enumerate(POSES):
                for phase in range(3):
                    rows = step_frame(dress(rows_of(art, False), *outfit, facing == "side"), facing, phase)
                    rows = [r[::-1] if mirror else r for r in rows]
                    sprite((p * 3 + phase) * w, n * h, "\n" + "\n".join(rows), FIGURE)

    return cutout(w * 3 * len(POSES), h * len(OUTFITS), draw)


SEAT_CELL = (30, 32)  # people sitting; their art starts 4px in, so arms can reach out


ARM_FRAMES = 5  # hands resting, then four positions to work through


def typing_arm(x, y, face, key, frame):
    """Upper arm from the shoulder, forearm on the desk, hand on the keyboard."""
    m = mx(x, 22, face)
    # How far forward the hand is, and how far down: rest, press, far key, near key, lift.
    out, down = ((-1, 0), (-1, 1), (0, 0), (-3, 1), (-2, -1))[frame]
    rect(m(7, 6), y + 14, 6, 8, "ink")
    rect(m(8, 4), y + 14, 4, 7, key["c"])
    rect(m(12, 10), y + 17, 10, 5, "ink")
    rect(m(11, 11 + out), y + 18, 11 + out, 3, key["c"])
    rect(m(22 + out, 4), y + 17 + down, 4, 4, "ink")
    rect(m(22 + out, 3), y + 18 + down, 3, 2, key["s"])


def writing_arms(x, y, key, frame, wide=0):
    """Both arms from the shoulders down to the desk. The writing hand crosses the page."""
    across, down = ((0, 0), (1, 0), (2, 1), (-1, 0), (0, 1))[frame]
    for left, hand, drop in ((1 - wide, 2, 0), (11 + wide, 10 + across, down)):
        rect(x + left - 1, y + 17, 6, 7, "ink")
        rect(x + left, y + 17, 4, 6, key["c"])
        rect(x + hand - 1, y + 21, 6, 6 + drop, "ink")
        rect(x + hand, y + 21, 4, 3 + drop, key["c"])
        rect(x + hand, y + 24 + drop, 4, 2, key["s"])
    rect(x + 9 + across, y + 21 + down, 1, 5, "br2")  # pen


def limb(points, key):
    """A bent arm: thick sleeve along `points`, outlined, ending in a hand."""
    path = []
    for (ax, ay), (bx, by) in zip(points, points[1:]):
        steps = max(abs(bx - ax), abs(by - ay), 1)
        path += [
            (ax + round((bx - ax) * i / steps), ay + round((by - ay) * i / steps))
            for i in range(steps + 1)
        ]
    for x, y in path:
        rect(x - 1, y - 1, 5, 5, "ink")
    for x, y in path:
        rect(x, y, 3, 3, key["c"])
    x, y = points[-1]
    rect(x, y, 3, 3, key["s"])


def held_page(x, y, w=11, h=10):
    """A document held up to read."""
    box(x, y, w, h, "cr2")
    for row in range(2, h - 2, 2):
        rect(x + 2, y + row, w - (5 if row % 4 else 4), 1, "cr0")


def mug(x, y):
    box(x, y, 6, 6, "cr2")
    rect(x + 1, y + 1, 4, 1, "le0")


def sandwich(x, y):
    box(x, y + 1, 6, 5, "cr0")
    rect(x + 1, y + 3, 4, 1, "g2")


# What a seated person's hands can do besides work, and how many frames each has.
GESTURES = dict(scratch=2, think=1, phone=2, read=2, sip=2, stretch=2, move=1, snack=2, nose=1)


def gesture(x, y, pose, key, kind, frame=0):
    """One frame of a gesture, drawn in place of the working arms."""
    if pose == "down":
        gesture_front(x, y, key, kind, frame)
        return
    # Side-on, mirrored by hand because limb() takes plain points.
    at = lambda a, b, w=3: (x + a if pose == "right" else x + 22 - a - w, y + b)
    if kind == "phone":
        limb([at(8, 15), at(10, 21), at(15, 17)], key)
        px, py = at(17, 12, 4)
        box(px, py, 4, 7, "navy")
        rect(px + 1, py + 1, 2, 3, "sky")
        rect(px + 1, py + 1 + frame, 2, 1, "cr2")  # scrolling
    elif kind == "scratch":
        limb([at(8, 15), at(2, 15), at(5 + frame, 3)], key)
    elif kind == "think":
        limb([at(8, 15), at(14, 20), at(14, 12)], key)
    elif kind == "read":
        held_page(*at(16, 9 + frame, 8), 8, 11)
        limb([at(8, 15), at(11, 20), at(15, 18 + frame)], key)
    elif kind == "nose":
        limb([at(8, 15), at(15, 19), at(17, 8)], key)
    elif kind in ("sip", "snack"):
        cup = at(17, 14, 6) if frame == 0 else at(16, 8, 6)
        (mug if kind == "sip" else sandwich)(*cup)
        limb([at(8, 15), at(11, 20), at(14, 17) if frame == 0 else at(14, 12)], key)
    elif kind == "stretch":
        limb([at(8, 15), at(4, 9), at(3, 2 - frame)], key)
        limb([at(9, 15), at(15, 10), at(17, 3 - frame)], key)
    elif kind == "move":
        limb([at(8, 15), at(15, 17), at(22, 15)], key)


def gesture_front(x, y, key, kind, frame):
    both = lambda left, right: (
        limb([(x + 1, y + 16), *left], key),
        limb([(x + 12, y + 16), *right], key),
    )
    if kind == "phone":
        both([(x + 1, y + 21), (x + 4, y + 20)], [(x + 12, y + 21), (x + 9, y + 20)])
        box(x + 5, y + 17, 6, 8, "navy")
        rect(x + 6, y + 18, 4, 4, "sky")
        rect(x + 6, y + 19 + frame, 4, 1, "cr2")
    elif kind == "read":
        both([(x, y + 21)], [(x + 13, y + 21)])
        held_page(x + 1, y + 14 + frame, 14, 11)
        for hand in (x - 1, x + 13):
            rect(hand, y + 19 + frame, 4, 4, "ink")
            rect(hand + (hand < x), y + 20 + frame, 3, 2, key["s"])
    elif kind == "stretch":
        both([(x - 2, y + 9), (x - 1, y + 2 - frame)], [(x + 15, y + 9), (x + 14, y + 2 - frame)])
    else:
        rect(x + 10, y + 17, 6, 7, "ink")  # the other arm stays on the desk
        rect(x + 11, y + 17, 4, 6, key["c"])
        rect(x + 8, y + 21, 6, 6, "ink")
        rect(x + 9, y + 21, 4, 3, key["c"])
        rect(x + 9, y + 24, 4, 2, key["s"])
        hand = {
            "scratch": (x, y + 4 + frame),
            "think": (x + 5, y + 11),
            "nose": (x + 6, y + 9),
            "sip": (x + 3, y + 18 if frame == 0 else y + 12),
            "snack": (x + 3, y + 18 if frame == 0 else y + 12),
            "move": (x + 4, y + 25),
        }[kind]
        if kind in ("sip", "snack"):
            (mug if kind == "sip" else sandwich)(x + 5, y + 16 if frame == 0 else y + 9)
        limb([(x + 1, y + 16), (x - 1, y + 20), hand], key)


# Columns of the seated sheet after the body and working arms: first column of each.
SEAT_COLUMNS = {"body": dict(left=0, right=1, down=2, up=3), "arms": {}}
_column = 4
for _pose in ("left", "right", "down"):
    SEAT_COLUMNS["arms"][_pose] = _column
    _column += ARM_FRAMES
for _kind, _frames in GESTURES.items():
    SEAT_COLUMNS[_kind] = {}
    for _pose in ("left", "right", "down"):
        SEAT_COLUMNS[_kind][_pose] = _column
        _column += _frames
SEAT_SHEET_COLUMNS = _column



def seat_sheet():
    """One row per outfit: headless bodies seated facing left, right, front and back,
    then everything in SEAT_COLUMNS: working arms and gestures."""
    w, h = SEAT_CELL
    key = FIGURE

    def draw():
        for n, (skirt, untidy, heavy) in enumerate(OUTFITS):
            y = n * h
            for col, face in enumerate(("left", "right")):
                sit_side(col * w + 4, y, face, key, skirt, heavy)
            front = [f"..{r}.." for r in SEATED.strip("\n").split("\n")]
            front = dress(front, skirt, untidy, heavy)
            sprite(2 * w + 2, y, "\n" + "\n".join(front), key)
            back = bald_body(rows_of(BACK, False))[:19]
            if heavy:
                back = let_out(back, False)
            sprite(3 * w + 4, y, "\n" + "\n".join(back), key)
            for frame in range(ARM_FRAMES):
                for face in ("left", "right"):
                    col = SEAT_COLUMNS["arms"][face] + frame
                    typing_arm(col * w + 4, y, face, key, frame)
                col = SEAT_COLUMNS["arms"]["down"] + frame
                writing_arms(col * w + 4, y, key, frame, 2 if heavy else 0)
            for kind, frames in GESTURES.items():
                for pose in ("left", "right", "down"):
                    for frame in range(frames):
                        col = SEAT_COLUMNS[kind][pose] + frame
                        gesture(col * w + 4, y, pose, key, kind, frame)

    return cutout(w * SEAT_SHEET_COLUMNS, h * len(OUTFITS), draw)


CARRY_CELL = (25, 24)  # arms and a folder, laid over a walking frame 4px in


def carry_sheet():
    """One column for each of POSES: arms holding a document."""
    w, h = CARRY_CELL
    key = FIGURE

    def sleeve(x, y, w):
        rect(x, y - 1, w, 5, "ink")
        rect(x, y, w, 3, key["c"])

    def folder(x, y, w=11, h=9):
        box(x, y - 2, w, h, "br2")  # manila cover behind the page
        held_page(x, y, w, h)

    def draw():
        y = 0
        for p, (art, _, mirror) in enumerate(POSES):
            x = p * w + 4
            # `m` mirrors a rectangle's left edge within the 17px walking frame.
            m = (lambda a, b, x=x: x + 17 - a - b) if mirror else (lambda a, b, x=x: x + a)
            if art is FRONT:
                for left in (2, 11):
                    sleeve(x + left, y + 16, 4)
                folder(x + 4, y + 13, 9)
                for hand in (x + 3, x + 12):
                    rect(hand, y + 17, 2, 3, key["s"])
            elif art is FRONT_LEFT:
                folder(m(0, 10), y + 13, 10)
                sleeve(m(8, 5), y + 17, 5)
                rect(m(7, 2), y + 17, 2, 3, key["s"])
            elif art is SIDE:
                folder(m(-2, 8), y + 12, 8)
                sleeve(m(4, 6), y + 16, 6)
                rect(m(3, 2), y + 16, 2, 3, key["s"])
            elif art is BACK:
                folder(x + 12, y + 13, 5, 8)  # just its edge, past the elbow
            else:
                folder(m(-1, 5), y + 13, 5, 8)

    return cutout(w * len(POSES), h, draw)


# ---- pieces that give each department its character


def world_clocks(cx, y):
    """Three brass clocks, one for each market."""
    for n, (hour, minute) in enumerate((((0, -2), (2, 0)), ((2, 0), (0, -3)), ((0, 2), (-2, 0)))):
        x = cx - 17 + n * 17
        pen.ellipse([x - 7, y + 19, x + 7, y + 33], fill=PAL["ink"])
        pen.ellipse([x - 6, y + 20, x + 6, y + 32], fill=PAL["br1"])
        pen.ellipse([x - 5, y + 21, x + 5, y + 31], fill=PAL["cr2"])
        for dx, dy in (hour, minute):
            pen.line([x, y + 26, x + dx, y + 26 + dy], fill=PAL["ink"])
        rect(x - 4, y + 35, 9, 3, "br0")


def ticker(x, y):
    """A stock ticker under glass, spilling its paper tape into a basket."""
    shadow(x, y + 33, 20, 3)
    box(x + 2, y + 16, 14, 19, "wal2")
    rect(x + 3, y + 17, 12, 1, "wal3")
    box(x, y + 12, 18, 5, "br1")
    rect(x + 1, y + 13, 16, 1, "br2")
    pen.ellipse([x + 2, y - 1, x + 15, y + 14], fill=PAL["ink"])
    pen.ellipse([x + 3, y, x + 14, y + 13], fill=PAL["sky"])
    rect(x + 6, y + 6, 6, 6, "br0")
    rect(x + 7, y + 4, 4, 3, "br2")
    rect(x + 4, y + 3, 2, 4, "cr2")
    for dy in range(0, 14, 2):
        rect(x + 17 + (dy // 2) % 2, y + 14 + dy, 3, 2, "cr2")
    box(x + 15, y + 27, 9, 8, "oak1")


def trophies(x, y):
    """A low glass-topped cabinet of sales cups."""
    shadow(x + 1, y + 30, 58, 3)
    box(x, y + 10, 58, 22, "wal2")
    rect(x + 1, y + 11, 56, 2, "wal3")
    box(x + 3, y + 16, 25, 12, "wal1", "wal0")
    box(x + 30, y + 16, 25, 12, "wal1", "wal0")
    for dx, tall, metal in ((6, 9, "br1"), (18, 13, "br2"), (31, 10, "st2"), (44, 8, "br1")):
        top = y + 12 - tall
        box(x + dx, top, 8, tall - 4, metal)
        rect(x + dx + 3, top + tall - 5, 2, 3, "br0")
        rect(x + dx + 1, y + 10, 6, 2, "wal0")
        rect(x + dx + 2, top + 1, 1, 2, "cr2")


def route_map(cx, y):
    """The world, with shipping lanes pinned across it."""
    x = cx - 26
    box(x, y + 17, 52, 32, "wal2")
    rect(x + 2, y + 19, 48, 28, "sky")
    for dx, dy, w, h in (
        (5, 4, 10, 6), (8, 10, 5, 3), (11, 13, 6, 9), (23, 4, 6, 5), (22, 11, 9, 9),
        (30, 3, 14, 8), (34, 11, 6, 4), (40, 18, 6, 4),
    ):
        rect(x + dx, y + 19 + dy, w, h, "g3")
    for ax, ay, bx, by in ((12, 27, 25, 25), (25, 25, 42, 28), (42, 28, 43, 38), (12, 27, 15, 37)):
        pen.line([x + ax, y + ay, x + bx, y + by], fill=PAL["le1"])
    for dx, dy in ((12, 27), (25, 25), (42, 28), (43, 38), (15, 37)):
        rect(x + dx - 1, y + dy - 1, 2, 2, "le0")


def stock_rack(x, y):
    """Open shelving with boxes waiting to go out."""
    shadow(x + 1, y + 30, 64, 3)
    rect(x, y, 64, 32, "ink")
    rect(x + 2, y + 2, 60, 28, "wal0")
    for shelf in (14, 29):
        rect(x + 1, y + shelf, 62, 2, "oak1")
    for dx, dy, w, h in ((4, 3, 14, 11), (20, 6, 10, 8), (44, 2, 16, 12), (5, 20, 11, 9),
                         (18, 17, 15, 12), (38, 21, 9, 8), (49, 19, 11, 10)):
        box(x + dx, y + dy, w, h, "oak3")
        rect(x + dx + w // 2 - 1, y + dy + 1, 2, h - 2, "cr0")
        rect(x + dx + 2, y + dy + h - 4, 3, 2, "le1")


def server_rack(x, y):
    """Two steel cabinets against the wall: machines, vents, small lights and cables."""
    shadow(x + 1, y + 50, 51, 3)
    for dx in (0, 25):
        left = x + dx
        box(left, y, 26, 52, "st1")
        rect(left + 1, y + 1, 24, 2, "st2")
        rect(left + 3, y + 5, 20, 41, "ink")
        for row in range(7):
            top = y + 6 + row * 5
            if row == (3 if dx else 5):  # a gap, with the cables showing
                for n, colour in enumerate(("g3", "br1", "le2")):
                    rect(left + 7 + n * 4, top, 1, 5, colour)
                continue
            rect(left + 4, top, 18, 4, "st0")
            rect(left + 4, top, 18, 1, "st1")
            for vent in range(4):
                rect(left + 6 + vent * 2, top + 2, 1, 1, "ink")
            rect(left + 17, top + 2, 1, 1, "br2" if (row + dx) % 4 == 1 else "g4")
            rect(left + 19, top + 2, 1, 1, "g4")
        rect(left + 4, y + 41, 18, 4, "st0")
        rect(left + 6, y + 43, 14, 1, "ink")
        rect(left + 23, y + 23, 1, 6, "br1")  # handle
        rect(left + 2, y + 48, 22, 2, "st0")


def air_conditioner(x, y):
    """Tall, white and never off."""
    shadow(x + 1, y + 46, 24, 3)
    box(x, y, 24, 48, "cr1")
    rect(x + 1, y + 1, 22, 2, "cr2")
    for row in range(5):
        rect(x + 4, y + 6 + row * 3, 16, 1, "st1")
    box(x + 6, y + 24, 12, 7, "st0")
    rect(x + 8, y + 26, 5, 3, "sky")
    rect(x + 15, y + 27, 1, 1, "g3")
    rect(x + 3, y + 43, 18, 1, "cr0")


def printer(x, y):
    """The office printer. scenery.js adds the light and the paper."""
    shadow(x + 1, y + 36, 30, 3)
    rect(x + 6, y, 18, 6, "ink")  # paper standing in the feeder
    rect(x + 7, y + 1, 16, 5, "cr2")
    rect(x + 7, y + 3, 16, 1, "cr1")
    box(x, y + 4, 30, 18, "cr1")
    rect(x + 1, y + 5, 28, 1, "cr2")
    rect(x + 20, y + 6, 7, 4, "st0")  # buttons
    rect(x + 6, y + 12, 18, 7, "ink")  # where the pages come out
    rect(x + 7, y + 19, 16, 1, "st1")
    box(x, y + 21, 30, 17, "cr0")
    for drawer in (23, 30):
        box(x + 3, y + drawer, 24, 6, "cr1", "le1")
        rect(x + 12, y + drawer + 2, 6, 1, "ink")


def console(x, y):
    """Where somebody finds out what has gone wrong this time."""
    desk(x, y, 44, 16, 13, "oak1", "oak0", "oak3", "wal1")
    rect(x + 20, y + 1, 4, 5, "ink")
    box(x + 12, y - 13, 20, 15, "st0")
    rect(x + 14, y - 11, 16, 11, "g0")
    for row, length in enumerate((9, 12, 6, 10)):
        rect(x + 15, y - 9 + row * 2, length, 1, "br2" if row == 2 else "g4")
    box(x + 13, y + 7, 18, 5, "st1")  # keyboard
    desk_mug(x + 4, y + 5)
    note(x + 35, y + 5)


def gong(x, y):
    """Struck, at some length, whenever anybody closes a deal."""
    shadow(x + 1, y + 42, 34, 3)
    rect(x + 1, y, 32, 4, "ink")
    rect(x + 2, y + 1, 30, 2, "wal3")
    for dx in (2, 28):
        rect(x + dx, y + 3, 4, 40, "ink")
        rect(x + dx + 1, y + 3, 2, 39, "wal2")
        box(x + dx - 3, y + 40, 10, 4, "wal2")
    for dx in (12, 21):
        rect(x + dx, y + 4, 1, 6, "cr0")
    for inset, colour in ((0, "ink"), (1, "br1"), (4, "br0"), (5, "br1"), (8, "br2")):
        pen.ellipse([x + 6 + inset, y + 9 + inset, x + 27 - inset, y + 31 - inset], fill=PAL[colour])


def mop_and_bucket(x, y):
    shadow(x, y + 34, 18, 3)
    rect(x + 11, y, 2, 30, "oak1")
    rect(x + 11, y, 1, 30, "oak3")
    box(x + 1, y + 22, 14, 14, "st1")
    rect(x + 2, y + 23, 12, 3, "sky")
    rect(x + 2, y + 30, 12, 1, "st0")
    rect(x + 9, y + 18, 6, 6, "cr1")


def old_portrait(x, y):
    """Somebody important, once, propped against the boxes with their face half hidden."""
    shadow(x + 1, y + 30, 26, 3)
    box(x, y, 26, 31, "br1")
    rect(x + 3, y + 3, 20, 25, "g0")
    rect(x + 6, y + 18, 14, 10, "ink")
    rect(x + 11, y + 18, 4, 5, "cr1")
    rect(x + 9, y + 8, 8, 10, "sk1")
    rect(x + 8, y + 6, 10, 4, "hair")
    rect(x + 3, y + 3, 9, 25, "cr0")  # the dust sheet
    rect(x + 11, y + 3, 1, 25, "cr1")


def file_boxes(x, y):
    """Archive boxes, nobody knows from when."""
    shadow(x + 1, y + 34, 46, 3)
    for dx, dy in ((0, 18), (24, 18), (11, 0)):
        box(x + dx, y + dy, 23, 18, "cr0")
        rect(x + dx + 1, y + dy + 1, 21, 4, "cr1")
        rect(x + dx + 7, y + dy + 8, 9, 5, "cr2")
        rect(x + dx + 9, y + dy + 10, 5, 1, "le1")


def justice(cx, y):
    """Bronze Justice on a stone plinth: blindfold, sword and scales."""
    shadow(cx - 9, y + 45, 22, 3)
    box(cx - 9, y + 30, 19, 17, "st1")
    rect(cx - 8, y + 31, 17, 2, "st2")
    rect(cx - 5, y + 37, 11, 5, "br1")
    box(cx - 5, y + 11, 11, 20, "br0")  # robe
    rect(cx - 3, y + 13, 2, 16, "br1")
    rect(cx + 2, y + 15, 1, 14, "br1")
    box(cx - 3, y + 3, 7, 9, "br1")  # head
    rect(cx - 2, y + 6, 5, 2, "cr2")
    rect(cx - 14, y + 10, 10, 2, "br0")  # scales
    for dx in (-15, -8):
        rect(cx + dx + 1, y + 12, 1, 4, "br0")
        rect(cx + dx, y + 16, 4, 2, "br2")
    rect(cx + 6, y + 14, 4, 2, "br0")  # sword
    rect(cx + 9, y + 12, 2, 18, "st2")
    rect(cx + 7, y + 13, 6, 1, "br2")


def notice_board(x, y):
    """Freestanding cork board: policies, a rota and somebody's lost umbrella."""
    shadow(x + 2, y + 40, 52, 3)
    for dx in (4, 47):
        rect(x + dx, y + 26, 3, 16, "ink")
        rect(x + dx + 1, y + 26, 1, 15, "wal3")
    box(x, y, 54, 30, "wal2")
    rect(x + 2, y + 2, 50, 26, "oak3")
    for dx, dy, w, h, colour in ((5, 5, 11, 14, "cr2"), (19, 4, 13, 9, "g4"), (20, 16, 10, 9, "br2"),
                                 (35, 6, 12, 16, "cr2")):
        rect(x + dx + 1, y + dy + 1, w, h, "oak0")
        rect(x + dx, y + dy, w, h, colour)
        rect(x + dx + w // 2, y + dy, 2, 2, "le2")
        for row in range(4, h - 2, 3):
            rect(x + dx + 2, y + dy + row, w - 4, 1, "oak0")


def water_cooler(x, y):
    shadow(x, y + 34, 17, 3)
    box(x, y + 13, 15, 23, "cr1")
    rect(x + 1, y + 14, 13, 2, "cr2")
    box(x + 4, y + 19, 7, 6, "st0")
    rect(x + 5, y + 20, 2, 2, "navy2")
    rect(x + 8, y + 20, 2, 2, "le2")
    box(x + 2, y, 11, 14, "sky")
    rect(x + 4, y + 2, 1, 9, "cr2")


# ---- furniture and staff seen side-on


def mx(x, w, face):
    """Map prop-local x to canvas x, mirrored when facing left."""
    return (lambda a, b: x + a) if face == "right" else (lambda a, b: x + w - a - b)


def couch(x, y, w, h, face, pal="g", n=2):
    """Side-on sofa or armchair whose seat opens toward `face`: a rounded back, a thin
    far arm, `n` cushions, and a padded near arm on short wooden feet."""
    a, b, c, o = dict(g=("g1", "g2", "g3", "g0"), l=("le1", "le2", "tc2", "le0"))[pal]
    m = mx(x, w, face)

    def padded(left, top, wide, tall, fill, edge="ink"):
        """A box with its corners rounded off."""
        rect(m(left + 1, wide - 2), top, wide - 2, tall, edge)
        rect(m(left, wide), top + 1, wide, tall - 2, edge)
        rect(m(left + 1, wide - 2), top + 1, wide - 2, tall - 2, fill)

    shadow(x + 1, y + h - 1, w + 1, 3)
    for foot in (2, w - 5):
        rect(m(foot, 3), y + h - 4, 3, 4, "ink")
    arm = y + h - 14  # top of the near arm
    padded(5, y + 3, w - 6, 9, a)  # far arm
    rect(m(7, w - 10), y + 4, w - 10, 2, b)
    seat = y + 9
    each = (arm - seat + 2) // n
    rect(m(6, w - 6), seat - 1, w - 6, arm - seat + 4, "ink")
    for k in range(n):
        top = seat + k * each
        rect(m(7, w - 8), top, w - 8, each - (k < n - 1), b)
        rect(m(8, w - 11), top, w - 11, 1, c)
        rect(m(w - 3, 2), top, 2, each - (k < n - 1), a)  # rolled front edge
    padded(0, y, 9, h - 4, a)  # back
    rect(m(2, 4), y + 2, 4, h - 9, b)
    rect(m(2, 1), y + 2, 1, h - 9, c)
    padded(1, arm, w - 1, 11, a)  # near arm
    rect(m(3, w - 5), arm + 1, w - 5, 4, b)
    rect(m(3, w - 6), arm + 1, w - 6, 1, c)
    rect(m(2, w - 3), arm + 8, w - 3, 2, o)
    rect(m(w - 4, 2), arm + 3, 2, 4, o)  # scroll at the end of the arm


def office_chair(x, y, face):
    """Desk chair seen side-on."""
    m = mx(x, 22, face)
    shadow(x + 2, y + 27, 19, 4)
    rect(m(4, 2), y + 23, 2, 7, "ink")
    rect(m(15, 2), y + 23, 2, 7, "ink")
    box(m(3, 16), y + 19, 16, 6, "le1")
    rect(m(4, 14), y + 20, 14, 1, "le2")
    box(m(0, 6), y + 6, 6, 17, "le1")
    rect(m(1, 1), y + 7, 1, 14, "le2")
    rect(m(3, 1), y + 9, 1, 1, "br1")
    rect(m(3, 1), y + 15, 1, 1, "br1")


def sit_side(x, y, face, key, skirt=False, heavy=False):
    """Headless person sitting side-on; x and y match office_chair()."""
    m = mx(x, 22, face)
    rows = bald_body(rows_of(SIDE, False))[:19]
    if heavy:
        rows = let_out(rows, True)
    if face == "right":
        rows = [r[::-1] for r in rows]
    sprite(m(4, 15), y, "\n" + "\n".join(rows), key)
    box(m(16, 6), y + 18, 6, 11, key["n"])
    box(m(9, 13), y + 17, 13, 5, key["n"])
    if skirt:
        rect(m(17, 4), y + 22, 4, 5, key["s"])
    rect(m(17, 5), y + 27, 5, 2, "le1")
    rect(m(16, 6), y + 29, 6, 1, "ink")


def lap_side(x, y, face):
    """Laptop seen edge-on."""
    m = mx(x, 12, face)
    rect(m(0, 10), y + 8, 10, 2, "ink")
    rect(m(0, 9), y + 7, 9, 1, "st2")
    rect(m(9, 3), y - 1, 3, 11, "ink")
    rect(m(9, 1), y, 1, 8, "sky")


def pod_desk(cx, y, sides, items):
    """One or two staff desks pushed together. `sides` holds -1 for the left desk and
    1 for the right; `items` holds what is on each: (clutter that hints at the job, how
    far in from the edge it sits, something personal), or None for a bare desk."""
    left = cx - 28 if -1 in sides else cx
    width = 28 * len(sides)
    desk(left, y, width, 26, 9, "oak1", "oak0", "oak3", "wal1")
    if len(sides) == 2:
        rect(cx, y + 1, 1, 25, "oak0")
    rect(left + 5, y + 27, 5, 7, "wal2")
    rect(left + width - 10, y + 27, 5, 7, "wal2")
    for side in sides:
        lap_side(cx - 24 if side < 0 else cx + 12, y - 2, "right" if side < 0 else "left")
        edge = cx - 27 if side < 0 else cx + 1
        clutter = items[side]
        if clutter is None:
            paper(cx - 17 if side < 0 else cx + 9, y + 15)
            continue
        job, inset, personal = clutter
        job(edge + inset, y + 13)
        if personal:
            personal(edge + (inset + 15 if inset < 8 else inset - 8), y + 16)


# ---- personal bits and pieces: each fits in about 7 x 8


def desk_mug(x, y):
    box(x, y + 1, 6, 6, "le1")
    rect(x + 1, y + 2, 4, 1, "le0")


def cactus(x, y):
    rect(x, y - 4, 6, 7, "ink")
    rect(x + 1, y - 3, 4, 6, "g2")
    rect(x + 2, y - 2, 1, 4, "g3")
    box(x, y + 2, 6, 5, "tc1")


def pens(x, y):
    rect(x + 1, y - 2, 1, 4, "le2")
    rect(x + 3, y - 3, 1, 5, "navy2")
    box(x, y + 1, 5, 6, "wal2")


def note(x, y):
    rect(x, y + 1, 5, 5, "br2")
    rect(x + 1, y + 3, 3, 1, "wal2")


def apple(x, y):
    box(x, y + 2, 6, 5, "le2")
    rect(x + 3, y, 1, 2, "wal1")


# ---- desk clutter: each fits in about 14 x 11


def headset(x, y):
    box(x + 1, y, 10, 8, "oak1")
    rect(x + 3, y + 2, 6, 6, "oak1")
    box(x, y + 4, 4, 6, "navy")
    box(x + 8, y + 4, 4, 6, "navy")


def stickies(x, y):
    for dx, dy, colour in ((0, 0, "br2"), (7, 1, "g4"), (3, 6, "tc2")):
        rect(x + dx, y + dy, 5, 5, colour)
        rect(x + dx + 1, y + dy + 2, 3, 1, "wal2")


def calculator(x, y):
    box(x + 1, y, 9, 11, "st0")
    rect(x + 3, y + 2, 5, 2, "sky")
    for i in range(3):
        for j in range(2):
            rect(x + 3 + i * 2, y + 6 + j * 2, 1, 1, "cr2")


def ledger(x, y):
    box(x, y, 13, 9, "g1")
    rect(x + 2, y + 1, 9, 7, "cr2")
    rect(x + 6, y + 1, 1, 7, "cr0")
    for j in (3, 5):
        rect(x + 3, y + j, 3, 1, "le1")
        rect(x + 8, y + j, 2, 1, "le1")


def folders(x, y):
    for dx, dy, colour in ((3, 0, "br1"), (1, 3, "navy2"), (0, 6, "cr0")):
        box(x + dx, y + dy, 11, 5, colour)


def phone_mockup(x, y):
    box(x + 2, y, 7, 11, "st0")
    rect(x + 3, y + 2, 5, 6, "sky")
    rect(x + 4, y + 3, 3, 1, "cr2")
    rect(x + 4, y + 5, 3, 1, "cr2")


def parcel(x, y):
    box(x + 1, y + 1, 11, 9, "oak3")
    rect(x + 6, y + 2, 2, 7, "cr0")
    rect(x + 2, y + 4, 9, 1, "oak0")


def draft(x, y):
    """Copy for the website, much corrected."""
    for dx, dy in ((2, 0), (0, 2)):
        box(x + dx, y + dy, 10, 9, "cr2")
    for j in (4, 6, 8):
        rect(x + 2, y + j, 6, 1, "le2" if j == 6 else "oak0")


def swatches(x, y):
    """Colour cards fanned out, all of them nearly the right green."""
    for i, colour in enumerate(("g1", "g3", "tc2", "br2")):
        box(x + i * 3, y + i % 2, 5, 10, colour)


def clipboard(x, y):
    box(x + 2, y, 9, 11, "wal2")
    rect(x + 3, y + 2, 7, 8, "cr2")
    rect(x + 5, y, 3, 2, "st2")
    for j in (4, 6, 8):
        rect(x + 4, y + j, 5, 1, "cr0")


def photo_frame(x, y):
    box(x + 1, y, 10, 9, "br1")
    rect(x + 3, y + 2, 6, 5, "sky")
    rect(x + 4, y + 4, 2, 3, "le1")
    rect(x + 7, y + 3, 2, 4, "g1")


def candy_jar(x, y):
    box(x + 2, y + 1, 8, 9, "sky")
    box(x + 3, y, 6, 3, "br1")
    for dx, dy, colour in ((4, 4, "le2"), (6, 6, "br2"), (4, 7, "g3"), (7, 4, "tc1")):
        rect(x + dx, y + dy, 2, 2, colour)


def law_books(x, y):
    for dy, dx, colour in ((0, 1, "le1"), (4, 0, "g1"), (7, 1, "le0")):
        box(x + dx, y + dy, 12, 4, colour)
        rect(x + dx + 2, y + dy + 1, 1, 2, "br2")
        rect(x + dx + 9, y + dy + 1, 1, 2, "br2")


def scales(x, y):
    rect(x + 6, y, 1, 10, "br1")
    rect(x + 1, y + 1, 11, 1, "br1")
    rect(x + 4, y + 10, 5, 1, "br0")
    for dx in (0, 9):
        rect(x + dx + 1, y + 2, 1, 3, "br0")
        rect(x + dx, y + 5, 4, 2, "br2")


def binders(x, y):
    for i, colour in enumerate(("navy", "le1", "g1")):
        box(x + i * 4, y, 5, 11, colour)
        rect(x + i * 4 + 1, y + 3, 3, 3, "cr2")


def stamp(x, y):
    box(x + 3, y, 5, 5, "le2")
    box(x + 1, y + 4, 9, 4, "wal1")
    rect(x + 2, y + 9, 8, 2, "le1")
