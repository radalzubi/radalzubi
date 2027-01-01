import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { parseCaptions, serialize, validate, splitCue, joinNext, shiftAll } from "./captions.mjs";

const cue = (start, end, text = "One two three four") => ({ start, end, text });

test("every published film round-trips through both formats", () => {
  const directory = new URL("../previews/", import.meta.url);
  const files = readdirSync(directory).filter(name => name.endsWith(".vtt"));
  assert.ok(files.length >= 9);
  for (const file of files) {
    const source = readFileSync(new URL(file, directory), "utf8");
    const cues = parseCaptions(source);
    assert.equal(cues.length, source.match(/-->/g).length, file);
    for (const format of ["vtt", "srt"]) {
      assert.deepEqual(parseCaptions(serialize(cues, format)), cues, file);
    }
  }
});

test("WebVTT handles BOM, metadata, notes, identifiers and multiple lines", () => {
  const src = "\uFEFFWEBVTT Lesson\r\nKind: captions\r\nLanguage: ar\r\n\r\n" +
    "NOTE conversion\r\ninternal note\r\n\r\nfirst\r\n00:01.080 --> 01:00:02.100\r\n" +
    "مرحبا، راد!\r\n2 &lt; 4 &amp; 4 &gt; 1\r\n";
  assert.deepEqual(parseCaptions(src), [cue(1080, 3602100, "مرحبا، راد!\n2 < 4 & 4 > 1")]);
});

test("numbered SubRip, long hours and literal markup remain plain text", () => {
  const source = "\uFEFF7\n00:00:00,000 --> 00:00:00,100\nA\n\n22\n100:00:01,005 --> 100:00:01,999\nB";
  const cues = parseCaptions(source);
  assert.deepEqual(cues, [cue(0, 100, "A"), cue(360001005, 360001999, "B")]);
  assert.match(serialize(cues, "srt"), /^1\n00:00:00,000 --> 00:00:00,100\nA\n\n2\n100:00:01,005/);
  const literal = [cue(0, 1000, "<i>literal</i> &amp; --> 🖋️")];
  for (const format of ["vtt", "srt"]) {
    const encoded = serialize(literal, format);
    assert.ok(!encoded.includes("<i>"));
    assert.deepEqual(parseCaptions(encoded), literal);
  }
});

test("unsupported styling and malformed files fail visibly", () => {
  const block = "00:01.000 --> 00:03.000\n";
  for (const [body, why] of [
    ["", /at least one/i], ["STYLE\n::cue { color: red }", /styles/i],
    ["REGION\nid:r", /regions/i], [block + "<v Lee>Hi</v>", /markup/i],
    [block + "{\\an8}Hi", /styling/i], ["00:01.000 --> 00:03.000 line:20%\nHi", /placement/],
    ["00:61.000 --> 00:63.000\nHi", /invalid time/i], [block, /text/],
    [block + "Hi\n" + block + "Next", /blank line/], ["no timestamps", /expected/i],
  ]) assert.throws(() => parseCaptions("WEBVTT\n\n" + body), why);
  assert.throws(() => serialize([cue(0, 500)], "txt"), /VTT or SRT/);
});

test("time boundaries, ordering and nonempty text are enforced", () => {
  validate([cue(0, 100), cue(100, 200)], 200);
  for (const invalid of [
    [], [cue(-1, 200)], [cue(1.1, 150)], [cue(0, Infinity)], [cue(0, 99)],
    [cue(200, 400), cue(100, 300)], [cue(0, 101), cue(100, 300)],
    [cue(0, 100, "  ")], [cue(0, 100, "A\n \nB")],
  ]) assert.throws(() => validate(invalid));
  assert.throws(() => validate([cue(0, 301)], 300), /media/);
});

test("split prefers a valid caret, falls back to timing and protects graphemes", () => {
  const src = Object.freeze([Object.freeze(cue(0, 1000))]);
  assert.deepEqual(splitCue(src, 0, 700, 3), [cue(0, 700, "One"), cue(700, 1000, "two three four")]);
  assert.deepEqual(splitCue(src, 0, 700, 0), [cue(0, 700, "One two three"), cue(700, 1000, "four")]);
  const emoji = [cue(0, 1000, "Hi 👩🏽‍💻 there")];
  assert.deepEqual(splitCue(emoji, 0, 750, 4), [cue(0, 750, "Hi 👩🏽‍💻"), cue(750, 1000, "there")]);
  assert.throws(() => splitCue(src, 0, 901), /100 ms/);
  assert.throws(() => splitCue(src, -1, 500), /Select/);
  assert.throws(() => splitCue([cue(0, 900, "A")], 0, 400), /cursor/);
});

test("join spans a gap and preserves multiline content, shifts are all-or-nothing", () => {
  const src = Object.freeze([Object.freeze(cue(100, 300, "أ\nب")), Object.freeze(cue(450, 700, "C"))]);
  assert.deepEqual(joinNext(src, 0), [cue(100, 700, "أ\nب\nC")]);
  assert.throws(() => joinNext(src, 1), /next caption/);
  assert.deepEqual(shiftAll(src, -100), [cue(0, 200, "أ\nب"), cue(350, 600, "C")]);
  assert.throws(() => shiftAll(src, -101), /zero/);
  assert.throws(() => shiftAll(src, 1, 700), /media/);
  assert.throws(() => shiftAll(src, 0.5), /whole/);
});
