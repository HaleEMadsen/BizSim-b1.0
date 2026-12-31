// The player's own slides. They're made in Google Slides, PowerPoint or anything else, and come
// into the game as a PDF, which is drawn here page by page with pdf.js (in assets/pdf).
{
  const MOST = 20; // slides
  const WIDE = 1280; // pixels across one of them
  let reader = null;

  function load(src) {
    return new Promise((resolve, reject) => {
      document.head.append(Object.assign(document.createElement("script"), { src, onload: resolve, onerror: () => reject(new Error("The part of the game that reads slides didn't load. Try again in a moment.")) }));
    });
  }
  /** It's large, so it only comes when there are slides to read. */
  function start() {
    reader ??= (async () => {
      await load("assets/pdf/pdf.worker.min.js"); // here first, it's used without a separate worker
      await load("assets/pdf/pdf.min.js");
      globalThis.pdfjsLib.GlobalWorkerOptions.workerSrc = "assets/pdf/pdf.worker.min.js";
      return globalThis.pdfjsLib;
    })();
    reader.catch(() => (reader = null));
    return reader;
  }

  /** A PDF as [{ canvas, text }], one for each slide. */
  async function readSlides(bytes) {
    const pdf = await start();
    let file;
    try {
      file = await pdf.getDocument({ data: bytes.slice(), isEvalSupported: false }).promise;
    } catch {
      throw new Error("That file couldn't be opened as slides. Save it as a PDF, without a password, and choose that.");
    }
    const pages = [];
    for (let n = 1; n <= Math.min(MOST, file.numPages); n++) {
      const page = await file.getPage(n);
      const view = page.getViewport({ scale: WIDE / page.getViewport({ scale: 1 }).width });
      const canvas = Object.assign(document.createElement("canvas"), { width: Math.round(view.width), height: Math.round(view.height) });
      await page.render({ canvasContext: canvas.getContext("2d"), viewport: view }).promise;
      const { items } = await page.getTextContent();
      pages.push({ canvas, text: items.map((item) => item.str + (item.hasEOL ? "\n" : "")).join(" ").replace(/[ \t]+/g, " ").trim().slice(0, 1500) });
    }
    file.destroy();
    if (!pages.length) throw new Error("There are no slides in that file.");
    return pages;
  }

  /** The slides as pictures, small enough to send to whoever marks them. */
  const slidePictures = (pages, most = 8) => Promise.all(pages.slice(0, most).map(({ canvas }) => new Promise((resolve) => {
    const scale = Math.min(1, 900 / canvas.width);
    const small = Object.assign(document.createElement("canvas"), { width: Math.round(canvas.width * scale), height: Math.round(canvas.height * scale) });
    small.getContext("2d").drawImage(canvas, 0, 0, small.width, small.height);
    small.toBlob(resolve, "image/jpeg", 0.85);
  }))).then((list) => list.filter(Boolean));

  Object.assign(globalThis, { readSlides, slidePictures });
}
