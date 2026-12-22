export const chapters = Object.freeze([
  { id: 'sahib', level: 'LEVEL 1 · SAHIB’S ARC', city: 'Delhi', name: 'Sahib’s beginning', hint: 'Sahib’s invitation code', passwords: ['stg'], story: 'IGI airport. A gatekeeping rival. One ticket to a different life.' },
  { id: 'hoa', level: 'LEVEL 1 · HOA’S ARC', city: 'Hanoi', name: 'Hoa’s beginning', hint: 'Hoa’s invitation code', passwords: ['htb'], story: 'An exchange programme. A puzzle to untangle. One ticket to the next chapter.' },
  { id: 'leipzig', level: 'LEVEL 2 · TOGETHER', city: 'Leipzig', name: 'Play together', hint: 'The two ticket passwords, together', passwords: ['hhlleipzig'], story: 'Two arrivals, one new friend, and a trip to the movies. Some stories start with a ticket.' },
  // Working initials from the proposed movie titles; confirm during the Leipzig scene.
  { id: 'halong', level: 'LEVEL 3 · THE NEXT ADVENTURE', city: 'Ha Long Bay', name: 'Ride the next wave', hint: 'The movie’s initials', passwords: ['httyd', 'to', 'b'], story: 'One surfboard. Two adventurers. A little surprise beyond the waves.' },
]);
export function normalizePassword(value) {
  return String(value).toLowerCase().split('').filter(character => character.trim() !== '').join('');
}
export const TICKET_CODES=Object.freeze({sahib:'Leipzig',hoa:'HHL'});
export function resolveTicketCodes(values={}){
  const ids=Object.keys(TICKET_CODES),missing=ids.filter(id=>!normalizePassword(values[id]||''));
  if(missing.length)return {ok:false,reason:'missing',ids:missing};
  const invalid=ids.filter(id=>normalizePassword(values[id])!==normalizePassword(TICKET_CODES[id]));
  if(invalid.length)return {ok:false,reason:'invalid',ids:invalid};
  return {ok:true,codes:{...TICKET_CODES},chapter:chapters.find(chapter=>chapter.id==='leipzig')};
}
export function resolvePassword(value, selectedId = null) {
  const key = normalizePassword(value);
  if (!key) return { ok: false, reason: 'empty' };
  const chapter = chapters.find(chapter => chapter.passwords.includes(key));
  if (!chapter) return { ok: false, reason: 'unknown' };
  if (selectedId && selectedId !== chapter.id) return { ok: false, reason: 'wrong-chapter' };
  return { ok: true, chapter };
}
