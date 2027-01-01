# Caption desk

[Open the editor](https://radalzubi.github.io/radalzubi/cut/) · [Try the mobile app film](https://radalzubi.github.io/radalzubi/cut/?film=wasel) · [Browser checks](../../verify_captions.py)

Nine portfolio films needed captions. The awkward part of editing a subtitle file was judging where a sentence ended while looking at a timestamp. Caption desk puts the words, the video and the sound on the same screen.

Choose a line, loop it, then drag its right edge. Pause inside a line and place the cursor between words to split it. Choose **Undo** to undo the split. Export VTT for a web player or SRT for a video editor. Only the subtitle file changes.

## What runs locally

The editor embeds the sample subtitles and loads a lighter 768 × 432 preview in the background. If video fails, text, cue times and export still work. Full 1080p films stay in the portfolio. Open a local video and a subtitle file together to edit your own footage. The browser reads the text and plays the video from a blob URL. You can disconnect after loading the page. Opening a video alone starts a new track. Refreshing discards unsaved edits.

- [Waveform](wave.mjs) uses decoded samples from every channel. Inverting the signal on one stereo channel should never make speech disappear. Four-millisecond peak bins keep the envelope small. Clips over 24 MiB or 15 minutes, unsupported audio and silence use a timing ruler instead.
- [Edits](captions.mjs) use integer milliseconds, avoiding cumulative drift when moving every line. Split points respect Unicode grapheme boundaries. The editor refuses overlaps and durations below 100 ms. Export retains text and timing, omitting cue identifiers and metadata. Styling and placement are unsupported.
- [Session](cut.mjs) keeps 80 reversible changes in memory, groups consecutive typing and validates an incoming file before replacing the current edit. There is no remote storage. A media decoder still needs enough local memory for an entire audio track.

## Run and check

From the repository root, use a current Node.js release and Python 3.10 or newer.

```sh
node --test docs/cut/*.test.mjs
python3 serve.py 8235
```

Open http://127.0.0.1:8235/cut/. With Python Playwright installed and CHROMIUM set to a Chrome executable, run `python3 verify_captions.py` in a second terminal. The test uses a real film, edits an English and Arabic cue and compares both downloaded tracks with the expected text. It disconnects the browser before opening a different film from disk. Any HTTP request during that local edit fails the test.
