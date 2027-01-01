// Canvas is a pointer shortcut. All edits go through the editor's normal callbacks.
const lime = '#d8fa79', coral = '#ff806b', ink = '#191b20', silver = '#889099';
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const MAX_BYTES = 24 * 1024 * 1024;
const MAX_MS = 15 * 60 * 1000;
const BIN_MS = 4;

export function viewRange(duration, cue, position) {
  const center = cue ? (cue.start + cue.end) / 2 : position;
  const span = Math.min(duration, clamp((cue ? cue.end - cue.start : 0) + 6000, 14000, 20000));
  const start = clamp(Math.round(center - span / 2), 0, duration - span);
  return [start, start + span];
}

export function trimTime(cues, index, edge, time, duration) {
  const cue = cues[index];
  const low = edge === 'start' ? cues[index - 1]?.end ?? 0 : cue.start + 100;
  const high = edge === 'end' ? cues[index + 1]?.start ?? duration : cue.end - 100;
  return low > high ? cue[edge] : clamp(Math.round(time), low, high);
}

// Preserve transients and both sides of a stereo recording, including out-of-phase audio.
export function envelope(channels, sampleRate) {
  const stride = Math.round(sampleRate * BIN_MS / 1000);
  const bins = new Float32Array(Math.ceil(channels[0].length / stride));
  let max = 0;
  for (const samples of channels) {
    for (let i = 0, k = 0; i < samples.length; i += stride, k++) {
      const stop = Math.min(i + stride, samples.length);
      let peak = bins[k];
      for (let j = i; j < stop; j++) peak = Math.max(peak, Math.abs(samples[j]));
      bins[k] = peak;
      max = Math.max(max, peak);
    }
  }
  if (!max) return null;
  for (let k = 0; k < bins.length; k++) bins[k] /= max;
  return bins;
}

async function decode(source, signal) {
  const Decoder = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!Decoder) return null;
  let file = source;
  if (typeof source === 'string') {
    const url = new URL(source, document.baseURI);
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return null;
    const res = await fetch(url, { signal, redirect: 'error', mode: 'same-origin', credentials: 'omit' });
    if (!res.ok || Number(res.headers.get('Content-Length')) > MAX_BYTES) return null;
    file = await res.blob();
  }
  if (!(file instanceof Blob) || !file.size || file.size > MAX_BYTES || signal.aborted) return null;
  const bytes = await file.arrayBuffer();
  if (signal.aborted) return null;
  // Decode at 12 kHz in an offline context. Nothing is routed to the speakers.
  const audio = await new Decoder(1, 1, 12000).decodeAudioData(bytes);
  if (signal.aborted || !audio.numberOfChannels || audio.duration * 1000 > MAX_MS) return null;
  return envelope(Array.from({length: audio.numberOfChannels}, (_, i) => audio.getChannelData(i)), audio.sampleRate);
}

function drawTrack(ctx, w, h, range, cues, index, peaks) {
  const [from, to] = range;
  const unit = w / (to - from);
  const x = t => Math.round((t - from) * unit);
  const active = cues[index];
  const bottom = h - 24;
  const mid = Math.round((22 + bottom) / 2);
  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, w, h);
  if (active) {
    ctx.fillStyle = '#30382b';
    ctx.fillRect(x(active.start), 22, x(active.end) - x(active.start), h - 22);
  }

  const tick = [100, 200, 500, 1000, 2000, 5000, 10000, 20000].find(t => t * unit >= 58) ?? 20000;
  ctx.font = '10px ui-monospace, monospace';
  for (let t = Math.ceil(from / (tick / 5)) * (tick / 5); t <= to; t += tick / 5) {
    const px = x(t);
    const major = t % tick === 0;
    ctx.fillStyle = major ? '#393e43' : '#4d5156';
    ctx.fillRect(px, major ? 15 : 18, 1, major ? bottom - 15 : 4);
    if (major) {
      const mm = Math.floor(t / 60000);
      const ss = String(Math.floor(t / 1000) % 60).padStart(2, '0');
      ctx.fillStyle = '#bfc5cb';
      ctx.fillText(mm + ':' + ss + (tick < 1000 ? '.' + Math.floor(t / 100) % 10 : ''), px + 3, 12);
    }
  }

  ctx.fillStyle = '#52585e';
  ctx.fillRect(0, mid, w, 1);
  if (peaks) {
    const step = unit * 1000 < 45 ? 2 : 3;
    for (let px = 0; px < w; px += step) {
      const time = from + px / unit;
      const stop = Math.min(peaks.length, Math.ceil((time + step / unit) / BIN_MS));
      let amp = 0;
      for (let k = Math.floor(time / BIN_MS); k < stop; k++) amp = Math.max(amp, peaks[k]);
      const radius = Math.round(amp * (bottom - mid - 4));
      ctx.fillStyle = active && time >= active.start && time < active.end ? lime : silver;
      if (radius) ctx.fillRect(px, mid - radius, step - 1, 2 * radius + 1);
    }
  }

  for (let i = 0; i < cues.length; i++) {
    const cue = cues[i];
    if (cue.end <= from || cue.start >= to) continue;
    const a = Math.max(0, x(cue.start)), b = Math.min(w, x(cue.end));
    ctx.fillStyle = i === index ? lime : '#3a4048';
    ctx.fillRect(a + 1, bottom + 2, Math.max(1, b - a - 2), 18);
    const label = String(i + 1).padStart(2, '0');
    if (b - a > 20 + label.length * 6) {
      ctx.fillStyle = i === index ? ink : '#e3e6e9';
      ctx.fillText(label, a + 9, bottom + 15);
    }
  }
  if (!active) return;
  for (const [t, side] of [[active.start, 1], [active.end, -1]]) {
    if (t < from || t > to) continue;
    const px = x(t);
    ctx.fillStyle = lime;
    ctx.fillRect(px, 22, 2 * side, h - 26);
    ctx.fillRect(px, mid - 11, 7 * side, 22);
    ctx.fillStyle = ink;
    ctx.fillRect(px + 3 * side, mid - 6, side, 12);
  }
}

export function makeWave(canvas, {seek, select, trim}) {
  const ctx = canvas.getContext('2d');
  const track = document.createElement('canvas');
  const layer = track.getContext('2d');
  let state, drag, cacheKey, cursorX, frame, current, peaks, closed = false;
  const oldTouch = canvas.style.touchAction, oldCursor = canvas.style.cursor;
  canvas.style.touchAction = 'pan-y';

  function redraw() {
    frame = 0;
    if (!state || !ctx || !layer || closed) return;
    const {duration, cues, index, position} = state;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(w * ratio), height = Math.round(h * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      cacheKey = null;
    }
    const range = drag?.range ?? viewRange(Math.max(1, duration), cues[index], position);
    const [from, to] = range;
    const editing = drag?.edge;
    const displayed = editing ? cues.map((c, i) => i === index ? {...c, [editing]: drag.time} : c) : cues;
    const key = [w, h, ratio, index, from, to, ...displayed.flatMap(c => [c.start, c.end])].join(',');
    const px = Math.round(((editing ? drag.time : position) - from) * width / (to - from));
    if (cacheKey !== key) {
      track.width = width;
      track.height = height;
      layer.setTransform(width / w, 0, 0, height / h, 0, 0);
      drawTrack(layer, w, h, range, displayed, index, peaks);
      cacheKey = key;
    } else if (cursorX === px) return;
    cursorX = px;
    ctx.drawImage(track, 0, 0);
    if (px < 0 || px > width) return;
    ctx.fillStyle = coral;
    const stroke = Math.max(1, Math.round(1.5 * ratio));
    ctx.fillRect(clamp(px - Math.floor(stroke / 2), 0, width - stroke), 0, stroke, height);
    ctx.beginPath();
    ctx.moveTo(px - 5 * ratio, 0);
    ctx.lineTo(px + 5 * ratio, 0);
    ctx.lineTo(px, 7 * ratio);
    ctx.fill();
  }

  function schedule() {
    if (!closed && !frame) frame = requestAnimationFrame(redraw);
  }
  function render(next) {
    if (closed) return;
    if (drag?.edge && (next.index !== drag.index || next.duration !== state.duration)) cancel();
    state = next;
    schedule();
  }

  function load(source) {
    if (closed) return Promise.resolve(false);
    if (current && source === current.source) return current.result;
    current?.controller.abort();
    peaks = cacheKey = null;
    schedule();
    if (!source || state?.duration > MAX_MS) {
      current = null;
      return Promise.resolve(false);
    }
    const controller = new AbortController();
    const result = decode(source, controller.signal).catch(() => null).then(data => {
      if (controller.signal.aborted) return false;
      peaks = data;
      cacheKey = null;
      schedule();
      return Boolean(data);
    });
    current = {source, controller, result};
    return result;
  }

  function hit(e) {
    const rect = canvas.getBoundingClientRect();
    const {duration, cues, index, position} = state;
    const range = drag?.range ?? viewRange(duration, cues[index], position);
    const [from, to] = range;
    const time = Math.round(from + clamp((e.clientX - rect.left) / rect.width, 0, 1) * (to - from));
    if (e.clientY - rect.top < 22 || to <= from) return {time, range, body: -1};
    const cue = cues[index];
    const slop = e.pointerType === 'touch' ? 16 : 8;
    let edge;
    if (cue) {
      const nearest = Math.abs(time - cue.start) <= Math.abs(time - cue.end) ? 'start' : 'end';
      if (cue[nearest] >= from && cue[nearest] <= to &&
          Math.abs(time - cue[nearest]) * rect.width <= slop * (to - from)) edge = nearest;
    }
    return {time, range, edge, body: cues.findIndex(c => time >= c.start && time < c.end)};
  }

  function down(e) {
    if (!state?.duration || drag || e.button !== 0) return;
    const point = hit(e);
    drag = {...point, id: e.pointerId, index: state.index, origin: e.clientX, moved: false};
    canvas.setPointerCapture(e.pointerId);
    if (drag.edge) drag.time = state.cues[state.index][drag.edge];
    else if (drag.body < 0) seek(drag.time);
  }
  function move(e) {
    if (!state?.duration) return;
    if (!drag) {
      const {edge, body} = hit(e);
      canvas.style.cursor = edge ? 'ew-resize' : body >= 0 ? 'pointer' : 'crosshair';
      return;
    }
    if (e.pointerId !== drag.id) return;
    if (!drag.moved && Math.abs(e.clientX - drag.origin) < 3) return;
    drag.moved = true;
    const time = hit(e).time;
    if (drag.edge) {
      drag.time = trimTime(state.cues, drag.index, drag.edge, time, state.duration);
      schedule();
    } else if (drag.time !== time) {
      drag.time = time;
      seek(time);
    }
  }
  function cancel(e) {
    if (!drag || (e && drag.id !== e.pointerId)) return;
    const {id} = drag;
    drag = null;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    schedule();
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    move(e);
    if (!drag) return;
    const {edge, index, time, body, moved} = drag;
    cancel(e);
    if (edge && moved && state.cues[index][edge] !== time) trim(index, edge, time);
    else if (!edge && !moved && body >= 0) select(body);
  }

  const events = {pointerdown: down, pointermove: move, pointerup: up, pointercancel: cancel, lostpointercapture: cancel};
  for (const [name, handler] of Object.entries(events)) canvas.addEventListener(name, handler);
  const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;
  resize?.observe(canvas);
  window.addEventListener('resize', schedule);
  function destroy() {
    closed = true;
    cancel();
    current?.controller.abort();
    current = peaks = state = null;
    if (frame) cancelAnimationFrame(frame);
    resize?.disconnect();
    window.removeEventListener('resize', schedule);
    for (const [name, handler] of Object.entries(events)) canvas.removeEventListener(name, handler);
    canvas.style.cursor = oldCursor;
    canvas.style.touchAction = oldTouch;
    track.width = 0;
  }
  return {render, load, destroy};
}
