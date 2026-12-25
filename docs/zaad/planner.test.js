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
