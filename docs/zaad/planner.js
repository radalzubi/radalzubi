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
  return {defaults,scenarios,settle,plan};
})();
if(typeof module!=="undefined") module.exports=planner;
