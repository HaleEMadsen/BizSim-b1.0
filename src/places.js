// Two small panels over the office. F lists the rooms the player has already been in, to go
// straight to one. H lists the keys, for whoever has forgotten them. Neither is ever on the
// screen unasked. X, Escape or the same key again closes either.
{
  const KEYS = [
    ["WASD", "Walk, or click"], ["Shift", "Hurry"], ["Enter", "Use a thing"], ["C", "Talk"], ["G", "Say hello"], ["E", "Beg pardon, or excuse yourself"],
    ["J", "Notebook"], ["F", "Go to a room"], ["O", "Oracle"], ["K", "Saved games"], ["P", "Pause"], ["M", "Sound"], ["X", "Close it"], ["H", "This list"],
  ];
  const SEEN = ["executive", "lobby", "conference", "break", "cfo", "coo", "sales", "hr"];

  function createPlaces({ panel, rooms, visited, here, go, onOpen, onClose }) {
    let what = null; // "places" or "keys"
    const isOpen = () => !panel.hidden;
    function close() {
      if (!isOpen()) return;
      panel.hidden = true;
      what = null;
      onClose();
    }
    const top = (text) => make("header", {}, make("h2", {}, text), make("button", { type: "button", className: "close", onclick: close, "aria-label": "Close" }, "×"));

    function open(which) {
      if (what === which) return close();
      onOpen();
      what = which;
      if (which === "keys") panel.replaceChildren(top("Keys"), make("dl", { className: "keys" }, KEYS.flatMap(([key, text]) => [make("dt", {}, make("kbd", {}, key)), make("dd", {}, text)])));
      else {
        const known = Object.keys(rooms).filter((id) => visited().includes(id));
        const missing = SEEN.filter((id) => !known.includes(id)).length;
        panel.replaceChildren(top("Go to"), make("div", { className: "rooms" }, known.map((id, n) => make("button", { type: "button", disabled: id === here(), onclick: () => { close(); go(id); } }, n < 10 ? make("kbd", {}, String((n + 1) % 10)) : make("span", {}, ""), rooms[id].title))),
          make("p", { className: "note" }, missing ? "Only rooms you've been in. Whoever you're after, you'll still have to find." : "Whoever you're after, you'll still have to find."));
      }
      panel.setAttribute("aria-label", which === "keys" ? "Keys" : "Go to a room");
      panel.hidden = false;
      panel.focus();
    }

    panel.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (["Escape", "KeyX", what === "keys" ? "KeyH" : "KeyF"].includes(e.code)) {
        e.preventDefault();
        return close();
      }
      const digit = /^(?:Digit|Numpad)(\d)$/.exec(e.code)?.[1];
      if (what === "places" && digit) panel.querySelectorAll(".rooms button")[(Number(digit) + 9) % 10]?.click();
    });
    return { open, close, isOpen };
  }

  globalThis.createPlaces = createPlaces;
}
