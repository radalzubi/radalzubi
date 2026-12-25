const el=id=>document.getElementById(id);
const money=v=>"$"+v.toFixed(2);
const pct=v=>+(100*v).toFixed(3)+"%";
const params={...planner.defaults};
const fields=[
  ["demand","Demand center",24,180,1],
  ["late","Late shipment",0,1,.05],
  ["confirmation","Posted if on time",0,1,.05],
  ["risk","Weight on worst 10%",0,1,.05],
  ["regular","Regular",.5,8,.25],
  ["rush","Rush",.5,12,.25],
  ["shortage","Shortage",.5,25,.5],
  ["surplus","Surplus",.1,6,.1]
];
for (const [key,name,min,max,step] of fields) {
  const group=min>0&&key!=="demand"?"costs":"params";
  el(group).insertAdjacentHTML("beforeend",`<label>${name}<output id="${key}Out" for="${key}"></output>
    <input id="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${params[key]}"></label>`);
  el(key).oninput=()=>{params[key]=Number(el(key).value); update();};
}
let solution, inspected=-1;
function update(){
  for (const [key] of fields) {
    el(key).value=params[key];
    el(key+"Out").textContent=key==="demand"?params[key]:el("params").contains(el(key))?pct(params[key]):money(params[key]);
  }
  solution=planner.plan(params);
  if(!el("signalAudit").hidden) renderSignal(true);
  inspected=-1;
  render();
}

function draw(curve,best,actual){
  const high=Math.max(...curve.map(c=>c.score)), low=best.score;
  const x=q=>64+q*32, y=v=>190-(v-low)/Math.max(high-low,1)*160;
  const line=curve.map(c=>x(c.q)+","+y(c.score)).join(" ");
  const ticks=[0,.25,.5,.75,1].map(f=>{
    const val=low+(high-low)*f;
    return `<path d="M64 ${y(val)}h512" stroke="#34455c" stroke-dasharray="3 5"/><text x="0" y="${y(val)+5}">$${Math.round(val)}</text>`;
  }).join("");
  el("plot").innerHTML=`<svg viewBox="0 0 608 240" role="img" aria-label="Cost scores by regular order. Best ${money(low)} at ${best.q} cases. Use your order slider for all scores.">
  <defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#00685f" stop-opacity=".25"/><stop offset="1" stop-color="#00685f" stop-opacity="0"/></linearGradient></defs>
  ${ticks}
  <polygon points="64,210 ${line} 576,210" fill="url(#fade)"/>
  <polyline points="${line}" fill="none" stroke="#00685f" stroke-width="3"/>
  ${curve.map(c=>`<circle cx="${x(c.q)}" cy="${y(c.score)}" r="${c===best?8:3}" fill="#00685f"><title>${c.q} cases · ${money(c.score)}</title></circle>
    ${c.q%2===0?`<text x="${x(c.q)}" y="232" text-anchor="middle">${c.q}</text>`:""}`).join("")}
  <path d="M${x(actual.q)} ${y(actual.score)}V210" stroke="#92441c" stroke-dasharray="4 4"/>
  <path d="M${x(actual.q)} ${y(actual.score)-13}l13 13 -13 13 -13 -13Z" fill="none" stroke="#92441c" stroke-width="4"/>
  </svg>`;
}
function render(){
  el("url").hidden=true;
  el("status").textContent="";
  for(const b of document.querySelectorAll("[data-cases]")) b.setAttribute("aria-pressed",String(el("cases").value===b.dataset.cases));
  for(const b of document.querySelectorAll("[data-risk]")) b.setAttribute("aria-pressed",String(params.risk===Number(b.dataset.risk)));
  const {curve,best,baseline}=solution;
  const current=curve[Number(el("cases").value)], rows=current.outcomes;
  el("amount").textContent=current.q+" cases";
  el("opt").textContent=best.q+" cases";
  el("score").textContent=money(current.score);
  draw(curve,best,current);
  el("comparison").innerHTML=[[best,"Optimal"],[current,"Yours"],[baseline,"To mean"]].map(([p,label])=>
    `<tr><th>${label}</th><td>${p.q}</td><td>${money(p.mean)}</td><td>${money(p.tail)}</td><td>${money(p.score)}</td></tr>`).join("");
  const change=(a,b)=>Math.abs(a-b)<.005?"unchanged":money(Math.abs(a-b))+(a>b?" higher":" lower");
  el("trade").textContent="Compared with your order, the optimum’s mean cost is "+change(best.mean,current.mean)+
    " and its worst-tenth average is "+change(best.tail,current.tail)+".";
  el("weights").textContent="Score = "+pct(1-params.risk)+" × mean + "+pct(params.risk)+" × worst-tenth average. Both include optimized rush orders.";
  const pending=params.late+(1-params.late)*(1-params.confirmation);
  el("conditional").textContent=pending?"Given a pending receipt, the chance of a late shipment is "+pct(params.late/pending)+". Row chances below are unconditional.":"All receipts are posted on time. Pending has zero probability.";
  el("settled").hidden=!revealed;
  el("signals").hidden=revealed;
  el("reveal").setAttribute("aria-expanded",String(revealed));
  el("reveal").textContent=revealed?"Hide arrivals & costs":"Reveal arrivals & costs";
  if(!revealed){
    const signals=new Map();
    for(const o of rows){
      const key=o.demand+o.signal;
      if(!signals.has(key)) signals.set(key,{...o,prob:0});
      signals.get(key).prob+=o.prob;
    }
    el("signals").innerHTML='<table><thead><tr><th>Demand</th><th>Receipt</th><th>Rush cases</th><th>Chance</th></tr></thead><tbody>'+
      [...signals.values()].map(o=>`<tr><th>${o.demand}</th><td>${o.signal}</td><td>${o.r}</td><td>${pct(o.prob)}</td></tr>`).join("")+"</tbody></table>";
    el("ledger").replaceChildren();
    el("bill").textContent="";
    return;
  }
  el("ledger").innerHTML=rows.map((o,i)=>`<tr><th>${o.demand}</th><td>${o.signal}</td><td>${o.r}</td><td>${o.inbound}</td><td>${pct(o.prob)}</td><td>${o.net<0?(-o.net)+" short":o.net+" left"}</td><td>${money(o.total)}</td><td><button aria-label="Inspect outcome ${i+1}" data-row="${i}">Bill</button></td></tr>`).join("");
  document.querySelectorAll("[data-row]").forEach(btn=>btn.onclick=()=>inspect(Number(btn.dataset.row),rows));
  inspect(inspected<0?rows.length-1:inspected,rows);
}
function inspect(i,rows){
  clearShare();
  inspected=i;
  document.querySelectorAll("[data-row]").forEach((btn,index)=>{
    btn.setAttribute("aria-pressed",String(i===index));
    btn.closest("tr").classList.toggle("selected",i===index);
  });
  const o=rows[i];
  el("bill").textContent="Outcome "+(i+1)+" · "+o.demand+" demanded, "+o.inbound+" inbound. "+
    o.costs.map((c,j)=>["Regular","rush","shortage","surplus"][j]+" "+money(c)).join(" + ")+" = "+money(o.total)+".";
}
el("optimal").onclick=()=>{el("cases").value=solution.best.q;render();};
el("mean").onclick=()=>{el("cases").value=solution.baseline.q;render();};
el("cases").oninput=render;
el("reset").onclick=()=>{revealed=false;Object.assign(params,planner.defaults);el("cases").value=5;update();};
el("nextCase").onclick=()=>{
  el("moreZaad").open=true;
  revealed=false;
  Object.assign(params,planner.defaults,{confirmation:1});
  el("cases").value=7;
  el("settings").open=true;
  update();
  el("planning").focus();
  el("planning").scrollIntoView();
};
if (matchMedia("(max-width:820px)").matches) el("settings").open=false;

let revealed=false;
el("reveal").onclick=()=>{revealed=!revealed; render();};
for(const button of document.querySelectorAll("[data-cases]")) button.onclick=()=>{
  el("cases").value=button.dataset.cases;
  render();
};
for(const button of document.querySelectorAll("[data-risk]")) button.onclick=()=>{
  params.risk=Number(button.dataset.risk);
  update();
};
// The two-door exercise always uses the pinned public fixture. Neither the editable
// optimization nor its revealed outcomes can influence this single rush action.
let rush=null, locked=false, alternative=1, sharedCash=false;
function clearShare(){
  el("url").hidden=true;
  el("status").textContent="";
}
function warehouse(){
  // Only add the cargo behind the shutters after the decision is locked.
  const doors=[0,1].map(i=>{
    const cargo=locked && i===0 ?
      '<use href="#pallet" x="55" y="227"/><use href="#box" x="61" y="163"/><use href="#box" x="135" y="163"/><use href="#box" x="61" y="96"/><use href="#box" x="135" y="96"/>' : "";
    return `<g transform="translate(${40+340*i},0)">
      <rect x="-15" y="38" width="296" height="226" fill="#293e53"/>
      <rect x="-7" y="48" width="280" height="213" fill="#0b1724"/>
      <path d="M0 54h266v198H0Z" fill="url(#interior)"/>
      <path d="M0 54l45 44v106L0 252ZM266 54l-45 44v106l45 48Z" fill="#102236"/>
      <path d="M0 252l45-48h176l45 48Z" fill="#223249"/>
      ${cargo}
      <g clip-path="url(#frame)">
        <g class="shutter ${locked?"up":""}">
          <rect x="0" y="54" width="266" height="198" fill="url(#metal)"/>
          <path d="M12 54h36v198H12ZM218 54h36v198h-36Z" fill="#08131f" opacity=".15"/>
          <path d="M0 246h266" stroke="#0b1a2c" stroke-width="12"/>
          <text x="133" y="184" fill="#b4c8d8" font-size="91" font-weight="800" text-anchor="middle">0${i+1}</text>
        </g>
      </g>
      <rect x="-16" y="34" width="298" height="22" fill="#152539"/>
      <rect x="62" y="29" width="142" height="6" rx="3" fill="#e6faff"/>
      <rect x="-17" y="204" width="14" height="51" fill="url(#hazard)"/>
      <rect x="269" y="204" width="14" height="51" fill="url(#hazard)"/>
      <rect x="112" y="43" width="42" height="8" rx="3" fill="${!locked?"#ffbf59":i?"#f98f74":"#00685f"}"/>
      <path d="M5 260l-32 95M261 260l32 95" stroke="#69839b" stroke-width="3"/>
      <path d="M8 268h250" stroke="#edc265" stroke-width="5" stroke-dasharray="22 8"/>
      <path d="M115 292l18-8 18 8M115 301l18-8 18 8" stroke="#597289" stroke-width="4" fill="none"/>
      <text x="133" y="338" font-size="22" letter-spacing="4" text-anchor="middle" fill="#bdcde1">BAY 0${i+1}</text>
    </g>`;
  }).join("");
  el("bayVisual").innerHTML=`<svg viewBox="0 0 686 365" focusable="false">
    <defs>
      <pattern id="metal" width="266" height="18" patternUnits="userSpaceOnUse">
        <rect width="266" height="18" fill="#394f65"/><rect width="266" height="2" fill="#556e85"/>
        <rect width="266" y="15" height="3" fill="#23374c"/>
      </pattern>
      <pattern id="hazard" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <rect width="20" height="20" fill="#152539"/><rect width="10" height="20" fill="#f5be50"/>
      </pattern>
      <linearGradient id="interior" x2="0" y2="1"><stop stop-color="#050e1a"/><stop offset="1" stop-color="#182e45"/></linearGradient>
      <linearGradient id="floorTone" x2="0" y2="1"><stop stop-color="#30465d"/><stop offset="1" stop-color="#152438"/></linearGradient>
      <clipPath id="frame"><rect x="0" y="54" width="266" height="198"/></clipPath>
      <g id="box">
        <rect width="69" height="62" fill="#d39348"/><rect y="1" width="69" height="4" fill="#f3bf77"/>
        <rect x="28" width="13" height="26" fill="#f8ca87"/>
        <rect x="6" y="35" width="27" height="18" fill="#fff1d4"/>
        <path d="M10 40h18M10 44h11M10 48h14" stroke="#795120" stroke-width="2"/>
      </g>
      <g id="pallet"><path fill="#b38b63" d="M0 0h156v7H0zM0 18h156v6H0zM4 7h18v11H4zM70 7h18v11H70zM134 7h18v11h-18z"/></g>
    </defs>
    <rect width="686" height="365" fill="#112134"/>
    <rect y="254" width="686" height="111" fill="url(#floorTone)"/>
    <path d="M0 12h686M0 17h686" stroke="#2a4057" stroke-width="2"/>
    ${doors}
  </svg>`;
}
function balance(o){
  return o.net<0?(-o.net)+" short":o.net+" left";
}
function renderMatched(){
  clearShare();
  const current=planner.review(rush), other=planner.review(alternative);
  el("matched").innerHTML=[current,other].map((s,i)=>
    `<tr><th>${i?"Instead":"Yours"} · ${s.r}</th>${s.doors.map(o=>`<td>${money(o.total)}<br>${balance(o)}</td>`).join("")}<td>${money(s.conditional)}</td><td>${money(s.score)}</td></tr>`).join("");
  const gap=current.score-other.score;
  el("verdict").textContent="Your plan scores "+money(Math.abs(gap))+
    (gap>0?" higher":" lower")+" than the alternative. Two rush cases give the lowest score.";
  el("receipts").replaceChildren();
  for(const o of current.doors){
    const receipt=document.createElement("p");
    receipt.textContent=(o.inbound?"Unposted":"Late")+" · 12 opening + 84 regular + "+12*o.r+
      " rush + "+o.inbound+" inbound − 123 demanded = "+o.net+" units. "+
      o.costs.map((cost,i)=>["Regular","rush","shortage","surplus"][i]+" "+money(cost)).join(" + ")+" = "+money(o.total)+".";
    el("receipts").append(receipt);
  }
}
function renderFloor(){
  clearShare();
  document.querySelectorAll("[data-rush]").forEach(b=>{
    b.setAttribute("aria-pressed",String(Number(b.dataset.rush)===rush));
    b.disabled=locked;
  });
  el("lock").disabled=rush===null;
  el("commitment").textContent=rush===null?"Choose before checking the truck.":rush===0?"Wait. No rush fee.":"Pay "+money(51*rush)+" for "+12*rush+" extra units.";
  el("lock").textContent=locked?"Try another order":"Show both truck outcomes";
  el("lock").setAttribute("aria-expanded",String(locked));
  el("settlement").hidden=!locked;
  warehouse();
  if (!locked){
    el("bayLabels").innerHTML='<span>Receipt pending</span><span>Receipt pending</span>';
    for(const id of ["matched","verdict","receipts","other","branchCosts"]) el(id).replaceChildren();
    return;
  }
  const {doors}=planner.review(rush);
  const [onsite,late]=doors;
  const cost=o=>money(o.total)+" including "+money(o.costs[2]+o.costs[3])+
    (o.net<0?" for missing units":" for leftover stock");
  el("branchCosts").textContent="Both bills include "+money(onsite.costs[0])+" for the regular order and "+
    money(onsite.costs[1])+" for rush stock. If the truck arrived, you pay "+cost(onsite)+
    ". If it’s late, you pay "+cost(late)+".";
  el("bayLabels").innerHTML=doors.map(o=>
    `<div><span>${o.inbound?"48 arrived":"0 arrived · late"}</span><strong>${balance(o)}</strong>
      <span>${money(o.total)}</span><small>${(o.given*100).toFixed(2)}% chance</small></div>`).join("");
  el("other").replaceChildren();
  for(let r=0;r<=4;r++) if(r!==rush) el("other").add(new Option(r+" "+(r===1?"case":"cases"),r));
  el("other").value=alternative;
  renderMatched();
}
for(let r=0;r<=4;r++){
  const button=document.createElement("button");
  button.dataset.rush=r;
  button.textContent=r;
  button.onclick=()=>{
    rush=r;
    alternative=r===2?1:2;
    renderFloor();
  };
  el("choices").append(button);
}
el("lock").onclick=()=>{
  if(rush===null) return;
  locked=!locked;
  if(!locked) rush=null;
  renderFloor();
  if(!locked) el("choices").firstElementChild.focus({preventScroll:true});
};
el("other").onchange=()=>{
  alternative=Number(el("other").value);
  renderMatched();
};

function drawMatrix(model){
  const {edges,labels,rows}=model;
  const palette=["#00685f","#92441c","#405b86"];
  const x=col=>52+col*94, center=i=>99+i*188;
  const links=edges.map(({row,column})=>{
    const shared=row===3;
    const sx=x(column), sy=shared?162:106;
    const tx=shared?287:center(row), ty=shared?236:59;
    return `<path d="M${sx} ${sy} C${sx} ${(sy+ty)/2} ${tx} ${(sy+ty)/2} ${tx} ${ty}"
      pathLength="1" class="edge" fill="none" stroke="${palette[labels[column]]}" stroke-width="3"/>`;
  }).join("");
  const cols=labels.map((label,i)=>
    `<g fill="${palette[label]}"><circle cx="${x(i)}" cy="134" r="27" fill-opacity=".1" stroke="${palette[label]}"/>
     <text x="${x(i)}" y="142" font-size="23">${i%2?"U":"P"}${"ABC"[Math.floor(i/2)]}</text></g>`).join("");
  const blocks=rows.map(({label},i)=>{
    const shared=i===3, cx=shared?287:center(i), cy=shared?260:37;
    const color=palette[labels[shared?0:2*i]];
    return `<g><rect x="${cx-75}" y="${cy-22}" width="150" height="44" rx="6" fill="${color}"/>
     <text x="${cx}" y="${cy+7}" fill="#fff" font-size="21" font-weight="bold">${shared?"Cash limit":"Balance "+label}</text></g>`;
  }).join("");
  el("graph").innerHTML=`<svg viewBox="0 0 574 300" text-anchor="middle" focusable="false">
    ${links}${cols}${blocks}
    ${sharedCash?"":'<text x="287" y="261" fill="#485e69" font-size="20">No shared row</text>'}
  </svg>`;
}
let timingRun=0;
function renderCash(){
  const runId=++timingRun;
  el("searchTiming").textContent="";
  el("benchmark").disabled=false;
  clearShare();
  const budget=sharedCash?Number(el("limit").value):null;
  const model=planner.frontier(budget);
  el("cashSwitch").setAttribute("aria-pressed",String(sharedCash));
  el("cashSwitch").textContent=sharedCash?"Remove shared budget":"Add a shared $825 budget";
  el("budget").hidden=!sharedCash;
  el("limit").disabled=!sharedCash;
  el("cap").textContent=sharedCash?"$"+budget:"Off";
  const {plans,count,edges,maxima,joint,rows}=model;
  el("counts").textContent=count+" connected "+(count===1?"component":"components")+" · "+edges.length+
    " nonzero entries · "+plans.length+" feasible plans";
  el("finding").textContent=joint===null?"Infeasible. Even buying nothing incurs $675 in penalties.":
    "Best individual fill rates for A, B and C are "+maxima.map(v=>v+"%").join(", ")+
    ". Together you can serve at most "+joint+" of 300 units."+
    (joint<maxima.reduce((a,b)=>a+b,0)?" The individual bests cannot all happen at once.":"");
  el("groups").textContent=sharedCash?
    "The cash row touches every column. Solving separately could spend the same dollar twice.":
    "The highlighted entries in each row link just one pair of decisions. No product shares a column with another.";
  el("coefficients").innerHTML=rows.map(row=>
    `<tr><th>${row.label}</th>${row.coeff.map(c=>`<td class="${c?"nonzero":""}">${c}</td>`).join("")}<td>${row.op} ${row.rhs}</td></tr>`
  ).join("");
  const format=n=>n.toLocaleString("en-US");
  const effort=model.blocks.map(b=>format(b.tried)).join(" + ");
  el("work").textContent=count>1?effort+" = "+format(model.tried)+" candidates checked separately.":
    format(model.fullTried)+" candidates checked together. There is no split.";
  el("proof").textContent="Both searches found the same "+plans.length+" feasible plans. "+
    "A third check priced all 64 purchase combinations directly and verified each plan and service maximum. "+
    "The local count excludes joining the feasible sets. A smaller count alone does not establish a speedup.";
  el("benchmark").onclick=()=>timeSearches(model,runId);
  el("plans").innerHTML=plans.map(p=>
    `<tr><th>${p.key.split("").join(" / ")}</th><td>${p.served.join(" / ")}</td><td>${p.total}</td><td>${money(p.cost)}</td></tr>`
  ).join("");
  drawMatrix(model);
}
// Alternate the two kernels to reduce order bias. Yield between pairs and discard
// measurements if the visitor changes the problem during a run.
async function timeSearches(model,runId){
  const trials=[[],[]], searches=[planner.fullSearch,planner.solveComponents];
  el("benchmark").disabled=true;
  el("searchTiming").textContent="Measuring this device…";
  for(let pair=0;pair<9;pair++){
    await new Promise(resolve=>setTimeout(resolve,12));
    if(runId!==timingRun) return;
    for(const i of pair%2?[1,0]:[0,1]){
      const start=performance.now();
      let result;
      for(let k=0;k<5;k++) result=searches[i](model.rows);
      const elapsed=(performance.now()-start)/5;
      if(result.keys.join()!==model.keys.join()) throw Error("Benchmark changed feasible set");
      if(pair>=2) trials[i].push(elapsed);
    }
  }
  const [full,split]=trials.map(t=>t.sort((a,b)=>a-b)[3]);
  const note=model.count===1?"No split is possible. Both methods inspect every vector, so timing differences cannot be credited to decomposition.":
    split>=full?"No measured speedup in this run.":"Component search took less time in this run.";
  el("searchTiming").textContent="Local median per search · Full "+full.toFixed(2)+" ms · Components "+
    split.toFixed(2)+" ms. "+note+" Seven paired batches of five after two warmups. Includes joining results, excludes painting. Device load and clock precision affect timings.";
  el("benchmark").disabled=false;
}
el("cashSwitch").onclick=()=>{
  sharedCash=!sharedCash;
  if(!sharedCash) el("limit").value=825;
  renderCash();
};
el("limit").oninput=renderCash;

function renderSignal(open){
  clearShare();
  el("signalAudit").hidden=!open;
  el("priceSignal").setAttribute("aria-expanded",String(open));
  el("priceSignal").textContent=open?"Close scanner comparison":"Price the scanner both ways";
  el("signalTitle").textContent="Pay $"+el("fee").value+" to know what arrived?";
  if(!open) return;
  const fee=Number(el("fee").value);
  const {current,locked,flexible}=planner.visibility(params,fee);
  el("feeOut").textContent=money(fee);
  const describe=x=>Math.abs(x.net)<.005?"break even to the cent":
    (x.net>0?"buy":"skip")+" · "+money(Math.abs(x.net))+(x.net>0?" lower":" higher");
  el("signalResult").textContent="Order placed, "+describe(locked)+
    ". Order still open, "+describe(flexible)+".";
  const max=Math.max(fee,flexible.ceiling,1)*1.05;
  el("signalBars").innerHTML=[["Locked",locked],["Replanned",flexible]].map(([title,row])=>
    '<div><strong>'+title+' · '+row.q+' cases · fee ceiling '+money(Math.max(0,row.ceiling))+'</strong>'+
    '<div class="track" aria-hidden="true"><span style="width:'+100*Math.max(row.ceiling,0)/max+'%"></span><b style="left:'+100*fee/max+'%"></b></div>'+
    'Score with fee '+money(row.score)+'</div>').join("");
  el("signalReason").textContent="Without a scanner, the best order is "+current.q+" cases at "+money(current.score)+
    ". Replanning the regular order adds "+money(Math.max(0,flexible.ceiling-locked.ceiling))+
    " of value beyond changing rush orders alone. The fee applies to every outcome, so it enters the score exactly once.";
}
el("priceSignal").onclick=()=>renderSignal(el("signalAudit").hidden);
el("fee").oninput=()=>renderSignal(true);

function saveState(){
  return new URLSearchParams({...params,order:Number(el("orderStudy").open),more:Number(el("moreZaad").open),scanner:Number(!el("signalAudit").hidden),fee:el("fee").value,cases:el("cases").value,reveal:Number(revealed),bill:inspected,
    rushCases:rush??"",locked:Number(locked),alternative,cash:Number(sharedCash),limit:el("limit").value});
}
function loadReplay(){
  const args=new URLSearchParams(location.hash.slice(1));
  el("orderStudy").open=args.get("order")==="1" || (!args.has("order") && /^[0-4]$/.test(args.get("rushCases"))) ||
    ["#floor","#settlement","#orderStudy"].includes(location.hash);
  el("moreZaad").open=args.get("more")==="1" || args.get("scanner")==="1" ||
    args.get("reveal")==="1" ||
    ["#planning","#signal","#moreZaad"].includes(location.hash);
  const smallInt=(key,fallback)=>/^[0-4]$/.test(args.get(key))?Number(args.get(key)):fallback;
  rush=smallInt("rushCases",null);
  locked=rush!==null && args.get("locked")==="1";
  alternative=smallInt("alternative",1);
  if(alternative===rush) alternative=rush===2?1:2;
  sharedCash=args.get("cash")==="1";
  el("limit").value=args.get("limit")||"825";
  renderFloor();
  renderCash();
  Object.assign(params,planner.defaults);
  for(const [key] of fields){
    const input=el(key);
    if(!args.has(key)) continue;
    const value=Number(args.get(key));
    input.value=value;
    if(Number(input.value)===value) params[key]=value;
  }
  el("cases").value=args.get("cases")||"5";
  el("fee").value=args.get("fee")||"20";
  renderSignal(args.get("scanner")==="1");
  revealed=args.get("reveal")==="1";
  update();
  const rows=solution.best.outcomes;
  const i=Number(args.get("bill"));
  if(revealed && Number.isInteger(i) && i>=0 && i<rows.length) inspect(i,solution.curve[Number(el("cases").value)].outcomes);
}
window.addEventListener("hashchange",()=>{
  if(location.hash.includes("=")) loadReplay();
});
loadReplay();

el("orderStudy").ontoggle=el("moreZaad").ontoggle=clearShare;
el("share").onclick=async()=>{
  const link=new URL(location.href);
  link.hash=saveState().toString();
  el("url").value=link.href;
  el("url").hidden=false;
  try{
    await navigator.clipboard.writeText(link.href);
    el("status").textContent="Replay link copied.";
  }catch{
    el("url").select();
    el("status").textContent="Select and copy this replay link.";
  }
};

document.documentElement.classList.add("running");
