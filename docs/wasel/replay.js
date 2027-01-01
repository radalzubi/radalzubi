'use strict';
(() => {
  // These descriptions explain the experiment. The database supplies all the results.
  const experiments = {
    commit: ['Committed', 'A commits before the deadline. B acquires the lock, finds a pending offer and stops.'],
    rollback: ['Rolled back', 'A rolls back. Its trip update and offer disappear together. B finds no pending offer and can issue one.'],
    expire: ['Expired', 'A commits after the deadline. B reads the clock after it gets the lock, expires A’s offer and writes the next one.'],
    fifth: ['Expired', 'Four drivers already declined. A’s offer expires while B waits. B counts five attempts and cancels the trip instead of contacting a sixth driver.']
  };
  const elem = id => document.getElementById(id);
  const buttons = Array.from(document.querySelectorAll('#replay button'));
  function render(id) {
    const r = recordedOffers[id];
    const [action, explanation] = experiments[id];
    const counts = new Map();
    for (const status of r.offers) counts.set(status, (counts.get(status) || 0)+1);
    if (!counts.has('pending')) counts.set('pending', 0);
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.trace === id)));
    elem('stateA').textContent = action;
    elem('stateB').textContent = r.result;
    elem('initialB').textContent = r.blocked ? 'Waiting' : 'Running';
    elem('stateA').dataset.winner = String(r.pendingOwner === 'A');
    elem('stateB').dataset.winner = String(r.pendingOwner === 'B');
    elem('owner').textContent = r.trip === 'cancelled' ? 'Ride cancelled' :
      (r.pendingOwner === 'A' ? 'Gold' : 'Silver') + ' holds the only offer';
    elem('explanation').textContent = explanation;
    elem('rows').textContent = [...counts].map(([status,n]) => n + ' ' + status).join('  ·  ');
  }
  buttons.forEach(button => button.addEventListener('click', () => render(button.dataset.trace)));
  render('commit');
  elem('options').hidden = false;
})();
