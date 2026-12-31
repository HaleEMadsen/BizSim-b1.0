// The way out to real Google files. Everything the game makes goes in one folder in the
// player's own Drive, and the game only opens files it made itself. Only the version on
// claude.ai can do this, and only once the player has said yes to it. Everywhere else
// ready() is false, and the game shows its own copies.
{
  const FOLDER = "BizSim Game Files";
  const KIND = { folder: "application/vnd.google-apps.folder", excel: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", html: "text/html",
    slides: "application/vnd.google-apps.presentation", powerpoint: "application/vnd.openxmlformats-officedocument.presentationml.presentation", pdf: "application/pdf" };
  const TROUBLE = {
    needs_reauth: "Google has signed you out. Reconnect Google Drive in your Claude settings, then try again.",
    server_not_connected: "Your Claude account isn't connected to Google. Add Google Drive and Google Sheets under Connectors in your Claude settings, then try again.",
    selection_required: "Claude needs to know which Google account to use. Choose one when it asks, then try again.",
    not_in_manifest: "This version of the game isn't allowed to do that with Google.",
    blocked_by_policy: "Your Claude settings don't allow the game to use Google.",
    approval_required: "Google wasn't used, because you didn't say yes to it.",
    consent_required: "Google wasn't used, because you didn't say yes to it.",
    response_too_large: "That file is too big for the game to read. Send less of it, or save it from Google as a PDF and choose that instead.",
    rate_limited: "Google asks for a minute's rest. Try again shortly.",
    absent: "Google files only work in the version of the game on claude.ai.",
  };

  /** What a tool gave back, whichever way it was wrapped. */
  function unwrap(result) {
    let data = result?.payload ?? result?.structuredContent;
    if (data === undefined || data === null) {
      const text = (Array.isArray(result?.content) ? result.content : []).map((part) => part.text ?? "").join("");
      try {
        data = JSON.parse(text);
      } catch {
        data = { text };
      }
    }
    if (typeof data === "string") {
      try {
        data = JSON.parse(data);
      } catch {
        data = { text: data };
      }
    }
    return data?.content && !Array.isArray(data.content) ? data.content : data;
  }
  /** The bytes in what a tool gave back: a file comes wrapped in one of several ways. */
  function bytesIn(result) {
    const parts = [result?.payload, result?.structuredContent, ...(Array.isArray(result?.content) ? result.content : [])];
    for (let part of parts) {
      part = part?.resource ?? part;
      const text = typeof part === "string" ? part : part?.text;
      if (typeof text === "string" && text.trim().startsWith("{")) {
        try {
          part = JSON.parse(text);
        } catch {
          // Not that, then.
        }
      }
      const data = part?.blob ?? part?.content ?? part?.data;
      if (typeof data === "string" && /^[\w+/=\s-]{40,}$/.test(data.slice(0, 200))) return Uint8Array.from(atob(data.replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    }
    return null;
  }
  const failure = (code, more = "") => Object.assign(new Error(TROUBLE[code] ?? `Google didn't manage it${more ? ` (${more})` : ""}. Try again in a moment.`), { code });

  const tabName = (tab) => `'${tab.replace(/'/g, "''")}'`;

  /** `connect` resolves to the connector tools, or to null. */
  function createGoogle({ connect = () => globalThis.claude?.use("mcp") } = {}) {
    let tools;
    let folder = null;

    const reach = () => (tools ??= Promise.resolve().then(connect).then((mcp) => mcp ?? null, () => null));
    async function call(server, name, input, open = unwrap) {
      const mcp = await reach();
      if (!mcp) throw failure("absent");
      let result;
      try {
        result = await mcp.callTool(server, name, input);
      } catch (error) {
        throw failure(error?.code ?? "error", String(error?.message ?? "").slice(0, 120));
      }
      if (result?.isError) throw failure("tool_error", String(unwrap(result)?.text ?? "").slice(0, 120));
      return open(result);
    }

    /** The one folder: found by name, or made. */
    function home() {
      folder ??= (async () => {
        const found = await call("Google Drive", "search_files", { query: `title = '${FOLDER}' and mimeType = '${KIND.folder}' and owner = 'me' and trashed = false`, pageSize: 5 });
        const id = found?.files?.[0]?.id ?? (await call("Google Drive", "create_file", { title: FOLDER, contentMimeType: KIND.folder }))?.id;
        if (!id) throw failure("error");
        return id;
      })();
      folder.catch(() => (folder = null));
      return folder;
    }

    async function create(title, content) {
      const made = await call("Google Drive", "create_file", { title, parentId: await home(), ...content });
      if (!made?.id) throw failure("error");
      return made.id;
    }

    return {
      ready: async () => Boolean(await reach()),
      /** A real spreadsheet from a workbook, or a real document from { title, blocks }. */
      async sheet(book) {
        const id = await create(book.title, { base64Content: base64(await excel(book)), contentMimeType: KIND.excel });
        return { id, title: book.title, kind: "sheet", url: `https://docs.google.com/spreadsheets/d/${id}/edit` };
      },
      async doc(page) {
        const id = await create(page.title, { textContent: documentHtml(page), contentMimeType: KIND.html });
        return { id, title: page.title, kind: "doc", url: `https://docs.google.com/document/d/${id}/edit` };
      },
      /** An empty deck for the player to fill. */
      async slides(title) {
        const id = await create(title, { contentMimeType: KIND.slides });
        return { id, title, kind: "slides", url: `https://docs.google.com/presentation/d/${id}/edit` };
      },
      /** The player's own PowerPoint or PDF. PowerPoint becomes Google Slides, and can be edited there. */
      async deck(title, bytes, pdf) {
        const id = await create(title, { base64Content: base64(bytes), contentMimeType: pdf ? KIND.pdf : KIND.powerpoint, ...(pdf ? { disableConversionToGoogleType: true } : {}) });
        return { id, title, kind: pdf ? "pdf" : "slides", url: pdf ? `https://drive.google.com/file/d/${id}/view` : `https://docs.google.com/presentation/d/${id}/edit` };
      },
      /** A deck as it stands now, as the bytes of a PDF. */
      async pages(file) {
        const bytes = await call("Google Drive", "download_file_content", { fileId: file.id, ...(file.kind === "slides" ? { exportMimeType: KIND.pdf } : {}) }, bytesIn);
        if (!bytes) throw failure("error", "the file came back empty");
        return bytes;
      },
      /** One tab as a grid of { v, f, t }: the number or words in a cell, its formula, and how it looks. */
      async readSheet(id, tab) {
        const name = `'${tab.replace(/'/g, "''")}'`;
        const data = await call("Google Sheets", "get_spreadsheet", { spreadsheetId: id, includeGridData: true, ranges: [`${name}!A1:L90`], fields: ["sheets.properties.title", "sheets.data.rowData.values.userEnteredValue", "sheets.data.rowData.values.formattedValue"] });
        const rows = data?.sheets?.[0]?.data?.[0]?.rowData;
        if (!data?.sheets) throw failure("error");
        return (rows ?? []).map((row) => (row.values ?? []).map((c) => cellOf(c.formattedValue, c.userEnteredValue?.formulaValue)));
      },
      /** What was put in each cell of some tabs, not how it looks: { tab: [[{ text, shown }]] }. */
      async readCells(id, tabs) {
        const data = await call("Google Sheets", "get_spreadsheet", { spreadsheetId: id, includeGridData: true, ranges: tabs.map((tab) => `${tabName(tab)}!A1:Z120`), fields: ["sheets.properties.title", "sheets.data.rowData.values.userEnteredValue", "sheets.data.rowData.values.effectiveValue"] });
        if (!data?.sheets) throw failure("error");
        const plain = (v) => v?.numberValue ?? v?.stringValue ?? v?.boolValue ?? null;
        return Object.fromEntries(data.sheets.map((sheet, n) => [sheet.properties?.title ?? tabs[n], (sheet.data?.[0]?.rowData ?? []).map((row) => (row.values ?? []).map((c) => ({ text: c.userEnteredValue?.formulaValue ?? plain(c.userEnteredValue), shown: plain(c.effectiveValue) })))]));
      },
      /** Put cells in a tab: `cells` is [{ row, col, text }], formulas and values both. */
      async writeCells(id, tab, cells) {
        const { typed, address } = formulaParts;
        for (const [name, list, field, give] of [["update_formulas", cells.filter((c) => c.text.startsWith("=")), "formulas", (c) => c.text], ["update_values", cells.filter((c) => !c.text.startsWith("=")), "values", (c) => typed(c.text) ?? ""]]) {
          if (!list.length) continue;
          const [rows, cols] = [list.map((c) => c.row), list.map((c) => c.col)];
          const [top, left] = [Math.min(...rows), Math.min(...cols)];
          const block = Array.from({ length: Math.max(...rows) - top + 1 }, () => Array(Math.max(...cols) - left + 1).fill(null));
          for (const c of list) block[c.row - top][c.col - left] = give(c);
          await call("Google Sheets", name, { spreadsheetId: id, range: `${tabName(tab)}!${address(top, left)}:${address(Math.max(...rows), Math.max(...cols))}`, [field]: block });
        }
      },
      async readDoc(id) {
        const data = await call("Google Drive", "read_file_content", { fileId: id });
        const text = data?.fileContent ?? data?.text;
        if (typeof text !== "string") throw failure("error");
        return text;
      },
    };
  }

  /** "$1,250", "(340)" and "12.5%" as numbers; anything else as the words it is. */
  function cellOf(shown, formula) {
    const t = String(shown ?? "").trim();
    const plain = t.replace(/[$,\s]/g, "").replace(/[\u2212\u2013]/g, "-");
    const found = plain.match(/^(\()?(-?\d*\.?\d+)(%)?\)?$/);
    const v = !t ? null : found ? (found[1] ? -1 : 1) * Number(found[2]) / (found[3] ? 100 : 1) : t;
    return { v, t, ...(formula ? { f: formula } : {}) };
  }

  Object.assign(globalThis, { createGoogle, cellOf, googleParts: { bytesIn } });
}
