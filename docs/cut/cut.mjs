import { parseCaptions, serialize, validate, joinNext, splitCue, shiftAll } from './captions.mjs';
import { makeWave } from './wave.mjs';

const $ = id => document.getElementById(id);
const words = $('words'), list = $('list'), sample = $('sample'), media = $('media');
const films = JSON.parse($('tracks').textContent);
for (const [key, film] of Object.entries(films)) sample.add(new Option(film.title,key));
let previewReady=false, pending;

let cues = [], index = 0, duration = 0, position = 0, looping = false, loading = false;
let name = '', localURL, saved, selection = '', draft = false;
let undo = [], redo = [];
const wave = makeWave($('wave'),{seek,select,trim});
const clock = ms => Math.floor(ms/60000) + ':' + (ms/1000%60).toFixed(3).padStart(6,'0');
const status = text => $('status').textContent = text;
function error(text='') {
  $('error').hidden = !text;
  $('error').textContent = text;
}
function actions() {
  for (const id of ['export','play','loop','scrub','earlier','later','start']) $(id).disabled = !duration || loading || draft;
  for(const id of ['start','play','loop']) $(id).disabled ||= !previewReady;
  $('undo').disabled = loading || (!undo.length && !draft);
  $('redo').disabled = loading || draft || !redo.length;
  $('remove').disabled = cues.length <= 1;
  $('join').disabled = index >= cues.length-1;
  $('fields').disabled = !duration || loading;
  $('open').disabled = loading;
  sample.disabled = loading;
}
function draw() {
  $('current').textContent = clock(position);
  $('scrub').value = position;
  const visible = cues.find(c => c.start <= position && c.end > position);
  const text = (visible === cues[index] && draft ? words.value : visible?.text) || '';
  if ($('subtitle').textContent !== text) $('subtitle').textContent = text;
  wave.render({duration,cues,index,position});
}
function seek(ms) {
  if (!duration) return;
  media.pause();
  position = Math.max(0,Math.min(duration,Math.round(ms)));
  if(previewReady) media.currentTime = position/1000;
  draw();
}
function rebuild() {
  const rows = cues.map((cue,i)=>{
    const row = document.createElement('button'), t = document.createElement('time');
    t.textContent = clock(cue.start);
    const line = document.createElement('span');
    line.dir = 'auto';
    line.textContent = cue.text;
    row.append(t,line);
    row.onclick = ()=>select(i);
    return row;
  });
  list.replaceChildren(...rows);
}
function controls() {
  const cue = cues[index];
  if (!cue) return;
  list.querySelector('[aria-current]')?.removeAttribute('aria-current');
  const row = list.children[index];
  row.setAttribute('aria-current','true');
  const box = row.getBoundingClientRect(), parent = list.getBoundingClientRect();
  if (box.top<parent.top || box.bottom>parent.bottom) list.scrollTop += box.top-parent.top-12;
  $('count').textContent = (index+1)+' / '+cues.length;
  $('duration').textContent = 'Cue '+(index+1)+'  ·  '+((cue.end-cue.start)/1000).toFixed(3)+' s';
  $('in').value = (cue.start/1000).toFixed(3);
  $('out').value = (cue.end/1000).toFixed(3);
  if (words.value !== cue.text) words.value = cue.text;
  actions();
}
function select(i) {
  if (!cues[i] || loading || draft) return;
  finishTyping();
  index = i;
  error();
  controls();
  seek(cues[i].start);
}
let typing = false;
function finishTyping(){typing=false;}
function remember() {
  undo.push({cues,index});
  if(undo.length>80) undo.shift();
  redo=[];
}
function sync() {
  draft = false;
  finishTyping();
  rebuild();
  select(index);
  status(cues===saved ? 'No unsaved changes.' : 'Edits stay in this tab until you export.');
}
function history(from,to) {
  if (loading) return;
  if (draft) {sync();return;}
  if (!from.length) return;
  to.push({cues,index});
  ({cues,index}=from.pop());
  sync();
}
function edit(transform,nextIndex=index) {
  if (loading || !duration || draft) return;
  try {
    const next = transform();
    validate(next,duration);
    remember();
    cues = next;
    index = Math.max(0,Math.min(nextIndex,cues.length-1));
    sync();
  } catch (e) {controls();error(e.message);}
}
function trim(i,edge,time) {
  if (cues[i]?.[edge] === time) return;
  edit(()=>cues.map((c,n)=>n===i?{...c,[edge]:time}:c),i);
}
for (const [id,edge] of [['in','start'],['out','end']]) {
  $(id).onchange=()=>trim(index,edge,Math.round($(id).valueAsNumber*1000));
}
words.oninput=()=>{
  media.pause();
  const next = cues.map((c,n)=>n===index?{...c,text:words.value}:c);
  try {validate(next,duration);}
  catch(e) {draft=true;error(e.message+' Fix it or choose Undo.');actions();draw();return;}
  if (!typing) remember();
  typing = true;
  draft=false;
  cues=next;
  list.children[index].lastChild.textContent=words.value;
  error();
  actions();
  draw();
  status('Edits stay in this tab until you export.');
};
words.onblur=finishTyping;
$('undo').onclick=()=>history(undo,redo);
$('redo').onclick=()=>history(redo,undo);
$('split').onclick=()=>edit(()=>splitCue(cues,index,position,words.selectionStart),index+1);
$('join').onclick=()=>edit(()=>joinNext(cues,index));
$('remove').onclick=()=>edit(()=>cues.filter((_,i)=>i!==index));
$('earlier').onclick=()=>edit(()=>shiftAll(cues,-100,duration));
$('later').onclick=()=>edit(()=>shiftAll(cues,100,duration));
$('add').onclick=()=>{
  const i=cues.filter(c=>c.start<=position).length;
  if ((i && cues[i-1].end>position) || (cues[i]?.start??duration)-position<100) {
    error('Move to a gap of at least 0.1 s, or split the current caption.');return;
  }
  edit(()=>cues.toSpliced(i,0,{start:position,end:Math.min(position+2000,cues[i]?.start??duration),text:'New caption'}),i);
  words.select();
};
$('help').onclick=()=>$('instructions').showModal();

function toggle() {
  if (!previewReady || loading || !duration || draft) return;
  if (!media.paused) {media.pause();return;}
  if (looping || media.ended) seek(looping ? cues[index].start : 0);
  media.play().catch(e=>error(e.message));
}
function tick() {
  if (!duration || loading || !previewReady) return;
  position = Math.round(media.currentTime*1000);
  if (looping && !media.paused && position >= cues[index].end) {
    position=cues[index].start;
    if(previewReady) media.currentTime = position/1000;
  }
  draw();
}
let frame;
function animate() {
  tick();
  if (!media.paused) frame=requestAnimationFrame(animate);
}
media.onplay=()=>{
  $('play').textContent='Pause';
  $('start').hidden=true;
  cancelAnimationFrame(frame);
  animate();
};
media.onpause=()=>{
  $('play').textContent='Play';
  cancelAnimationFrame(frame);
};
media.onended=()=>{if(looping) toggle();};
media.onseeked=tick;
$('play').onclick=$('start').onclick=media.onclick=toggle;
$('scrub').oninput=e=>seek(+e.target.value);
$('loop').onclick=()=>{
  looping=!looping;
  $('loop').setAttribute('aria-pressed',String(looping));
  if(looping){media.pause();toggle();}
};
$('export').onclick=()=>{
  const fmt=$('format').value;
  const content=serialize(cues,fmt);
  const url=URL.createObjectURL(new Blob([content],{type:fmt==='vtt'?'text/vtt;charset=utf-8':'application/x-subrip'}));
  const a=document.createElement('a');
  a.href=url;
  a.download=name+'-edited.'+fmt;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
  saved=cues;
  status('Exported '+cues.length+' captions as '+fmt.toUpperCase()+'.');
};

// Stage incoming media separately. A bad import must leave the edited project intact.
function metadata(src) {
  return new Promise((resolve,reject)=>{
    const probe=document.createElement('video');
    const timeout=setTimeout(()=>finish(),20000);
    function finish(ms) {
      clearTimeout(timeout);
      probe.onloadedmetadata=probe.onerror=null;
      probe.removeAttribute('src');
      probe.load();
      if (Number.isFinite(ms)&&ms>=100) resolve(ms);
      else reject(new Error('Cannot read this video. Try a browser-compatible MP4 or WebM.'));
    }
    probe.preload='metadata';
    probe.onloadedmetadata=()=>finish(Math.round(probe.duration*1000));
    probe.onerror=()=>finish();
    probe.src=src;
  });
}
let version=0;
function attach(url,file,turn) {
  if(localURL && localURL!==url) URL.revokeObjectURL(localURL);
  localURL=url;
  media.src=url;
  previewReady=true;
  $('waiting').hidden=true;
  $('start').hidden=false;
  actions();
  seek(position);
  wave.load(file).then(ok=>{
    if(turn===version) $('waveTitle').textContent=ok?'Waveform':'Timeline';
  });
}
async function loadPreview(film,turn) {
  const controller=new AbortController();
  pending=controller;
  const limit=setTimeout(()=>controller.abort(),90000);
  let url;
  try {
    const response=await fetch(film.media,{signal:controller.signal});
    if(!response.ok) throw new Error('Video unavailable');
    const file=await response.blob();
    if(turn!==version) return;
    url=URL.createObjectURL(file);
    const length=await metadata(url);
    if (Math.abs(length-film.duration)>100) throw new Error('Unexpected duration');
    if(turn===version) {attach(url,file,turn);url=null;}
  } catch {
    if(turn===version) $('waiting').textContent='Preview unavailable. You can still edit and export the text.';
  } finally {
    if(url) URL.revokeObjectURL(url);
    clearTimeout(limit);
  }
}
async function openProject(key,videoFile,captionFile) {
  if (loading) return;
  if (duration && (cues!==saved || draft) && !confirm('Replace your current edits? Export first to keep a copy.')) {
    sample.value=selection;return;
  }
  media.pause();
  loading=true;
  error();
  actions();
  let pendingURL;
  try {
    const film=films[key];
    if (captionFile?.size>2*1024*1024) throw new Error('Choose a caption file under 2 MB.');
    if(videoFile) pendingURL=URL.createObjectURL(videoFile);
    const nextDuration=film?film.duration:videoFile?await metadata(pendingURL):duration;
    if(!nextDuration) throw new Error('Choose a video first.');
    const next=film?parseCaptions(film.track):captionFile?parseCaptions(await captionFile.text()):
      [{start:0,end:Math.min(2000,nextDuration),text:'New caption'}];
    validate(next,nextDuration);
    if(next.length>5000) throw new Error('Choose a shorter track with at most 5,000 captions.');
    if(film||videoFile){
      ++version;
      pending?.abort();
      previewReady=false;
      media.removeAttribute('src');
      media.load();
      media.poster=film?.poster||'';
      if(!film) media.removeAttribute('poster');
      name=key||videoFile.name.replace(/\.[^.]+$/,'');
      $('waveTitle').textContent='Timeline';
      wave.load(null);
      $('waiting').hidden=false;
      $('waiting').textContent='Opening preview…';
    }
    if(!key && !sample.querySelector('option[value=""]'))sample.add(new Option('Local track',''));
    selection=key||'';
    sample.value=selection;
    const localOption=sample.querySelector('option[value=""]');
    if (localOption) localOption.disabled=true;
    looping=false;
    $('loop').setAttribute('aria-pressed','false');
    cues=saved=next;
    duration=nextDuration;
    $('scrub').max=duration;
    $('length').textContent=clock(duration).split('.')[0];
    index=0;
    undo=[];redo=[];
    loading=false;
    sync();
    status('Select a line, then drag its edges or edit the times.');
    if(film) loadPreview(film,version);
    if(videoFile) {attach(pendingURL,videoFile,version);pendingURL=null;}
  } catch(e) {
    if(pendingURL) URL.revokeObjectURL(pendingURL);
    sample.value=selection;
    status(duration?'Previous project retained.':'Open a local video or choose another example.');
    error(e.message);
  } finally {loading=false;actions();}
}
$('open').onclick=()=>$('files').click();
$('files').onchange=()=>{
  const files=Array.from($('files').files);
  $('files').value='';
  const subs=files.filter(f=>/\.(srt|vtt)$/i.test(f.name));
  const videos=files.filter(f=>f.type.startsWith('video/')||/\.(mp4|webm|mov|m4v)$/i.test(f.name));
  if(files.length && (subs.length>1||videos.length>1||files.length!==subs.length+videos.length)) {
    error('Choose one video and at most one VTT or SRT track.');return;
  }
  if(files.length) openProject(null,videos[0],subs[0]);
};
sample.onchange=()=>openProject(sample.value);
window.addEventListener('keydown',e=>{
  if($('instructions').open || loading || !duration) return;
  if (e.ctrlKey||e.metaKey) {
    const key=e.key.toLowerCase();
    if(key==='s'){e.preventDefault();$('export').click();}
    if(key==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click();}
  } else if (e.code==='Space' && !e.target.closest('button,input,textarea,select')) {
    e.preventDefault();toggle();
  }
});
window.addEventListener('beforeunload',e=>{
  if (duration && (draft || cues!==saved)) {e.preventDefault();e.returnValue=true;}
});
const initial=new URLSearchParams(location.search).get('film');
openProject(Object.hasOwn(films,initial)?initial:'tallam');
