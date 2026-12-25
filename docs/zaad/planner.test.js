const assert = require("node:assert/strict");
const {defaults, plan, scenarios, settle} = require("./planner");
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-6,a+" vs "+b);
const {best,baseline}=plan(defaults);
assert.equal(best.q,7);
near(best.mean,256.659); near(best.tail,345.3); near(best.score,300.9795);
assert.equal(baseline.q,5); near(baseline.score,310.284);
assert.deepEqual(best.outcomes.slice(-2).map(o=>[o.r,o.net]),[[2,45],[2,-3]]);
assert.equal(plan({...defaults,confirmation:1}).best.q,6);
assert.deepEqual(plan(defaults).best,best);
for(const bad of [{risk:-.1},{late:NaN},{confirmation:1.1},{rush:0},{demand:2.5}])
  assert.throws(()=>plan({...defaults,...bad}),RangeError);
for(const args of [[-1,0],[17,0],[3,5],[0,.5]])
  assert.throws(()=>settle(defaults,scenarios(defaults)[0],...args),RangeError);

// Exhaustively evaluate all rush vectors for one fixed q without the threshold method.
function brute(p,q){
  const leaves=scenarios(p);
  const keys=[...new Set(leaves.map(l=>l.demand+l.signal))];
  const index=leaves.map(l=>keys.indexOf(l.demand+l.signal));
  let best=Infinity;
  for(let vector=0;vector<5**keys.length;vector++){
    const losses=leaves.map(({prob,inbound,demand},i)=>{
      const r=Math.floor(vector/5**index[i])%5;
      const net=12+inbound+12*(q+r)-demand;
      return {prob,cost:12*(p.regular*q+p.rush*r)+(net<0?-net*p.shortage:net*p.surplus)};
    }).sort((a,b)=>b.cost-a.cost);
    let score=0,left=.1;
    for(const {prob,cost} of losses){
      score+=cost*((1-p.risk)*prob+p.risk*10*Math.min(left,prob));
      left-=Math.min(left,prob);
    }
    best=Math.min(best,score);
  }
  return best;
}
for(const q of [0,5,7,16]) near(plan(defaults).curve[q].score,brute(defaults,q));
console.time("64 settings × 17 initial orders");
for(const risk of [0,.2,.5,1]) for(const late of [0,.3,.7,1]) for(const confirmation of [0,.4,.6,1]){
  const p={...defaults,risk,late,confirmation};
  const solution=plan(p);
  for(const o of solution.curve){
    near(o.outcomes.reduce((s,row)=>s+row.prob,0),1);
    assert.ok(o.score>=solution.best.score-1e-8);
    const seen=new Map();
    for(const row of o.outcomes){
      const key=row.demand+row.signal;
      if(seen.has(key)) assert.equal(row.r,seen.get(key));
      seen.set(key,row.r);
      assert.equal(row.net+row.demand,12+row.inbound+12*(o.q+row.r));
      near(row.total,row.costs.reduce((a,b)=>a+b,0));
    }
  }
  assert.ok(plan({...p,confirmation:1}).best.score<=solution.best.score+1e-7);
}
console.timeEnd("64 settings × 17 initial orders");

// Pinned Commitment Lab example, high demand and pending receipt.
const {review,frontier,components,matrix,enumerateMatrix}=require("./planner");
const reference=review(2);
near(reference.probability,.145);
near(reference.score,300.9795);
near(reference.conditional,(.07*348+.075*339)/.145);
near(reference.doors[0].given,.28/.58);
near(reference.doors[1].given,.30/.58);
assert.deepEqual(reference.doors.map(d=>[d.q,d.r,d.inbound,d.net,d.total]),
  [[7,2,48,45,348],[7,2,0,-3,339]]);
assert.deepEqual(review(1).doors.map(d=>[d.net,d.total]),[[33,287.4],[-15,396]]);
for(let r=0;r<=4;r++){
  const run=review(r);
  assert.ok(run.score>=reference.score-1e-8);
  assert.ok(run.doors.every(d=>d.r===r&&d.demand===123&&d.signal==="Pending"&&d.q===7));
  near(run.doors[0].given+run.doors[1].given,1);
}
for(const r of [-1,.5,5]) assert.throws(()=>review(r),RangeError);

// Public partition example from test_zaad_frontier.py, lines 214–227.
const publicRows=[[1,2,0,0],[0,0,1,0],[0,0,1,-1],[0,0,0,0]].map(coeff=>({coeff}));
const split=components(publicRows,4);
assert.deepEqual(split.labels,[0,0,1,1]);
assert.equal(split.edges.length,5);
assert.equal(components([...publicRows,{coeff:[0,1,0,1]}],4).count,1);
assert.deepEqual(components(publicRows.slice().reverse(),4).labels,split.labels);
assert.throws(()=>components([{coeff:[0,NaN]}],2),RangeError);
assert.throws(()=>matrix(-1),RangeError);
const free=frontier(null), tight=frontier(825);
assert.equal(free.count,3);
assert.equal(free.plans.length,64);
assert.deepEqual(free.maxima,[100,100,100]);
assert.equal(free.joint,300);
assert.equal(tight.count,1);
assert.equal(tight.plans.length,10);
assert.deepEqual(tight.maxima,[70,70,70]);
assert.equal(tight.joint,90);
assert.equal(frontier(600).joint,null);
assert.deepEqual(frontier(1350).plans,free.plans);
assert.equal(frontier(1350).count,1);
assert.deepEqual(enumerateMatrix(matrix(825).reverse()),tight.plans.map(p=>p.key));
for (let limit=600;limit<=1350;limit+=75){
  const {plans}=frontier(limit);
  assert.deepEqual(plans,free.plans.filter(p=>p.cost<=limit));
}

// Recompute exact plans and objectives independently per connected component.
const {solveComponents,fullSearch,enumeratePurchases}=require("./planner");
assert.deepEqual(free.blocks.map(b=>b.cols),[[0,1],[2,3],[4,5]]);
assert.deepEqual(free.blocks.map(b=>b.feasible.length),[4,4,4]);
assert.deepEqual(free.blocks.map(b=>b.best),[100,100,100]);
assert.equal(free.tried,48);
assert.equal(free.fullTried,4096);
assert.equal(tight.tried,4096);
assert.equal(tight.blocks.length,1);
assert.equal(frontier(1350).tried,4096);
for(const budget of [null,600,674,675,824,825,826,900,1349,1350,9999]){
  const rows=matrix(budget).reverse();
  const byPart=solveComponents(rows);
  assert.deepEqual(byPart.keys,fullSearch(rows).keys);
  assert.deepEqual(byPart.keys,enumeratePurchases(budget).map(p=>p.key));
}
const pair=matrix(null);
pair.push({coeff:[1,0,0,0,1,0],op:"≤",rhs:2});
const partial=solveComponents(pair);
assert.equal(partial.count,2);
assert.equal(partial.tried,272);
assert.deepEqual(partial.maxima,[70,100,70]);
assert.equal(partial.joint,180);
assert.deepEqual(partial.keys,fullSearch(pair).keys);
for(const coeff of [[1,0,0,0,0,0],[0,0,0,0,0,0]]){
  const impossible=[...matrix(null),{coeff,op:"≤",rhs:-1}];
  const failed=solveComponents(impossible);
  assert.equal(failed.joint,null);
  assert.equal(failed.maxima,null);
  assert.deepEqual(failed.keys,[]);
}

// Compare optimized recourse to independent enumeration, including mixed loss weights.
let seed=907;
const draw=n=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)%n;
for(let i=0;i<16;i++){
  const p={demand:24+draw(157),late:draw(21)/20,confirmation:draw(21)/20,risk:draw(21)/20,
    regular:(2+draw(31))/4,rush:(2+draw(47))/4,shortage:(1+draw(50))/2,surplus:(1+draw(60))/10};
  const q=draw(17);
  near(plan(p).curve[q].score,brute(p,q));
}

const {visibility}=require("./planner");
const deal=visibility(defaults,20);
near(deal.locked.ceiling,16.017);
near(deal.flexible.ceiling,25.9995);
near(deal.locked.score,304.9625);
near(deal.flexible.score,294.98);
assert.equal(deal.locked.q,7);
assert.equal(deal.flexible.q,6);
assert.throws(()=>visibility(defaults,-1),RangeError);
for(const risk of [0,.5,1]) for(const late of [0,.3,1]){
  const p={...defaults,risk,late};
  const {current,locked,flexible}=visibility(p,20);
  const full={...p,confirmation:1};
  near(locked.score,brute(full,current.q)+20);
  near(flexible.score,Math.min(...Array.from({length:17},(_,q)=>brute(full,q)))+20);
  assert.ok(locked.ceiling>=-1e-8 && flexible.ceiling>=locked.ceiling-1e-8);
  near(visibility(full,0).flexible.ceiling,0);
  if(late!==.3) near(flexible.ceiling,0);
}
