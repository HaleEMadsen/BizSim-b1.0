// All the sound, made on the spot with Web Audio: a slow coffee shop trio, the hum of
// the room you are in, other people's conversations, and small effects. There are no audio files.
{
  const BEAT = 60 / 76; // seconds
  const BAR = BEAT * 4;
  const midi = (n) => 440 * 2 ** ((n - 69) / 12);

  // Two eight-bar strains in F: [bass note, chord above it].
  const Gm9 = [43, [58, 62, 65, 69]];
  const C13 = [36, [58, 62, 64, 69]];
  const Fmaj9 = [41, [57, 60, 64, 67]];
  const Dm9 = [38, [57, 60, 64, 65]];
  const Bbmaj7 = [46, [57, 58, 62, 65]];
  const Am7 = [45, [55, 60, 64, 67]];
  const D7 = [38, [54, 60, 64, 69]];
  const SONG = [
    Gm9, C13, Fmaj9, Dm9, Gm9, C13, Fmaj9, Fmaj9,
    Bbmaj7, Am7, Gm9, C13, Am7, D7, Gm9, C13,
  ];
  const SCALE = [65, 67, 69, 72, 74, 77, 79]; // F major pentatonic, for the tune

  // How each room sounds: the music's volume and brightness, and the murmur of people talking.
  const ROOMS = {
    lobby: { music: 0.8, bright: 3800, murmur: 0.035 },
    break: { music: 1, bright: 6000, murmur: 0.06 },
    executive: { music: 0.45, bright: 1300, murmur: 0.008, fire: true },
    conference: { music: 0.35, bright: 1000, murmur: 0.012 },
    cfo: { music: 0.6, bright: 2600, murmur: 0.022 },
    coo: { music: 0.65, bright: 3000, murmur: 0.022 },
    sales: { music: 0.75, bright: 4800, murmur: 0.034 },
    hr: { music: 0.55, bright: 2100, murmur: 0.022 },
    servers: { music: 0.5, bright: 1500, murmur: 0.004 },
    yard: { music: 0.5, bright: 1500, murmur: 0.01 },
    storage: { music: 0.75, bright: 1800, murmur: 0.004 },
  };

  /** The band, able to play into any audio context. */
  function createBand(ctx, out, random = Math.random) {
    const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let n = 0; n < samples.length; n++) samples[n] = random() * 2 - 1;

    /** One note: a rise to `level` and a fade, freed when it ends. */
    function tone(at, { type = "sine", freq, level, attack = 0.005, length, to = out, bend }) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, at);
      if (bend) osc.frequency.exponentialRampToValueAtTime(bend, at + length);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.linearRampToValueAtTime(level, at + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
      osc.connect(gain).connect(to);
      osc.start(at);
      osc.stop(at + length + 0.02);
    }

    function hiss(at, { freq, q = 0.8, level, attack = 0.005, length, to = out, type = "bandpass" }) {
      const source = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      source.buffer = noise;
      source.loop = true;
      filter.type = type;
      filter.frequency.value = freq;
      filter.Q.value = q;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.linearRampToValueAtTime(level, at + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
      source.connect(filter).connect(gain).connect(to);
      source.start(at, random() * 1.5);
      source.stop(at + length + 0.02);
    }

    /** Electric piano: a sine with a bell-like overtone that dies away first. */
    function piano(at, note, level, length) {
      const freq = midi(note);
      tone(at, { freq, level, attack: 0.008, length });
      tone(at, { freq: freq * 2.001, level: level * 0.25, length: length * 0.5 });
      tone(at, { freq: freq * 7, level: level * 0.05, length: 0.12 });
    }

    let tune = 3; // where the tune is in SCALE; it moves by small steps

    /** One bar of the song, as it's played in `room`: see motifs.js. */
    function bar(at, number, room = null, taste = null) {
      const motif = globalThis.MOTIFS?.[room] ?? {};
      const { hats = 1, kick = 1, tune: singing = 1, gain: own = 1, comp = "held", bass: line = "two", beat: time = "brush" } = motif;
      const { bpm = 76, song = SONG, straight = false } = motif;
      const BEAT = 60 / bpm;
      const [root, chord] = song[number % song.length];
      const next = song[(number + 1) % song.length][0];
      const swing = (eighth) => at + Math.floor(eighth / 2) * BEAT + (eighth % 2 ? BEAT * (straight ? 0.5 : 0.64) : 0);
      const loose = () => random() * (taste?.tight > 0 ? 0.002 : taste?.tight < 0 ? 0.035 : 0.012); // nobody is a metronome

      // ---- the chords
      const strike = (when, note, level, length) => piano(when + loose(), note, level, length);
      if (comp === "held") {
        chord.forEach((note, n) => strike(at + n * 0.012, note, 0.05, BEAT * 3));
        if (random() < 0.7) chord.slice(1).forEach((note) => strike(swing(5), note, 0.03, BEAT * 1.4));
      } else if (comp === "roll") // spread out, one finger after another
        chord.forEach((note, n) => strike(at + n * BEAT * 0.5, note, 0.045, BEAT * (3.6 - n * 0.4)));
      else if (comp === "pad") // strings that nobody can see
        chord.forEach((note) => tone(at, { type: "triangle", freq: midi(note - 12), level: 0.024, attack: 1, length: BEAT * 4.4 }));
      else if (comp === "offbeat") // on the "and", every time
        for (const beat of [1, 3, 5, 7]) chord.slice(1).forEach((note) => strike(swing(beat), note, 0.026, BEAT * 0.35));
      else if (comp === "stabs") // loud, short and pleased with itself
        for (const eighth of [0, 3, 6]) chord.forEach((note) => strike(swing(eighth), note, 0.042, BEAT * 0.4));

      // ---- the bass
      const bass = (beat, note, level = 0.17, length = 1.1, type = "triangle") =>
        tone(at + beat * BEAT + loose(), { type, freq: midi(note), level, attack: 0.012, length: BEAT * length });
      const lean = next + (next > root ? -1 : 1); // leaning into the next bar
      if (line === "walk") [root, root + 4, root + 7, lean].forEach((note, n) => bass(n, note, 0.16, 0.9));
      else if (line === "drive") for (let e = 0; e < 8; e++) bass(e / 2, e === 7 ? lean : root, e % 2 ? 0.09 : 0.15, 0.4);
      else if (line === "grind") [0, 0, 12, 0, 10, 0, 7, 10].forEach((up, e) => bass(e / 2, root + up, e % 2 ? 0.09 : 0.14, 0.35, "sawtooth"));
      else if (line === "machine") for (let e = 0; e < 8; e++) bass(e / 2, e % 4 === 3 ? root + 12 : root, 0.045, 0.25, "square");
      else if (line === "pedal") bass(0, root, 0.16, 3.8);
      else if (line === "long") bass(0, root, 0.13, 3);
      else if (line === "short") [root, root + 7].forEach((note, n) => bass(n * 2, note, 0.18, 0.4));
      else if (line === "bounce") [[0, root], [1.64, root + 7], [2, root + 12], [3.64, root + 7]].forEach(([beat, note]) => bass(beat, note, 0.13, 0.35));
      else if (line === "two") {
        bass(0, root);
        bass(2, root + 7, 0.13);
        if (random() < 0.6) bass(3, lean, 0.11);
      }

      // ---- what keeps time
      const brush = (when, level, freq = 5200, length = 0.16, attack = 0.02) => hats && hiss(when, { freq, level: level * hats, attack, length });
      const thump = (when, level = 0.12) => kick && tone(when, { freq: 95, bend: 48, level: level * kick, length: 0.16 });
      if (time === "brush") {
        for (let e = 0; e < 8; e++) if (e % 2 === 0 || random() < 0.6) brush(swing(e), e % 4 === 2 ? 0.02 : 0.011);
        thump(at);
      } else if (time === "shaker") {
        for (let e = 0; e < 16; e++) brush(at + e * BEAT / 4, e % 4 === 2 ? 0.022 : 0.008, 7000, 0.06, 0.008);
        thump(at);
        thump(at + 2 * BEAT, 0.08);
      } else if (time === "four") {
        for (let b = 0; b < 4; b++) {
          thump(at + b * BEAT);
          brush(at + (b + 0.5) * BEAT, 0.016, 8000, 0.05, 0.002);
        }
      } else if (time === "claps") {
        for (let b = 0; b < 4; b++) thump(at + b * BEAT);
        for (let e = 1; e < 8; e += 2) brush(swing(e), 0.02, 6500, 0.09, 0.004);
        for (const b of [1, 3]) for (const gap of [0, 0.014]) brush(at + b * BEAT + gap, 0.04, 1500, 0.09, 0.002);
      } else if (time === "clock") {
        for (let b = 0; b < 4; b++) brush(at + b * BEAT, b % 2 ? 0.022 : 0.034, b % 2 ? 2600 : 3400, 0.025, 0.001);
        thump(at);
      }
      const louder = (voice) => (when, sound) => voice(when, { ...sound, level: sound.level * own });
      motif.play?.(at, chord, number, { tone: louder(tone), hiss: louder(hiss) }, taste);

      // The tune comes and goes: two bars on, two bars mostly resting.
      const talkative = (number % 4 < 2 ? 0.5 : 0.12) * singing;
      for (let e = 0; e < 8; e++) {
        if (random() >= talkative) continue;
        tune = Math.max(0, Math.min(SCALE.length - 1, tune + Math.round(random() * 4 - 2)));
        // The trio has its scale; a room with chords of its own sticks to their notes.
        piano(swing(e) + loose(), motif.song ? chord[tune % chord.length] + 12 : SCALE[tune] + 12, 0.035 + random() * 0.012, BEAT * 1.6);
      }
      return BEAT * 4; // how long it lasted
    }

    return { bar, tone, hiss, noise };
  }

  /** `taste` says what whoever heads a room has done to its music, if anything: see offices.js. */
  function createSound({ taste = () => null } = {}) {
    let ctx = null;
    let band, master, music, tone, murmur;
    let local = null; // everything that belongs to the room the player is in
    let muted = false;
    let hushed = false; // while somebody is speaking to the player's face
    let settled = false; // at their own desk, where other people's talk doesn't reach them
    let strained = false; // in a room where something is at stake: see strain()
    let titled = false; // on the title screen, which has music of its own: see theme.js
    let theme, curtain; // that music, and what it's faded in and out with
    let room = "executive";
    let nextBar = 0;
    let barNumber = 0;
    let nextSmall = 0;
    try {
      muted = localStorage.getItem("bizsim-muted") === "yes";
    } catch {
      // Storage can be off; the choice then lasts until the page closes.
    }

    /** Browsers mostly allow sound only after a click or key press, so this is called on those too. */
    function start() {
      const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (ctx?.state === "suspended" && !document.hidden) ctx.resume();
      if (ctx || !Context) return;
      ctx = new Context();
      master = ctx.createGain();
      master.gain.value = loudness();
      const limiter = ctx.createDynamicsCompressor();
      master.connect(limiter).connect(ctx.destination);
      music = ctx.createGain();
      tone = ctx.createBiquadFilter();
      tone.type = "lowpass";
      music.connect(tone).connect(master);
      band = createBand(ctx, music);

      // The murmur of people talking: noise shaped like voices, slowly rising and falling.
      murmur = ctx.createGain();
      murmur.gain.value = 0;
      for (const [freq, rate] of [[320, 0.23], [560, 0.31], [900, 0.17]]) {
        const source = ctx.createBufferSource();
        const filter = ctx.createBiquadFilter();
        const level = ctx.createGain();
        const wave = ctx.createOscillator();
        const depth = ctx.createGain();
        source.buffer = band.noise;
        source.loop = true;
        filter.type = "bandpass";
        filter.frequency.value = freq;
        filter.Q.value = 2.5;
        level.gain.value = 0.6;
        wave.frequency.value = rate;
        depth.gain.value = 0.35;
        wave.connect(depth).connect(level.gain);
        source.connect(filter).connect(level).connect(murmur);
        source.start();
        wave.start();
      }
      murmur.connect(master);
      nextBar = ctx.currentTime + 0.3;
      if (titled) raise();
      enter(room);
      setInterval(keepPlaying, 150);
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) ctx.suspend();
        else ctx.resume();
      });
    }

    function keepPlaying() {
      if (ctx.state !== "running") return;
      const now = ctx.currentTime;
      if (nextBar < now) nextBar = now + 0.05; // the tab was asleep
      while (titled && nextBar < now + 0.6) {
        theme.bar(nextBar, barNumber++);
        nextBar += THEME.BAR;
      }
      if (titled) return;
      while (nextBar < now + 0.6) {
        nextBar += band.bar(nextBar, barNumber++, room, taste(room));
      }
      while (nextSmall < now + 0.2) nextSmall = smallSounds(Math.max(nextSmall, now));
      babble(now);
    }

    /** The curtain goes up on the title music. */
    function raise() {
      if (!theme) {
        curtain = ctx.createGain();
        curtain.gain.value = 0;
        curtain.connect(master);
        theme = createTheme(ctx, curtain, band);
      }
      barNumber = 0;
      nextBar = ctx.currentTime + 0.1;
      curtain.gain.setTargetAtTime(1, ctx.currentTime, 0.1);
    }

    /** Whether the player is on the title screen. On the way in, one kind of music gives way to the other. */
    function overture(on) {
      if (titled === on) return;
      titled = on;
      if (!ctx) return;
      if (on) raise();
      else {
        curtain?.gain.setTargetAtTime(0, ctx.currentTime, 0.65);
        barNumber = 0;
        nextBar = ctx.currentTime + 1.8;
      }
      enter(room);
    }

    /** The fire, a cup set down: whatever this room has. Returns when to look again. */
    function smallSounds(at) {
      const { fire } = ROOMS[room];
      if (fire && Math.random() < 0.5)
        band.hiss(at, { freq: 900 + Math.random() * 2500, q: 2, level: 0.01 + Math.random() * 0.03, length: 0.03, to: master });
      if (room === "break" && Math.random() < 0.012) clink(at);
      if (room === "break" && Math.random() < 0.008) // the tap has needed a washer for years
        band.tone(at, { freq: 900, bend: 1500, level: 0.01, length: 0.05, to: master });
      return at + 0.07 + Math.random() * 0.12;
    }

    function clink(at, to = master) {
      for (const freq of [2637, 3951])
        band.tone(at, { freq, level: 0.012, length: 0.25, to });
    }

    /** How clear the music is in a room. A lively head leaves the door open, and a quiet one shuts it. */
    const brightOf = (id) => ROOMS[id].bright * (1 + 0.2 * (taste(id)?.lift ?? 0));

    function enter(id) {
      if (id !== room) barNumber = 0; // a room's music starts at its beginning, with the firm's four notes
      room = id;
      if (!ctx) return;
      const { music: level, murmur: voices } = ROOMS[id];
      const bright = brightOf(id);
      const now = ctx.currentTime;
      const before = local;
      before?.gain.setTargetAtTime(0, now, 0.06);
      setTimeout(() => before?.disconnect(), 1000);
      local = ctx.createGain();
      local.connect(master);
      talkers = [];
      music.gain.setTargetAtTime(titled ? 0 : level * 1.9 * (strained ? 0.4 : 1), now, 0.4);
      tone.frequency.setTargetAtTime(strained ? Math.min(bright, 800) : bright, now, 0.4);
      murmur.gain.setTargetAtTime(settled || titled ? 0 : voices, now, 0.4);
    }

    /** The trio sinks to something heard through a wall while a meeting or bad news lasts. */
    function strain(on) {
      if (strained === on) return;
      strained = on;
      if (!ctx || titled) return;
      const { music: level } = ROOMS[room];
      const bright = brightOf(room);
      music.gain.setTargetAtTime(level * 1.9 * (on ? 0.4 : 1), ctx.currentTime, 1);
      tone.frequency.setTargetAtTime(on ? Math.min(bright, 800) : bright, ctx.currentTime, 1);
    }

    /** The player is at their own desk, or has got up from it. */
    function settle(on) {
      if (settled === on) return;
      settled = on;
      if (ctx) murmur.gain.setTargetAtTime(on ? 0 : ROOMS[room].murmur, ctx.currentTime, 0.4);
    }

    const EFFECTS = {
      // On the title screen. A small latch and a note, higher going on than going back.
      choose(at, to) {
        band.hiss(at, { freq: 1500, q: 2, level: 0.05, attack: 0.002, length: 0.03, to });
        band.tone(at + 0.01, { freq: 587.3, level: 0.05, length: 0.5, to });
        band.tone(at + 0.07, { freq: 880, level: 0.035, length: 0.7, to });
      },
      back(at, to) {
        band.hiss(at, { freq: 1100, q: 2, level: 0.05, attack: 0.002, length: 0.03, to });
        band.tone(at + 0.01, { freq: 587.3, level: 0.045, length: 0.35, to });
        band.tone(at + 0.07, { freq: 440, level: 0.04, length: 0.6, to });
      },
      // Not open yet: a handle that doesn't turn.
      locked(at, to) {
        for (const wait of [0, 0.09]) band.hiss(at + wait, { freq: 480, q: 1.5, level: 0.45, attack: 0.002, length: 0.05, to });
      },
      // A file comes out of the drawer and lands on the desk, and three bells say that it's yours.
      file(at, to) {
        band.hiss(at, { freq: 2600, q: 0.7, level: 0.03, attack: 0.09, length: 0.18, to });
        band.hiss(at + 0.16, { freq: 260, q: 0.9, level: 0.2, length: 0.13, to });
        band.tone(at + 0.16, { freq: 110, bend: 62, level: 0.18, length: 0.5, to });
        [587.3, 880, 1174.7].forEach((freq, n) => band.tone(at + 0.2 + n * 0.11, { freq, level: 0.05 - n * 0.008, length: 1.3, to }));
      },
      // The latch, a breath of hinge, and the door meeting its frame.
      door(at, to) {
        band.hiss(at, { freq: 2100, q: 4, level: 0.05, length: 0.03, to });
        band.tone(at + 0.03, { type: "triangle", freq: 310, bend: 390, level: 0.006, attack: 0.08, length: 0.24, to });
        band.hiss(at + 0.05, { freq: 420, q: 0.8, level: 0.025, attack: 0.12, length: 0.3, to });
        band.hiss(at + 0.36, { freq: 240, q: 1, level: 0.11, length: 0.14, to });
        band.tone(at + 0.37, { freq: 125, bend: 78, level: 0.07, length: 0.13, to });
        band.hiss(at + 0.4, { freq: 1700, q: 4, level: 0.03, length: 0.03, to });
      },
      // A bell on the wall, for as long as it takes to be annoying.
      alarm(at, to) {
        for (let n = 0; n < 10; n++) {
          band.tone(at + n * 0.11, { type: "square", freq: 940, level: 0.028, attack: 0.004, length: 0.09, to });
          band.tone(at + n * 0.11, { freq: 2350, level: 0.02, attack: 0.002, length: 0.1, to });
        }
      },
      // Moments with something at stake. All low, short and soft-edged, and in the D minor of the
      // title music, so that they belong to the same story.
      // People taking their places round a table: a drum under the floor, and an open fifth.
      gather(at, to) {
        band.tone(at + 0.4, { freq: 84, bend: 50, level: 0.15, attack: 0.012, length: 1.1, to });
        for (const [freq, level] of [[146.8, 0.05], [147.5, 0.035], [220, 0.035], [293.7, 0.012]]) band.tone(at + 0.4, { type: "triangle", freq, level, attack: 0.9, length: 3, to });
        band.tone(at + 1.6, { freq: 84, bend: 50, level: 0.08, attack: 0.012, length: 1.1, to });
      },
      // Bad news: two notes that fall by a half step, over a chord that doesn't settle.
      dread(at, to) {
        band.tone(at, { freq: 76, bend: 42, level: 0.2, attack: 0.01, length: 1.5, to });
        for (const [wait, freq, length] of [[0.1, 233.1, 0.9], [0.75, 220, 2.1]]) {
          band.tone(at + wait, { type: "triangle", freq, level: 0.06, attack: 0.07, length, to });
          band.tone(at + wait, { type: "triangle", freq: freq / 2, level: 0.05, attack: 0.07, length, to });
        }
        for (const freq of [155.6, 156.4]) band.tone(at + 0.75, { type: "triangle", freq, level: 0.028, attack: 0.5, length: 2.3, to });
      },
      // Every face at the table turns to the player: a heart, twice.
      heart(at, to) {
        for (const beat of [0, 0.95]) {
          band.tone(at + beat, { freq: 78, bend: 48, level: 0.2, attack: 0.012, length: 0.24, to });
          for (const [wait, level] of [[0, 0.07], [0.24, 0.045]]) band.tone(at + beat + wait, { freq: 165, bend: 105, level, attack: 0.012, length: 0.16, to }); // for small speakers
          band.tone(at + beat + 0.24, { freq: 68, bend: 44, level: 0.13, attack: 0.012, length: 0.26, to });
        }
      },
      // Something is wanted at once: three steps up, and no answer to them.
      hurry(at, to) {
        [293.7, 349.2, 415.3].forEach((freq, n) => band.tone(at + n * 0.15, { type: "triangle", freq, level: 0.05, attack: 0.012, length: n < 2 ? 0.25 : 1.1, to }));
        band.tone(at + 0.3, { freq: 84, bend: 50, level: 0.14, attack: 0.012, length: 0.9, to });
      },
      // A minute left.
      clock(at, to) {
        for (let n = 0; n < 6; n++) band.hiss(at + n * 0.5, { freq: n % 2 ? 1500 : 2100, q: 6, level: 0.16, attack: 0.002, length: 0.04, to });
        band.tone(at, { type: "triangle", freq: 110, level: 0.05, attack: 1.4, length: 3.2, to });
      },
      // And none.
      gone(at, to) {
        for (const [wait, freq] of [[0, 174.6], [0.3, 146.8], [0.6, 110]]) band.tone(at + wait, { type: "triangle", freq, level: 0.06, attack: 0.02, length: wait < 0.6 ? 0.5 : 1.5, to });
      },
      // Everything that hums, stopping.
      dark(at, to) {
        band.tone(at, { type: "sawtooth", freq: 120, bend: 28, level: 0.05, attack: 0.01, length: 1.1, to });
        band.hiss(at, { freq: 260, q: 1, level: 0.08, length: 0.2, to });
      },
      wings(at, to) {
        for (let n = 0; n < 5; n++) band.hiss(at + n * 0.075, { freq: 900, q: 1.2, level: 0.05, attack: 0.02, length: 0.06, to });
      },
      bark(at, to) {
        for (const t of [0, 0.22]) band.tone(at + t, { type: "sawtooth", freq: 420, bend: 190, level: 0.04, attack: 0.008, length: 0.1, to });
      },
      // The player's own way through a door, in two halves: the handle and the hinge as the room
      // fades, and the door falling shut behind them in the next one.
      open(at, to) {
        band.hiss(at, { freq: 1900, q: 3, level: 0.2, length: 0.03, to });
        band.hiss(at + 0.06, { freq: 1300, q: 4, level: 0.16, length: 0.04, to });
        band.tone(at + 0.09, { type: "triangle", freq: 290, bend: 410, level: 0.012, attack: 0.07, length: 0.2, to });
        band.hiss(at + 0.08, { freq: 480, q: 0.7, level: 0.07, attack: 0.08, length: 0.22, to });
      },
      shut(at, to) {
        band.hiss(at, { freq: 380, q: 0.7, level: 0.07, attack: 0.12, length: 0.2, to });
        band.hiss(at + 0.17, { freq: 230, q: 0.9, level: 0.34, length: 0.15, to });
        band.tone(at + 0.17, { freq: 120, bend: 72, level: 0.16, length: 0.15, to });
        band.hiss(at + 0.22, { freq: 1700, q: 4, level: 0.14, length: 0.03, to });
      },
      // A line or so, at somebody else's keyboard: runs of keys, with a thought between them.
      typing(at, to) {
        let when = at;
        for (let n = 8 + Math.floor(Math.random() * 14); n > 0; n--) {
          band.hiss(when, { freq: 2300 + Math.random() * 1300, q: 2.2, level: 0.05 + Math.random() * 0.035, attack: 0.002, length: 0.03, to });
          band.hiss(when, { freq: 420, q: 1.5, level: 0.05, attack: 0.002, length: 0.035, to });
          when += 0.075 + Math.random() * 0.09 + (Math.random() < 0.14 ? 0.3 : 0);
        }
      },
      // A desk telephone, which somebody gets to on the first or the second ring.
      phone(at, to) {
        const rings = Math.random() < 0.6 ? 1 : 2;
        for (let r = 0; r < rings; r++) for (let n = 0; n < 12; n++)
          band.tone(at + r * 1.7 + n * 0.055, { freq: n % 2 ? 1150 : 920, level: 0.03, attack: 0.008, length: 0.075, to });
        band.hiss(at + (rings - 1) * 1.7 + 0.95, { freq: 900, q: 1.5, level: 0.08, length: 0.05, to });
      },
      // The bell on the reception desk.
      bell(at, to) {
        for (const [freq, level, length] of [[2093, 0.05, 1.1], [4190, 0.02, 0.6], [5870, 0.01, 0.3]]) band.tone(at, { freq, level, attack: 0.002, length, to });
      },
      ticker(at, to) {
        for (let n = 0; n < 22; n++) if (n % 7 !== 6) band.hiss(at + n * 0.085, { freq: 1900, q: 3, level: 0.09, attack: 0.002, length: 0.025, to });
      },
      // Water, and the bubble that comes up after it.
      cooler(at, to) {
        band.hiss(at, { freq: 1100, q: 0.8, level: 0.03, attack: 0.15, length: 1.5, to });
        for (const wait of [1.6, 1.78]) band.tone(at + wait, { freq: 190, bend: 420, level: 0.06, attack: 0.02, length: 0.14, to });
      },
      globe(at, to) {
        for (let n = 0; n < 12; n++) band.hiss(at + n * (0.05 + n * 0.012), { freq: 1500, q: 4, level: 0.05, length: 0.02, to });
      },
      // Three numbers and a handle.
      safe(at, to) {
        for (let n = 0; n < 14; n++) band.hiss(at + n * 0.07 + Math.floor(n / 5) * 0.25, { freq: 2700, q: 5, level: 0.07, attack: 0.002, length: 0.02, to });
        band.hiss(at + 1.75, { freq: 260, q: 1, level: 0.25, length: 0.12, to });
      },
      slide(at, to) {
        band.hiss(at, { freq: 180, q: 0.9, level: 0.1, attack: 0.08, length: 0.4, to });
      },
      hello(at, to) {
        band.tone(at, { type: "triangle", freq: 330, bend: 392, level: 0.035, attack: 0.02, length: 0.12, to });
        band.tone(at + 0.13, { type: "triangle", freq: 392, bend: 330, level: 0.03, attack: 0.02, length: 0.16, to });
      },
      bump(at, to) {
        band.hiss(at, { freq: 200, q: 1, level: 0.16, length: 0.09, to });
      },
      step(at, to) {
        band.hiss(at, { freq: 420, q: 1.4, level: 0.028, length: 0.05, to });
      },
      // A mug set down, the machine grumbling, and the last drips.
      coffee(at, to) {
        clink(at, to);
        band.hiss(at + 0.3, { freq: 1500, level: 0.035, attack: 0.6, length: 4.3, to });
        band.tone(at + 0.3, { type: "triangle", freq: 98, level: 0.03, attack: 0.3, length: 4.1, to });
        for (const wait of [4.3, 4.62, 5.1]) band.tone(at + wait, { freq: 820, bend: 1350, level: 0.014, length: 0.06, to });
      },
      sink(at, to) {
        band.hiss(at, { freq: 3000, q: 0.5, level: 0.035, attack: 0.2, length: 3.8, to });
      },
      microwave(at, to) {
        band.hiss(at, { freq: 700, q: 1.5, level: 0.05, length: 0.06, to });
        band.tone(at, { type: "triangle", freq: 120, level: 0.05, attack: 0.1, length: 5.8, to });
        for (const wait of [0, 0.35]) band.tone(at + 5.9 + wait, { freq: 1760, level: 0.03, length: 0.25, to });
      },
      // The seal gives, a bottle or two shifts, and it shuts again.
      fridge(at, to) {
        band.hiss(at, { freq: 650, q: 1.2, level: 0.06, attack: 0.02, length: 0.12, to });
        band.tone(at + 0.1, { type: "triangle", freq: 100, level: 0.02, attack: 0.3, length: 2.6, to });
        for (const [wait, freq] of [[1.1, 1870], [1.24, 2240]]) band.tone(at + wait, { freq, level: 0.008, length: 0.12, to });
        band.hiss(at + 2.7, { freq: 190, q: 1, level: 0.1, length: 0.16, to });
      },
      // A drawer on its runners.
      cabinet(at, to) {
        band.hiss(at, { freq: 950, q: 1.6, level: 0.08, attack: 0.16, length: 0.32, to });
        band.hiss(at + 0.32, { freq: 330, q: 1.2, level: 0.16, length: 0.08, to });
      },
      seat(at, to) {
        band.hiss(at, { freq: 300, q: 0.8, level: 0.2, attack: 0.05, length: 0.26, to });
        band.tone(at + 0.09, { type: "triangle", freq: 205, bend: 165, level: 0.007, attack: 0.03, length: 0.16, to });
      },
      stool(at, to) {
        band.hiss(at, { freq: 560, q: 5, level: 0.3, attack: 0.05, length: 0.2, to });
        band.hiss(at + 0.24, { freq: 260, q: 1, level: 0.2, length: 0.07, to });
      },
      gong(at, to) {
        for (const [freq, level, length] of [[110, 0.09, 4], [163, 0.045, 3], [241, 0.03, 2.2], [367, 0.014, 1.2]])
          band.tone(at, { freq, bend: freq * 0.985, level, attack: 0.012, length, to });
      },
      print(at, to) {
        band.hiss(at, { freq: 900, q: 2, level: 0.022, attack: 0.1, length: 0.9, to });
        for (let n = 0; n < 4; n++) band.tone(at + n * 0.2, { type: "square", freq: n % 2 ? 150 : 170, level: 0.005, length: 0.12, to });
      },
      jam(at, to) {
        band.hiss(at, { freq: 500, q: 1.5, level: 0.05, length: 0.3, to });
        for (const wait of [0.35, 0.65]) band.tone(at + wait, { type: "square", freq: 740, level: 0.012, length: 0.16, to });
      },
      paper(at, to) {
        band.hiss(at, { freq: 4200, q: 0.7, level: 0.03, attack: 0.03, length: 0.18, to });
      },
      sneeze(at, to) {
        band.hiss(at, { freq: 1300, q: 1, level: 0.06, attack: 0.08, length: 0.28, to });
      },
      gas(at, to) {
        band.tone(at, { type: "sawtooth", freq: 92, bend: 58, level: 0.02, attack: 0.02, length: 0.45, to });
      },
      // Something written has gone: a rising breath, and a small note at the end of it.
      sent(at, to) {
        for (const [wait, freq] of [[0, 900], [0.07, 1700], [0.14, 3000]])
          band.hiss(at + wait, { freq, q: 1.3, level: 0.055, attack: 0.05, length: 0.17, to });
        band.tone(at + 0.24, { freq: midi(84), level: 0.04, attack: 0.01, length: 0.35, to });
      },
      // Something has arrived.
      mail(at, to) {
        for (const [wait, note] of [[0, 81], [0.12, 77]]) band.tone(at + wait, { freq: midi(note), level: 0.04, attack: 0.01, length: 0.4, to });
      },
      // Time moving on, in the band's own key: three notes for a month, more for a quarter,
      // and a proper cadence for a promotion.
      month: (at, to) => rise(at, to, [65, 69, 72], 0.13),
      quarter: (at, to) => rise(at, to, [60, 65, 69, 72, 77], 0.12, [41, 53]),
      promotion(at, to) {
        rise(at, to, [58, 62, 65, 70], 0.09, [46]);
        rise(at + 0.62, to, [65, 69, 72, 77, 81], 0.09, [41, 53]);
      },
    };

    /** Notes climbing one after another and left to ring, over a bass if there is one. */
    function rise(at, to, notes, gap, bass = []) {
      notes.forEach((note, n) => {
        const last = n === notes.length - 1;
        band.tone(at + n * gap, { freq: midi(note), level: 0.05, attack: 0.008, length: last ? 1.9 : 1.2, to });
        band.tone(at + n * gap, { freq: midi(note) * 2.001, level: 0.012, length: 0.6, to });
      });
      for (const note of bass) band.tone(at, { type: "triangle", freq: midi(note), level: 0.05, attack: 0.03, length: 1.8, to });
    }

    /** Somewhere in the room: quieter with distance, and to one side. Silenced on leaving it. */
    function placed({ gain = 1, pan = 0 }) {
      const level = ctx.createGain();
      level.gain.value = gain;
      if (!ctx.createStereoPanner) return level.connect(local), level;
      const side = ctx.createStereoPanner();
      side.pan.value = pan;
      level.connect(side).connect(local);
      return level;
    }

    // How loud each is beside the rest. What tells you something is plain to hear, what you do a
    // hundred times a day hardly is, and nothing of anybody else's is louder than your own.
    const MIX = {
      gather: 0.5, dread: 0.55, heart: 0.55, hurry: 0.5, clock: 0.8, file: 0.55, step: 0.65, paper: 0.8, door: 0.8, open: 1.5, shut: 0.8, typing: 3.4, phone: 1.7, ticker: 2, globe: 2.6, slide: 0.8, seat: 0.7, stool: 0.65, bump: 0.75, cabinet: 0.75, fridge: 0.75, sink: 0.7, microwave: 0.6, coffee: 0.8,
      print: 0.75, jam: 0.9, gas: 0.8, sneeze: 0.9, hello: 0.9, sent: 0.85, mail: 1.15, month: 0.95, quarter: 1, promotion: 1.1, gong: 0.9,
    };
    let trims = null; // the gain for each, made when it's first needed

    /** Play an effect. With a `place` ({ gain, pan }), it comes from there and not from the player. */
    function effect(name, place = null) {
      if (ctx?.state !== "running" || !EFFECTS[name]) return;
      const loud = MIX[name] ?? 1;
      if (place) return EFFECTS[name](ctx.currentTime + 0.01, placed({ ...place, gain: (place.gain ?? 1) * loud }));
      trims ??= new Map();
      if (!trims.has(name)) {
        const trim = ctx.createGain();
        trim.gain.value = loud;
        trim.connect(master);
        trims.set(name, trim);
      }
      EFFECTS[name](ctx.currentTime + 0.01, trims.get(name));
    }

    // ---- other people's conversations

    const VOICES = 3; // more at once is only noise
    let talkers = []; // who is speaking just now: { id, gain, pan, low }
    let heardAt = -1;
    const voices = new Map(); // id -> when their next syllable is due

    /**
     * Who the player can hear talking at this moment, from earshot.js. It has to be said again
     * and again: when the office stops, as it does behind a meeting, so do the voices.
     */
    function chatter(list) {
      if (!ctx) return;
      talkers = list.slice().sort((a, b) => b.gain - a.gain).slice(0, VOICES);
      heardAt = ctx.currentTime;
    }

    function babble(now) {
      if (now - heardAt > 0.4) talkers = [];
      for (const id of voices.keys()) if (!talkers.some((t) => t.id === id)) voices.delete(id);
      for (const who of talkers) {
        let due = Math.max(voices.get(who.id) ?? 0, now + 0.02);
        while (due < now + 0.25) due = syllable(due, who);
        voices.set(who.id, due);
      }
    }

    /** A voice through a wall: the pitch and the rhythm of speech, and none of the words. */
    function syllable(at, { id, gain, pan, low }) {
      const pitch = (low ? 105 : 180) * (1 + ((id * 37) % 11) / 40) * (0.9 + Math.random() * 0.25);
      const length = 0.14 + Math.random() * 0.16;
      const mouth = ctx.createBiquadFilter();
      const wall = ctx.createBiquadFilter();
      mouth.type = "bandpass";
      mouth.Q.value = 1.6;
      mouth.frequency.setValueAtTime(300 + Math.random() * 350, at);
      mouth.frequency.linearRampToValueAtTime(300 + Math.random() * 450, at + length);
      wall.type = "lowpass";
      wall.frequency.value = 750;
      mouth.connect(wall).connect(placed({ gain, pan }));
      band.tone(at, { type: "sawtooth", freq: pitch, bend: pitch * (0.86 + Math.random() * 0.2), level: 0.26, attack: 0.04, length, to: mouth });
      // Now and then a breath, or the end of a sentence.
      return at + length + (Math.random() < 0.16 ? 0.25 + Math.random() * 0.4 : 0.02 + Math.random() * 0.05);
    }

    const loudness = () => (muted ? 0 : hushed ? 0.16 : 0.7);
    /** Turn the office down so that somebody can be heard, and up again. */
    function hush(on) {
      if (hushed === on) return;
      hushed = on;
      if (ctx) master.gain.setTargetAtTime(loudness(), ctx.currentTime, on ? 0.12 : 0.5);
    }

    function toggle() {
      muted = !muted;
      if (ctx) master.gain.setTargetAtTime(loudness(), ctx.currentTime, 0.05);
      try {
        localStorage.setItem("bizsim-muted", muted ? "yes" : "no");
      } catch {
        // See above.
      }
      return muted;
    }

    /** As `effect`, for the very first click as well, which may come before the browser has let any sound out. */
    function press(name) {
      if (!ctx || ctx.state === "running") return effect(name);
      const asked = Date.now();
      ctx.resume()?.then(() => Date.now() - asked < 400 && effect(name));
    }

    return { start, enter, overture, press, strain, settle, effect, chatter, toggle, hush, isMuted: () => muted };
  }

  Object.assign(globalThis, { createSound, createBand, SONG_BAR: BAR });
}
