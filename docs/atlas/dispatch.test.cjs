const test = require('node:test');
const assert = require('node:assert/strict');
const { rank,score,sample } = require('./dispatch');
const tutor = require('../tallam/policy');
test('the hero agrees with the worked Wasel ranking and switches on proximity',()=>{
  assert.deepEqual(rank('near').map(x=>x.id),['silver','gold']);
  assert.deepEqual(rank('score').map(x=>x.id),['gold','silver']);
  const tenthousandths=sample.map(driver=>Math.round(score(driver)*10000));
  assert.deepEqual(tenthousandths,[2800+1000+1200+500+1350,2450+1750+1200+500+1350]);
  assert.deepEqual(rank('score',[...sample].reverse()),rank('score'));
  assert.equal(rank('score',[{...sample[0],km:7}]).length,1);
  for(const km of [7.1,-1,NaN])assert.equal(rank('score',[{...sample[0],km}]).length,0);
  assert.throws(()=>rank('unknown'));
});
test('the same recorded sentence changes verdict exactly once',()=>{
  const row=tutor.traces.find(t=>t.id==='too-early');
  assert.equal(row.turns.length,1);
  assert.deepEqual(tutor.replay(row.turns,tutor.policies.practice)[0].errors,['release']);
  assert.deepEqual(tutor.replay(row.turns,tutor.policies.review)[0].errors,[]);
});
