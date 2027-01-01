// Small tools for building the parts of the game that are made of words: elements, charts
// and a typewriter. Text is always set as text, never as markup.
{
  /** make("p", { className: "x" }, "words", node). Handlers go in as onclick and so on. */
  function make(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(props)) {
      if (value === undefined || value === null) continue;
      if (name.startsWith("aria-") || name === "role" || name === "for") node.setAttribute(name, value);
      else if (name.startsWith("on")) node.addEventListener(name.slice(2), value);
      else node[name] = value;
    }
    node.append(...children.flat().filter((child) => child !== null && child !== undefined && child !== false));
    return node;
  }

  /** Paragraphs from text with blank lines in it. */
  const paragraphs = (text) => String(text).split(/\n{2,}/).map((part) => make("p", {}, ...part.split("\n").flatMap((line, n) => (n ? [make("br"), line] : [line]))));

  /** A table. The first row is the heading, and columns of figures line up on the right. Long words get room. */
  function table(rows, { caption, className = "" } = {}) {
    const [head, ...body] = rows;
    const number = (cell) => /^[+(\u2212-]?[$\d]/.test(String(cell));
    const right = head.map((_, n) => n > 0 && body.every((row) => number(row[n]) || row[n] === "" || row[n] === "\u2013"));
    const line = (row, tag) => make("tr", {}, row.map((cell, n) => make(n === 0 && tag === "td" ? "th" : tag, { className: right[n] ? "figure" : String(cell).length > 40 ? "long" : "", scope: n === 0 && tag === "td" ? "row" : undefined }, String(cell))));
    return make("div", { className: `table ${className}` }, make("table", {}, caption && make("caption", {}, caption), make("thead", {}, line(head, "th")), make("tbody", {}, body.map((row) => line(row, "td")))));
  }

  const SVG = "http://www.w3.org/2000/svg";
  const draw = (tag, attributes, text) => {
    const node = document.createElementNS(SVG, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    if (text !== undefined) node.textContent = text;
    return node;
  };

  /** Thousands of dollars, short enough for an axis. */
  const money = (value) => {
    const size = Math.abs(value);
    return `${value < 0 ? "\u2212" : ""}$${size >= 1000 ? `${Math.round(size / 10) / 100}M` : `${Math.round(size)}K`}`;
  };

  /** Round steps for an axis that covers `low` to `high`. */
  function steps(low, high, count = 4) {
    const rough = (high - low) / count || 1;
    const scale = 10 ** Math.floor(Math.log10(rough));
    const step = [1, 2, 2.5, 5, 10].find((n) => n * scale >= rough) * scale;
    const list = [];
    for (let value = Math.floor(low / step) * step; value < high + step * 0.999; value += step) list.push(Math.round(value * 1e6) / 1e6);
    return list;
  }

  /**
   * One series over time, as a line or as bars, with a note under the pointer or the arrow
   * keys. `points` is [[label, value, note?]]. `range` fixes the axis; otherwise it fits.
   */
  function chart(points, { title, kind = "line", format = String, range = null, colour = "#31543f", mark = null }) {
    const [w, h, left, bottom, top] = [620, 210, 64, 26, 12];
    const values = points.map(([, value]) => value);
    const ticks = range ? steps(...range) : steps(Math.min(0, ...values), Math.max(...values, 1e-9));
    const [low, high] = [ticks[0], ticks.at(-1)];
    const wide = (w - left - 10) / points.length;
    const x = (n) => left + wide * (n + 0.5);
    const y = (value) => top + (h - top - bottom) * (1 - (value - low) / (high - low || 1));
    const svg = draw("svg", { viewBox: `0 0 ${w} ${h}`, role: "img", "aria-label": `${title}. ${points.map(([label, value]) => `${label}: ${format(value)}`).join("; ")}` });
    for (const tick of ticks) {
      svg.append(draw("line", { x1: left, x2: w - 8, y1: y(tick), y2: y(tick), class: tick === 0 ? "axis" : "grid" }));
      svg.append(draw("text", { x: left - 8, y: y(tick) + 5, class: "end" }, format(tick)));
    }
    const every = Math.ceil((points.length * 52) / (w - left));
    points.forEach(([label], n) => (n % every === 0 ? svg.append(draw("text", x(n) > w - 32 ? { x: w - 2, y: h - 7, class: "end" } : { x: x(n), y: h - 7, class: "mid" }, label)) : null));
    if (kind === "bar") {
      const width = Math.min(26, wide - 3);
      points.forEach(([, value], n) => {
        const [from, to] = [y(Math.max(0, low)), y(value)];
        svg.append(draw("rect", { x: x(n) - width / 2, y: Math.min(from, to), width, height: Math.max(1, Math.abs(from - to)), fill: value < 0 ? "#84412c" : colour }));
      });
    } else {
      svg.append(draw("polyline", { points: points.map(([, value], n) => `${x(n)},${y(value)}`).join(" "), fill: "none", stroke: colour, "stroke-width": 3, "stroke-linejoin": "miter" }));
      if (points.length < 9) points.forEach(([, value], n) => svg.append(draw("rect", { x: x(n) - 4, y: y(value) - 4, width: 8, height: 8, fill: colour })));
    }
    if (mark) for (const { at, text } of mark) {
      svg.append(draw("line", { x1: x(at), x2: x(at), y1: top, y2: h - bottom, class: "mark" }));
      svg.append(draw("text", { x: x(at) + (at > points.length / 2 ? -5 : 5), y: top + 12, class: at > points.length / 2 ? "end" : "" }, text));
    }
    const cross = draw("g", { visibility: "hidden" });
    const rule = draw("line", { y1: top, y2: h - bottom, class: "cross" });
    const dot = draw("rect", { width: 10, height: 10, fill: "#f3e9cd", stroke: colour, "stroke-width": 3 });
    cross.append(rule, dot);
    svg.append(cross);
    const tip = make("p", { className: "tip", "aria-live": "polite" }, " ");
    let on = -1;
    const point = (n) => {
      on = Math.max(0, Math.min(points.length - 1, n));
      const [label, value, note] = points[on];
      for (const side of ["x1", "x2"]) rule.setAttribute(side, x(on));
      dot.setAttribute("x", x(on) - 5);
      dot.setAttribute("y", y(value) - 5);
      cross.setAttribute("visibility", "visible");
      tip.textContent = `${label}: ${format(value)}${note ? `. ${note}` : ""}`;
    };
    svg.addEventListener("pointermove", (e) => {
      const box = svg.getBoundingClientRect();
      point(Math.floor((((e.clientX - box.left) / box.width) * w - left) / wide));
    });
    svg.addEventListener("pointerleave", () => {
      cross.setAttribute("visibility", "hidden");
      tip.textContent = " ";
    });
    svg.setAttribute("tabindex", "0");
    svg.addEventListener("keydown", (e) => {
      if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      point(on + (e.key === "ArrowLeft" ? -1 : 1));
    });
    return make("figure", { className: "figure-chart" }, make("figcaption", {}, title), svg, tip);
  }

  Object.assign(globalThis, { make, paragraphs, dataTable: table, dataChart: chart, moneyShort: money });
}
