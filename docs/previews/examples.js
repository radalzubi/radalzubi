'use strict';

// Retain the exact historical boundaries. The prototype compares rounded
// scores, breaking a tie on distance. The Silver driver is at the pickup.
function compareDrivers(km) {
  if (!Number.isFinite(km) || km < 0) throw new RangeError('Invalid distance');
  if (km > 5) return { score: null, message: 'Only Silver qualifies' };
  const score = Math.round(1000 * (0.4 * (1 - km / 5) + 0.3 + 0.2 * 0.8)) / 1000;
  const message = score === 0.68 ? 'Tie · Silver is closer' :
    score > 0.68 ? 'Platinum goes first' : 'Silver goes first';
  return {score, message};
}

function compareErrors(record) {
  const difference = Math.abs(record.ridge_pct - record.actual_pct) -
    Math.abs(record.median_pct - record.actual_pct);
  return Math.round(difference * 1e6) / 1e6;
}

function renderExamples(data) {
  const el = id => document.getElementById(id);
  const show = (id, text) => { el(id).textContent = text; };
  function purchasing() {
    const [demand, late, risk] = ['demand','late','risk'].map(id => Number(el(id).value));
    const row = data.orders.find(r => r.demand === demand && r.late === late && r.risk === risk);
    show('cases', 'Order ' + row.cases + (row.cases === 1 ? ' case' : ' cases'));
    show('costs', 'Expected cost $' + row.mean.toFixed(2) +
      '. Average cost in the worst 10% of outcomes $' + row.tail.toFixed(2) + '.');
  }
  function dispatch() {
    const km = Number(el('distance').value);
    const {score, message} = compareDrivers(km);
    show('km', km.toFixed(2) + ' km');
    el('distance').setAttribute('aria-valuetext', km.toFixed(2) + (km === 1 ? ' kilometre' : ' kilometres'));
    show('score', score === null ? 'Outside radius' : score.toFixed(3));
    el('bar').style.width = (score || 0) * 100 + '%';
    show('winner', message);
  }
  const period = el('period');
  const title = raw => raw[0] + raw.slice(1).toLowerCase();
  data.forecasts.forEach((r,i) => period.add(new Option(title(r.period),String(i))));
  period.value = String(data.forecasts.findIndex(r => r.period === 'JULY 2026'));
  function replay() {
    const row = data.forecasts[Number(period.value)];
    const percent = value => Number(value.toFixed(3)) + '%';
    show('actual',percent(row.actual_pct));
    show('model',percent(row.ridge_pct));
    show('median',percent(row.median_pct));
    const delta = compareErrors(row);
    const lead = Math.abs(delta) < 0.001 ? 'less than 0.001' : Math.abs(delta).toFixed(3);
    show('closer',delta === 0 ? 'Identical errors' :
      (delta < 0 ? 'Model' : 'Median') + ' closer by ' + lead + ' pp');
    show('release', title(row.period) + ' source record ↗');
    el('release').href = data.source + row.source;
  }
  for (const key of ['demand','late','risk']) el(key).addEventListener('change',purchasing);
  el('distance').addEventListener('input',dispatch);
  period.addEventListener('change',replay);
  purchasing();
  dispatch();
  replay();
  document.querySelectorAll('.controls').forEach(control => {control.hidden = false;});
}
if (typeof module !== 'undefined') module.exports = {compareDrivers,compareErrors};
else renderExamples(window.studyRecords);
