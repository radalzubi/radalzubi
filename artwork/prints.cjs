// An engraving for each film. Draw the hatching in model coordinates so small and
// full-size plates share the same geometry. Only the flattened WebP goes to clients.
const sharp=require('sharp');
const ink='#121712';
const {PI,sin,cos,pow,sqrt}=Math;
let seed=2027;
const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
const points=(n,map)=> Array.from({length:n+1},(_,i)=>map(i/n,i));
const p=coords=>coords.map(pair=>pair.map(x=>x.toFixed(2)).join(',')).join(' ');
const line=(coords,w=1,c=ink)=>'<polyline fill="none" points="'+p(coords)+'" stroke="'+c+'" stroke-width="'+w+'"/>';
const path=(d,fill=ink,w=0,color=ink)=>'<path d="'+d+'" fill="'+fill+'" stroke-width="'+w+'" stroke="'+color+'"/>';
const dot=(x,y,r,c=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const group=(transform,content)=>'<g transform="'+transform+'">'+content+'</g>';
function leaf(x,y,angle,length,width,bend) {
 const rib=t=>bend*sin(PI*t)+16*t*t;
 const breadth=t=>width*pow(Math.max(0,sin(PI*pow(t,.84))),.94)*(1+.17*cos(t*6));
 const coord=(t,s)=>[length*t,rib(t)+s*breadth(t)];
 let result='';
 for(const s of [-1,1]){
   const perimeter=points(200,t=>coord(t,s*(.99+.023*sin(t*149))));
   result+=path('M'+p(perimeter)+' L'+p(points(80,t=>coord(1-t,0)))+'Z','white',1.9);
   for(let i=1;i<94;i++){
     let start=i/96, end=start+(1-start)*(.21+.13*start);
     const top=i%7===0?.94:.985;
     const hatch=points(20,t=>coord(start+(end-start)*t**1.38,s*(.026+top*t)));
     result+=line(hatch,i%7===0?.55:Math.max(.5,(s===1?.8:.44)*length/88*(1-start*.42)));
   }
   for(let j=1;j<14;j++)result+=line(points(80,t=>coord(t,s*(1-j*.018))),.8);
 }
 result+=line(points(100,t=>coord(t,0)),2);
 return group('translate('+x+' '+y+') rotate('+angle+')',result);
}
function botanical(){
 let out='';
 // Draw the stems behind the elliptical leaves.
 for(const [x,y,a,b,c,d] of [[470,977,515,535,395,75],[480,809,490,685,732,487],[481,681,426,534,255,410],[460,469,400,297,258,253],[448,403,499,299,599,193],[476,913,367,690,166,676],
 [469,581,476,567,473,551],[474,906,475,894,490,889],[411,155,396,87,395,50],
 [481,797,415,717,342,749],[478,787,442,763,403,801],[554,607,589,598,633,563],
 [536,271,552,250,550,263],[411,552,327,461,282,437],[476,758,494,739,495,720],
 [461,405,445,380,437,355],[453,421,451,379,440,364],[454,466,445,424,450,394],
 [481,706,453,588,393,521],[462,462,475,364,508,300],[462,464,394,300,306,280]]){
   const stem=points(120,t=>[x*(1-t)**2+2*a*t*(1-t)+c*t*t,y*(1-t)**2+2*b*t*(1-t)+d*t*t]);
   out+=line(stem,9)+line(stem,2,'white')
 }
 for(const spec of [[413,175,-109,286,66,-42],[312,279,-153,305,80,46],[437,355,-149,193,47,-18],[502,300,-34,382,96,-33],[550,263,-78,238,55,22],[282,437,-149,272,70,-15],[394,522,-165,296,77,60],[473,551,-31,323,80,-38],[564,614,-2,361,85,-28],[649,545,-29,273,75,27],[495,720,21,374,81,-29],[344,750,174,320,82,34],[405,800,139,255,46,-24],[473,889,17,323,57,-64]]){
   out+=leaf(...spec)
 }
 return out
}
function stacks(mode) {
 let out='';
 const box=(x,y,n,h)=>{
  const a= n*.56;
  let r=path('M'+p([[x-n,y],[x,y-a],[x+n,y],[x+n,y+h],[x,y+h+a],[x-n,y+h]])+'Z','white',3);
  for(let j=0;j<n;j+=4)r+=line([[x-j,y+a-j*.56],[x-j,y+a-j*.56+h]],2);
  for(let j=0;j<h;j+=4)r+=line([[x,y+a+j],[x+n,y+j]],3.6);
  for(let j=0;j<n;j+=5)r+=line([[x-n+j,y-.56*j],[x+j,y+a-.56*j]],1);
  return r;
 };
 if(mode===0){
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   let h=70+58*(1+(i*j+2*i+j)%7);
   out+=box(457+(i-j)*90,433+(i+j)*50-h,87,h)
  }
 }else if(mode===1){
  for(let k=0;k<24;k++)out+=group('rotate('+k*1.75+' 460 '+(910-k*33)+')',box(460,910-k*33,302,12))
 }else{
  for(const [x,y] of [[430,272],[241,417],[620,490],[442,635]])out+=box(x,y,175,180)
 }
 return out
}
function spans(){
 let r='';
 for(let j=0;j<2;j++){
  const h=j?274:0;
  for(const x of [-65,563,1191]){
   const bridge=t=>[x+628*t,95+h+125*t+240*4*t*(1-t)];
   r+=line(points(130,bridge),9);
   for(let i=0;i<32;i++){
    const [a,b]=bridge(i/32);
    r+=line([[a,b],[a,500+h+(a+65)*.2]],2.5)
   }
   r+=path('M'+p([[x-19,64+h],[x+21,72+h],[x+42,945+h],[x-49,935+h]])+'Z');
  }
  r+=line([[-5,515+h],[920,700+h]],32)+line([[-5,535+h],[920,720+h]],3);
 }
 return group('rotate(-12 450 450)',r)
}
function terrain(kind) {
 let r='';
 for(let k=0;k<105;k++){
   const curve=points(320,t=>{
     const x=t*1100-100,y=k*9;
     if(kind==='workspace')return [x,80+.87*y-(65+160*sin(y/254))*sin(t*17+y*.004)*sin(t*PI)];
     if(kind==='hindsight')return [x,120+.65*y-260*cos(t*7+y*.002)-65*sin(t*16-y*.001)];
     return [x+199*sin(t*6+y*.004),-30+y+170*sin(t*7+y*.003)]
   });
   r+=line(curve,kind==='wasel'?k%11===0?17:1.5:2.5)
 }
 return group('rotate(-19 450 450)',r)
}
function harvest(){
 let r='';
 for (const [x,y,s] of [[318,306,279],[668,509,244],[280,799,246]]){
  let f=dot(0,0,s);
  for(let i=-95;i<=95;i+=2){
   const a=i/100;
   f+=line(points(100,t=>[s*a*sin(t*PI),s*cos(t*PI)+Math.sin(t*PI)*s*.11*(1-a*a)]),2,'white')
  }
  f+=path('M-13 -210 Q-36 -277 24 -352 L42 -345 Q0 -267 16 -217 L123 -182 L28 -188 L82 -128 L-5 -176 L-123 -124 L-54 -197 L-146 -205Z',ink,3,'white');
  r+=group('translate('+x+' '+y+') rotate('+(rnd()-.5)*90+')',f);
 }
 return r
}
const art={tallam:botanical(),zaad:stacks(0),imprint:stacks(2),trial:stacks(1),agri:harvest(),metropolis:spans()};
for(const key of ['wasel','hindsight','workspace'])art[key]=terrain(key);
(async()=>{
for(const [id,body] of Object.entries(art)) {
 const src=Buffer.from('<svg width="1620" height="1620" viewBox="0 0 900 900" xmlns="http://www.w3.org/2000/svg"><rect width="900" height="900" fill="white"/>'+body+'</svg>');
 const plate=sharp(src).greyscale();
 await plate.clone().resize(1120).webp({quality:87}).toFile('docs/prints/'+id+'.webp');
 await plate.clone().resize(122).webp({quality:81}).toFile('docs/prints/'+id+'-small.webp');
}
})()
