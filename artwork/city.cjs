// Original axonometric street model. The diagram explains ranking, not road lengths.
// Rebuild with Node 22+ and sharp 0.35.5. No 3D library or CDN is needed at runtime.
'use strict';
const sharp = require('sharp');
let state = 31373;
function random() { state = (1664525 * state + 1013904223) >>> 0; return state / 4294967296; }
const pick = values => values[Math.floor(random()*values.length)];
const iso = (x,y,z=0) => [448+(x-y)*59, 122+(x+y)*30-z].map(x=>+x.toFixed(2));
function model() {
  let svg = '<svg width="1792" height="1160" viewBox="0 0 896 580" xmlns="http://www.w3.org/2000/svg">';
  const add = text => { svg+=text; };
  function poly(points,fill,edge='none',thickness=0.5) {
    add('<polygon points="'+points.map(p=>iso(...p)).join(' ')+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="'+thickness+'" stroke-linejoin="round"/>');
  }
  function line(a,b,c,width) {
    add('<path d="M'+iso(...a)+' L'+iso(...b)+'" stroke="'+c+'" stroke-width="'+width+'"/>');
  }
  function tile(x,y,w,d,z,fill,edge='none',t=.5) {
    poly([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],fill,edge,t);
  }
  function block(x,y,w,d,z,h,colors,edge='none',s=.5) {
    const a=x+w,b=y+d,u=z+h;
    poly([[a,y,z],[a,b,z],[a,b,u],[a,y,u]],colors[1],edge,s);
    poly([[x,b,z],[a,b,z],[a,b,u],[x,b,u]],colors[2],edge,s);
    tile(x,y,w,d,u,colors[0],edge,s);
  }
  const limestone=['#fffdf5','#8595a1','#dbdeda'],silver=['#fafbfc','#8294a9','#c4d1dc'];
  const dark=['#95abbb','#253f55','#567284'],glass=['#bdcfd6','#31536c','#6d929f'];
  const roof=['#fdfdfb','#95a6ac','#c8d2d5'];
  function tree(x,y,r) {
    const [a,b]=iso(x,y,1);
    add('<ellipse cx="'+(a+3)+'" cy="'+b+'" rx="'+(r*1.28)+'" ry="'+r*.52+'" fill="#546575" opacity=".22"/>');
    line([x,y,0],[x,y,r*2],'#404f47',1.35);
    const color=pick([['#72928a','#45696a'],['#91a89a','#5f8278'],['#819a8a','#4f7066']]);
    add('<ellipse cx="'+a+'" cy="'+(b-r*1.72)+'" rx="'+r+'" ry="'+r*1.34+'" fill="'+color[1]+'"/><ellipse cx="'+(a-r*.23)+'" cy="'+(b-r*2.09)+'" rx="'+r*.76+'" ry="'+r+'" fill="'+color[0]+'"/>');
  }
  function tower(x,y,w,d,h,colors,kind) {
    block(x,y,w,d,1,h,colors,'#556573',.45);
    const a=x+w,b=y+d;
    const floors=Math.floor(h/6.25);
    const lit=colors===dark||colors===glass;
    for (let i=0;i<floors;i++) {
      const z=h-i*6.25-1.8;
      if (kind===0 || lit) {
        line([x+.018,b,z],[a-.018,b,z],lit?'#29465a':'#96a6b4',2.5);
        line([a,y+.018,z],[a,b-.018,z],lit?'#1c394d':'#566e83',2.5);
        if (lit&&random()>.44) line([x+w*.34,b,z],[x+w*.47,b,z],'#fec384',1.5);
      } else {
        for(let k=.045;k<w-.02;k+=.076)line([x+k,b,z],[x+k,b,z-2.9],'#7791a4',2.7);
        for(let k=.045;k<d-.02;k+=.076)line([a,y+k,z],[a,y+k,z-2.9],'#486478',2.7);
      }
    }
    if (lit||kind===0) {
      for(let k=.04;k<w-.025;k+=.074)line([x+k,b,2],[x+k,b,h],colors[2],1);
      for(let k=.04;k<d-.025;k+=.074)line([a,y+k,2],[a,y+k,h],colors[1],1);
    }
    tile(x+.024,y+.024,w-.048,d-.048,h+1,lit?'#8299a8':'#e2e6e5','#ffffff',1);
    if (w>.19&&d>.19) {
      block(x+.04,y+.06,w*.32,d*.3,h+1,3.5,roof);
      if(random()<.75)block(x+w*.56,y+d*.53,w*.23,d*.23,h+1,2.2,silver);
    }
    if(h>80) {
      block(x+w*.3,y+d*.3,w*.41,d*.41,h+1,7,colors);
      line([x+w/2,y+d/2,h+7],[x+w/2,y+d/2,h+21],'#2c4354',.85);
    }
  }
  // A stepped cut edge, sidewalks and a two-lane street grid.
  for(let l=8;l>0;l--)tile(0,0,7,7,-19-l*1.3,'#10293505');
  block(-.06,-.06,7.12,7.12,-16,14,['#e0e5e5','#93a3af','#c1cacc'],'#768790');
  block(-.06,-.06,7.12,7.12,-2,2,['#aab7c0','#677e91','#a2aeb5']);
  for (let k=0;k<=7;k++)for(let l=0;l<7;l++) {
    for(let t=.13;t<.9;t+=.1) {
      line([k,l+t],[k,l+t+.052],'#f9faf8',.8);
      line([l+t,k],[l+t+.052,k],'#f9faf8',.8);
    }
    for (let m=-2;m<=2;m++){
      line([k+m*.017,l+.08],[k+m*.017,l+.118],'#e8e9e6',.7);
      line([l+.08,k+m*.017],[l+.118,k+m*.017],'#e8e9e6',.7);
    }
  }
  for(let x=0;x<7;x++)for(let y=0;y<7;y++){
    tile(x+.074,y+.074,.852,.852,0,'#f3f3ed','#e3e9ea',1);
    tile(x+.123,y+.123,.754,.754,0,'#dadfdf');
  }
  // Draw broad cast shadows before the building faces, then sort by depth.
  const objects=[];
  const lot=(x,y,w,d,h,color,kind)=>{
    const off=h/210;
    poly([[x,y],[x+w,y],[x+w+off,y-off*.56],[x+w+off,y+d-off*.56],[x+w,y+d],[x,y+d]],'#243c5233');
    objects.push([x+y+(w+d)/2,()=>tower(x,y,w,d,h,color,kind)]);
  };
  for(let xy=0;xy<13;xy++)for(let i=0;i<7;i++){
    const j=xy-i;
    if(j<0||j>6)continue;
    const x=i+.15,y=j+.15,tag=i+','+j;
    const green=(u,v,s)=>objects.push([u+v,()=>tree(u,v,s)]);
    if(['0,3','4,2','3,4','5,5','2,0','3,6'].includes(tag)){
      tile(x-.04,y-.04,.78,.78,1,'#b2c9bc');
      line([x,y+.38,1],[x+.7,y+.38,1],'#f1f0e5',4);
      line([x+.35,y,1],[x+.35,y+.7,1],'#f1f0e5',4);
      for(let k=0;k<15;k++)green(x+random()*.7,y+random()*.7,3+random()*3.5);
      continue;
    }
    const landmarks={'1,1':111,'2,1':156,'3,1':99,'1,2':77,'4,0':106,'0,2':63,'6,4':90,'5,4':67,'1,6':72};
    const h=landmarks[tag];
    if(h) {
      lot(x,y,.38,.42,h,pick([dark,glass]),0);
      lot(x+.43,y,.26,.65,h*.42,limestone,1);
      lot(x,y+.47,.38,.22,13,silver,1);
    } else {
      const size=xy<5 ? 57:xy>=10 ? 27:36;
      const two=random()<.32;
      for(let q=0;q<2;q++)for(let r=0;r<(two?1:2);r++){
        lot(x+q*.38,y+r*.38,.29+random()*.045,two?.67:.29+random()*.043,8+Math.floor(random()*size),
          pick([limestone,silver,limestone,limestone,silver,glass]),random()<.7?1:0);
      }
    }
    for(let k=0;k<3;k++)green(i+.18+k*.29,j+.906,2.6+random()*2.2);
    for(let k=0;k<3;k++)if(random()>.35)green(i+.89,j+.2+k*.28,3+random()*1.6);
  }
  objects.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
  return svg+'</svg>';
}
if(require.main===module)sharp(Buffer.from(model())).webp({quality:93}).toFile('docs/atlas/blocks.webp');
module.exports = {model,iso};
