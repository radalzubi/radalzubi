'use strict';
const get = id => document.getElementById(id);
const catalogue = JSON.parse(get('catalogue').textContent);
const prefix = document.body.dataset.prefix;
const cards = [...document.querySelectorAll('.playlist [data-clip]')];
const keys = cards.map(item => item.dataset.clip);
const stage = get('screen');
const movie = stage.querySelector('video');
const poster = stage.querySelector('.poster');
const notes = document.querySelector('.notes');
let active;
let generation = 0;

function play(from, focus) {
  const row = catalogue[active];
  const turn = generation;
  if (!movie.hasAttribute('src')) {
    movie.poster = prefix + row.still;
    const track = document.createElement('track');
    Object.assign(track, {kind:'captions', label:'English', srclang:'en', src:prefix+row.subs});
    movie.append(track);
    movie.src = prefix + row.movie;
  }
  poster.hidden = true;
  movie.hidden = false;
  if (focus) movie.focus({preventScroll:true});
  if (from !== undefined) movie.currentTime = from;
  movie.play().catch(() => {
    // Native controls remain available if autoplay or data saver intervenes.
    if (turn === generation && movie.error) get('transcript').open = true;
  });
}

function address() {
  const url = new URL(location.href);
  const key = url.searchParams.get('project') || url.hash.slice(1);
  return keys.includes(key) ? key : keys[0];
}
function display(key) {
  if (key === active) return;
  active = key;
  generation++;
  const row = catalogue[key];
  const n = keys.indexOf(key);
  if (movie.hasAttribute('src')) {
    movie.pause();
    movie.removeAttribute('src');
    movie.removeAttribute('poster');
    movie.replaceChildren();
    movie.load();
  }
  movie.hidden = true;
  movie.setAttribute('aria-label',row.name + ' walkthrough');
  poster.hidden = false;
  get('transcript').open = false;
  stage.dataset.active = key;
  stage.style.setProperty('--paper',row.color);
  get('engraving').src = prefix + row.print;
  get('edition').textContent = String(n+1).padStart(2,'0')+' / '+String(keys.length).padStart(2,'0');
  get('play').setAttribute('aria-label','Play '+row.name+' film, '+row.duration);
  for (const [id,text] of Object.entries({
    coverTitle: row.name, title: row.name, time: row.duration, field: row.field,
    copy: row.copy, scene: row.scene, headline: row.headline
  })) get(id).textContent = text;
  get('download').href = prefix + row.movie;
  const edit = prefix + 'cut/index.html?film=' + encodeURIComponent(key);
  get('retime').href = get('edit-film').href = edit;
  get('edit-film').textContent = 'Edit the ' + row.name + ' captions →';
  get('links').replaceChildren(...row.links.map(([text,href])=>{
    const anchor = document.createElement('a');
    const outside = href.startsWith('https://');
    anchor.textContent = text;
    anchor.href = outside ? href : prefix + href;
    if (outside) anchor.className = 'out';
    return anchor;
  }));
  notes.replaceChildren(...row.cues.map(cue=>{
    const item = document.createElement('li');
    const jump = document.createElement('button');
    const mark = document.createElement('span');
    const start = Math.floor(cue.start);
    mark.textContent = Math.floor(start/60) + ':' + String(start%60).padStart(2,'0');
    jump.append(mark, document.createTextNode(cue.text));
    jump.addEventListener('click',()=>{
      play(cue.start, true);
      stage.scrollIntoView({block:'start'});
    });
    item.append(jump);
    return item;
  }));
  cards.forEach((link,i)=>{
    if(i===n) link.setAttribute('aria-current','true');
    else link.removeAttribute('aria-current');
  });
  if (location.search) document.title = row.name+' · Rad AlZubi';
}
function select(key) {
  if (key !== active) {
    const url = new URL(location.href);
    url.searchParams.set('project',key);
    url.hash = 'screen';
    history.pushState({},'',url);
    display(key);
  }
  if (matchMedia('(max-width: 780px)').matches || stage.getBoundingClientRect().top < -8) {
    stage.scrollIntoView({block:'start'});
    get('play').focus({preventScroll:true});
  }
}
cards.forEach((link,i)=>{
  link.addEventListener('click',event=>{
    if(event.ctrlKey || event.shiftKey || event.altKey || event.metaKey || event.button!==0) return;
    event.preventDefault();
    select(keys[i]);
  });
  link.addEventListener('keydown',event=>{
    const target = {ArrowDown:i+1,ArrowUp:i-1,Home:0,End:cards.length-1}[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const index = (target+keys.length)%keys.length;
    cards[index].focus();
    select(keys[index]);
  });
});
get('prev').onclick = ()=> select(keys[(keys.indexOf(active)+keys.length-1)%keys.length]);
get('next').onclick = ()=> select(keys[(keys.indexOf(active)+1)%keys.length]);
get('play').onclick = ()=> play(undefined,true);
movie.addEventListener('error',()=>{if(movie.hasAttribute('src'))get('transcript').open=true;});
movie.addEventListener('timeupdate',()=>{
  const t = movie.currentTime;
  catalogue[active].cues.forEach((cue,i)=>{
    notes.children[i].classList.toggle('now',cue.start <= t && t < cue.end);
  });
});
window.addEventListener('popstate',()=>display(address()));
const legacy = ['#network','#dispatch','#answer','#ruling','#decision','#islands','#reason','#stats'];
if (legacy.includes(location.hash)) location.replace(prefix+'lab.html'+location.hash);
else display(address());
