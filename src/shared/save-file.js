// ============================================================================
// save-file.js - SAVE A FILE TO THE PERSON'S COMPUTER
//
// On the hosted page, claude.ai does the saving and may ask the person first.
// Anywhere else, the browser's ordinary download is used.
// ============================================================================

// Goes in:   filename, such as "draft-review.pptx"
//            data, the finished file
// Comes out: true if it was saved, false if the person said no
export async function saveFile(filename, data) {
  if (window.claude) {
    // "downloads" is claude.ai's name for the ability to save a file
    const downloads = await window.claude.use("downloads");
    if (!downloads) throw new Error("Files can't be saved from here.");
    try {
      await downloads.save({ filename, data });
      return true;
    } catch (problem) {
      if (problem?.code === "declined") return false;
      throw problem;
    }
  }

  // The ordinary way: make a link to the file and click it
  const link = document.createElement("a");
  link.href = URL.createObjectURL(data);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000); // tidy up after
  return true;
}
