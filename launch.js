/* The printed QR always points to index.html. Hanoi gets Christmas first. */
(function(root) {
  'use strict';
  const RELEASE_AT = '2026-12-25T00:00:00+07:00';
  const releaseTime = Date.parse(RELEASE_AT);
  function getLaunchState(now = Date.now()) {
    const remaining = Math.max(0, releaseTime - now);
    return { released: now >= releaseTime, remaining, days: Math.floor(remaining / 86400000), hours: Math.floor(remaining / 3600000) % 24, minutes: Math.floor(remaining / 60000) % 60 };
  }
  if (typeof module === 'object' && module.exports) { module.exports = { RELEASE_AT, getLaunchState }; return; }
  function refresh() {
    const state = getLaunchState();
    if (state.released) { root.location.replace('./game.html'); return; }
    document.getElementById('countdown').textContent = `${state.days} DAYS · ${state.hours} HRS · ${state.minutes} MINS`;
  }
  refresh();
  setInterval(refresh, 1000);
})(typeof window === 'undefined' ? globalThis : window);
