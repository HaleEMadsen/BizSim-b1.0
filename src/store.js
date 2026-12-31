// Keeping a game between visits. On claude.ai it goes in the player's own private corner of
// the artifact's database, so it follows them to another computer; elsewhere, and as a spare,
// in the browser. A save is written to whichever of two slots isn't in use, and only then
// pointed to, so a broken connection never leaves half a game.
{
  const PIECE = 90000; // characters in one document
  const KEY = "bizsim";
  const WAIT = 10000; // milliseconds to look for an earlier game before carrying on without

  function createStore() {
    let home = null; // the player's private collection
    let slot = 0;
    let writing = null;
    let waiting = null;
    let safe = false; // whether the database has answered: never write before it has
    const local = {
      read(name) {
        try {
          return JSON.parse(localStorage.getItem(`${KEY}-${name}`));
        } catch {
          return null;
        }
      },
      write(name, value) {
        try {
          if (value === null) localStorage.removeItem(`${KEY}-${name}`);
          else localStorage.setItem(`${KEY}-${name}`, JSON.stringify(value));
        } catch {
          // Private browsing, or full. The database may still have it.
        }
      },
    };

    async function connect() {
      if (!globalThis.claude?.use) return false;
      const [db, user] = await Promise.all([claude.use("db"), claude.use("user")]);
      const id = db && (await user?.id());
      if (!id) return false;
      home = db.collection(`data/users/${id}`);
      return true;
    }

    async function fetchRemote(name) {
      const head = await home.doc(name).get();
      if (!head.exists) {
        // Not found in a stale copy is no answer at all.
        if (head.metadata?.fromCache) throw new Error("unsure");
        return null;
      }
      const { slot: at, parts, stamp } = head.data();
      if (name === "game") slot = at;
      if (!parts) return { stamp, data: null };
      const pieces = await Promise.all(Array.from({ length: parts }, (_, n) => home.doc(`${name}-${at}-${n}`).get()));
      if (pieces.some((piece) => !piece.exists || piece.data().stamp !== stamp)) return null;
      return { stamp, data: JSON.parse(pieces.map((piece) => piece.data().text).join("")) };
    }

    /** Whatever was kept: { game, career }, each null if there's none. Never rejects. */
    async function load() {
      const newest = { game: local.read("game"), career: local.read("career") };
      const remote = (async () => {
        if (!(await connect())) return;
        for (const name of ["game", "career"]) {
          const there = await fetchRemote(name);
          if (there && there.stamp > (newest[name]?.stamp ?? 0)) newest[name] = there;
        }
        safe = true;
      })().catch(() => {});
      await Promise.race([remote, new Promise((done) => setTimeout(done, WAIT))]);
      return { game: newest.game?.data ?? null, career: newest.career?.data ?? null };
    }

    async function push(name, { stamp, data }) {
      const at = 1 - slot;
      const text = data === null ? "" : JSON.stringify(data);
      const parts = Math.ceil(text.length / PIECE);
      for (let n = 0; n < parts; n++) await home.doc(`${name}-${at}-${n}`).set({ stamp, text: text.slice(n * PIECE, (n + 1) * PIECE) });
      await home.doc(name).set({ slot: at, parts, stamp });
      if (name === "game") slot = at;
    }

    /** Keep something: "game" or "career". One write at a time; only the latest waits. */
    function keep(name, data) {
      const entry = { stamp: Date.now(), data };
      local.write(name, entry);
      if (!home || !safe) return Promise.resolve();
      waiting = { ...waiting, [name]: entry };
      writing ??= (async () => {
        while (waiting) {
          const batch = waiting;
          waiting = null;
          for (const [each, item] of Object.entries(batch)) await push(each, item).catch(() => {});
        }
        writing = null;
      })();
      return writing;
    }

    return { load, keep };
  }

  globalThis.createStore = createStore;
}
