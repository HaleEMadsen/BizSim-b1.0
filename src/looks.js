// What each person looks like, from who they are: sex, age, race and build, how good-looking
// they are and how well they look after themselves. The characters are drawn once in
// stand-in colours (tools/art/kit.py) and dressed here at the start of every game.
{
  const HAIRSTYLES = ["short", "long", "bob", "bun", "bald", "curly", "cropped"];
  const FEATURES = ["messy", "aged", "stubble", "beard", "lovely", "handsome", "plain", "glasses", "heavy"];

  // Main colour and shade.
  const HAIR = {
    grey: ["#8d8478", "#b8b0a0"], brown: ["#5e3a28", "#966343"], dark: ["#2e1d17", "#5e3a28"],
    blond: ["#c79a3e", "#eccf7c"], red: ["#84412c", "#a85c3c"],
  };
  const SKIN = { white: ["#edbf94", "#c98d66"], brown: ["#c98d66", "#8f4a30"], black: ["#966343", "#7a4d33"] };
  // Main colour, shade and highlight.
  const COATS = {
    mustard: ["#c79a3e", "#8c6424", "#eccf7c"], green: ["#38543c", "#26392c", "#4f7150"],
    navy: ["#456075", "#2f4050", "#456075"], russet: ["#84412c", "#5b2b20", "#a85c3c"],
    brown: ["#7a4d33", "#5e3a28", "#966343"], sage: ["#74946a", "#4f7150", "#9db587"],
    stone: ["#8e7c6c", "#6d5d52", "#ab9a86"], clay: ["#b9683f", "#8f4a30", "#d58a5c"],
  };
  const LEGS = { navy: ["#2f4050", "#456075"], brown: ["#5e3a28", "#7a4d33"], stone: ["#6d5d52", "#8e7c6c"] };
  const SHIRT = "#f3e9cd";
  const TIES = ["#c79a3e", "#84412c", "#4f7150", "#a85c3c", "#38543c"];
  const FORMAL = ["cfo", "hr", "executive"]; // where men still wear a tie

  /** The apprentice looks the same every time. */
  const PLAYER = {
    hair: "brown", style: "short", features: [], skin: "white", coat: "mustard", legs: "navy",
    shirt: "#4f7150", lips: "#5b2b20", skirt: false, untidy: false, heavy: false,
  };

  function lookOf({ sex, age, race, job, traits, heavy = false }, random = Math.random) {
    const pick = (list) => list[Math.floor(random() * list.length)];
    const { beauty, conscientiousness: care } = traits;
    const woman = sex === "woman";
    const features = heavy ? ["heavy"] : []; // first, so that a beard goes over the chin

    let hair = race === "white" ? pick(["brown", "brown", "blond", "blond", "red", "dark"]) : "dark";
    if (age === "old" ? random() < 0.85 : age === "middle-aged" && !woman && random() < 0.15) hair = "grey";

    let style = woman ? pick(["long", "long", "bob", "bun"]) : pick(["short", "short", "cropped"]);
    if (race === "black" && random() < 0.5) style = woman ? pick(["curly", "bun"]) : pick(["cropped", "curly"]);
    const thinning = { young: 0, "middle-aged": 0.12, old: 0.4 }[age] * (beauty > 79 ? 0.3 : 1);
    if (!woman && random() < thinning) style = "bald";

    // Looks show plainly on a woman at any level, on a man only once people notice them.
    if (woman ? beauty >= 60 : beauty >= 80) features.push(woman ? "lovely" : "handsome");
    else if (beauty < 40) features.push("plain");
    if (age === "old") features.push("aged");
    // Grooming, like the desk, gives away how conscientious somebody is.
    if (care < 42 && style !== "bald") features.push("messy");
    if (!woman && care < 38) features.push("stubble");
    else if (!woman && age !== "young" && random() < 0.25) features.push("beard");
    if (random() < (age === "old" ? 0.35 : 0.1)) features.push("glasses");

    const suits = job.rank >= 3 ? ["navy", "brown", "russet", "green"] : Object.keys(COATS).filter((c) => c !== "mustard");
    const tied = !woman && (job.rank >= 2 || FORMAL.includes(job.dept)) && job.team !== "Engineering";
    const [coat, legs] = [pick(suits), pick(Object.keys(LEGS))];
    const tie = tied ? pick(TIES) : null;
    return {
      hair, style, features, skin: race, coat, legs,
      shirt: tie ?? SHIRT,
      lips: woman ? "#a03a34" : "#5b2b20",
      skirt: woman && random() < 0.4,
      untidy: care < 38,
      heavy, woman,
      tie, // for the close-up in bust.js
    };
  }

  // The stand-in colours, by the letter the art uses: see STAND_INS in tools/art/kit.py.
  function coloursOf(look) {
    const [a, A] = HAIR[look.hair];
    const [s, S] = SKIN[look.skin];
    const [c, C, G] = COATS[look.coat];
    const [n, N] = LEGS[look.legs];
    const inOrder = [a, A, s, S, c, C, G, n, N, look.shirt, look.lips];
    return inOrder.map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));
  }

  /**
   * Draw everyone's own sheets from the shared ones. Each result has one row per look,
   * in order, laid out across like the sheet it came from.
   */
  function dressEveryone(sheets, looks) {
    const outfit = (look) => [look.skirt * 1 + look.untidy * 2 + look.heavy * 4];
    const rows = {
      people: [8, outfit],
      seated: [8, outfit],
      carry: [1, () => [0]],
      heads: [HAIRSTYLES.length + FEATURES.length, (look) => [
        HAIRSTYLES.indexOf(look.style),
        ...look.features.map((name) => HAIRSTYLES.length + FEATURES.indexOf(name)),
      ]],
    };
    const dressed = {};
    for (const [name, [count, layers]] of Object.entries(rows)) {
      const sheet = sheets[name];
      const h = sheet.height / count;
      const canvas = document.createElement("canvas");
      canvas.width = sheet.width;
      canvas.height = h * looks.length;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      looks.forEach((look, n) => {
        for (const row of layers(look)) ctx.drawImage(sheet, 0, row * h, sheet.width, h, 0, n * h, sheet.width, h);
        const colours = coloursOf(look);
        const pixels = ctx.getImageData(0, n * h, sheet.width, h);
        const { data } = pixels;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i] !== 1 || data[i + 1] !== 254) continue;
          [data[i], data[i + 1], data[i + 2]] = colours[(data[i + 2] - 100) / 10];
        }
        ctx.putImageData(pixels, 0, n * h);
      });
      dressed[name] = canvas;
    }
    return dressed;
  }

  Object.assign(globalThis, { lookOf, dressEveryone, PLAYER_LOOK: PLAYER });
}
