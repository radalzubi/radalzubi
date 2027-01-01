// Cue times are integer milliseconds. Text is always plain Unicode, never HTML.
const MIN_MS = 100;
const escapeMap = { "&": "&amp;", "<": "&lt;", ">": "&gt;" };
const entities = { amp: "&", lt: "<", gt: ">", nbsp: "\u00a0", lrm: "\u200e", rlm: "\u200f" };

function timestamp(value, line) {
  const match = /^(?:(\d+):)?([0-5]\d):([0-5]\d)[.,](\d{3})$/.exec(value);
  if (!match) throw new Error(`Line ${line}: invalid time. Use 00:00:01.000 or 00:01,000.`);
  const [, h = "0", m, s, ms] = match;
  return ((Number(h) * 60 + Number(m)) * 60 + Number(s)) * 1000 + Number(ms);
}

function formatTime(ms, separator) {
  const two = n => String(Math.floor(n)).padStart(2, "0");
  return [two(ms / 3600000), two(ms / 60000 % 60), two(ms / 1000 % 60)].join(":")
    + separator + String(ms % 1000).padStart(3, "0");
}

export function validate(cues, durationMs = Infinity) {
  if (!Array.isArray(cues) || !cues.length) throw new Error("Add at least one caption.");
  if (!(durationMs >= 0 && typeof durationMs === "number")) throw new Error("Invalid media duration.");
  for (let i = 0; i < cues.length; i++) {
    const fail = reason => { throw new Error(`Caption ${i + 1}: ${reason}`); };
    const { start, end, text } = cues[i] ?? {};
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end)) fail("Use whole milliseconds.");
    if (start < 0) fail("The start cannot be before zero.");
    if (end - start < MIN_MS) fail(`Use a duration of at least ${MIN_MS} ms.`);
    if (i && start < cues[i - 1].end) fail(`Out of order or overlapping caption ${i}.`);
    if (end > durationMs) fail("Ends after the media. Shorten it or move it earlier.");
    if (typeof text !== "string" || !text.trim()) fail("Enter some text.");
    if (/^[ \t]*$/m.test(text)) fail("Remove the blank line inside this caption.");
    if (/[\r\0]/.test(text)) fail("Remove control characters or use a regular line break.");
  }
}

export function parseCaptions(text) {
  if (typeof text !== "string") throw new Error("Open a plain-text VTT or SRT file.");
  const lines = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split("\n");
  const cues = [];
  let i = 0;
  const blank = () => i < lines.length && /^[ \t]*$/.test(lines[i]);
  while (blank()) i++;
  const vtt = /^WEBVTT(?:[ \t]|$)/.test(lines[i]);
  if (vtt) {
    i++;
    // Header metadata and comments have no corresponding field in plain SRT.
    while (i < lines.length && !blank() && /^[\w-]+\s*[:=]/.test(lines[i]) && !lines[i].includes("-->")) i++;
  }
  while (i < lines.length) {
    if (blank()) { i++; continue; }
    if (vtt && /^NOTE(?:[ \t]|$)/.test(lines[i])) {
      while (i < lines.length && !blank()) i++;
      continue;
    }
    if (/^(STYLE|REGION)\s*$/.test(lines[i])) {
      throw new Error(`Line ${i + 1}: export plain captions without styles or regions.`);
    }
    // Strip only an identifier immediately followed by a timing line.
    if (!lines[i].includes("-->") && lines[i + 1]?.includes("-->") && (vtt || /^\d+$/.test(lines[i].trim()))) i++;
    const timing = /^\s*(\S+)\s+-->\s+(\S+)(.*)$/.exec(lines[i]);
    if (!timing) throw new Error(`Line ${i + 1}: expected a start and end time separated by -->.`);
    if (timing[3].trim()) throw new Error(`Line ${i + 1}: remove cue placement settings before importing.`);
    const start = timestamp(timing[1], i + 1);
    const end = timestamp(timing[2], i + 1);
    const first = ++i;
    while (i < lines.length && !blank()) {
      if (lines[i].includes("-->")) throw new Error(`Line ${i + 1}: separate captions with a blank line.`);
      if (/<(?:[a-z/!?]|\d+:)[^>]*>|\{\\[^}]+\}/i.test(lines[i])) {
        throw new Error(`Line ${i + 1}: export plain text without embedded markup or styling.`);
      }
      i++;
    }
    const body = lines.slice(first, i).join("\n").replace(/&(amp|lt|gt|nbsp|lrm|rlm);/g, (_, name) => entities[name]);
    cues.push({ start, end, text: body });
  }
  validate(cues);
  return cues;
}

export function serialize(cues, format = "vtt") {
  validate(cues);
  if (format !== "vtt" && format !== "srt") throw new Error("Choose VTT or SRT.");
  const srt = format === "srt";
  const time = ms => formatTime(ms, srt ? "," : ".");
  return (srt ? "" : "WEBVTT\n\n") + cues.map(({ start, end, text }, i) => {
    const body = text.replace(/[&<>]/g, ch => escapeMap[ch]);
    return (srt ? `${i + 1}\n` : "") + `${time(start)} --> ${time(end)}\n${body}`;
  }).join("\n\n") + "\n";
}

function editable(cues, index) {
  validate(cues);
  if (!Number.isInteger(index) || !cues[index]) throw new Error("Select an existing caption.");
  return cues.map(cue => ({ ...cue }));
}

function cutPosition(text, caret, fraction) {
  const target = fraction * text.length;
  let nearest;
  // Browser selectionStart and Intl.Segmenter both use UTF-16 offsets.
  const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  const first = text.length - text.trimStart().length;
  const last = text.trimEnd().length;
  if (Number.isInteger(caret) && first < caret && caret < last &&
      graphemes.segment(text).containing(caret)?.index === caret) return caret;
  const words = new Intl.Segmenter(undefined, { granularity: "word" });
  for (const { index, isWordLike } of words.segment(text)) {
    if (!isWordLike || index <= first || index >= last) continue;
    if (nearest === undefined || Math.abs(index - target) < Math.abs(nearest - target)) nearest = index;
  }
  if (nearest === undefined) throw new Error("Place the cursor inside the text to choose a split point.");
  return nearest;
}

export function splitCue(cues, index, timeMs, caret) {
  const next = editable(cues, index);
  const { start, end, text } = next[index];
  if (!Number.isSafeInteger(timeMs) || timeMs - start < MIN_MS || end - timeMs < MIN_MS) {
    throw new Error(`Leave at least ${MIN_MS} ms on both sides of the split.`);
  }
  const cut = cutPosition(text, caret, (timeMs - start) / (end - start));
  next.splice(index, 1, { start, end: timeMs, text: text.slice(0, cut).trimEnd() },
    { start: timeMs, end, text: text.slice(cut).trimStart() });
  validate(next);
  return next;
}

export function joinNext(cues, index) {
  const next = editable(cues, index);
  const following = next[index + 1];
  if (!following) throw new Error("There is no next caption to join.");
  next[index].end = following.end;
  next[index].text += "\n" + following.text;
  next.splice(index + 1, 1);
  return next;
}

export function shiftAll(cues, deltaMs, durationMs = Infinity) {
  validate(cues);
  if (!Number.isSafeInteger(deltaMs)) throw new Error("Shift by whole milliseconds.");
  const next = cues.map(({ start, end, text }) => ({ start: start + deltaMs, end: end + deltaMs, text }));
  validate(next, durationMs);
  return next;
}
