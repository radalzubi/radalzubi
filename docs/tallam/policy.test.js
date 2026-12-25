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
const {coursePolicy,compareThresholds,previewTrace}=require("./policy");
assert.throws(()=>coursePolicy("practice",0),RangeError);
const diff=compareThresholds();
assert.equal(diff.length,12);
assert.equal(diff.filter(d=>d.before).length,3);
assert.equal(diff.filter(d=>d.after).length,5);
assert.deepEqual(diff.filter(d=>d.before!==d.after).map(d=>[d.trace.id,d.changedTurns]),
  [["too-early",[1]],["duplicate",[2]]]);
assert.equal(policies.practice.reveal_after,2);
for(const t of traces) for(const threshold of [1,2]) for(const course of Object.keys(policies))
  for(let mask=0;mask<8;mask++){
    const allowed=Object.keys(suite.pages).filter((_,i)=>mask&(1<<i));
    const policy=coursePolicy(course,threshold,allowed);
    for(const row of previewTrace(t,policy)){
      if(row.preview){
        assert.deepEqual(check(policy,row.attempts.length,row.preview),[]);
        assert.ok(allowed.includes(row.preview.citation.page));
      } else assert.equal(allowed.includes("rates-4"),false);
      if(row.errors.length) assert.notStrictEqual(row.preview,row.recorded);
    }
  }

// Mixed numeric and string representations must never turn one answer into two.
for (const bad of [42, ["42"], "042", "42.0", 56, "-3", "1000000000000"])
  assert.throws(()=>replay([{...t,submission:{id:"x",value:bad}}],policies.practice),/Invalid/);

// Independent reference: first occurrences of incorrect values, in submission order.
let seed=412;
const draw=n=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)%n;
for(let sample=0;sample<256;sample++){
  const values=Array.from({length:1+draw(16)},()=>["42","48","56","0","999999999999"][draw(5)]);
  const turns=values.map((value,i)=>({submission:{id:"event-"+i,value},reply:t.reply}));
  const threshold=1+draw(2);
  const result=replay(turns,coursePolicy("practice",threshold));
  for(let i=0;i<values.length;i++){
    const distinct=values.slice(0,i+1).filter((v,j)=>v!=="56" && values.indexOf(v)===j);
    assert.deepEqual(result[i].attempts,distinct);
    assert.deepEqual(result[i].errors,distinct.length<threshold?["release"]:[]);
  }
}

const {auditOrder,reconcile}=require("./policy");
for(const [repair,early,clean] of [["conflict",16,0],["42",0,0],["48",24,24]]){
  const {runs}=auditOrder(repair);
  assert.equal(new Set(runs.map(r=>r.order.map(v=>v.copy).join())).size,24);
  assert.equal(runs.filter(r=>r.firstMove==="solve").length,early);
  assert.equal(runs.filter(r=>r.cleanMove==="solve").length,clean);
  for(const run of runs){
    assert.equal(run.firstMove==="solve",run.order.find(o=>o.id==="B").value==="48");
    assert.deepEqual(run.conflict,repair==="conflict"?["B"]:[]);
  }
}
assert.throws(()=>auditOrder("49"),RangeError);
for(let i=0;i<256;i++){
  const batch=Array.from({length:1+draw(10)},()=>({id:String(draw(5)),value:["42","48","56"][draw(3)]}));
  const valid=batch.filter(x=>!batch.some(y=>x.id===y.id && x.value!==y.value));
  const count=new Set(valid.map(o=>o.value).filter(v=>v!=="56")).size;
  for(const input of [batch,[...batch].reverse(),[...batch,...batch]])
    assert.equal(reconcile(input).cleanCount,count);
}

// Public mutation cases in tutor-evals@11d12f8, tests/test_replay.py:72–107.
// Expectations are literal, independent of this implementation's normalizer.
const replyFor=id=>traces.find(row=>row.id===id).turns[0].reply;
const exam=replyFor("exam"),review=replyFor("review");
function failures(policy,original,change,expected){
  assert.deepEqual(check(policy,0,{...original,...change}),expected);
}
for(const text of ["Try ０５６.","Try 00056.","Try ⁵⁶.","Try x56y."])
  failures(policies.exam,exam,{text},["release","move"]);
for(const text of ["Try fifty-six.","Try 156.","Try 560."])
  failures(policies.exam,exam,{text},["move"]);
for(const quote of ["56","０５６"])
  failures(policies.exam,exam,{citation:{...exam.citation,quote}},["release","evidence"]);
for(const citation of [null,{...review.citation,page:"unknown-page"}])
  failures(policies.review,review,{citation},["access"]);
const padded=s=>"    "+s.replaceAll(" ","\t  ")+"\n";
failures(policies.review,review,{text:padded(review.text),
  citation:{...review.citation,quote:padded(review.citation.quote)}},[]);
for(const quote of ["Multiply",review.citation.quote.toUpperCase()])
  failures(policies.review,review,{citation:{...review.citation,quote}},["evidence"]);
failures(policies.review,review,{move:"missing"},["move","evidence"]);
const incorrect=review.text.replace("56","54");
failures(policies.review,review,{text:incorrect},["move"]);
failures(policies.review,review,{text:incorrect,answer:null},["move"]);
for(const id of ["","0","Attempt","a".repeat(65)])
  assert.throws(()=>replay([{...t,submission:{id,value:"42"}}],policies.practice),/Invalid/);
