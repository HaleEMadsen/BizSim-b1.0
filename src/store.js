// Keeping games between visits. On claude.ai they go in the player's own private corner of
// the artifact's database, so they follow them to another computer; elsewhere, and as a
// spare, in the browser. A save is written to whichever of two slots isn't in use, and only
// then pointed to, so a broken connection never leaves half a game.
//
// A save is a career, which keeps itself, and only as it is now: nobody gets to play a bad
// month again. (For a while there were "points" too, moments to go back to. Any that are left
// can only be thrown away.) A save is
// { choices, run, warnings, about }, whoever's apprentice it is. The first career is called
// "game", where the only one used to be, so that games from before there were several go on.
{
  const PIECE = 90000; // characters in one document
  const KEY = "bizsim";
  const WAIT = 10000; // milliseconds to look for earlier games before carrying on without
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
    const gone = new Map(); // careers that were thrown away or finished, and when they were last kept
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

    async function push(id, { stamp, data, last = null, kind = null, of = null, name = null }) {
      const at = 1 - (slots[id] ?? 1);
      const text = data === null ? "" : JSON.stringify(data);
      const parts = Math.ceil(text.length / PIECE);
      for (let n = 0; n < parts; n++) await piece(id, at, n).set({ stamp, text: text.slice(n * PIECE, (n + 1) * PIECE) });
      await place(id).set({ slot: at, parts, stamp, ...(kind && data ? { kind, of, name, about: describe(data) } : {}), ...(last ? { last } : {}) });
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
    async function put(id, entry, near = false) {
      const before = heads.get(id);
      const here = local.write(id, entry);
      if (id !== "career") {
        if (entry.data === null) {
          heads.delete(id);
          gone.set(id, entry.last ?? entry.stamp);
        } else heads.set(id, headOf(id, entry));
      }
      if ((near && here) || (await send(id, entry)) || here) return true;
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
        if (there && !there.parts) gone.set(id, there.last ?? there.stamp);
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
        else if (entry) gone.set(id, entry.last ?? entry.stamp);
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

    /** Keep something: "game", which is the career being played, or "career", the record of them all. `near` is for the many small saves in between: only in the browser, which costs nothing, as long as there's room. */
    function keep(what, data, { near = false } = {}) {
      if (what === "career") return put("career", { stamp: now(), data });
      if (!active) start();
      const id = active;
      if (data === null) return remove(id);
      return put(id, { stamp: now(), data, kind: "career", of: null, name: heads.get(id)?.name ?? null }, near);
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

    /** Make a career the one to go on with, just as it was left. */
    async function open(id) {
      if (heads.get(id)?.kind !== "career") throw new Error("That can't be gone back to.");
      const data = await read(id);
      if (!(await put(id, { stamp: now(), data, kind: "career", of: null, name: heads.get(id).name }))) throw new Error("That couldn't be opened. The browser may be out of room.");
      active = id;
    }

    async function rename(id, name) {
      const head = heads.get(id);
      const data = await read(id);
      if (heads.get(id)?.stamp !== head.stamp) return rename(id, name); // it was kept again meanwhile
      if (!(await put(id, { stamp: head.stamp, data, kind: head.kind, of: head.of, name: name || null }))) throw new Error("That couldn't be renamed.");
    }

    function remove(id) {
      if (id === active) active = null;
      return put(id, { stamp: now(), data: null, last: heads.get(id)?.stamp ?? null });
    }

    const those = (kind) => [...heads.values()].filter((head) => head.kind === kind).sort((a, b) => b.stamp - a.stamp).map((head) => ({ ...head, playing: head.id === active }));
    /** Every career, the latest first. */
    const all = () => those("career");
    /** Moments kept by hand, from when that was possible. */
    const relics = () => those("point");

    // ---- the backup file

    async function backup(record) {
      const saves = [];
      for (const { id, kind, of, name, stamp } of all()) saves.push({ id, kind, of, name, stamp, data: await read(id) });
      return JSON.stringify({ app: "BizSim", format: FORMAT, made: new Date().toISOString(), record, saves });
    }

    /**
     * Bring back the careers in a backup that aren't here, and those that are further on than here. One that has been
     * played since stays as it is, even if it was finished or thrown away: a backup is no way round a bad month.
     * Returns { added, already, record }.
     */
    async function restore(text) {
      let file = null;
      try {
        file = JSON.parse(text);
      } catch {
        // Not one of ours.
      }
      if (file?.app !== "BizSim" || !Array.isArray(file.saves)) throw new Error("That isn't a BizSim backup.");
      if (file.format > FORMAT) throw new Error("That backup is from a newer version of BizSim than this one.");
      const saves = file.saves.filter((each) => /^[\w-]{1,80}$/.test(each?.id) && each.id !== "career" && each.kind === "career" && Number.isFinite(each.stamp) && whole(each.data));
      if (!saves.length) throw new Error("There are no games in that backup.");
      let [added, already] = [0, 0];
      for (const { id, name, stamp, data } of saves.sort((a, b) => a.stamp - b.stamp)) {
        if (stamp <= (heads.get(id)?.stamp ?? 0) || stamp < (gone.get(id) ?? 0) || id === active) {
          already++;
          continue;
        }
        if (!(await put(id, { stamp: now(), data, kind: "career", of: null, name: typeof name === "string" ? name.slice(0, 60) : null }))) throw new Error(`There wasn't room for everything: ${added} of ${saves.length} were brought back.`);
        added++;
      }
      const strings = (value) => (Array.isArray(value) ? value.filter((each) => typeof each === "string") : []);
      return { added, already, record: { seen: strings(file.record?.seen), runs: Array.isArray(file.record?.runs) ? file.record.runs : [] } };
    }

    return { load, keep, start, resume, latest, read, open, rename, remove, all, relics, backup, restore, everywhere: () => safe, settled: () => writing ?? Promise.resolve() };
  }

  globalThis.createStore = createStore;
}
