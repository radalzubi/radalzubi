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
  <defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#c9ff65" stop-opacity=".25"/><stop offset="1" stop-color="#c9ff65" stop-opacity="0"/></linearGradient></defs>
  ${ticks}
  <polygon points="64,210 ${line} 576,210" fill="url(#fade)"/>
  <polyline points="${line}" fill="none" stroke="#c9ff65" stroke-width="3"/>
  ${curve.map(c=>`<circle cx="${x(c.q)}" cy="${y(c.score)}" r="${c===best?8:3}" fill="#c9ff65"><title>${c.q} cases · ${money(c.score)}</title></circle>
    ${c.q%2===0?`<text x="${x(c.q)}" y="232" text-anchor="middle">${c.q}</text>`:""}`).join("")}
  <path d="M${x(actual.q)} ${y(actual.score)}V210" stroke="#8addff" stroke-dasharray="4 4"/>
  <path d="M${x(actual.q)} ${y(actual.score)-13}l13 13 -13 13 -13 -13Z" fill="none" stroke="#8addff" stroke-width="4"/>
  </svg>`;
}
function render(){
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
  el("ledger").innerHTML=rows.map((o,i)=>`<tr><th>${o.demand}</th><td>${o.signal}</td><td>${o.r}</td><td>${o.inbound}</td><td>${pct(o.prob)}</td><td>${o.net<0?(-o.net)+" short":o.net+" left"}</td><td>${money(o.total)}</td><td><button aria-label="Inspect outcome ${i+1}" data-row="${i}">Bill</button></td></tr>`).join("");
  document.querySelectorAll("[data-row]").forEach(btn=>btn.onclick=()=>inspect(Number(btn.dataset.row),rows));
  inspect(inspected<0?rows.length-1:inspected,rows);
}
function inspect(i,rows){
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
el("reset").onclick=()=>{Object.assign(params,planner.defaults);el("cases").value=5;update();};
update();
if (matchMedia("(max-width:820px)").matches) el("settings").open=false;
