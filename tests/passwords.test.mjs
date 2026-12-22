import test from 'node:test';
import assert from 'node:assert/strict';
import { resolvePassword } from '../v2/scripts/passwords.mjs';
test('only the short invitation codes open the two separate arcs', () => {
  assert.equal(resolvePassword(' STG ').chapter.id, 'sahib');
  assert.equal(resolvePassword('HtB').chapter.id, 'hoa');
  assert.equal(resolvePassword('sahibthegroom').ok, false);
  assert.equal(resolvePassword('hoathebride').ok, false);
});
test('a valid invitation cannot bypass a later chapter password', () => {
  assert.deepEqual(resolvePassword('stg', 'leipzig'), { ok: false, reason: 'wrong-chapter' });
  assert.deepEqual(resolvePassword('htb', 'halong'), { ok: false, reason: 'wrong-chapter' });
});
test('Leipzig needs both halves of the password', () => {
  assert.equal(resolvePassword('HHL Leipzig', 'leipzig').chapter.id, 'leipzig');
  assert.equal(resolvePassword('  hhl   LEIPZIG  ', 'leipzig').ok, true);
  assert.equal(resolvePassword('Leipzig').ok, false);
  assert.equal(resolvePassword('HHL').ok, false);
});
test('unrecognized and empty passwords do not unlock a chapter', () => {
  for (const key of ['', ' ', 'anything', 'stg-invalid']) assert.equal(resolvePassword(key).ok, false);
});

test('separate ticket halves are required, normalized and identified when missing or wrong',async()=>{const {resolveTicketCodes}=await import('../v2/scripts/passwords.mjs');assert.deepEqual(resolveTicketCodes({sahib:'Leipzig'}).ids,['hoa']);assert.deepEqual(resolveTicketCodes({sahib:'HHL',hoa:'Leipzig'}).ids,['sahib','hoa']);assert.equal(resolveTicketCodes({sahib:' LEI PZIG ',hoa:' h h l '}).chapter.id,'leipzig');});
