// What somebody's traits do to the way they talk, write, sit in a meeting and help. The dice
// for the traits themselves are in people.js. Everything that puts words in a colleague's mouth
// comes through here, so that the same person sounds the same in the corridor, at the table and
// in the post. Nothing here is ever named to the player: they're meant to notice.
{
  // How each trait shows, from very low to very high. The middle isn't worth mentioning.
  const SHOWS = {
    competence: ["is out of their depth and half knows it", "makes a fair few mistakes", "is good at the job", "is the best at the job, and knows it"],
    gossip: ["never repeats anything they hear", "is discreet", "enjoys a bit of gossip", "lives for gossip and can't keep a secret"],
    integrity: ["lies easily and takes credit for other people's work", "bends the truth when it suits", "is honest", "is painfully honest and won't bend a rule"],
    extraversion: ["is very shy and says as little as possible", "is reserved", "is outgoing", "never stops talking"],
    agreeableness: ["is rude and argues with everything", "is blunt and rather cold", "is warm", "is endlessly kind and hates to say no"],
    neuroticism: ["is unshakeably calm", "is relaxed", "worries and snaps easily", "is a bundle of nerves, close to the edge"],
    openness: ["distrusts anything new, keeps things to themselves and never asks questions", "likes things as they are and volunteers little", "is curious, asks questions and shares readily", "is open to anything, full of odd ideas, shares far too much and asks about everything"],
    conscientiousness: ["is careless and always behind", "is a bit disorganised", "is careful and organised", "is obsessively tidy and precise"],
  };
  const [LOW, HIGH] = [38, 62];
  const high = (p, trait) => p.traits[trait] > HIGH;
  const low = (p, trait) => p.traits[trait] < LOW;
  const clamp = (x, least, most) => Math.max(least, Math.min(most, x));

  // ---- best behaviour, in front of somebody new: see welcome.js

  /** How much somebody is minding their manners, from 0 to 1. Nobody does it for a person they've come to dislike. */
  const guard = (p) => (p.guard ? p.guard * clamp((p.regard + 30) / 18, 0, 1) : 0);
  /** Somebody's traits as the player gets to see them: kinder, calmer and more discreet than they are, for now. */
  function face(p) {
    const by = guard(p);
    if (!by) return p.traits;
    const { agreeableness, neuroticism, gossip } = p.traits;
    return { ...p.traits, agreeableness: agreeableness + Math.max(0, 62 - agreeableness) * by * 0.8, neuroticism: neuroticism - Math.max(0, neuroticism - 42) * by * 0.8, gossip: gossip - Math.max(0, gossip - 50) * by * 0.6 };
  }
  const polite = (p) => (guard(p) ? { ...p, traits: face(p) } : p);
  /** Whether that's much of an effort, so that it might slip. */
  const strains = (p) => guard(p) > 0 && ["agreeableness", "neuroticism"].some((trait) => Math.abs(face(p)[trait] - p.traits[trait]) > 12);
  /** What they'd rather that a new person didn't notice. */
  const faults = (p) => shown(p, ["agreeableness", "neuroticism", "integrity"].filter((trait) => (trait === "neuroticism" ? high : low)(p, trait)));

  /** What somebody playing them has to know about it. */
  function manners(p) {
    const by = guard(p);
    if (by < 0.15) return "";
    const sly = low(p, "integrity") ? " You're charming to new people because they may turn out to be useful: a small compliment, some interest in what they're working on and for whom, and nothing that gives you away." : "";
    return `They're new to you, and you'd like to make a decent impression. ${by > 0.6 ? "So you're on your best behaviour: more patient and polite than you really are, careful what you say about colleagues, and your faults don't show." : "You still make an effort to be polite, but it's wearing off, and your real nature shows through more and more."}${sly}${strains(p) ? " It takes some doing. Once in a while something sharper or more anxious slips out, and you smooth it over at once." : ""} Never mention any of this or hint that you're making an effort. If they're rude, crude or cruel, the manners are over and you react as you really would.`;
  }

  /** What shows of somebody, as a list of phrases. `traits` narrows it to some of them. */
  function shown(p, traits = Object.keys(SHOWS)) {
    return traits.flatMap((trait) => {
      const value = p.traits[trait];
      const words = SHOWS[trait];
      return value < 20 ? words[0] : value < LOW ? words[1] : value > 80 ? words[3] : value > HIGH ? words[2] : [];
    });
  }
  const describe = (p) => shown(p).join("; ") || "is decent enough, a bit dry, and otherwise unremarkable";

  /**
   * What the person the player works for is like, under their style. The style has settled some
   * traits already (`settled`), so only the others are worth a word.
   */
  function beneath(p, settled = {}) {
    const rest = shown(p, ["neuroticism", "openness", "extraversion", "agreeableness", "conscientiousness"].filter((trait) => !(trait in settled)));
    return rest.length ? `. Underneath it, ${p.first} ${rest.join(", and ")}` : "";
  }

  /** The traits that stand out, the furthest from ordinary first: ["neuroticism+", "openness-"]. */
  const marks = (p) => Object.keys(SHOWS).filter((trait) => high(p, trait) || low(p, trait))
    .sort((a, b) => Math.abs(p.traits[b] - 50) - Math.abs(p.traits[a] - 50)).map((trait) => `${trait}${high(p, trait) ? "+" : "-"}`);

  /** A line from whichever of somebody's marks has any, mostly the strongest. Null if none has. */
  function lineFor(list, lines, d, but = null) {
    const fit = list.filter((mark) => lines[mark] && mark !== but);
    if (!fit.length) return null;
    const mark = d.weighted(fit, (x) => 1 / (1 + fit.indexOf(x)));
    return { mark, text: d.pick(lines[mark]) };
  }

  // ---- in the post

  const MAIL_OPENS = {
    "agreeableness+": ["I hope the week's being kind to you.", "First of all, thank you for everything lately.", "No need to answer this today."],
    "agreeableness-": ["Read this one properly, please.", "I'll say this once.", "I don't write these for fun."],
    "neuroticism+": ["Sorry, I know how busy everybody is. I've rewritten this four times.", "Please don't be alarmed by the subject line.", "Before anybody asks: yes, I've checked. Twice. I'm going to check again."],
    "neuroticism-": ["Nothing urgent here.", "No drama in this one."],
    "extraversion+": ["Me again!", "I was going to come and tell you this, and then I'd have stayed an hour.", "Right, you'll want to sit down for this. You won't, really."],
    "conscientiousness+": ["For your records.", "Please keep this one. You'll be asked for it.", "Dated and filed, so that we can find it again."],
    "conscientiousness-": ["I meant to send this last week.", "If you've had this already, it's because I've lost track.", "Ignore the first version. And the second."],
    "openness+": ["I've been wondering about this, so tell me if I'm off the mark.", "An odd thought came to me while I was writing this. I've left it out. Ask me."],
    "openness-": ["The usual.", "Same as we've always done it."],
  };
  const MAIL_CLOSES = {
    "agreeableness+": ["If any of it's unclear, blame me and come by.", "My door's open. It sticks a bit, so push."],
    "agreeableness-": ["I don't need a reply.", "I'd rather not have to send this twice."],
    "neuroticism+": ["Could you let me know that you got this? The last one vanished.", "I'm sure it's all fine. Is it all fine?"],
    "neuroticism-": ["It'll keep.", "Whenever suits."],
    "extraversion+": ["Come and find me and I'll tell you the rest!", "Lunch? I've got a story."],
    "openness+": ["What do you make of it? I'd honestly like to know.", "If you'd do it differently, tell me how."],
    "openness-": ["I don't see that it needs discussing."],
    "gossip+": ["PS. Come by when you've a minute. There's something that I'm not putting in writing.", "PS. You didn't hear it from me, but ask who had lunch with whom on Tuesday."],
    "gossip-": ["Please keep this between the two of us."],
    "integrity+": ["I'd have written the same with everybody copied in.", "If I've got anything wrong here, tell me and I'll correct it in public."],
    "integrity-": ["No need to forward this.", "I'd sooner that this didn't go any further, for no particular reason."],
    "competence-": ["I think that's right. Somebody will tell me if it isn't."],
  };
  const CLOSES_COLD = ["That's all.", "Nothing further."];

  function signed(p, d, grave) {
    const name = p.first;
    if (low(p, "conscientiousness") && !grave) return d.pick([name.toLowerCase(), name.charAt(0)]);
    if (p.regard < -20) return p.name;
    if (high(p, "conscientiousness") && !high(p, "agreeableness")) return `${p.name}\n${p.job.title}`;
    if (grave) return name;
    if (high(p, "agreeableness")) return `${d.pick(["Warmly,", "All the best,", "Take care,"])}\n${name}`;
    if (high(p, "extraversion")) return `${d.pick(["Cheers!", "Onwards!", "See you out there!"])}\n${name}`;
    return name;
  }

  /**
   * Put a message into its sender's hand. `grave` is for what oughtn't to begin with a cheerful
   * remark: the words are left alone, and only the way it's signed is theirs.
   */
  function mail(who, text, d, { grave = false } = {}) {
    const p = polite(who);
    let body = text.trimEnd();
    for (const name of [p.name, p.first]) if (body.endsWith(`\n\n${name}`)) {
      body = body.slice(0, -name.length).trimEnd();
      break;
    }
    if (!grave) {
      const list = marks(p);
      const cold = p.regard < -20;
      // The quiet get to the point, and so does anybody who can't stand you.
      const opens = !cold && !low(p, "extraversion") && d.chance(0.7) ? lineFor(list, MAIL_OPENS, d) : null;
      const closes = cold ? { text: d.pick(CLOSES_COLD) } : d.chance(low(p, "extraversion") ? 0.4 : 0.6) ? lineFor(list, MAIL_CLOSES, d, opens?.mark) : null;
      body = [opens?.text, body, closes?.text].filter(Boolean).join("\n\n");
    }
    return `${body}\n\n${signed(p, d, grave)}`;
  }

  // In a head's report on the quarter: one line at the top and one before the name.
  const REPORT_OPENS = {
    "neuroticism+": ["I've put the worst first, because I couldn't sleep until I had."], "neuroticism-": ["Nothing in here should keep anybody awake."],
    "conscientiousness+": ["Every figure below has been checked against its source. I did it myself."], "conscientiousness-": ["This is a day late. It was going to be two."],
    "agreeableness+": ["My team did the work in these pages. I only wrote them down, so please thank them and not me."], "agreeableness-": ["I'm told that my last one was blunt. Here's another."],
    "extraversion+": ["I'd much rather tell you all this in person, with my hands."], "extraversion-": ["I've kept this short."],
    "openness+": ["I may be reading these numbers wrongly. If you see something else in them, come and argue."], "openness-": ["The headings are the same as always. They work."],
    "integrity+": ["Where something was my own fault, I've said so."], "integrity-": ["Where something went wrong, it was largely out of our hands."],
  };
  const reportLine = (list, d) => lineFor(list ?? [], REPORT_OPENS, d)?.text ?? null;

  // ---- round the table

  const LEADS = {
    "neuroticism+": ["I know how this is going to sound.", "Can I say first that we're dealing with it?", "Nobody shout."],
    "agreeableness-": ["I'll say it, since nobody else will.", "You won't like this, and I can't help that."],
    "agreeableness+": ["Thank you to everybody who stayed late for this.", "I'll be quick, as others have more to say."],
    "extraversion+": ["Oh, you'll enjoy this one.", "Me? Happy to. I could talk about it all morning."],
    "conscientiousness+": ["It's the second table on the page I sent round on Monday.", "I've brought copies."],
    "conscientiousness-": ["I had a slide for this. This is somebody else's slide.", "Bear with me. It's written on the back of something."],
    "openness+": ["I'd like to be argued with about this."],
  };
  const TAGS = {
    "competence-": ["At least, I think so. I'd have to look.", "Somebody check me on that."],
    "neuroticism+": ["Is that all right? I feel that it isn't all right."],
    "openness-": ["And there's no need to make it complicated."],
    "integrity-": ["And most of the credit for that is ours, if anybody's writing it down."],
    "agreeableness-": ["Questions? No? Good."],
  };
  // Somebody breaks in: how likely, by what they're like, and what they say.
  const BREAKS = [
    { id: "cut", pull: (p) => (50 - p.traits.agreeableness) / 25 + (p.traits.extraversion - 50) / 40, says: ["Can we get to the point?", "We heard this last time, {to}.", "Sorry, but no. That isn't the whole story.", "Is there a number that you're proud of, or shall we move on?"] },
    { id: "fret", pull: (p) => (p.traits.neuroticism - 55) / 25, says: ["Hang on. Should we be worried about that? I'm worried about that.", "Does the board know? Who's told the board?", "Nobody told me. Why did nobody tell me?"] },
    { id: "correct", pull: (p) => (p.traits.conscientiousness - 58) / 25 + (50 - p.traits.agreeableness) / 80, says: ["For the minutes, {to}: which month was that?", "Could we have the date on that? I'd like to write it down.", "Is that in the pack? I've read the pack, and I don't remember it."] },
    { id: "claim", pull: (p) => (42 - p.traits.integrity) / 20, says: ["My people had a hand in that too, if we're being fair.", "I seem to remember suggesting it.", "I did warn everybody. I'm sure that I warned everybody."] },
    { id: "wonder", pull: (p) => (p.traits.openness - 58) / 25, says: ["Can I ask something stupid? Why do we do it that way at all?", "What would happen if we did the opposite?", "I read about a firm that stopped doing that altogether. It's an interesting story, and I'll tell it later."] },
    { id: "back", pull: (p) => (p.traits.agreeableness - 58) / 25, says: ["I think that's fair, and it can't have been easy to say.", "Can I just say that {to}'s people have been marvellous?", "I'm with {to} on this."] },
  ];
  // And how whoever was speaking takes it.
  const TAKES = [
    [(p) => p.traits.agreeableness < LOW, ["I'll finish, thank you.", "Did I interrupt you? I can start."]],
    [(p) => p.traits.neuroticism > HIGH, ["Can I please just get to the end of a sentence?", "I knew that somebody would say that. I knew it."]],
    [(p) => p.traits.extraversion < LOW, ["No. Well. It's in the notes."]],
    [(p) => p.traits.agreeableness > HIGH, ["No, that's a fair point. Thank you.", "You're quite right to ask."]],
    [() => true, ["I was coming to that.", "As I was saying."]],
  ];
  const DRAWS_OUT = ["And? You've written more than that.", "Go on. There's a second half to that, and I'd like to hear it.", "You've stopped. Don't stop."];
  // A full stop ends a sentence only if a space follows: "$6.16M" is one word.
  const sentences = (text) => text.trim().split(/(?<=[.!?]['"\u201d\u2019]?)\s+/);

  /**
   * A stretch of a meeting, `lines` of { who, text }, as these particular people would have it:
   * who dithers, who breaks in, who has to be asked for the rest. Nothing said is lost. `most` is
   * how many may break in. Whoever's in the chair is left as they are, because they have a style of their own.
   */
  function round(lines, { seats, chair, crew, d, most = 2 }) {
    const out = [];
    let broken = 0;
    const did = new Set();
    for (const line of lines) {
      const p = seats.find((q) => q.id === line.who);
      if (!p || p === chair) {
        out.push(line);
        continue;
      }
      const list = marks(polite(p));
      const all = sentences(line.text);
      if (p.traits.extraversion < 30 && all.length > 1 && !did.has("drawn out") && d.chance(0.6)) {
        did.add("drawn out");
        out.push({ who: p.id, text: all[0] }, { who: chair.id, text: d.pick(DRAWS_OUT) }, { who: p.id, text: all.slice(1).join(" ") });
      } else {
        const lead = d.chance(0.45) ? lineFor(list, LEADS, d) : null;
        const tag = !lead && d.chance(0.35) ? lineFor(list, TAGS, d) : null;
        const fresh = (x) => (x && !did.has(x.text) ? (did.add(x.text), x.text) : null);
        out.push({ who: p.id, text: [fresh(lead), line.text, fresh(tag)].filter(Boolean).join(" ") });
      }
      if (broken >= most) continue;
      // Nobody likes to interrupt the good-looking, and everybody interrupts an enemy.
      const spared = 1 - 0.45 * charm(p);
      const ways = seats.filter((q) => q !== p && q !== chair).flatMap((q) => BREAKS.filter((b) => !did.has(`${b.id}-${q.id}`)).map((b) => {
        const kind = b.id === "back";
        const side = crew.isEnemy(q, p) ? (kind ? 0 : 2) : crew.isAlly(q, p) ? (kind ? 2 : 0.35) : 1;
        return { q, b, pull: Math.max(0, b.pull(polite(q))) * side * (kind ? 1 + Math.max(0, charm(p)) : spared) };
      })).filter((w) => w.pull > 0);
      const heat = Math.max(0, ...ways.map((w) => w.pull));
      if (!ways.length || !d.chance(clamp(heat * 0.28, 0, 0.6))) continue;
      const { q, b } = d.weighted(ways, (w) => w.pull ** 2);
      broken++;
      did.add(`${b.id}-${q.id}`);
      out.push({ who: q.id, text: d.pick(b.says).replaceAll("{to}", p.first) });
      if (b.id !== "back" && d.chance(0.75)) out.push({ who: p.id, text: d.pick(TAKES.find(([fits]) => fits(polite(p)))[1]) });
    }
    return out;
  }
  /** Those who like to talk tend to go first. */
  const eager = (list, d) => list.map((p) => [d.between(0, 60) + p.traits.extraversion, p]).sort((a, b) => b[0] - a[0]).map(([, p]) => p);

  // ---- giving help

  const HOLDS = {
    cold: ["There's more to it, and you can come back when you've done some thinking of your own.", "That's the free part. Ask me again if you need the rest."],
    shy: ["There's a bit more. It's... never mind. Ask me again some time.", "I've another thought on it. It isn't ready. Come back."],
    shut: ["That's as much as I'd normally say. Ask me twice and I'll know that you mean it.", "I don't usually hand the rest out. Come back if you really need it."],
  };
  // And with only one thing to say, they say that they've got it.
  const HOLDS_ALL = {
    cold: ["I've got a view on that. I'd like to hear that you've got one first.", "I know the answer. Do you know the question? Try me again."],
    shy: ["I do have... no, it's probably nothing. Ask me again if nobody else knows.", "Maybe. I'd have to think how to put it. Could you come back to me?"],
    shut: ["I'd normally keep my opinion on that to myself. Is it important? Then ask me again.", "I've a view. I don't hand them out in corridors."],
  };
  const DOUBTS = ["I may have that muddled.", "Don't quote me. I get these mixed up.", "Or is that the other one? No. I think it's this one."];

  /**
   * What somebody is good for when the player asks about a piece of work. Returns { text, how, left }:
   * "full"; "held", when they keep part of it back and say so, and give it if they're asked again;
   * "shaded", when they leave something out and don't say so, with `left` as what that was; and
   * "vague", from somebody who isn't sure of their own subject. None of them makes anything up.
   * `other` is { name, text }: what a colleague thinks, for those who can't keep it in.
   */
  function counsel(who, view, d, { again = false, other = null } = {}) {
    const p = polite(who);
    const t = p.traits;
    const parts = sentences(view);
    // Rolled in the same order every time, whatever they're used for.
    const [hold, shade, muddle, spill] = [d.random(), d.random(), d.random(), d.random()];
    const warmth = p.regard / 100;
    if (!again) {
      if (parts.length > 1 && shade < clamp((40 - t.integrity) / 45 - warmth, 0, 0.6)) return { text: parts.slice(0, -1).join(" "), how: "shaded", left: parts.at(-1) };
      if (hold < clamp((46 - t.openness) / 60 + (45 - t.agreeableness) / 120 + (40 - t.extraversion) / 160 - warmth * 1.3, 0, 0.65)) {
        const why = low(p, "agreeableness") ? "cold" : low(p, "extraversion") ? "shy" : "shut";
        return { text: parts.length > 1 ? `${parts.slice(0, -1).join(" ")} ${d.pick(HOLDS[why])}` : d.pick(HOLDS_ALL[why]), how: "held", left: null };
      }
    }
    if (muddle < clamp((42 - t.competence) / 40, 0, 0.8)) return { text: `${view} ${d.pick(DOUBTS)}`, how: "vague", left: null };
    if (other && spill < clamp((t.gossip - 58) / 50 + warmth / 2, 0, 0.7)) return { text: `${view} And you didn't hear this from me, but ${other.name} says: \u201c${other.text}\u201d`, how: "full", left: null };
    return { text: view, how: "full", left: null };
  }
  /** What a talk with them adds to a piece of work, in points: more from those who know their job. */
  const worthOf = (note, p) => (note.how === "held" || note.how === "vague" || note.how === "shaded" ? 1 : p && high(p, "competence") ? 3 : 2);

  /** Below this regard they're suddenly busy. The kind put up with a good deal more. */
  const breaking = (p) => clamp(-25 - (p.traits.agreeableness - 50) * 0.3 + (p.traits.neuroticism - 50) * 0.12, -45, -10);

  // ---- taking a job on, in a meeting. Anybody listening can tell who'll do it.

  const ACCEPTS = {
    "conscientiousness+": ["Mine. You'll have a line from me when it's done, and one before that if it's going to be late.", "I've written it down, with your name next to it as well as mine."],
    "conscientiousness-": ["Sure, sure. Leave it with me.", "Yep. It's on the list. There's a list somewhere."],
    "agreeableness-": ["Fine. If nobody else can manage it.", "I'll do it. I'd like it noted that I've also got a job."],
    "agreeableness+": ["Of course. Happy to.", "Yes, I'll fit it in. I always do, somehow."],
    "neuroticism+": ["Me? All right. Yes. Is there a template? There isn't, is there.", "OK. What happens if it isn't right?"],
    "extraversion+": ["Love to! I know just who to ring."],
    "competence-": ["Yes. And remind me what it is, exactly?"],
  };
  const accepts = (p, d) => lineFor(marks(p), ACCEPTS, d)?.text ?? null;

  // ---- speaking about the player when they aren't there

  const ASIDES = {
    "gossip+": ["I hear things, you know, and most of what I've heard is good.", "People talk about them. I don't. Well."],
    "conscientiousness+": ["I'd look at whether they answer when they say they will.", "I keep a list of what people owe me. That's how I judge."],
    "neuroticism+": ["I worry about them. But then I worry about everyone."],
    "openness+": ["They might surprise us. I hope that somebody lets them."],
    "openness-": ["They change things that were working. It's an age thing."],
    "agreeableness+": ["Do be gentle with them. It's a hard place to start."],
    "integrity+": ["I've told them the same to their face."],
    "extraversion+": ["They should come out with us more."],
  };
  const aside = (p, d) => lineFor(marks(p), ASIDES, d)?.text ?? null;

  globalThis.Nature = { SHOWS, guard, face, strains, manners, faults, describe, beneath, marks, mail, reportLine, round, eager, counsel, worthOf, breaking, accepts, aside, high, low };
}
