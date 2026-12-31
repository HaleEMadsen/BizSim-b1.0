// Excel files, made in the browser. Google Drive turns one into a Google Sheet in a single
// step, with its tabs, formulas and formats, which would otherwise take dozens of requests.
//
// A workbook is { title, sheets: [{ name, rows, widths, freeze }] }. A cell is a string, a
// number, null, or { v, f, s }: its value, its formula and one of the STYLES below.
{
  const STYLES = ["plain", "title", "head", "note", "int", "share", "total", "usd", "usdTotal", "label", "input", "inputShare", "wrap", "ratio", "inputText", "inputInt", "inputNumber", "inputDecimal"];
  const escape = (text) => String(text).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const MAIN = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
  const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

  /** 0 is A, 26 is AA. */
  const column = (n) => (n > 25 ? column(Math.floor(n / 26) - 1) : "") + String.fromCharCode(65 + (n % 26));

  function styles() {
    const font = (rest) => `<font>${rest}<name val="Arial"/></font>`;
    const fill = (rgb) => `<fill><patternFill patternType="solid"><fgColor rgb="FF${rgb}"/><bgColor indexed="64"/></patternFill></fill>`;
    const xf = (number, face, back, border, rest = "") => `<xf numFmtId="${number}" fontId="${face}" fillId="${back}" borderId="${border}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"${rest ? ' applyAlignment="1"' : ""}>${rest}</xf>`;
    const right = '<alignment horizontal="right"/>';
    return `${HEAD}<styleSheet xmlns="${MAIN}"><numFmts count="4"><numFmt numFmtId="164" formatCode="#,##0;\\(#,##0\\);&quot;-&quot;"/><numFmt numFmtId="165" formatCode="0.0%;\\(0.0%\\);&quot;-&quot;"/><numFmt numFmtId="166" formatCode="&quot;$&quot;#,##0;\\(&quot;$&quot;#,##0\\);&quot;-&quot;"/><numFmt numFmtId="167" formatCode="0.0"/></numFmts>`
      + `<fonts count="5">${font('<sz val="10"/>')}${font('<b/><sz val="14"/>')}${font('<b/><sz val="10"/>')}${font('<i/><sz val="10"/><color rgb="FF666666"/>')}${font('<sz val="10"/><color rgb="FF0000FF"/>')}</fonts>`
      + `<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fill("E3EAE0")}${fill("FFF9DB")}</fills>`
      + `<borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top style="thin"><color auto="1"/></top><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color auto="1"/></bottom><diagonal/></border></borders>`
      + `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${STYLES.length}">`
      + [xf(0, 0, 0, 0), xf(0, 1, 0, 0), xf(0, 2, 2, 2, right), xf(0, 3, 0, 0), xf(164, 0, 0, 0), xf(165, 0, 0, 0), xf(164, 2, 0, 1), xf(166, 0, 0, 0), xf(166, 2, 0, 1), xf(0, 2, 0, 0), xf(166, 4, 3, 0), xf(165, 4, 3, 0), xf(0, 0, 0, 0, '<alignment vertical="top" wrapText="1"/>'), xf(167, 0, 0, 0), xf(0, 4, 3, 0), xf(164, 4, 3, 0), xf(0, 4, 3, 0), xf(2, 4, 3, 0)].join("")
      + `</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  }

  function sheetXml({ rows, widths = [], freeze = [0, 0] }) {
    const body = rows.map((row, r) => {
      const cells = row.map((cell, c) => {
        if (cell === null || cell === undefined || cell === "") return "";
        const { v, f, s = "plain" } = typeof cell === "object" ? cell : { v: cell };
        const at = `r="${column(c)}${r + 1}" s="${Math.max(0, STYLES.indexOf(s))}"`;
        const empty = v === null || v === undefined || v === "";
        if (f) return `<c ${at}${typeof v === "string" ? ' t="str"' : ""}><f>${escape(f)}</f>${empty ? "" : `<v>${escape(v)}</v>`}</c>`;
        if (empty) return `<c ${at}/>`;
        return typeof v === "number" ? `<c ${at}><v>${v}</v></c>` : `<c ${at} t="inlineStr"><is><t xml:space="preserve">${escape(v)}</t></is></c>`;
      }).join("");
      return cells ? `<row r="${r + 1}">${cells}</row>` : "";
    }).join("");
    const [down, across] = freeze;
    const pane = down || across ? `<pane${across ? ` xSplit="${across}"` : ""}${down ? ` ySplit="${down}"` : ""} topLeftCell="${column(across)}${down + 1}" activePane="${down && across ? "bottomRight" : down ? "bottomLeft" : "topRight"}" state="frozen"/>` : "";
    const cols = widths.length ? `<cols>${widths.map((w, n) => `<col min="${n + 1}" max="${n + 1}" width="${w}" customWidth="1"/>`).join("")}</cols>` : "";
    return `${HEAD}<worksheet xmlns="${MAIN}"><sheetViews><sheetView workbookViewId="0">${pane}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>${cols}<sheetData>${body}</sheetData></worksheet>`;
  }

  /** The files inside an .xlsx, as [path, text]. */
  function parts({ sheets }) {
    const each = (make) => sheets.map((sheet, n) => make(sheet, n + 1)).join("");
    return [
      ["[Content_Types].xml", `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${each((_, n) => `<Override PartName="/xl/worksheets/sheet${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`)}</Types>`],
      ["_rels/.rels", `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ["xl/workbook.xml", `${HEAD}<workbook xmlns="${MAIN}" xmlns:r="${REL}"><sheets>${each((sheet, n) => `<sheet name="${escape(sheet.name)}" sheetId="${n}" r:id="rId${n}"/>`)}</sheets><calcPr calcId="0" fullCalcOnLoad="1"/></workbook>`],
      ["xl/_rels/workbook.xml.rels", `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${each((_, n) => `<Relationship Id="rId${n}" Type="${REL}/worksheet" Target="worksheets/sheet${n}.xml"/>`)}<Relationship Id="rId${sheets.length + 1}" Type="${REL}/styles" Target="styles.xml"/></Relationships>`],
      ["xl/styles.xml", styles()],
      ...sheets.map((sheet, n) => [`xl/worksheets/sheet${n + 1}.xml`, sheetXml(sheet)]),
    ];
  }

  const CRC = Array.from({ length: 256 }, (_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? (n >>> 1) ^ 0xedb88320 : n >>> 1;
    return n >>> 0;
  });
  const crc = (bytes) => (bytes.reduce((sum, b) => CRC[(sum ^ b) & 255] ^ (sum >>> 8), 0xffffffff) ^ 0xffffffff) >>> 0;

  async function squeeze(bytes) {
    if (typeof CompressionStream === "undefined") return null;
    try {
      return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer());
    } catch {
      return null; // an older browser: it goes in as it is
    }
  }

  async function zip(files) {
    const [body, index] = [[], []];
    let at = 0;
    const words = (...pairs) => {
      const out = new DataView(new ArrayBuffer(pairs.reduce((n, [size]) => n + size, 0)));
      let k = 0;
      for (const [size, value] of pairs) {
        if (size === 2) out.setUint16(k, value, true);
        else out.setUint32(k, value, true);
        k += size;
      }
      return new Uint8Array(out.buffer);
    };
    for (const [path, text] of files) {
      const [name, raw] = [new TextEncoder().encode(path), new TextEncoder().encode(text)];
      const small = await squeeze(raw);
      const data = small ?? raw;
      const shared = [[2, 20], [2, 0x800], [2, small ? 8 : 0], [2, 0], [2, 0x5a21], [4, crc(raw)], [4, data.length], [4, raw.length], [2, name.length], [2, 0]];
      body.push(words([4, 0x04034b50], ...shared), name, data);
      index.push(words([4, 0x02014b50], [2, 20], ...shared, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]), name);
      at += 30 + name.length + data.length;
    }
    const size = index.reduce((n, part) => n + part.length, 0);
    const all = [...body, ...index, words([4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, at], [2, 0])];
    const out = new Uint8Array(all.reduce((n, part) => n + part.length, 0));
    all.reduce((n, part) => (out.set(part, n), n + part.length), 0);
    return out;
  }

  const excel = (book) => zip(parts(book));

  /** Bytes as base64, a piece at a time: a call can't take a whole file as arguments. */
  function base64(bytes) {
    let text = "";
    for (let n = 0; n < bytes.length; n += 0x8000) text += String.fromCharCode(...bytes.subarray(n, n + 0x8000));
    return btoa(text);
  }

  Object.assign(globalThis, { excel, base64, columnName: column });
}
