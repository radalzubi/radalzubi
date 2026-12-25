// Two-stage finite search adapted from commitment-lab's public audit.
const planner = (() => {
  const defaults={demand:96, late:.30, risk:.50, confirmation:.60,
    regular:2.50, rush:4.25, shortage:9, surplus:.80};

  function scenarios(p) {
    if (!Number.isInteger(p.demand) || p.demand<1 || p.demand>10000)
      throw RangeError("Invalid demand");
    for (const key of ["late","risk","confirmation"])
      if (!Number.isFinite(p[key]) || p[key]<0 || p[key]>1) throw RangeError(key);
    for (const key of ["regular","rush","shortage","surplus"])
      if (!Number.isFinite(p[key]) || p[key]<=0 || p[key]>10000) throw RangeError(key);
    const spread = Math.max(1,Math.round(.28*p.demand));
    const shipping = [
      [48,"Posted",(1-p.late)*p.confirmation],
      [48,"Pending",(1-p.late)*(1-p.confirmation)],
      [0,"Pending",p.late]
    ];
    const leaves = [];
    for (const i of [-1,0,1]) for (const [inbound,signal,chance] of shipping)
      if (chance>0) leaves.push({demand:p.demand+i*spread,inbound,signal,prob:chance*(i===0 ? .50 : .25)});
    return leaves;
  }

  function settle(p, leaf, q, r) {
    if (![q,r].every(Number.isInteger) || q<0 || q>16 || r<0 || r>4)
      throw RangeError("Case limit");
    const net=12+leaf.inbound+12*(q+r)-leaf.demand;
    const costs=[q*12*p.regular,r*12*p.rush,Math.max(0,-net)*p.shortage,Math.max(0,net)*p.surplus];
    return {...leaf, q, r, net, costs, total:costs.reduce((a,b)=>a+b,0)};
  }

  // For fixed q and CVaR threshold, rush choices separate by what the buyer sees.
  function optimizeRush(p, leaves, q) {
    const groups = new Map(), cutoffs = new Set([0]);
    for (const leaf of leaves) {
      const key = leaf.demand + leaf.signal;
      if (!groups.has(key)) groups.set(key, Array.from({length:5},()=>[]));
      groups.get(key).forEach((rows,r)=>{
        const item=settle(p,leaf,q,r);
        rows.push(item);
        if (p.risk) cutoffs.add(item.total);
      });
    }
    let best=Infinity, outcomes;
    for (const eta of cutoffs) {
      let value=p.risk*eta;
      const chosen=[];
      for (const choices of groups.values()) {
        let lowest=Infinity, selected;
        for (const rows of choices) {
          let objective=0;
          for (const {prob,total} of rows)
            objective+=prob*((1-p.risk)*total+p.risk*10*Math.max(0,total-eta));
          if (objective<lowest-1e-9) {lowest=objective; selected=rows;}
        }
        chosen.push(...selected);
        value+=lowest;
      }
      if (value<best-1e-9) {best=value; outcomes=chosen;}
    }
    // Independently reprice the chosen actions, splitting the last probability atom.
    const mean=outcomes.reduce((s,o)=>s+o.prob*o.total,0);
    let mass=.1, tail=0;
    for(const item of [...outcomes].sort((a,b)=>b.total-a.total)){
      const portion=Math.min(mass,item.prob);
      tail+=portion*item.total*10;
      mass-=portion;
    }
    const score=(1-p.risk)*mean+p.risk*tail;
    if(Math.abs(score-best)>1e-6) throw Error("Tail replay mismatch");
    return {q,score,mean,tail,outcomes};
  }

  function plan(p) {
    const leaves=scenarios(p);
    const curve=Array.from({length:17},(_,q)=>optimizeRush(p,leaves,q));
    const best=curve.reduce((a,b)=>b.score<a.score-1e-9?b:a);
    const baseline=curve[Math.min(16,Math.max(0,Math.ceil((p.demand-12-(1-p.late)*48)/12-1e-12)))];
    return {curve,best,baseline};
  }
  // Frozen review exercise. Change exactly one observable action in the public plan.
  function review(r) {
    const {best}=plan(defaults);
    const decision=o=>o.demand===123 && o.signal==="Pending";
    const outcomes=best.outcomes.map(o=>decision(o)?settle(defaults,o,best.q,r):o);
    const pending=outcomes.filter(decision);
    const probability=pending.reduce((sum,o)=>sum+o.prob,0);
    const doors=pending.map(o=>({...o,given:o.prob/probability}));
    const conditional=doors.reduce((sum,o)=>sum+o.given*o.total,0);
    const mean=outcomes.reduce((sum,o)=>sum+o.prob*o.total,0);
    let mass=.1, tail=0;
    for(const o of [...outcomes].sort((a,b)=>b.total-a.total)) {
      const piece=Math.min(mass,o.prob);
      tail+=10*piece*o.total;
      mass-=piece;
    }
    return {r,doors,probability,conditional,mean,tail,score:(mean+tail)/2};
  }

  // Column connectivity depends only on nonzero terms in each built row.
  function components(rows,n) {
    const labels=Array.from({length:n},(_,i)=>i);
    const edges=[];
    rows.forEach(({coeff},row)=>{
      if (coeff.length!==n || !coeff.every(Number.isFinite)) throw RangeError("Bad coefficient row");
      const cols=coeff.flatMap((v,i)=>v?[i]:[]);
      for(const column of cols){
        edges.push({row,column});
        const old=labels[column], target=labels[cols[0]];
        if(old!==target) for(let k=0;k<n;k++) if(labels[k]===old) labels[k]=target;
      }
    });
    const roots=[...new Set(labels)];
    return {labels:labels.map(k=>roots.indexOf(k)),edges,count:roots.length};
  }

  // Synthetic one-period reduction of the public three-product cash test.
  // Per SKU, 100 demanded, 10 open, 30 units per lot. p + u = 3 lots.
  function matrix(budget) {
    if(budget!==null && (!Number.isInteger(budget)||budget<0)) throw RangeError("Bad cash limit");
    const rows=["A","B","C"].map((label,i)=>({
      label, coeff:Array.from({length:6},(_,k)=>Number(Math.floor(k/2)===i)), op:"=", rhs:3
    }));
    if(budget!==null) rows.push({label:"Cash",coeff:[150,75,150,75,150,75],op:"≤",rhs:budget});
    return rows;
  }

  function enumerateMatrix(rows) {
    const plans=[];
    // Every purchase and shortage variable is an integer in [0,3].
    for(let code=0;code<4096;code++){
      const x=Array.from({length:6},(_,i)=>(code>>(2*i))&3);
      const ok=rows.every(({coeff,op,rhs})=>{
        const lhs=coeff.reduce((s,v,i)=>s+v*x[i],0);
        return op==="="?lhs===rhs:lhs<=rhs;
      });
      if(ok) plans.push([x[0],x[2],x[4]].join(""));
    }
    return plans.sort();
  }

  // Independent check directly in units, using neither matrix coefficients nor graph labels.
  function enumeratePurchases(budget) {
    const plans=[];
    for(let a=0;a<=3;a++) for(let b=0;b<=3;b++) for(let c=0;c<=3;c++){
      const lots=[a,b,c];
      const bought=30*(a+b+c);
      const short=3*100-3*10-bought;
      const cost=5*bought+2.50*short;
      if(budget===null || cost<=budget)
        plans.push({key:lots.join(""),cost,served:lots.map(v=>10+30*v),total:30+bought});
    }
    return plans;
  }

  function frontier(budget) {
    const rows=matrix(budget);
    const plans=enumeratePurchases(budget);
    const keys=enumerateMatrix(rows);
    if(keys.length!==plans.length || keys.some((key,i)=>plans[i].key!==key))
      throw Error("Feasible sets disagree");
    const maxima=plans.length?[0,1,2].map(i=>Math.max(...plans.map(p=>p.served[i]))):null;
    const joint=plans.length?Math.max(...plans.map(p=>p.total)):null;
    return {rows,plans,maxima,joint,...components(rows,6)};
  }
  return {defaults,scenarios,settle,plan,review,components,matrix,enumerateMatrix,enumeratePurchases,frontier};
})();
if(typeof module!=="undefined") module.exports=planner;
