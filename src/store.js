// Keeping games between visits. On claude.ai they go in the player's own private corner of
// the artifact's database, so they follow them to another computer; elsewhere, and as a
// spare, in the browser. A save is written to whichever of two slots isn't in use, and only
// then pointed to, so a broken connection never leaves half a game.
//
// There are two kinds of save. A "career" is a job in progress, which keeps itself. A "point"
// is a moment of one, kept by hand: playing on from it never changes it. A save is
// { choices, run, warnings, about }, whoever's apprentice it is. The first career is called
// "game", where the only one used to be, so that games from before there were several go on.
{
  const PIECE = 90000; // characters in one document
  const KEY = "bizsim";
  const WAIT = 10000; // milliseconds to look for earlier games before carrying on without
  const POINTS = 40; // how many can be kept by hand
  const FORMAT = 1; // of the backup file

  const whole = (data) => Boolean(data?.run && Number.isFinite(data.run.seed) && data.run.month >= 1 && Array.isArray(data.run.minds) && data.choices && typeof data.choices === "object");

  /** `describe(data)` is what a list says about a game. `onChange` is told when saves turn up late. */
  function createStore({ describe = () => ({}), onChange = () => {}, wait = WAIT } = {}) {
    let home = null; // the player's private collection
    let list = null; // the heads of every save but the first
    let safe = false; // whether the database has answered: never write before it has
    let active = null; // the career being played
    let opened = 0; // when that career was last kept, before this visit
    let last = 0;
    const heads = new Map(); // every save, by id, without its contents
    const slots = {}; // which of its two slots each one is in

    /** Later than any other, even if two are kept at once. */
    const now = () => (last = Math.max(Date.now(), last + 1));
    const newId = (kind) => `${kind[0]}${now().toString(36)}${Math.floor(Math.random() * 46656).toString(36)}`;

    // ---- in the browser
    const keyOf = (id) => (id === "game" || id === "career" ? `${KEY}-${id}` : `${KEY}-save-${id}`);
    const local = {
      read(id) {
        try {
          return JSON.parse(localStorage.getItem(keyOf(id)));
        } catch {
          return null;
        }
      },
      /** False if there's no room, or no storage. */
      write(id, entry) {
        try {
          localStorage.setItem(keyOf(id), JSON.stringify(entry));
          return true;
        } catch {
          return false; // private browsing, or full
        }
      },
      drop(id) {
        try {
          localStorage.removeItem(keyOf(id));
        } catch {
          // Nothing there to drop.
        }
      },
      ids() {
        try {
          const start = `${KEY}-save-`;
          return ["game", ...Array.from({ length: localStorage.length }, (_, n) => localStorage.key(n)).filter((key) => key.startsWith(start)).map((key) => key.slice(start.length))];
        } catch {
          return [];
        }
      },
    };
    const headOf = (id, { stamp, data, kind = "career", of = null, name = null }) => ({ id, kind, of, name, stamp, about: describe(data) });

    // ---- on claude.ai
    const place = (id) => (id === "game" || id === "career" ? home.doc(id) : list.doc(id));
    const piece = (id, at, n) => home.doc(`${id === "game" || id === "career" ? id : `save-${id}`}-${at}-${n}`);

    async function connect() {
      if (!globalThis.claude?.use) return false;
      const [db, user] = await Promise.all([claude.use("db"), claude.use("user")]);
      const id = db && (await user?.id());
      if (!id) return false;
      home = db.collection(`data/users/${id}`);
      list = db.collection(`data/users/${id}/lists/saves`);
      return true;
    }

    /** What a head points to, or null if there's nothing whole there. */
    async function contents(id, { slot, parts, stamp }) {
      const pieces = await Promise.all(Array.from({ length: parts }, (_, n) => piece(id, slot, n).get()));
      if (!parts || pieces.some((each) => !each.exists || each.data().stamp !== stamp)) return null;
      return JSON.parse(pieces.map((each) => each.data().text).join(""));
    }

    async function headAt(id) {
      const head = await place(id).get();
      // Not found in a stale copy is no answer at all.
      if (!head.exists && head.metadata?.fromCache) throw new Error("unsure");
      if (!head.exists) return null;
      slots[id] = head.data().slot;
      return head.data();
    }

    async function push(id, { stamp, data, kind = null, of = null, name = null }) {
      const at = 1 - (slots[id] ?? 1);
      const text = data === null ? "" : JSON.stringify(data);
      const parts = Math.ceil(text.length / PIECE);
      for (let n = 0; n < parts; n++) await piece(id, at, n).set({ stamp, text: text.slice(n * PIECE, (n + 1) * PIECE) });
      await place(id).set({ slot: at, parts, stamp, ...(kind && data ? { kind, of, name, about: describe(data) } : {}) });
      slots[id] = at;
      if (data === null) await sweep(id).catch(() => {});
    }

    /** The pieces of something thrown away. */
    async function sweep(id) {
      for (const at of [0, 1]) for (let n = 0; n < 100; n++) {
        const each = piece(id, at, n);
        if (!(await each.get()).exists) break;
        await each.delete();
      }
    }

    // One write at a time; of several for the same save, only the latest waits.
    let waiting = new Map();
    let writing = null;
    function send(id, entry) {
      if (!safe) return Promise.resolve(false);
      return new Promise((done) => {
        const before = waiting.get(id)?.done ?? [];
        waiting.delete(id);
        waiting.set(id, { entry, done: [...before, done] });
        writing ??= (async () => {
          while (waiting.size) {
            const [[next, item]] = waiting;
            waiting.delete(next);
            const ok = await push(next, item.entry).then(() => true, () => false);
            // The browser's copy is only a spare, and there isn't room for many.
            if (ok && next !== active && next !== "career" && local.read(next)?.stamp === item.entry.stamp) local.drop(next);
            for (const tell of item.done) tell(ok);
          }
          writing = null;
        })();
      });
    }

    /** Write it down everywhere. True once it's safe somewhere; if not, what was there before still counts. */
    async function put(id, entry) {
      const before = heads.get(id);
      const here = local.write(id, entry);
      if (id !== "career") {
        if (entry.data === null) heads.delete(id);
        else heads.set(id, headOf(id, entry));
      }
      if ((await send(id, entry)) || here) return true;
      if (before && heads.get(id)?.stamp === entry.stamp) heads.set(id, before);
      else if (!before) heads.delete(id);
      return false;
    }

    // ---- looking for what was kept

    /** Compare the browser's saves with claude.ai's: the later of each is the one to have. */
    async function merge() {
      const found = new Map();
      const [game, others, career] = await Promise.all([headAt("game"), list.get(), headAt("career")]);
      if (!others.docs.length && others.metadata?.fromCache) throw new Error("unsure");
      if (game) found.set("game", game);
      for (const each of others.docs) {
        slots[each.id] = each.data().slot;
        found.set(each.id, each.data());
      }
      // The first career was kept without a description, by the first version.
      const first = game?.parts && !game.about ? await contents("game", game) : null;
      const mine = local.read("career");
      const record = career && career.stamp > (mine?.stamp ?? 0) ? await contents("career", career) : null;
      safe = true;
      // The game being played turns out not to be the latest of its career: it becomes one of its own.
      if (active && (found.get(active)?.stamp ?? 0) > opened) {
        const entry = local.read(active);
        if (entry?.data) {
          local.drop(active);
          heads.delete(active);
          active = newId("career");
          put(active, entry);
        }
      }
      for (const id of new Set([...found.keys(), ...local.ids()])) {
        const there = found.get(id);
        const here = local.read(id);
        if (here && here.stamp > (there?.stamp ?? 0)) {
          if (here.data || there?.parts) send(id, here);
          continue;
        }
        if (!there) continue;
        if (id !== active) local.drop(id);
        if (!there.parts) heads.delete(id);
        else if (there.about) heads.set(id, { id, kind: there.kind, of: there.of ?? null, name: there.name ?? null, stamp: there.stamp, about: there.about });
        else if (first) heads.set(id, headOf(id, { stamp: there.stamp, data: first }));
      }
      return record;
    }

    /** The career played last. */
    const latest = () => [...heads.values()].filter(({ kind }) => kind === "career").sort((a, b) => b.stamp - a.stamp)[0] ?? null;

    /** Find out what was kept: the saves are then in all(), and this gives the record of past careers, or null. Never rejects. */
    async function load() {
      for (const id of local.ids()) {
        const entry = local.read(id);
        if (entry?.data) heads.set(id, headOf(id, entry));
      }
      let record = local.read("career")?.data ?? null;
      let over = false;
      const remote = (async () => {
        if (!(await connect())) return;
        record = (await merge()) ?? record;
        if (over) onChange();
      })().catch(() => {});
      await Promise.race([remote, new Promise((done) => setTimeout(done, wait))]);
      over = true;
      return record;
    }

    // ---- the saves

    /** What is in a save. Rejects if it can't be had. */
    async function read(id) {
      const here = local.read(id);
      const head = heads.get(id);
      if (here?.data && head && here.stamp >= head.stamp) return here.data;
      const there = home && (await headAt(id));
      const data = there && (await contents(id, there));
      if (!data) throw new Error("This save can't be read just now.");
      return data;
    }

    /** Keep something: "game", which is the career being played, or "career", the record of them all. */
    function keep(what, data) {
      if (what === "career") return put("career", { stamp: now(), data });
      if (!active) start();
      const id = active;
      if (data === null) active = null;
      return put(id, { stamp: now(), data, kind: "career", of: null, name: heads.get(id)?.name ?? null });
    }

    /** What's kept from now on is a new career, and the others stay as they are. */
    function start() {
      active = newId("career");
      opened = Infinity;
    }

    /** What's kept from now on belongs to this career. */
    function resume(id) {
      active = id;
      opened = heads.get(id)?.stamp ?? 0;
    }

    /** Set a moment aside, to come back to. */
    async function mark(data, name, { id = null, of = active } = {}) {
      if (!id && [...heads.values()].filter(({ kind }) => kind === "point").length >= POINTS) throw new Error(`There's room for ${POINTS} saves. Delete one first.`);
      const to = id ?? newId("point");
      if (await put(to, { stamp: now(), data, kind: "point", of, name })) return to;
      throw new Error("That couldn't be saved. The browser may be out of room. Download a backup to be safe.");
    }

    /**
     * Make a save the game to go on with. A career comes back as it was left. A moment takes the
     * place of the career it came from, which is set aside first, so that nothing is lost.
     */
    async function open(id) {
      const head = heads.get(id);
      const data = await read(id);
      let to = id;
      if (head.kind === "point") {
        to = head.of ?? newId("career");
        if (heads.has(to)) {
          // The last three such copies are kept, as it takes only one click to go back.
          const spare = ["", "-2", "-3"].map((n) => `${to}-before${n}`).filter((each) => each !== id);
          const slot = spare.find((each) => !heads.has(each)) ?? spare.sort((a, b) => heads.get(a).stamp - heads.get(b).stamp)[0];
          await mark(await read(to), "Before you went back", { id: slot, of: to });
        }
      }
      const name = heads.get(to)?.name ?? null;
      if (!(await put(to, { stamp: now(), data, kind: "career", of: null, name }))) throw new Error("That couldn't be opened. The browser may be out of room.");
      active = to;
    }

    async function rename(id, name) {
      const head = heads.get(id);
      const data = await read(id);
      if (heads.get(id)?.stamp !== head.stamp) return rename(id, name); // it was kept again meanwhile
      if (!(await put(id, { stamp: head.stamp, data, kind: head.kind, of: head.of, name: name || null }))) throw new Error("That couldn't be renamed.");
    }

    const remove = (id) => {
      if (id === active) active = null;
      return put(id, { stamp: now(), data: null });
    };

    /** Every save, the latest first. */
    const all = () => [...heads.values()].sort((a, b) => b.stamp - a.stamp).map((head) => ({ ...head, playing: head.id === active }));

    // ---- the backup file

    async function backup(record) {
      const saves = [];
      for (const { id, kind, of, name, stamp } of all()) saves.push({ id, kind, of, name, stamp, data: await read(id) });
      return JSON.stringify({ app: "BizSim", format: FORMAT, made: new Date().toISOString(), record, saves });
    }

    /** Add what is in a backup to what is here. Nothing here is replaced. Returns { added, already, record }. */
    async function restore(text) {
      let file = null;
      try {
        file = JSON.parse(text);
      } catch {
        // Not one of ours.
      }
      if (file?.app !== "BizSim" || !Array.isArray(file.saves)) throw new Error("That isn't a BizSim backup.");
      if (file.format > FORMAT) throw new Error("That backup is from a newer version of BizSim than this one.");
      const saves = file.saves.filter((each) => /^[\w-]{1,80}$/.test(each?.id) && each.id !== "career" && ["career", "point"].includes(each.kind) && Number.isFinite(each.stamp) && whole(each.data));
      if (!saves.length) throw new Error("There are no games in that backup.");
      let [added, already] = [0, 0];
      const moved = new Map(); // careers that had to take a new id
      for (const { id, kind, of, name, stamp, data } of saves.sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "career" ? -1 : 1))) {
        const here = heads.get(id);
        const from = typeof of === "string" && /^[\w-]{1,80}$/.test(of) ? of : null;
        const words = typeof name === "string" ? name.slice(0, 60) : null;
        // The same moment, or one that was already brought back from this file.
        if (here?.stamp === stamp || [...heads.values()].some((each) => each.kind === kind && each.stamp === stamp)) {
          already++;
          continue;
        }
        const to = here ? newId(kind) : id;
        if (here && kind === "career") moved.set(id, to);
        if (!(await put(to, { stamp, data, kind, of: kind === "point" ? moved.get(from) ?? from : null, name: here && kind === "career" ? `${words ?? "Career"} (from a backup)` : words }))) {
          throw new Error(`There wasn't room for everything: ${added} of ${saves.length} were brought back.`);
        }
        added++;
      }
      const strings = (value) => (Array.isArray(value) ? value.filter((each) => typeof each === "string") : []);
      return { added, already, record: { seen: strings(file.record?.seen), runs: Array.isArray(file.record?.runs) ? file.record.runs : [] } };
    }

    return { load, keep, start, resume, latest, read, mark, open, rename, remove, all, backup, restore, everywhere: () => safe, settled: () => writing ?? Promise.resolve() };
  }

  globalThis.createStore = createStore;
}
