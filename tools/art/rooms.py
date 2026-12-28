"""The seven rooms of the office. Each function draws one room and returns its data.

Rugs and wall decorations are drawn straight onto the floor or wall. Anything the
player can bump into or walk behind goes through kit.place().
"""

from kit import *

# ---- furniture that comes with its own footprint


def put_desk(x, y, w, top, front, *colours, extras=lambda: None):
    def draw():
        desk(x, y, w, top, front, *colours)
        extras()

    place(draw, y + top + front, (x, y + 4, w, top + front - 4))


def put_couch(x, y, w, h, face, colour="g", seats=2):
    place(lambda: couch(x, y, w, h, face, colour, seats), y + h, (x, y + 6, w, h - 6))


def put_chair_front(x, y):
    place(lambda: chair_front(x, y), y + 24, (x + 1, y + 8, 18, 15))


def put_chair_back(x, y):
    place(lambda: chair_back(x, y), y + 23, (x + 1, y + 8, 18, 14))


def put_ficus(cx, bottom):
    place(lambda: ficus(cx, bottom - 218), bottom, (cx - 10, bottom - 14, 20, 14))


def put_snake(cx, bottom):
    place(lambda: snake(cx, bottom - 79), bottom, (cx - 9, bottom - 13, 18, 13))


def put_cabinet(x, y):
    place(lambda: cabinet(x, y), y + 36, (x, y + 12, 26, 24))


def put_shelf(x, y, books=0):
    place(lambda: shelf(x, y, books), y + 49, (x, y + 30, 38, 19))


def put_pod(cx, y, left, right):
    place(lambda: pod(cx, y, left, right), y + 35, (cx - 45, y + 4, 90, 30))


def coffee_table(x, y):
    def on_top():
        rect(x + 4, y + 5, 8, 10, "le1")
        rect(x + 4, y + 5, 8, 1, "le2")
        rect(x + 4, y + 14, 8, 1, "cr1")
        box(x + 7, y + 21, 6, 6, "cr2")

    put_desk(x, y, 18, 32, 7, *WALNUT, extras=on_top)


def drawers(xs, y, w, h, fill, edge, handle=True):
    for x in xs:
        box(x, y, w, h, fill, edge)
        if handle:
            rect(x + w // 2 - 2, y + h // 2, 4, 1, "br2")


WALNUT = "wal2", "wal1", "wal3", "ink"
OAK = "oak1", "oak0", "oak3", "wal1"


def head_office(cx, person, rug_colour):
    """A department head's rug, desk and two guest chairs."""
    rug(cx - 62, 74, 124, 88, rug_colour)

    def draw():
        leather(cx - 13, 70, 26, 30)
        rect(cx - 8, 75, 1, 1, "br1")
        rect(cx + 7, 75, 1, 1, "br1")
        seated(cx - 8, 76, *person)
        desk(cx - 32, 96, 64, 17, 14, *WALNUT)
        drawers((cx - 28, cx + 12), 115, 16, 9, "wal2", "wal0")
        box(cx - 8, 115, 16, 9, "wal1", "wal0")
        blotter(cx - 13, 99)
        lamp(cx + 18, 90)

    place(draw, 127, (cx - 13, 82, 26, 18), (cx - 32, 100, 64, 27))
    put_chair_back(cx - 24, 134)
    put_chair_back(cx + 6, 134)


def blotter(x, y):
    rect(x, y, 26, 11, "le0")
    rect(x + 1, y + 1, 24, 9, "g1")
    rect(x + 8, y + 2, 11, 8, "cr2")
    rect(x + 8, y + 9, 11, 1, "cr0")
    rect(x + 10, y + 4, 7, 1, "cr0")


# ---- rooms


def org_chart(cx):
    box(cx - 25, 18, 50, 30, "wal2")
    rect(cx - 24, 19, 48, 1, "wal3")
    rect(cx - 22, 21, 44, 24, "oak3")
    box(cx - 5, 22, 10, 7, "cr2", "le0")
    rect(cx, 29, 1, 4, "le0")
    rect(cx - 14, 32, 29, 1, "le0")
    for x in (cx - 18, cx - 4, cx + 10):
        rect(x + 4, 32, 1, 3, "le0")
        box(x, 35, 9, 7, "cr2", "g1")


def grandfather_clock(x, y):
    shadow(x + 1, y + 48, 18, 3)
    box(x, y, 16, 49, "wal1")
    rect(x + 1, y + 1, 14, 2, "wal3")
    box(x + 2, y + 4, 12, 12, "cr2", "br0")
    rect(x + 8, y + 6, 1, 5, "ink")
    rect(x + 8, y + 10, 3, 1, "ink")
    box(x + 4, y + 19, 8, 22, "ink", "wal0")
    rect(x + 8, y + 20, 1, 12, "br1")
    rect(x + 6, y + 31, 4, 4, "br2")
    rect(x + 1, y + 44, 14, 1, "wal3")


def compass(cx, cy):
    """The compass rose set into the lobby floor."""
    for r, c in ((33, "wal2"), (31, "oak3"), (28, "wal2"), (27, "oak0"), (12, "wal2")):
        ellipse(cx - r, cy - r, cx + r, cy + r, c)
    for dx, dy in ((0, -1), (1, 0), (0, 1), (-1, 0)):
        px, py = -dy, dx
        tip = cx + dx * 26, cy + dy * 26
        polygon([tip, (cx + px * 7, cy + py * 7), (cx, cy)], "g1")
        polygon([tip, (cx - px * 7, cy - py * 7), (cx, cy)], "cr1")
    for dx, dy in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
        points = (15, 15), (7, 2), (2, 7)
        polygon([(cx + dx * a, cy + dy * b) for a, b in points], "br1")
    ellipse(cx - 3, cy - 3, cx + 3, cy + 3, "br2")


def chess_table(x, y):
    shadow(x + 1, y + 22, 22, 3)
    box(x, y, 22, 22, "wal2")
    rect(x + 1, y + 1, 20, 15, "cr2")
    for j in range(4):
        for i in range(5):
            if (i + j) % 2:
                rect(x + 1 + i * 4, y + 1 + j * 4, 4, min(4, 15 - j * 4), "wal1")
    rect(x + 1, y + 16, 20, 1, "ink")
    for a, b, c in ((4, 0, "ink"), (16, 2, "br2"), (12, 8, "br2"), (8, 6, "ink")):
        rect(x + a, y + b, 2, 5, c)


def reception(cx, y):
    def draw():
        leather(cx - 10, y - 23, 20, 26)
        seated(cx - 8, y - 20, "brown", 1, G, "br1", True)
        desk(cx - 38, y, 76, 16, 18, *WALNUT)
        for x in (cx - 34, cx - 11, cx + 12):
            box(x, y + 20, 22, 11, "wal2", "wal0")
            rect(x + 1, y + 21, 20, 1, "wal3")
        rect(cx - 3, y + 23, 6, 5, "br1")
        rect(cx - 3, y + 23, 6, 1, "br2")
        laptop(cx + 12, y - 5)
        paper(cx - 16, y + 4)
        lamp(cx - 32, y - 6)
        rect(cx + 30, y + 7, 5, 3, "br2")  # bell
        rect(cx + 29, y + 10, 7, 1, "br0")
        rect(cx + 32, y + 6, 1, 1, "br0")

    place(draw, y + 34, (cx - 10, y - 10, 20, 14), (cx - 38, y + 4, 76, 30))


def lobby():
    begin(400, 352)
    shell([16, 80, 144, 256, 320, 384])
    back_door(112, "executive", "ceo")
    back_door(288, "conference", "conf")
    side_exit("left", 96, "cfo", "cfo")
    side_exit("left", 266, "coo", "coo")
    side_exit("right", 96, "cao", "cao")
    side_exit("right", 266, "break", "brk", tile=True)
    picture(352, 0, 2)
    org_chart(200)
    place(lambda: grandfather_clock(36, 14), 63, (36, 50, 16, 13))
    compass(200, 228)
    # front entrance, closed for now
    rect(176, 336, 48, 16, "oak0")
    rect(176, 336, 48, 1, "wal0")
    rect(177, 337, 46, 1, "oak2")
    rect(199, 336, 2, 16, "ink")
    for x in (194, 203):
        rect(x, 343, 3, 3, "br2")
    for x in (168, 223):
        box(x, 329, 9, 23, "wal2")
        rect(x + 1, 330, 7, 1, "wal3")
    box(179, 313, 42, 20, "g1", "g0")
    rect(182, 316, 36, 14, "g2")
    rect(183, 317, 34, 12, "g1")
    reception(200, 138)
    rug(24, 146, 92, 70, "r")
    put_couch(20, 148, 28, 66, "right")
    put_couch(92, 150, 24, 30, "left", "l", 1)
    put_couch(92, 183, 24, 30, "left", "l", 1)
    coffee_table(58, 160)
    rug(294, 148, 84, 58, "c")
    put_couch(296, 158, 24, 32, "right", "l", 1)
    put_couch(352, 158, 24, 32, "left", "l", 1)
    place(lambda: chess_table(325, 163), 185, (325, 167, 22, 18))
    put_ficus(146, 328)
    put_ficus(254, 328)
    return finish()


def cfo():
    begin(368, 280)
    shell([16, 72, 136, 200, 276, 352])
    side_exit("right", 116, "lobby")
    put_shelf(25, 13)
    picture(104, 0, 1)
    chartboard(168, 0)
    certs(238, 0)
    place(lambda: safe(301, 35), 65, (301, 50, 26, 15))
    put_snake(262, 71)
    head_office(88, ("blond", 0, N, "le1"), "g")
    put_pod(238, 92, ("brown", 0, N), ("dark", 1, M))
    put_pod(238, 168, ("grey", 0, G), ("red", 0, N))
    put_pod(88, 206, ("dark", 2, L), ("brown", 1, G))
    put_cabinet(150, 214)
    put_cabinet(178, 214)
    put_ficus(326, 256)
    return finish()


def coo():
    begin(368, 280)
    shell([16, 80, 144, 208, 280, 352])
    side_exit("right", 116, "lobby")
    put_shelf(28, 13, 2)
    kanban(112, 0)
    kanban(176, 0)
    picture(244, 0, 3)
    chartboard(316, 0)
    put_snake(280, 71)
    head_office(88, ("dark", 2, M, "g1"), "r")
    put_pod(238, 92, ("red", 0, G), ("dark", 2, L))
    put_pod(238, 168, ("blond", 0, L), ("dark", 1, N))
    put_pod(88, 206, ("brown", 1, N), ("grey", 0, G))

    def crates():
        crate(150, 232)
        crate(178, 232)
        crate(164, 214, 24, 20)

    place(crates, 254, (150, 234, 54, 20))
    put_ficus(326, 256)
    return finish()


def cao():
    begin(368, 280)
    shell([16, 88, 160, 232, 304, 352])
    side_exit("left", 116, "lobby")
    certs(52, 0)
    picture(128, 0, 4)
    put_shelf(178, 13, 1)
    put_shelf(250, 13, 4)
    put_shelf(309, 13, 6)
    put_snake(100, 71)
    head_office(280, ("red", 0, L, "br1", True), "c")
    put_pod(130, 92, ("dark", 1, G), ("grey", 0, N))
    put_pod(130, 168, ("brown", 0, L), ("dark", 2, M))
    put_pod(280, 206, ("blond", 1, N), ("brown", 0, G))
    put_cabinet(162, 214)
    put_cabinet(190, 214)
    put_ficus(42, 256)
    return finish()


def executive():
    begin(368, 280)
    shell([16, 72, 136, 200, 276, 352])
    south_exit(248, "lobby")
    put_shelf(25, 13)
    place(lambda: fireplace(104, 0), 67, (81, 50, 46, 17))
    picture(168, 0)
    window(238, 0)
    window(314, 0)
    put_snake(168, 71)
    rug(38, 86, 132, 84, "g")

    def ceo_desk():
        leather(91, 78, 26, 30)
        rect(96, 83, 1, 1, "br1")
        rect(111, 83, 1, 1, "br1")
        seated(96, 84, "grey")
        desk(68, 104, 72, 17, 14, *WALNUT)
        drawers((72, 120), 123, 16, 9, "wal2", "wal0")
        box(92, 123, 24, 9, "wal1", "wal0")
        blotter(91, 107)
        lamp(125, 98)

    place(ceo_desk, 135, (91, 90, 26, 18), (68, 108, 72, 27))
    put_chair_back(76, 142)
    put_chair_back(112, 142)
    rug(236, 84, 80, 68, "c")

    def apprentice_desk():  # the player's own desk, so the chair is empty
        leather(266, 82, 20, 26)
        desk(248, 104, 56, 14, 13, *OAK)
        drawers((280,), 119, 19, 9, "oak1", "wal1")
        box(253, 119, 24, 9, "oak0", "wal1")
        laptop(283, 99)
        paper(262, 107)
        lamp(253, 96)

    place(apprentice_desk, 131, (266, 94, 20, 14), (248, 108, 56, 23))
    put_cabinet(322, 72)
    rug(24, 184, 104, 66, "r")
    put_couch(20, 186, 28, 62, "right")
    put_couch(100, 200, 24, 32, "left", "l", 1)
    coffee_table(60, 198)
    put_ficus(328, 256)
    return finish()


def conference():
    begin(304, 220)
    shell([16, 72, 116, 188, 232, 288])
    south_exit(80, "lobby")
    window(44, 0)
    window(260, 0)
    box(120, 18, 64, 30, "wal2")
    rect(121, 19, 62, 1, "wal3")
    rect(123, 21, 58, 24, "cr2")
    rect(127, 41, 32, 1, "wal0")
    rect(127, 25, 1, 17, "wal0")
    for i, h in enumerate((4, 7, 6, 10, 14)):
        rect(131 + i * 6, 41 - h, 4, h, ("g2", "g2", "le1", "g2", "br1")[i])
    for k in range(4):
        rect(164, 26 + k * 4, 1, 1, "le1")
        rect(167, 26 + k * 4, 11 if k % 2 else 8, 1, "cr0")
    rug(40, 72, 224, 106, "g")
    seats = (90, 124, 160, 194)
    for x in seats:
        put_chair_front(x, 76)

    def on_table():
        for x, w, y in ((86, 12, 101), (190, 16, 104), (100, 12, 122)):
            rect(x, y, w, 1, "wal1")
        for x in (96, 130, 166, 200):
            paper(x, 100)
            paper(x, 114)
        box(143, 105, 18, 12, "le0")
        rect(145, 107, 14, 8, "cr2")
        rect(151, 107, 2, 8, "cr0")

    put_desk(80, 95, 144, 32, 8, *WALNUT, extras=on_table)
    put_couch(50, 96, 24, 32, "right", "l", 1)
    put_couch(230, 96, 24, 32, "left", "l", 1)
    for x in seats:
        put_chair_back(x, 141)
    place(lambda: globe(32, 170), 197, (25, 188, 15, 9))
    put_snake(272, 198)
    return finish()


def break_room():
    begin(240, 208)
    tiled_shell([16, 72, 144, 184, 224])
    side_exit("left", 96, "lobby")
    picture(44, 0, 5, 34)
    for x, n in ((80, 4), (149, 2)):
        for k in range(n):
            box(x + k * 15, 17, 16, 17, "g2", "g0")
            rect(x + k * 15 + 1, 18, 14, 1, "g3")
            rect(x + k * 15 + 6, 30, 4, 1, "br2")
    put_snake(30, 73)

    def fridge():
        shadow(188, 82, 32, 3)
        box(188, 28, 30, 56, "cr1")
        rect(189, 29, 28, 4, "cr2")
        rect(189, 48, 28, 1, "ink")
        rect(192, 39, 2, 7, "br0")
        rect(192, 53, 2, 11, "br0")
        rect(202, 54, 8, 7, "g3")
        rect(205, 52, 2, 3, "le1")

    place(fridge, 84, (188, 56, 30, 28))

    def counter():
        desk(60, 46, 124, 14, 22, "cr0", "g1", "cr2", "g0")
        for k in range(6):
            box(63 + k * 20, 64, 18, 15, "g2", "g0")
            rect(71 + k * 20, 67, 4, 1, "br2")
        box(66, 34, 19, 20, "le1")  # coffee machine
        rect(67, 35, 17, 3, "le2")
        rect(70, 41, 11, 8, "ink")
        rect(74, 45, 4, 4, "cr2")
        for x in (90, 98):
            box(x, 48, 6, 6, "cr2")
        box(112, 48, 26, 9, "st1")  # sink
        rect(114, 50, 22, 5, "st0")
        rect(124, 41, 2, 9, "br1")
        rect(124, 41, 7, 2, "br1")
        box(150, 40, 24, 16, "st1")  # microwave
        rect(152, 42, 14, 11, "ink")
        rect(168, 43, 4, 2, "br2")
        rect(168, 48, 4, 2, "cr2")

    place(counter, 82, (60, 56, 124, 26))
    place(lambda: table(78, 146), 183, (36, 164, 84, 13), (52, 146, 54, 34), (70, 140, 18, 8))
    rug(150, 118, 72, 68, "r")
    put_couch(194, 120, 28, 62, "left")
    coffee_table(166, 134)
    return finish()


ROOMS = {
    "lobby": ("Lobby", lobby),
    "executive": ("Executive Office", executive),
    "conference": ("Conference Room", conference),
    "cfo": ("Finance · CFO", cfo),
    "coo": ("Operations · COO", coo),
    "cao": ("Administration · CAO", cao),
    "break": ("Break Room", break_room),
}
