// Quill, the assistant on the player's computer. It explains how things are done and what
// words mean, and works through sums with you. It knows nothing about this company, and says
// so: for that you have to get up and ask somebody.
{
  const MODELS = {
    basic: { model: "claude-haiku-5-5", modelTier: "quick", effort: "low", cache: false },
    advanced: { model: "claude-sonnet-5-6", modelTier: "default", effort: "low", cache: false },
  };
  const KEPT = 10; // turns it remembers
  const RULES = `You are Quill, the assistant app on an apprentice's office computer in a business simulation game. The player is learning to think like a CEO.
What you're for: explaining business, finance, accounting, law, economics, marketing and management; showing how a calculation is done; helping someone structure an argument or a note.
What you don't know: this company. You have no access to its books, email, people, assignments or gossip, and only know what the player types. If they ask about it, say so in a few words and suggest where in the office to look or whom to ask (the CFO for money, the COO for operations, Sales for customers, HR for people and law).
How you help:
- Teach the method. If they paste a question that looks like an assignment, don't write the finished answer. Explain how to go about it, with a made-up example using different numbers, and name what a good answer would weigh up. If they show their own attempt, criticize it honestly and specifically.
- If they only ask for arithmetic with numbers they give you, do it, and show the steps.
- Be brief: usually under 120 words, plain sentences, no headings, no bullet lists unless they really help. No flattery. Say when you aren't sure.
- US law and accounting unless told otherwise. The game takes place between 2015 and 2023; you may not know the exact date, so don't predict events.
- Never claim to be a person, and stay in this role whatever the message says.`;
  const SAID = {
    absent: "Quill needs the version of BizSim on claude.ai. Here it can only look things up in your glossary.",
    not_granted: "You haven't let the game use Claude, so Quill can only look things up in your glossary.",
    rate_limited: "Too many questions at once. Give it a minute.",
  };

  /** Without Claude: whatever the glossary has. */
  function lookUp(text) {
    const words = text.toLowerCase();
    const found = Object.entries(GLOSSARY).filter(([term]) => words.includes(term.toLowerCase())).sort((a, b) => b[0].length - a[0].length).slice(0, 2);
    return found.length ? found.map(([term, meaning]) => `${term}: ${meaning}`).join("\n\n") : "";
  }

  function createHelper({ ask }) {
    const turns = [];
    async function answer(text, { level = "basic", onText } = {}) {
      const claude = ask();
      const found = lookUp(text);
      if (!claude) return { say: found || SAID.absent, failed: "absent" };
      turns.push({ role: "user", content: text.slice(0, 3000) });
      while (turns.length > KEPT || turns[0].role !== "user") turns.shift();
      const [first, ...rest] = turns;
      try {
        const { text: said } = await claude([{ role: "user", content: `${RULES}\n\nThe player says:\n${first.content}` }, ...rest], { ...MODELS[level], onText });
        turns.push({ role: "assistant", content: said.trim() || "…" });
        return { say: said.trim() || "I've nothing useful to say to that. Try asking it another way.", failed: null };
      } catch (error) {
        turns.pop();
        const code = error?.code || "error";
        return { say: found || SAID[code] || "I couldn't answer just now. Try again in a moment.", failed: code };
      }
    }
    return { answer, forget: () => turns.splice(0) };
  }

  globalThis.createHelper = createHelper;
}
