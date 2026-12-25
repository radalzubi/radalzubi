// The conveyor is a projection of the parts in scripts/build-sorter.mjs.
// Move each parcel parallel to the belt. The scanner stays fixed in space.
(() => {
  const graphic = document.querySelector('#conveyor');
  const button = document.querySelector('#beltControl');
  if (!graphic || !button) return;
  const start = () => {
    const doc = document;
    if (!doc || !doc.getElementById('scan') || button.dataset.ready) return;
    button.dataset.ready = 'yes';
    const cartons = Array.from({length:6}, (_,i)=>doc.getElementById('carton-'+i));
    const laser = doc.getElementById('scan');
    button.hidden = false;
    let offset = 0, active = false, visible = true, previous = null, frame;
    function paint(ts) {
      const delta = previous === null ? 0 : Math.min(ts - previous, 64);
      offset = (offset + delta * 0.072) % 1200;
      previous = ts;
      let scanning = false;
      cartons.forEach((g, i) => {
        const origin = -265+200*i;
        const x = ((origin+offset+400)%1200)-400;
        const progress = x - origin;
        const opacity = Math.max(0, Math.min(1,(x+327)/57,(242-x)/46));
        g.setAttribute('opacity',opacity.toFixed(3));
        if (opacity === 0) return;
        g.setAttribute('transform','translate('+(progress*.86).toFixed(2)+' '+(progress*.456).toFixed(2)+')');
        if(x<=14 && x+106>=14) {
          scanning = true;
          laser.setAttribute('transform', i%3===1?'translate(0 0)':'translate(0 8.46)');
        }
      });
      laser.setAttribute('opacity',scanning?'1':'0');
      frame = requestAnimationFrame(paint);
    }
    function sync() {
      cancelAnimationFrame(frame);
      previous = null;
      if (active && visible && !document.hidden) frame=requestAnimationFrame(paint);
    }
    button.addEventListener('click',()=>{
      active=!active;
      button.querySelector('span').textContent = active ? 'Pause conveyor' : 'Run conveyor';
      button.setAttribute('aria-pressed',String(active));
      sync();
    });
    document.addEventListener('visibilitychange', sync);
    if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(graphic);
  };
  start();
})();
