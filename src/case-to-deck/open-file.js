// ============================================================================
// open-file.js - TURN AN UPLOADED FILE INTO PLAIN TEXT
//
// What this file is for:
//   People send business cases as Word files. The readers need plain text. This
//   file opens the Word file and pulls the words out of it.
//
// What a Word file really is:
//   A .docx file is a zip folder with a different name. Inside is a file called
//   word/document.xml that holds the words, with tags around them:
//       <w:p> a paragraph    <w:tbl> a table    <w:tr> a table row
//       <w:tc> one cell      <w:t> the actual words
//
// Tables matter here, because costs are usually in one. A row with "Equipment"
// in one cell and "$48,000" in the next becomes the line "Equipment: $48,000".
//
// This works in the browser and in the terminal, with nothing to install.
// ============================================================================

export const BIGGEST_FILE = 10_000_000; // 10 MB, far more than a few pages need

// ----------------------------------------------------------------------------
// openFile - the one function the rest of the tool uses
//
// Goes in:   name, such as "calibration.docx"
//            bytes, the file's contents as raw numbers (a Uint8Array)
// Comes out: the words, as plain text
//
// If it can't be done, it throws an error with a message a person can act on.
// ----------------------------------------------------------------------------
export async function openFile(name, bytes) {
  if (bytes.length > BIGGEST_FILE) throw new Error("That file is too big. Use one under 10 MB.");

  let text;
  if (/\.docx$/i.test(name)) {
    try {
      text = wordsFromXml(await unzipOne(bytes, "word/document.xml"));
    } catch {
      throw new Error("That Word file couldn't be opened. Open it in Word, save it again as .docx, and retry.");
    }
  } else if (/\.txt$/i.test(name)) {
    text = new TextDecoder().decode(bytes);
  } else {
    throw new Error("Use a Word file (.docx) or a text file (.txt).");
  }

  // Even out the line endings and spaces
  text = text.replace(/\r\n?/g, "\n").replace(/\u00a0/g, " ").trim();
  if (!text) throw new Error("That file has no words in it.");
  return text;
}

// ----------------------------------------------------------------------------
// unzipOne - get one file out of a zip folder
//
// A zip ends with a list of everything inside it. So this finds the list,
// looks for the name we want, goes to where that file starts, and unpacks it.
// The numbers such as 0x06054b50 are fixed markers that every zip file uses.
// ----------------------------------------------------------------------------
async function unzipOne(bytes, wantedName) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  // Step 1: search backwards for the marker at the end of the zip
  let end = bytes.length - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end = end - 1;
  if (end < 0) throw new Error("not a zip file");

  // Step 2: go through the list until the name matches
  const howMany = view.getUint16(end + 10, true);
  let at = view.getUint32(end + 16, true); // where the list starts
  for (let i = 0; i < howMany; i++) {
    const packedSize = view.getUint32(at + 20, true);
    const nameLength = view.getUint16(at + 28, true);
    const name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nameLength));

    if (name === wantedName) {
      // Step 3: jump to the file itself, and skip the small header before it
      const isPacked = view.getUint16(at + 10, true) !== 0;
      const header = view.getUint32(at + 42, true);
      const start = header + 30 + view.getUint16(header + 26, true) + view.getUint16(header + 28, true);
      const packed = bytes.subarray(start, start + packedSize);
      if (!isPacked) return new TextDecoder().decode(packed);

      // Step 4: unpack it. Browsers and Node both have this built in.
      const unpacked = new Blob([packed]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      return new Response(unpacked).text();
    }

    // Not this one. Move to the next entry in the list.
    at = at + 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }
  throw new Error("no words in this file");
}

// ----------------------------------------------------------------------------
// wordsFromXml - keep the words and drop the tags
//
// It walks through the file one tag at a time. Outside a table, each paragraph
// is a line. Inside one, each row is a line.
// ----------------------------------------------------------------------------
function wordsFromXml(xml) {
  // Word sometimes stores a second copy of a text box for old versions. Without
  // this, those words would show up twice.
  xml = xml.replace(/<mc:Fallback>[\s\S]*?<\/mc:Fallback>/g, "");

  const lines = [];
  let line = "";     // the words collected so far
  let cells = null;  // the cells of the current row, or null outside a table

  // Each match is either a tag, or the words inside a <w:t> tag
  for (const [, words, closing, tag] of xml.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<(\/?)w:(\w+)[^>]*>/g)) {
    if (words !== undefined) line += plainCharacters(words);
    else if (!closing && tag === "tab") line += " ";
    else if (!closing && tag === "br") line += cells ? " " : "\n";
    else if (!closing && tag === "tr") { cells = []; line = ""; }
    else if (closing && tag === "tc" && cells) { cells.push(line.trim()); line = ""; }
    else if (closing && tag === "tr" && cells) { lines.push(rowAsLine(cells)); cells = null; line = ""; }
    else if (closing && tag === "p") {
      if (cells) line += " "; // a second paragraph in the same cell
      else { lines.push(line); line = ""; }
    }
  }
  return lines.join("\n");
}

// "Equipment" and "$48,000" become "Equipment: $48,000"
function rowAsLine(cells) {
  const filled = cells.filter(Boolean); // skip empty cells
  if (filled.length < 2) return filled.join("");
  return `${filled[0].replace(/:$/, "")}: ${filled.slice(1).join(" ")}`;
}

// XML writes some characters as codes, such as &amp; for &. This turns them back.
function plainCharacters(text) {
  const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
  return text.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (whole, hex, number, name) => {
    if (hex) return String.fromCodePoint(parseInt(hex, 16));
    if (number) return String.fromCodePoint(Number(number));
    return named[name] ?? whole;
  });
}
