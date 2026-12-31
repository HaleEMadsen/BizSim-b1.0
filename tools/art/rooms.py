"""The rooms of the office. Each function draws one room and returns its data.

Rugs and wall decorations are drawn straight onto the floor or wall. Anything the
player can bump into or walk behind goes through kit.place().
"""

from kit import *

# ---- furniture that comes with its own footprint


def put_desk(x, y, w, top, front, *colours, extras=lambda: None, kind=None, info=None):
    def draw():
        desk(x, y, w, top, front, *colours)
        extras()

    area = x, y + 4, w, top + front - 4
    n = place(draw, y + top + front, area)
    if kind:
        use(kind, area, n, info=info)
    return n


def put_couch(x, y, w, h, face, colour="g", seats=2, from_below=False):
    """`from_below` is for armchairs pulled up to a table, with no room in front."""
    n = place(lambda: couch(x, y, w, h, face, colour, seats), y + h, (x, y + 6, w, h - 6))
    each = (h - 20) // seats
    front = x + w + 7 if face == "right" else x - 7
    for k in range(seats):
        top = y + 8 + k * each
        sit = [face, x + w - 20 if face == "right" else x - 2, top + each // 2 - 18, y + h + 0.5]
        corner = x + w if face == "right" else x
        at = [corner, y + h + 7] if from_below else [front, top + each // 2 + 4]
        use("sofa", (x, y + 6, w, h - 6), n, at, sit, [x + w // 2, top + each // 2])


def put_chair_front(x, y):
    """A chair facing the viewer, tucked in behind a table drawn after it."""
    n = place(lambda: chair_front(x, y), y + 24, (x + 1, y + 8, 18, 15))
    use("chair", (x + 1, y + 8, 18, 15), n, [x + 27, y + 16], ["down", x + 2, y + 1, y + 24.5])


def put_chair_back(x, y, side=1):
    """A chair seen from behind. People get in from its left (-1) or right (1)."""
    beside = x + 27 if side > 0 else x - 7
    n = place(lambda: chair_back(x, y), y + 23, (x + 1, y + 8, 18, 14))
    use("chair", (x + 1, y + 8, 18, 14), n, [beside, y + 17], ["up", x + 2, y - 11, y + 22.5])


def put_ficus(cx, bottom):
    area = cx - 10, bottom - 14, 20, 14
    use("plant", area, place(lambda: ficus(cx, bottom - 218), bottom, area))


def put_snake(cx, bottom):
    area = cx - 9, bottom - 13, 18, 13
    use("plant", area, place(lambda: snake(cx, bottom - 79), bottom, area))


def put_cabinet(x, y, info):
    area = x, y + 12, 26, 24
    use("cabinet", area, place(lambda: cabinet(x, y), y + 36, area), info=info)


def put_shelf(x, y, books=0, info=None):
    area = x, y + 30, 38, 19
    use("books", area, place(lambda: shelf(x, y, books), y + 49, area), info=info)


def on_wall(kind, cx, w=36, stand=None, info=None):
    use(kind, (cx - w // 2, 40, w, 16), None, [stand or cx, 63], info=info)


def put_pod(cx, y, team, on_left, on_right=None, left="staff", right="staff", right_team=None):
    """Staff desks, one for each of `left` and `right` that is not None. `on_left` and
    `on_right` dress each desk; see kit.pod_desk(). `right_team` is for a desk lent to
    another team."""
    sides = []
    for who, face, side in ((left, "right", -1), (right, "left", 1)):
        if who is None:
            continue
        sides.append(side)
        x = cx - 46 if side < 0 else cx + 24
        place(lambda: office_chair(x, y - 13, face), y + 17, (x + 1, y + 5, 20, 13))
        aisle = [cx + side * 37, y + 26]  # beside the chair, never behind it
        behind = [cx + side * 55, y + 16, face]
        visit = [cx + side * 14, y + 41, "up"]
        stand = [cx + side * 34, y + 10]
        area = [x, y + 4, 22, 14]
        seat(who, face, x, y - 13, y + 18, stand, aisle, visit, area, behind, team=side > 0 and right_team or team)
        if who == "spare":
            use("spare-desk", area, None, aisle, [face, x, y - 13, y + 18])
    clutter = {-1: on_left, 1: on_right}
    left_edge = cx - 28 if -1 in sides else cx
    solid = left_edge, y + 4, 28 * len(sides), 30
    place(lambda: pod_desk(cx, y, sides, clutter), y + 35, solid)


def lead_desk(cx, y, team, first, second):
    """A team lead's own desk: bigger than a staff desk, smaller than a director's."""
    left = cx - 28
    place(lambda: leather(cx - 11, y - 22, 22, 26), y + 29, (cx - 11, y - 10, 22, 14))

    def draw():
        desk(left, y, 56, 17, 14, "oak0", "wal3", "oak1", "wal1")
        drawers((left + 4, left + 38), y + 19, 14, 9, "wal3", "wal1")
        box(cx - 8, y + 20, 16, 7, "br1", "wal0")  # nameplate
        rect(cx - 5, y + 23, 10, 1, "wal1")
        paper(cx - 4, y + 4)
        first(cx - 25, y + 3)
        second(cx + 12, y + 3)

    area = left, y + 4, 56, 27
    place(draw, y + 31, area)
    seat(
        "staff",
        "down",
        cx - 8,
        y - 20,
        y + 30,
        stand=[cx, y + 3],
        aisle=[cx - 38, y + 4],
        visit=[cx + 10, y + 38, "up"],
        area=[cx - 11, y - 14, 22, 14],
        rise=[cx - 20, y + 1],
        team=team,
        rank=2,
    )


def coffee_table(x, y):
    """Low oak table with magazines and a bowl of apples."""

    def on_top():
        box(x + 7, y + 4, 8, 10, "g2")
        box(x + 3, y + 7, 8, 10, "cr1")
        rect(x + 5, y + 9, 4, 2, "le1")
        rect(x + 5, y + 13, 4, 1, "cr0")
        ellipse(x + 4, y + 21, x + 14, y + 29, "ink")
        ellipse(x + 5, y + 22, x + 13, y + 28, "wal3")
        for dx, dy, colour in ((6, 23, "le2"), (9, 22, "g3"), (9, 25, "le2")):
            rect(x + dx, y + dy, 3, 3, colour)

    return put_desk(x, y, 18, 32, 5, *OAK, extras=on_top, kind="magazine", info="market")


def drawers(xs, y, w, h, fill, edge, handle=True):
    for x in xs:
        box(x, y, w, h, fill, edge)
        if handle:
            rect(x + w // 2 - 2, y + h // 2, 4, 1, "br2")


WALNUT = "wal2", "wal1", "wal3", "ink"
OAK = "oak1", "oak0", "oak3", "wal1"


def high_backed_chair(x, y):
    leather(x, y, 26, 30)
    rect(x + 5, y + 5, 1, 1, "br1")
    rect(x + 20, y + 5, 1, 1, "br1")


def boss_desk(who, cx, y, w=64, rank=3):
    """A walnut desk with its owner behind it and two guest chairs in front."""
    left = cx - w // 2
    place(lambda: high_backed_chair(cx - 13, y - 26), y + 29, (cx - 13, y - 14, 26, 18))

    def draw():
        desk(left, y, w, 17, 14, *WALNUT)
        drawers((left + 4, left + w - 20), y + 19, 16, 9, "wal2", "wal0")
        box(left + 24, y + 19, w - 48, 9, "wal1", "wal0")
        blotter(cx - 13, y + 3)
        lamp(cx + w // 2 - 14, y - 6)

    area = left, y + 4, w, 27
    place(draw, y + 31, area)
    seat(
        who,
        "down",
        cx - 8,
        y - 20,
        y + 30,
        stand=[cx, y + 3],
        aisle=[cx - 22, y - 2],
        visit=[cx + w // 2 + 9, y + 22, "left"],
        area=[cx - 13, y - 14, 26, 14],
        rank=rank,
    )
    put_chair_back(cx - 26, y + 38, -1)
    put_chair_back(cx + 6, y + 38)


def head_office(who, cx, rug_colour):
    rug(cx - 62, 74, 124, 88, rug_colour)
    boss_desk(who, cx, 96)


def blotter(x, y):
    rect(x, y, 26, 11, "le0")
    rect(x + 1, y + 1, 24, 9, "g1")
    rect(x + 8, y + 2, 11, 8, "cr2")
    rect(x + 8, y + 9, 11, 1, "cr0")
    rect(x + 10, y + 4, 7, 1, "cr0")


def stand_on_floor(draw, x, y, w, h, deep=12, kind=None, at=None):
    """Something `w` by `h` with its base on the floor, `deep` pixels of it in the way.
    With a `kind`, the player can take a closer look at it: see src/curios.js."""
    area = x, y + h - deep, w, deep
    n = place(lambda: draw(x, y), y + h, area)
    if kind:
        use(kind, area, n, at)


# ---- rooms


def put_printer(x, y):
    body = x, y + 24, 30, 14
    use("printer", body, place(lambda: printer(x, y), y + 38, body))


def org_chart(cx):
    box(cx - 25, 18, 50, 30, "wal2")
    rect(cx - 24, 19, 48, 1, "wal3")
    rect(cx - 22, 21, 44, 24, "oak3")
    box(cx - 5, 22, 10, 7, "cr2", "le0")
    rect(cx, 29, 1, 4, "le0")
    rect(cx - 16, 32, 33, 1, "le0")
    for x in (cx - 20, cx - 9, cx + 2, cx + 13):
        rect(x + 3, 32, 1, 3, "le0")
        box(x, 35, 8, 7, "cr2", "g1")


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
    for a, b, c in ((4, 0, "ink"), (16, 2, "br2")):  # the game moves the other two
        rect(x + a, y + b, 2, 5, c)


def appointment_book(cx, y):
    """Open on the desk, half filled in, with today's page marked."""
    box(cx - 11, y, 22, 12, "le1")
    rect(cx - 9, y + 1, 18, 10, "cr2")
    rect(cx, y + 1, 1, 10, "cr0")
    for row in range(3, 10, 2):
        rect(cx - 7, y + row, 5, 1, "wal3")
    for row in (3, 5):
        rect(cx + 2, y + row, 5, 1, "wal3")
    rect(cx + 6, y + 9, 2, 4, "g2")


def reception(cx, y):
    place(lambda: leather(cx - 10, y - 23, 20, 26), y + 32, (cx - 10, y - 10, 20, 14))

    def draw():
        desk(cx - 38, y, 76, 16, 18, *WALNUT)
        for x in (cx - 34, cx - 11, cx + 12):
            box(x, y + 20, 22, 11, "wal2", "wal0")
            rect(x + 1, y + 21, 20, 1, "wal3")
        rect(cx - 3, y + 23, 6, 5, "br1")
        rect(cx - 3, y + 23, 6, 1, "br2")
        laptop(cx + 12, y - 5)
        appointment_book(cx, y + 2)
        box(cx - 22, y + 6, 9, 7, "le1")  # telephone
        rect(cx - 23, y + 5, 11, 2, "ink")
        rect(cx - 20, y + 9, 5, 3, "cr2")
        lamp(cx - 32, y - 6)
        rect(cx + 30, y + 7, 5, 3, "br2")  # bell
        rect(cx + 29, y + 10, 7, 1, "br0")
        rect(cx + 32, y + 6, 1, 1, "br0")

    area = cx - 38, y + 4, 76, 30
    use("bell", area, place(draw, y + 34, area))
    seat(
        "receptionist",
        "down",
        cx - 8,
        y - 20,
        y + 33,
        stand=[cx, y + 3],
        aisle=[cx - 20, y - 2],
        visit=[cx, y + 42, "up"],
        area=[cx - 10, y - 10, 20, 14],
        team="Front desk",
    )


def front_doors(cx):
    """The way out to the yard: two oak doors, folded back against their posts."""
    south_exit(cx, "yard")
    top = 336
    for x, handle in ((cx - 28, cx - 23), (cx + 20, cx + 22)):
        box(x, top - 9, 9, 25, "oak0")
        rect(x + 1, top - 8, 7, 1, "oak2")
        rect(x + 2, top - 5, 5, 8, "sky")
        rect(handle, top + 7, 2, 3, "br2")


def lobby():
    begin(400, 352)
    shell([16, 80, 144, 256, 320, 384])
    back_door(112, "executive", "ceo")
    back_door(288, "conference", "conf")
    side_exit("left", 96, "cfo", "cfo")
    side_exit("left", 266, "coo", "coo")
    side_exit("right", 96, "hr", "hr")
    side_exit("right", 266, "break", "brk", tile=True)
    back_door(352, "sales", "sales")
    org_chart(200)
    on_wall("org-chart", 200, 50, info="org-chart")
    clock = 36, 50, 16, 13
    use("clock", clock, place(lambda: grandfather_clock(36, 14), 63, clock))
    compass(200, 228)
    front_doors(200)
    use("front-door", (176, 336, 48, 16), None, [200, 328])
    reception(200, 138)
    rug(24, 146, 92, 70, "r")
    put_couch(20, 148, 28, 66, "right")
    put_couch(92, 148, 24, 30, "left", "l", 1)
    put_couch(92, 184, 24, 30, "left", "l", 1)
    coffee_table(58, 160)
    rug(294, 148, 84, 58, "c")
    put_couch(296, 158, 24, 32, "right", "l", 1, from_below=True)
    put_couch(352, 158, 24, 32, "left", "l", 1, from_below=True)
    chess = 325, 167, 22, 18
    use("chess", chess, place(lambda: chess_table(325, 163), 185, chess))
    put_ficus(146, 328)
    put_ficus(254, 328)
    return finish()


DEPARTMENT = 496, 368
ROWS = 94, 184, 274  # one per team: the lead's desk, then the staff desks


def cfo():
    begin(432, 368)
    shell([16, 80, 148, 216, 284, 352, 416])
    side_exit("right", 122, "lobby")
    put_shelf(28, 13, info="accounting")
    picture(114, 0, 1)
    chartboard(182, 0)
    on_wall("chart", 182, info="recurring")
    certs(250, 0)
    on_wall("certificates", 250, info="credentials")
    world_clocks(318, 0)
    vault = 371, 50, 26, 15
    use("safe", vault, place(lambda: safe(371, 35), 65, vault))
    head_office("cfo", 88, "g")
    accounts, middle, corp = ROWS
    lead_desk(200, accounts, "Accounting", calculator, ledger)
    put_pod(306, accounts, "Accounting", (calculator, 10, pens), (ledger, 3, desk_mug))
    for x, info in ((172, "income"), (200, "balance"), (228, "cash")):
        put_cabinet(x, middle - 2, info)
    put_pod(306, middle, "Accounting", (stamp, 11, cactus), (calculator, 2, None))
    stand_on_floor(ticker, 384, 200, 23, 35, kind="ticker")
    lead_desk(200, corp, "Corporate Development", folders, ledger)
    put_pod(306, corp, "Corporate Development", (folders, 5, apple), None, right="spare")
    nook("stool", meeting_table(84, 218), [66, 222, 36, 18])
    stand_on_floor(trophies, 30, 312, 58, 32, 20, "trophies")
    put_snake(124, 347)
    put_printer(240, 300)
    put_ficus(392, 344)
    return finish()


def coo():
    begin(*DEPARTMENT)
    shell([16, 80, 148, 216, 284, 352, 420, 480])
    side_exit("right", 122, "lobby")
    # This bookcase is also the way into the storage closet.
    bookcase = place(lambda: shelf(28, 13, 2), 60)
    use("books", (28, 43, 38, 19), bookcase)
    hidden_door(47, "storage", bookcase)
    for cx, info in ((114, "sprint"), (182, "onboarding")):
        kanban(cx, 0)
        on_wall("planning", cx, 44, info=info)
    picture(250, 0, 3)
    window(318, 0)
    on_wall("window", 318)
    chartboard(386, 0)
    on_wall("chart", 386, info="support")
    back_door(450, "servers", "srv")
    put_snake(206, 347)
    head_office("coo", 88, "r")
    stand_on_floor(water_cooler, 104, 298, 15, 36, kind="cooler")
    engineering, product, success = ROWS
    lead_desk(200, engineering, "Engineering", phone_mockup, stickies)
    put_pod(306, engineering, "Engineering", (stickies, 3, desk_mug), (phone_mockup, 10, cactus))
    put_pod(412, engineering, "Engineering", (phone_mockup, 6, None), (stickies, 12, desk_mug))
    lead_desk(200, product, "Product", clipboard, stickies)
    put_pod(306, product, "Product", (clipboard, 11, None), (phone_mockup, 2, pens))
    put_pod(412, product, "Engineering", (stickies, 4, apple), (phone_mockup, 3, note))
    lead_desk(200, success, "Customer Success", headset, photo_frame)
    put_pod(306, success, "Customer Success", (headset, 2, apple), (headset, 9, note))
    last = (headset, 10, cactus), (binders, 2, desk_mug)
    put_pod(412, success, "Customer Success", *last, right_team="Engineering")

    def crates():
        crate(30, 312)
        crate(58, 312)
        crate(44, 294, 24, 20)

    stack = 30, 314, 54, 20
    place(crates, 334, stack)
    planning = 58, 214, 60, 32
    n = place(lambda: planning_table(58, 210), 246, planning)
    use("blueprints", planning, n, info="process")
    nook("blueprints", n, [62, 213, 52, 20], [[74, 253], [102, 253], [127, 234]])
    put_ficus(460, 344)
    return finish()


def sales():
    begin(*DEPARTMENT)
    shell([16, 80, 148, 216, 284, 352, 420, 480])
    south_exit(234, "lobby")
    picture(46, 0, 2)
    chartboard(114, 0)
    on_wall("chart", 114, info="pipeline")
    kanban(182, 0)
    on_wall("planning", 182, 44, info="campaigns")
    route_map(250, 0)
    on_wall("map", 250, info="territories")
    picture(318, 0, 4)
    window(386, 0)
    on_wall("window", 386)
    put_shelf(432, 13, 1, "market")
    head_office("vp-sales", 408, "r")
    selling, middle, marketing = ROWS
    lead_desk(76, selling, "Sales", headset, folders)
    put_pod(182, selling, "Sales", (headset, 2, desk_mug), (folders, 3, cactus))
    put_pod(288, selling, "Sales", (headset, 11, None), (headset, 2, note))
    at_gong = 60, middle + 26, 34, 12
    use("gong", at_gong, place(lambda: gong(60, middle - 6), middle + 38, at_gong))
    put_pod(182, middle, "Sales", (headset, 9, apple), None, right="spare")
    stand_on_floor(trophies, 262, middle + 2, 58, 32, 20, "trophies")
    lead_desk(76, marketing, "Marketing", stickies, phone_mockup)
    put_pod(182, marketing, "Marketing", (draft, 2, desk_mug), (stickies, 11, pens))
    put_pod(288, marketing, "Marketing", (swatches, 4, cactus), right=None)
    rug(356, 206, 104, 66, "c")
    nook("stool", meeting_table(408, 226), [390, 230, 36, 18])
    stand_on_floor(water_cooler, 352, 312, 15, 36, kind="cooler", at=[376, 348])
    put_cabinet(314, 310, "accounts")
    put_snake(28, 347)
    put_ficus(456, 344)
    return finish()


def hr():
    begin(*DEPARTMENT)
    shell([16, 76, 144, 212, 280, 348, 416, 480])
    side_exit("left", 122, "lobby")
    certs(46, 0)
    on_wall("certificates", 46, info="credentials")
    picture(110, 0, 4)
    for n, x in enumerate((160, 228, 296, 364, 432)):
        put_shelf(x, 13, n * 2 + 1, "law")
    put_snake(80, 71)
    head_office("vp-hr", 408, "c")
    stand_on_floor(lambda x, y: justice(x + 9, y), 76, 178, 19, 47, 16, "justice")
    stand_on_floor(notice_board, 322, 309, 54, 42, 8)
    use("notices", (322, 343, 54, 8), None, [349, 336], info="calendar")
    stand_on_floor(water_cooler, 142, 312, 15, 36, kind="cooler", at=[168, 348])
    people, legal, office = ROWS
    lead_desk(296, people, "People", photo_frame, candy_jar)
    put_pod(190, people, "People", None, (photo_frame, 3, cactus), left="spare")
    lead_desk(296, legal, "Legal", scales, law_books)
    put_pod(190, legal, "Legal", (law_books, 1, desk_mug), (binders, 10, None))
    lead_desk(296, office, "Office", clipboard, candy_jar)
    put_pod(190, office, "Office", (parcel, 12, pens), (clipboard, 2, note))
    stand_on_floor(stock_rack, 66, 306, 64, 32, 14)
    put_printer(234, 300)
    for x, info in ((382, "staffing"), (410, "contracts"), (438, "register")):
        put_cabinet(x, 310, info)
    # reading corner
    rug(362, 196, 104, 66, "r")
    put_couch(358, 198, 28, 62, "right")
    put_couch(438, 212, 24, 32, "left", "l", 1, from_below=True)
    nook("sofa", coffee_table(398, 210), [399, 212, 16, 26])
    put_ficus(40, 344)
    return finish()


def meeting_table(cx, y):
    """Round table with three stools."""
    top = cx - 9, y - 12, 18, 8
    n = place(lambda: stool(cx, y - 12), y + 1, top)
    use("stool", top, n, [cx + 17, y - 5], ["down", cx - 8, y - 20, y + 1.5])
    place(lambda: table(cx, y), y + 36, (cx - 42, y + 18, 84, 13), (cx - 26, y, 54, 34))
    for side, face in ((-1, "right"), (1, "left")):
        x = cx + side * 34
        sit = [face, x - 11, y - 5, y + 36.5]
        use("stool", (x - 8, y + 14, 16, 14), n + 1, [x, y + 37], sit)
    return n + 1


def planning_table(x, y):
    desk(x, y, 60, 27, 9, *OAK)
    rect(x + 6, y + 4, 34, 18, "sky")
    rect(x + 6, y + 4, 34, 1, "cr2")
    for a, b, w, h in (
        (10, 8, 10, 1),
        (10, 8, 1, 9),
        (20, 8, 1, 9),
        (10, 17, 22, 1),
        (26, 11, 8, 1),
    ):
        rect(x + a, y + b, w, h, "navy")
    paper(x + 46, y + 6)
    rect(x + 44, y + 17, 10, 1, "br1")


def executive():
    begin(368, 280)
    shell([16, 72, 136, 200, 276, 352])
    south_exit(248, "lobby")
    put_shelf(25, 13, info="management")
    hearth = 81, 50, 46, 17
    use("fireplace", hearth, place(lambda: fireplace(104, 0), 67, hearth))
    picture(168, 0)
    on_wall("picture", 168, stand=143)
    for cx in (238, 314):
        window(cx, 0)
        on_wall("window", cx)
    put_snake(168, 71)
    rug(38, 86, 132, 84, "g")

    boss_desk("ceo", 104, 104, 72, rank=4)
    rug(236, 84, 80, 68, "c")

    place(lambda: leather(266, 82, 20, 26), 129, (266, 94, 20, 14))

    def apprentice_desk():
        desk(248, 104, 56, 14, 13, *OAK)
        drawers((280,), 119, 19, 9, "oak1", "wal1")
        box(253, 119, 24, 9, "oak0", "wal1")
        laptop(283, 99)
        paper(262, 107)
        lamp(253, 96)

    n = place(apprentice_desk, 131, (248, 108, 56, 23))
    use("my-desk", (248, 94, 56, 37), n, [296, 103], ["down", 268, 85, 130])
    put_cabinet(322, 72, "glance")
    rug(24, 184, 104, 66, "r")
    put_couch(20, 186, 28, 62, "right")
    put_couch(100, 200, 24, 32, "left", "l", 1)
    coffee_table(66, 198)
    put_ficus(328, 256)
    return finish()


def conference():
    begin(304, 220)
    shell([16, 72, 116, 188, 232, 288])
    south_exit(80, "lobby")
    for cx in (44, 260):
        window(cx, 0)
        on_wall("window", cx)
    box(120, 18, 64, 30, "wal2")
    rect(121, 19, 62, 1, "wal3")
    rect(123, 21, 58, 24, "cr2")
    rect(127, 41, 32, 1, "wal0")
    rect(127, 25, 1, 17, "wal0")
    for k in range(4):
        rect(164, 26 + k * 4, 1, 1, "le1")
        rect(167, 26 + k * 4, 11 if k % 2 else 8, 1, "cr0")
    on_wall("chart", 152, 64, info="quarters")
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
    put_couch(50, 96, 24, 32, "right", "l", 1, from_below=True)
    put_couch(230, 96, 24, 32, "left", "l", 1, from_below=True)
    for x in seats:
        put_chair_back(x, 141)
    stand = 25, 188, 15, 9
    use("globe", stand, place(lambda: globe(32, 170), 197, stand), [48, 194])
    put_snake(272, 198)
    return finish()


def break_room():
    begin(240, 208)
    tiled_shell([16, 72, 144, 184, 224])
    side_exit("left", 96, "lobby")
    picture(44, 0, 5, 34)
    on_wall("picture", 44)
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

    use("fridge", (188, 56, 30, 28), place(fridge, 84, (188, 56, 30, 28)), info="calendar")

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

    n = place(counter, 82, (60, 56, 124, 26))
    use("coffee", (64, 56, 24, 26), n)
    use("sink", (110, 56, 30, 26), n)
    use("microwave", (148, 56, 28, 26), n)
    meeting_table(78, 146)
    rug(150, 118, 72, 68, "r")
    put_couch(194, 120, 28, 62, "left")
    coffee_table(160, 134)
    return finish()


def storage():
    """The closet behind the bookcase in Operations."""
    begin(200, 168)
    shell([16, 100, 184])
    south_exit(100, "coo")
    for x in (24, 112):
        area = x, 54, 64, 14
        use("stores", area, place(lambda: stock_rack(x, 36), 68, area))
    area = 22, 114, 47, 22
    use("archive", area, place(lambda: file_boxes(22, 100), 136, area))
    area = 154, 104, 26, 12
    use("portrait", area, place(lambda: old_portrait(154, 85), 116, area))
    stand_on_floor(mop_and_bucket, 128, 100, 16, 36)
    stand_on_floor(crate, 154, 124, 26, 22)
    return finish()


def servers():
    """The machine room off Operations. Cold, loud and full of small lights."""
    begin(232, 176)
    vented_shell([16, 84, 148, 216])
    south_exit(116, "coo")
    for x, y in ((24, 14), (82, 14), (24, 92)):
        area = x, y + 38, 51, 14
        use("rack", area, place(lambda: server_rack(x, y), y + 52, area))
    area = 150, 52, 44, 21
    n = place(lambda: console(150, 48), 77, (150, 52, 44, 25))
    use("console", area, n, info="servers")
    stand_on_floor(air_conditioner, 186, 92, 24, 48, 14)
    return finish()


def yard():
    """Outside the front door: a lawn, a path and a sign that says where to stand in a fire."""
    W, H = 480, 336
    begin(W, H)
    # grass, and the path across it
    rect(0, 56, W, H - 56, "g3")
    for _ in range(420):
        x, y = random.randint(16, W - 20), random.randint(60, H - 20)
        rect(x, y, random.randint(1, 3), 1, random.choice(["g4", "g4", "g2"]))
    for x, y in ((60, 250), (118, 92), (402, 118), (330, 288), (190, 300), (440, 236)):
        for dx, dy, c in ((0, 0, "br2"), (4, 2, "cr2"), (9, -1, "br2"), (6, 6, "cr2")):
            dot(x + dx, y + dy, c)
    rect(208, 56, 64, H - 56, "st0")
    for r, y in enumerate(range(56, H, 10)):
        for x in range(208 - (r % 2) * 8, 272, 16):
            left, right = max(x, 209), min(x + 15, 271)
            if right > left:
                rect(left, y, right - left, 9, "st2" if (x + r * 3) % 5 else "st1")
    # the front of the building
    stones(0, 0, W, 48)
    rect(0, 0, W, 9, "wal1")
    rect(0, 8, W, 1, "ink")
    rect(0, 1, W, 1, "wal3")
    rect(0, 48, W, 8, "st0")
    rect(0, 55, W, 1, "ink")
    shadow(0, 56, W, 5)
    for x in (48, 112, 176, 304, 368, 432):
        box(x - 17, 13, 34, 27, "wal2")
        rect(x - 14, 16, 28, 21, "navy2")
        rect(x - 14, 16, 28, 4, "sky")
        polygon([(x - 10, 34), (x - 2, 20), (x + 2, 20), (x - 6, 34)], "sky")
        rect(x - 1, 16, 2, 21, "wal2")
        rect(x - 14, 26, 28, 2, "wal2")
        rect(x - 19, 40, 38, 3, "wal3")
        rect(x - 16, 43, 32, 5, "le1")
        for dx in range(-14, 15, 4):
            rect(x + dx, 41, 2, 3, "g2" if dx % 8 else "tc2")
    box(212, 12, 56, 44, "wal1")
    rect(216, 18, 48, 38, "ink")
    rect(218, 20, 44, 36, "wal0")
    rect(222, 30, 36, 26, "oak1")
    rect(222, 30, 36, 2, "wal0")
    for x in (216, 256):
        rect(x, 19, 8, 37, "oak0")
        rect(x + 1, 22, 6, 16, "sky")
        rect(x + (5 if x < 240 else 1), 42, 2, 4, "br2")
    polygon([(206, 18), (274, 18), (268, 6), (212, 6)], "g1")
    for x in range(212, 270, 12):
        rect(x, 7, 6, 11, "g2")
    rect(206, 18, 69, 2, "g0")
    block(0, 0, W, 56)
    add_exit("lobby", "up", [218, 56, 44, 8], [240, 74], [210, 8, 60, 52])
    # the street, beyond a hedge
    for x in range(0, W, 12):
        if not 200 <= x <= 272:
            ellipse(x - 3, H - 24, x + 15, H + 4, "g0")
    for x in range(0, W, 12):
        if not 200 <= x <= 272:
            ellipse(x - 2, H - 23, x + 14, H + 4, "g1")
            rect(x + 2, H - 19, 5, 1, "g3")
            rect(x + 7, H - 14, 4, 1, "g2")
    for x in (0, W - 16):
        for y in range(56, H - 12, 12):
            ellipse(x - 2, y, x + 17, y + 16, "g0")
            ellipse(x - 1, y + 1, x + 16, y + 15, "g1")
            rect(x + 4, y + 4, 5, 1, "g3")
            rect(x + 8, y + 9, 4, 1, "g2")
    rect(208, H - 16, 64, 16, "wal1")
    for x in range(210, 272, 8):
        box(x, H - 24, 5, 24, "wal3")
    rect(208, H - 18, 64, 3, "wal2")
    for x, y in ((70, 150), (410, 172), (52, 296)):
        put_tree(x, y)
    put_bench(118, 196)
    put_bench(330, 196)
    # where to stand
    area = 284, 86, 12, 5
    use("muster", area, place(muster_sign, 91, area), [290, 104])
    return finish()


def put_tree(cx, bottom):
    def draw():
        shadow(cx - 14, bottom - 6, 30, 7)
        box(cx - 4, bottom - 28, 8, 28, "wal2")
        rect(cx - 3, bottom - 27, 2, 26, "wal3")
        crown = ((0, -58, 17), (-13, -46, 14), (13, -46, 14), (0, -40, 16))
        for dx, dy, r in crown:
            ellipse(cx + dx - r - 1, bottom + dy - r - 1, cx + dx + r + 1, bottom + dy + r + 1, "g0")
        for dx, dy, r in crown:
            ellipse(cx + dx - r, bottom + dy - r, cx + dx + r, bottom + dy + r, "g1")
        for n in range(38):
            dx, dy = (n * 17) % 44 - 22, (n * 11) % 48 - 72
            if any((dx - a) ** 2 + (dy - b) ** 2 < (r - 3) ** 2 for a, b, r in crown):
                rect(cx + dx, bottom + dy, 4, 2, "g3" if dx + dy < -52 else "g2")

    area = cx - 5, bottom - 8, 10, 8
    use("tree", area, place(draw, bottom, area))


def put_bench(x, y):
    def draw():
        shadow(x, y + 14, 46, 6)
        for dx in (3, 37):
            rect(x + dx, y + 2, 4, 17, "ink")
        for dy in (0, 5):
            box(x, y + dy, 44, 5, "oak1")
            rect(x + 1, y + dy + 1, 42, 1, "oak3")
        box(x - 1, y + 11, 46, 5, "oak2")
        rect(x, y + 12, 44, 1, "oak3")

    area = x, y + 8, 44, 10
    n = place(draw, y + 18, area)
    for left in (x + 1, x + 22):
        use("bench", area, n, [left + 10, y + 26], ["down", left, y - 4, y + 18.5], [left + 10, y + 12])


def muster_sign():
    rect(289, 74, 2, 17, "ink")
    box(280, 58, 20, 18, "g2", "g0")
    for dx, dy in ((3, 3), (14, 3), (3, 12), (14, 12)):
        rect(280 + dx, 58 + dy, 3, 3, "cr2")
    rect(288, 65, 4, 5, "cr2")


ROOMS = {
    "lobby": ("Lobby", lobby),
    "executive": ("Executive Office", executive),
    "conference": ("Conference Room", conference),
    "cfo": ("Finance · CFO", cfo),
    "coo": ("Operations · COO", coo),
    "sales": ("Sales & Marketing · VP", sales),
    "hr": ("People & Legal · VP", hr),
    "break": ("Break Room", break_room),
    "storage": ("Storage Closet", storage),
    "servers": ("Server Room", servers),
    "yard": ("Front Yard", yard),
}
