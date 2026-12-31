// For the tests: somebody who negotiates well, or badly, without Claude.
/** Sit through a negotiation. `well` prepares, asks, trades and knows when to stop. */
async function haggle(table, well = true) {
  const { state: s, state: { env } } = table;
  const { worthOf } = globalThis.tableParts;
  table.begin();
  if (!well) {
    await table.say({ text: "That's stupid, you greedy liar." });
    if (!s.over) table.leave();
    return s;
  }
  await table.say({ text: "Thank you for coming. Before the number, what else matters to you here, and why?" });
  if (!s.over) await table.say({ text: "Tell me more about what's behind it. What would have to be right for you?" });
  for (let turn = 0; turn < 30 && !s.over; turn++) {
    if (s.last) {
      if (worthOf(env, s.ask) >= 0) table.accept();
      else table.leave();
      break;
    }
    const extras = s.told > 1 ? [env.wants] : [];
    const floor = env.limit + env.side * extras.reduce((sum, id) => sum + env.trades.find((t) => t.id === id).cost, 0);
    const raw = floor + env.side * env.span * Math.max(0, 1 - turn * 0.17);
    const price = (env.side > 0 ? Math.ceil(raw / env.step - 1e-9) : Math.floor(raw / env.step + 1e-9)) * env.step;
    await table.say({ text: "I think that's fair, because we both carry a risk, and it's what the market pays elsewhere.", offer: { price, extras } });
  }
  if (!s.over) table.leave();
  return s;
}
module.exports = { haggle };
