const test = require('node:test');
const assert = require('node:assert/strict');
const { RELEASE_AT, getLaunchState } = require('../launch.js');
test('the construction screen lasts until Christmas in Hanoi', () => {
  assert.equal(getLaunchState(Date.parse('2026-12-24T23:59:59+07:00')).released, false);
  assert.equal(getLaunchState(Date.parse('2026-12-25T00:00:00+07:00')).released, true);
  assert.equal(Date.parse(RELEASE_AT), Date.parse('2026-12-24T17:00:00Z'));
});
test('the countdown stays nonnegative and reports days, hours and minutes', () => {
  const state = getLaunchState(Date.parse(RELEASE_AT) - (2 * 86400000 + 3 * 3600000 + 4 * 60000));
  assert.deepEqual([state.days, state.hours, state.minutes], [2, 3, 4]);
  assert.equal(getLaunchState(Date.parse(RELEASE_AT) + 1).remaining, 0);
});
