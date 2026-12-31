// All the sound, made on the spot with Web Audio: a slow coffee shop trio, the hum of
// the room you are in, and a few small effects. There are no audio files.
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

  // How each room sounds: the music's volume and brightness, chatter, keyboards.
  const ROOMS = {
    lobby: { music: 0.8, bright: 3800, murmur: 0.035, keys: 0 },
    break: { music: 1, bright: 6000, murmur: 0.06, keys: 0 },
    executive: { music: 0.45, bright: 1300, murmur: 0.008, keys: 0.15, fire: true },
    conference: { music: 0.35, bright: 1000, murmur: 0.012, keys: 0 },
    cfo: { music: 0.5, bright: 1700, murmur: 0.022, keys: 1 },
    coo: { music: 0.5, bright: 1700, murmur: 0.022, keys: 1 },
    sales: { music: 0.5, bright: 1700, murmur: 0.034, keys: 0.8 },
    hr: { music: 0.5, bright: 1700, murmur: 0.022, keys: 1 },
    servers: { music: 0.12, bright: 600, murmur: 0.004, keys: 0 },
    storage: { music: 0.2, bright: 700, murmur: 0.004, keys: 0 },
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

    function bar(at, number) {
      const [root, chord] = SONG[number % SONG.length];
      const next = SONG[(number + 1) % SONG.length][0];
      const swing = (eighth) => at + Math.floor(eighth / 2) * BEAT + (eighth % 2 ? BEAT * 0.64 : 0);
      const loose = () => random() * 0.012; // nobody is a metronome

      chord.forEach((note, n) => piano(at + n * 0.012 + loose(), note, 0.05, BEAT * 3));
      if (random() < 0.7) chord.slice(1).forEach((note) => piano(swing(5) + loose(), note, 0.03, BEAT * 1.4));

      const bass = (beat, note, level = 0.17) =>
        tone(at + beat * BEAT + loose(), { type: "triangle", freq: midi(note), level, attack: 0.012, length: BEAT * 1.1 });
      bass(0, root);
      bass(2, root + 7, 0.13);
      if (random() < 0.6) bass(3, next + (next > root ? -1 : 1), 0.11); // leaning into the next bar

      for (let e = 0; e < 8; e++)
        if (e % 2 === 0 || random() < 0.6)
          hiss(swing(e), { freq: 5200, level: e % 4 === 2 ? 0.02 : 0.011, attack: 0.02, length: 0.16 });
      tone(at, { freq: 95, bend: 48, level: 0.12, length: 0.16 });

      // The tune comes and goes: two bars on, two bars mostly resting.
      const talkative = number % 4 < 2 ? 0.5 : 0.12;
      for (let e = 0; e < 8; e++) {
        if (random() >= talkative) continue;
        tune = Math.max(0, Math.min(SCALE.length - 1, tune + Math.round(random() * 4 - 2)));
        piano(swing(e) + loose(), SCALE[tune] + 12, 0.035 + random() * 0.012, BEAT * 1.6);
      }
    }

    return { bar, tone, hiss, noise };
  }

  function createSound() {
    let ctx = null;
    let band, master, music, tone, murmur;
    let muted = false;
    let room = "executive";
    let nextBar = 0;
    let barNumber = 0;
    let nextSmall = 0;
    try {
      muted = localStorage.getItem("bizsim-muted") === "yes";
    } catch {
      // Storage can be off; the choice then lasts until the page closes.
    }

    /** Browsers only allow sound after a click or key press, so this runs on Start. */
    function start() {
      const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (ctx || !Context) return;
      ctx = new Context();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.7;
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
      while (nextBar < now + 0.6) {
        band.bar(nextBar, barNumber++);
        nextBar += BAR;
      }
      while (nextSmall < now + 0.2) nextSmall = smallSounds(Math.max(nextSmall, now));
    }

    /** Keyboards, the fire, a cup set down: whatever this room has. Returns when to look again. */
    function smallSounds(at) {
      const { keys, fire } = ROOMS[room];
      if (Math.random() < keys * 0.8)
        band.hiss(at, { freq: 2400 + Math.random() * 1500, q: 3, level: 0.006 + Math.random() * 0.007, length: 0.035, to: master });
      if (fire && Math.random() < 0.5)
        band.hiss(at, { freq: 900 + Math.random() * 2500, q: 2, level: 0.01 + Math.random() * 0.03, length: 0.03, to: master });
      if (room === "break" && Math.random() < 0.012) clink(at);
      return at + 0.07 + Math.random() * 0.12;
    }

    function clink(at) {
      for (const freq of [2637, 3951])
        band.tone(at, { freq, level: 0.012, length: 0.25, to: master });
    }

    function enter(id) {
      room = id;
      if (!ctx) return;
      const { music: level, bright, murmur: voices } = ROOMS[id];
      const now = ctx.currentTime;
      music.gain.setTargetAtTime(level * 1.9, now, 0.4);
      tone.frequency.setTargetAtTime(bright, now, 0.4);
      murmur.gain.setTargetAtTime(voices, now, 0.4);
    }

    const EFFECTS = {
      door(at) {
        band.hiss(at, { freq: 260, q: 1, level: 0.12, length: 0.16, to: master });
        band.tone(at + 0.07, { freq: 130, bend: 80, level: 0.08, length: 0.12, to: master });
      },
      slide(at) {
        band.hiss(at, { freq: 180, q: 0.9, level: 0.1, attack: 0.08, length: 0.4, to: master });
      },
      hello(at) {
        band.tone(at, { type: "triangle", freq: 330, bend: 392, level: 0.035, attack: 0.02, length: 0.12, to: master });
        band.tone(at + 0.13, { type: "triangle", freq: 392, bend: 330, level: 0.03, attack: 0.02, length: 0.16, to: master });
      },
      bump(at) {
        band.hiss(at, { freq: 200, q: 1, level: 0.16, length: 0.09, to: master });
      },
      step(at) {
        band.hiss(at, { freq: 420, q: 1.4, level: 0.028, length: 0.05, to: master });
      },
      coffee(at) {
        band.hiss(at, { freq: 1500, level: 0.035, attack: 0.6, length: 4.6, to: master });
        band.tone(at, { type: "triangle", freq: 98, level: 0.03, attack: 0.3, length: 4.4, to: master });
      },
      sink(at) {
        band.hiss(at, { freq: 3000, q: 0.5, level: 0.035, attack: 0.2, length: 3.8, to: master });
      },
      microwave(at) {
        band.tone(at, { type: "triangle", freq: 120, level: 0.05, attack: 0.1, length: 5.8, to: master });
        for (const wait of [0, 0.35]) band.tone(at + 5.9 + wait, { freq: 1760, level: 0.03, length: 0.25, to: master });
      },
      print(at) {
        band.hiss(at, { freq: 900, q: 2, level: 0.022, attack: 0.1, length: 0.9, to: master });
        for (let n = 0; n < 4; n++) band.tone(at + n * 0.2, { type: "square", freq: n % 2 ? 150 : 170, level: 0.005, length: 0.12, to: master });
      },
      jam(at) {
        band.hiss(at, { freq: 500, q: 1.5, level: 0.05, length: 0.3, to: master });
        for (const wait of [0.35, 0.65]) band.tone(at + wait, { type: "square", freq: 740, level: 0.012, length: 0.16, to: master });
      },
      paper(at) {
        band.hiss(at, { freq: 4200, q: 0.7, level: 0.03, attack: 0.03, length: 0.18, to: master });
      },
      sneeze(at) {
        band.hiss(at, { freq: 1300, q: 1, level: 0.06, attack: 0.08, length: 0.28, to: master });
      },
      gas(at) {
        band.tone(at, { type: "sawtooth", freq: 92, bend: 58, level: 0.02, attack: 0.02, length: 0.45, to: master });
      },
    };

    function effect(name) {
      if (ctx?.state === "running" && EFFECTS[name]) EFFECTS[name](ctx.currentTime + 0.01);
    }

    function toggle() {
      muted = !muted;
      if (ctx) master.gain.setTargetAtTime(muted ? 0 : 0.7, ctx.currentTime, 0.05);
      try {
        localStorage.setItem("bizsim-muted", muted ? "yes" : "no");
      } catch {
        // See above.
      }
      return muted;
    }

    return { start, enter, effect, toggle, isMuted: () => muted };
  }

  Object.assign(globalThis, { createSound, createBand, SONG_BAR: BAR });
}
