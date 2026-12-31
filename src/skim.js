// Which lines of dialogue the player has read before, in this career or an earlier one, so that
// they can be skipped. Only a number is kept for each, never the words.
{
  const KEPT = 4000;
  function createSkim() {
    let read = new Set();
    let running = false;
    const mark = (text) => seedFrom(0, text).toString(36);
    return {
      /** Has this been read before? From now on it has. */
      seen(text) {
        const key = mark(text);
        const before = read.has(key);
        read.add(key);
        return before;
      },
      /** Skipping goes on until there's something new. */
      run: (on) => (running = on),
      running: () => running,
      load: (list) => (read = new Set([...(Array.isArray(list) ? list : []), ...read])),
      save: () => [...read].slice(-KEPT),
    };
  }
  Object.assign(globalThis, { createSkim, Skim: createSkim() });
}
