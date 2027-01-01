'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const records = require('./evidence.js');
const {compareDrivers,compareErrors} = require('./examples.js');

test('archived driver formula handles the exact tie and the service boundary', () => {
  assert.equal(compareDrivers(1).score,0.780);
  assert.equal(compareDrivers(2.25).message,'Tie · Silver is closer');
  assert.equal(compareDrivers(2.5).message,'Silver goes first');
  assert.equal(compareDrivers(5).score,0.460);
  assert.equal(compareDrivers(5.001).score,null);
  assert.throws(() => compareDrivers(NaN));
  for (let i = 0; i <= 20; i++) {
    assert.equal(compareDrivers(i/4).score,(860 - 20*i)/1000);
  }
});
test('every purchasing setting has one result and an optimal whole case count', () => {
  assert.equal(records.orders.length,64);
  for (const demand of [72,96,120,144]) for (const late of [0.1,0.3,0.5,0.7]) {
    for (const risk of [0,0.25,0.50,0.75]) {
      const rows = records.orders.filter(r => r.demand === demand && r.late === late && r.risk === risk);
      assert.equal(rows.length,1);
      const row = rows[0];
      assert.ok(Number.isInteger(row.cases) && row.cases >= 0 && row.cases <= 16);
      const cost = row.mean*(1-risk) + row.tail*risk;
      assert.ok(Math.abs(cost - row.score) < 0.011);
      assert.equal(row.curve.length,17);
      const chosen = row.curve.find(([q]) => q === row.cases);
      assert.ok(Math.abs(chosen[1] - row.score) <= 0.011);
      assert.equal(chosen[1],Math.min(...row.curve.map(point => point[1])));
    }
  }
});
test('recompute errors from the actual estimates and identify the nearer forecast', () => {
  const rows = records.forecasts;
  assert.equal(new Set(rows.map(r => r.period)).size,27);
  for (const r of rows) {
    assert.match(r.source,/^evidence\/USDL-[0-9-]+\.source\.json$/);
    assert.ok(Math.abs(compareErrors(r) - r.error_difference_pp) < 0.000002);
  }
  assert.equal(rows.filter(r => compareErrors(r) < 0).length,14);
  assert.equal(rows.filter(r => compareErrors(r) > 0).length,13);
  for (const [field,expected] of [['ridge_pct',0.166175],['median_pct',0.214815]]) {
    const mae = rows.reduce((sum,r) => sum + Math.abs(r.actual_pct - r[field]),0)/rows.length;
    assert.ok(Math.abs(mae - expected) < 0.000001);
  }
});
