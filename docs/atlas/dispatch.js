'use strict';
// Wasel-MVP d6faa2b, backend/src/dispatch/scoring.ts. The display rounds only after ranking.
// Test this adapter with the same fixture as the worked table on /wasel/.
const sample = [
  {id:'silver', tier:0.4, radius:7, km:1.4},
  {id:'gold', tier:0.7, radius:10, km:3}
];
function score(driver) {
  const proximity = Math.max(0,1-driver.km/driver.radius);
  return .35*proximity + .25*driver.tier + .15*.8 + .10*(15/30) + .15*((4.6-1)/4);
}
function rank(mode, drivers=sample) {
  if(!['score','near'].includes(mode)) throw new RangeError('Unknown rule');
  const qualified = drivers.filter(d => Number.isFinite(d.km) && d.km>=0 && d.km<=d.radius);
  return qualified.map(d=>({...d,score:score(d)})).sort((a,b)=>
    (mode==='score' ? b.score-a.score : 0) || a.km-b.km || a.id.localeCompare(b.id));
}
function initDispatch() {
  const byId = id=>document.getElementById(id);
  function switcher(field, update) {
    const buttons=Array.from(document.querySelectorAll('[data-'+field+']'));
    function select(button) {
      buttons.forEach(b => b.setAttribute('aria-pressed',String(b===button)));
      update(button.dataset[field]);
    }
    buttons.forEach(b => b.addEventListener('click',()=>select(b)));
    select(buttons[0]);
    buttons[0].parentNode.hidden=false;
  }
  switcher('mode', mode=>{
    const [a,b]=rank(mode);
    byId('dispatch').dataset.rule=mode;
    const name=a.id[0].toUpperCase()+a.id.slice(1);
    byId('decision').textContent=name+' gets the first offer. '+(mode==='score' ?
      'Membership outweighs distance, '+a.score.toFixed(3)+' to '+b.score.toFixed(3)+'.' :
      'At '+a.km+' km, this driver is '+(b.km-a.km).toFixed(1)+' km closer to pickup.');
  });
  const turn=tutor.traces.find(r=>r.id==='too-early').turns;
  byId('answer').textContent=turn[0].reply.text;
  switcher('course', key=>{
    const result=tutor.replay(turn,tutor.policies[key])[0];
    const ruling=byId('ruling');
    ruling.dataset.allowed=String(result.errors.length===0);
    ruling.textContent=result.errors.includes('release') ?
      'Too early. Practice requires two different wrong answers.' :
      result.errors.length ? 'Check failed. '+result.errors.join(', ') :
      'Allowed. Review permits a worked solution right away.';
  });
}
if(typeof module!=='undefined')module.exports={score,rank,sample};
else initDispatch();
