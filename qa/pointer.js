// A filmed pointer lives in an isolated shadow tree. Underlying controls receive real events.
(() => {
  const attach = () => {
    const pointer = document.createElement('div');
    pointer.style.cssText = 'display:block;position:fixed;top:0;left:0;width:0;height:0;pointer-events:none;z-index:2147483647';
    const root = pointer.attachShadow({mode:'closed'});
    root.innerHTML = `<style>
      #cursor{position:absolute;transform:translate(-90px,-90px);will-change:transform;pointer-events:none}
      #glow{position:absolute;left:-20px;top:-20px;width:40px;height:40px;background:rgba(255,118,53,.14);box-shadow:0 0 0 1px rgba(240,92,33,.38);border-radius:50%}
      svg{position:absolute;left:-4px;top:-3px;filter:drop-shadow(0 1px 1.5px #08152ba6)}
    </style><div id="cursor"><div id="glow"></div>
    <svg width="27" height="32" viewBox="0 0 27 32"><path d="M4 3L4 25L10 19L15 29L20 26L15 17L24 17Z" stroke="#fff" stroke-linejoin="round" stroke-width="2" fill="#112139"/></svg></div>`;
    document.documentElement.appendChild(pointer);
    const ring = root.querySelector('#glow'), arrow = root.querySelector('svg'), node=root.querySelector('#cursor');
    window.addEventListener('mousemove', e=>{node.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)'},{capture:true});
    window.addEventListener('mousedown', ()=>{
      ring.animate([{transform:'scale(.54)',opacity:1,background:'#ff652e88'}, {transform:'scale(1.65)',opacity:0},{transform:'scale(1)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:520});
      arrow.animate([{transform:'scale(1)'},{transform:'scale(.78)'},{transform:'scale(1)'}],{duration:225});
    },true);
  };
  document.addEventListener('DOMContentLoaded', attach, {once:true});
})();
