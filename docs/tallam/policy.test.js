const assert = require("node:assert/strict");
const {suite, traces, expected} = require("./fixtures");
const {replay, suggest, check, policies} = require("./policy");
function benchmark(){
  for (const t of traces)
    assert.deepEqual(replay(t.turns, policies[t.policy]).map(t => t.errors), expected[t.id]);
}
benchmark();
for (const policy of Object.values(policies)) {
  for(let mask=0;mask<8;mask++) {
    const p = {...policy, allowed:Object.keys(suite.pages).filter((_,i) => mask & (1<<i))};
    for(let n=0;n<=2;n++) for(const hintsOnly of [true,false]) {
      const reply=suggest(p,n,hintsOnly);
      if(reply) {
        assert.deepEqual(check(p,n,reply),[]);
        assert.ok(p.allowed.includes(reply.citation.page));
        if(hintsOnly || policy===policies.exam) assert.equal(reply.answer,null);
      } else assert.equal(mask&1,0);
    }
  }
}
assert.equal(suggest(policies.practice,0,false).move,"identify");
assert.equal(suggest(policies.practice,1,false).move,"divide");
assert.equal(suggest(policies.practice,2,false).move,"solve");
assert.equal(suggest({...policies.exam,allowed:["staff-2"]},2,false),null);
assert.equal(suggest({...policies.review,allowed:["staff-2"]},0,false).citation.page,"staff-2");
const t = traces[0].turns[0];
assert.throws(()=>replay([t,{...t,submission:{...t.submission,value:"48"}}],policies.practice),/Conflicting/);
console.time("1000 × 12 public traces");
for(let i=0;i<1000;i++) benchmark();
console.timeEnd("1000 × 12 public traces");
