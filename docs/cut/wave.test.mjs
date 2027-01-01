import test from 'node:test';
import assert from 'node:assert/strict';
import {viewRange, trimTime, envelope} from './wave.mjs';

test('short timelines remain fully visible and long windows anchor at real edges', () => {
  assert.deepEqual(viewRange(4000, undefined, 2300), [0, 4000]);
  assert.deepEqual(viewRange(60000, {start: 15000, end: 17000}, 0), [9000, 23000]);
  assert.deepEqual(viewRange(60000, {start: 0, end: 14000}, 0), [0, 20000]);
  assert.deepEqual(viewRange(60000, {start: 59000, end: 60000}, 0), [46000, 60000]);
});

const cues = [{start: 100, end: 400}, {start: 600, end: 1000}, {start: 1500, end: 2500}];
test('handles stop at adjacent cues, clip boundaries and minimum width', () => {
  const trim = (i, edge, ms) => trimTime(cues, i, edge, ms, 3000);
  assert.equal(trim(0, 'start', -100), 0);
  assert.equal(trim(1, 'start', 0), 400);
  assert.equal(trim(1, 'start', 1200), 900);
  assert.equal(trim(1, 'end', 0), 700);
  assert.equal(trim(1, 'end', 10000), 1500);
  assert.equal(trim(1, 'end', 1000.6), 1001);
  assert.equal(trim(2, 'end', 3500), 3000);
  assert.deepEqual(cues[1], {start: 600, end: 1000});
});

test('opposing channels retain transients, including a partial last bin', () => {
  const left = Float32Array.of(0, -0.5, 0, 0, 0, 0, 0, 0, 0.25);
  const right = Float32Array.of(0, 0.5, 0, 0, 0, 0, -0.125, 0, 0);
  assert.deepEqual([...envelope([left, right], 1000)], [1, 0.25, 0.5]);
});

test('silence stays a timing strip without artificial peaks', () => {
  assert.equal(envelope([new Float32Array(100)], 12000), null);
  assert.equal(envelope([new Float32Array(0)], 12000), null);
});
