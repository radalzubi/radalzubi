'use strict';
const list = document.getElementById('walkthroughs');
const items = Array.from(list.querySelectorAll('article'));
const links = Array.from(document.querySelectorAll('.playlist a[data-clip]'));
const key = new URL(location.href).searchParams.get('project');
const current = items.find(el => el.id === key) || items[0];
for (const item of items) {
  if (item !== current) item.remove();
}
const selected = links.find(link => link.dataset.clip === current.id);
selected.setAttribute('aria-current','page');
document.title = selected.querySelector('b').textContent + ' · Rad AlZubi';
const player = current.querySelector('video');
player.poster = current.dataset.poster;
player.preload = 'metadata';
player.src = current.querySelector('a[download]').getAttribute('href');
let target = null;
function seekWhenReady() {
  if (target === null || !player.seekable.length) return;
  if (player.seekable.end(player.seekable.length - 1) < target) return;
  player.currentTime = target;
  target = null;
}
for (const event of ['loadedmetadata','canplay','progress','playing']) {
  player.addEventListener(event, seekWhenReady);
}
const cues = Array.from(current.querySelectorAll('li'));
for (const cue of cues) {
  const stamp = cue.querySelector('time');
  const jump = document.createElement('button');
  jump.textContent = stamp.textContent;
  jump.setAttribute('aria-label', 'Play from ' + jump.textContent + ' · ' + cue.querySelector('b').textContent);
  jump.addEventListener('click', () => {
    target = Number(cue.dataset.start);
    seekWhenReady();
    player.play().catch(() => player.focus());
  });
  stamp.replaceWith(jump);
}
function highlight(){
  for (let i=0;i<cues.length;i++){
    const next = cues[i+1];
    const active = player.currentTime >= Number(cues[i].dataset.start) &&
      (!next || player.currentTime < Number(next.dataset.start));
    cues[i].classList.toggle('active',active);
  }
}
player.addEventListener('timeupdate',highlight);
highlight();
