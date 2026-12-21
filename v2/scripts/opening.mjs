import { chapters, resolvePassword } from './passwords.mjs';
import { TitleMusic } from './audio.mjs';
const $ = id => document.getElementById(id);
const SAVE_KEY = 'sahib-hoa-v2-progress';
const music = new TitleMusic();
let selectedId = null, returnTarget = $('play-sahib'), progress = { unlocked: [], active: null };
try {
  const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
  if (saved && Array.isArray(saved.unlocked)) {
    progress.unlocked = [...new Set(saved.unlocked.filter(id => chapters.some(chapter => chapter.id === id)))];
    progress.active = progress.unlocked.includes(saved.active) ? saved.active : null;
  }
} catch {}
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch {} }
function updateContinue() {
  $('continue').hidden = !progress.active;
  const chapter = chapters.find(chapter => chapter.id === progress.active);
  if (chapter) $('continue-detail').textContent = 'Return to your last unlocked chapter';
}
function setMessage(message, error = false) {
  $('password-message').textContent = message; $('password-message').classList.toggle('error', error);
  $('password').setAttribute('aria-invalid', String(error));
}
function openPassword(chapter, origin) {
  selectedId = chapter.id; returnTarget = origin;
  const character = chapter.id === 'sahib' ? 'Sahib' : chapter.id === 'hoa' ? 'Hoa' : null;
  $('password-kicker').textContent = chapter.level;
  $('password-title').textContent = character ? `Play as ${character}` : chapter.level.split(' · ')[0];
  $('password-intro').textContent = character ? `${character}’s story is waiting. Enter your invitation code to begin.` : 'Enter this level’s password to discover the next part of your adventure.';
  $('password').placeholder = chapter.hint; $('password').value = ''; $('password').type = 'password';
  $('show-password').textContent = 'SHOW'; $('show-password').setAttribute('aria-label', 'Show password'); $('show-password').setAttribute('aria-pressed', 'false');
  $('start-label').textContent = character ? `START ${character.toUpperCase()}’S STORY` : 'PLAY THIS LEVEL';
  setMessage('Your story is waiting.'); $('password-dialog').showModal(); $('password').focus();
}
function closePassword() {
  $('password-dialog').close(); selectedId = null; $('password').value = ''; returnTarget.focus({ preventScroll: true });
}
function showScene(chapter) {
  progress.active = chapter.id; if (!progress.unlocked.includes(chapter.id)) progress.unlocked.push(chapter.id);
  save(); updateContinue();
  if ($('password-dialog').open) $('password-dialog').close();
  $('scene-kicker').textContent = chapter.level; $('scene-city').textContent = chapter.city; $('scene-story').textContent = chapter.story;
  $('scene-preview').showModal(); $('back-to-title').focus();
}
function closeScene() { $('scene-preview').close(); selectedId = null; returnTarget.focus({ preventScroll: true }); }
$('play-sahib').onclick = () => openPassword(chapters.find(chapter => chapter.id === 'sahib'), $('play-sahib'));
$('play-hoa').onclick = () => openPassword(chapters.find(chapter => chapter.id === 'hoa'), $('play-hoa'));
$('password-form').addEventListener('submit', event => {
  event.preventDefault();
  if (!selectedId) { closePassword(); return; }
  const result = resolvePassword($('password').value, selectedId);
  if (!result.ok) {
    const messages = { empty: 'Enter this level’s password to begin.', unknown: 'That password isn’t quite right. Give it another try.', 'wrong-chapter': 'That code belongs to a different character or level. Try the password for this selection.' };
    setMessage(messages[result.reason], true); $('password').focus(); return;
  }
  $('password').value = ''; showScene(result.chapter);
});
$('password').addEventListener('input', () => { if ($('password-message').classList.contains('error')) setMessage('Your story is waiting.'); });
$('show-password').onclick = () => {
  const show = $('password').type === 'password'; $('password').type = show ? 'text' : 'password';
  $('show-password').textContent = show ? 'HIDE' : 'SHOW'; $('show-password').setAttribute('aria-label', show ? 'Hide password' : 'Show password'); $('show-password').setAttribute('aria-pressed', String(show));
};
$('close-password').onclick = closePassword; $('back-password').onclick = closePassword;
$('password-dialog').addEventListener('cancel', event => { event.preventDefault(); closePassword(); });
$('chapters').onclick = () => {
  $('chapter-list').replaceChildren(...chapters.map(chapter => {
    const unlocked = progress.unlocked.includes(chapter.id), button = document.createElement('button');
    button.className = `chapter-button${unlocked ? ' unlocked' : ''}`; button.dataset.chapter = chapter.id;
    const content = document.createElement('span'), kicker = document.createElement('small'), city = document.createElement('strong'), badge = document.createElement('span');
    kicker.textContent = chapter.level; city.textContent = chapter.name; badge.textContent = unlocked ? 'PLAY ↗' : 'ENTER PASSWORD →'; badge.className = 'badge';
    content.append(kicker, city); button.append(content, badge);
    button.onclick = () => {
      $('chapter-dialog').close(); returnTarget = $('chapters');
      if (unlocked) showScene(chapter); else openPassword(chapter, $('chapters'));
    };
    return button;
  })); $('chapter-dialog').showModal();
};
$('close-chapters').onclick = () => { $('chapter-dialog').close(); $('chapters').focus(); };
$('back-to-title').onclick = closeScene;
$('scene-preview').addEventListener('cancel', event => { event.preventDefault(); closeScene(); });
$('continue').onclick = () => {
  const chapter = chapters.find(chapter => chapter.id === progress.active);
  if (chapter) { returnTarget = $('continue'); showScene(chapter); }
};
$('music').onclick = async () => {
  $('music').disabled = true;
  try {
    if (music.active) music.stop(); else await music.start();
    $('music').innerHTML = `<span aria-hidden="true">♫</span> Music ${music.active ? 'on' : 'off'}`;
    $('music').setAttribute('aria-pressed', String(music.active)); $('music').setAttribute('aria-label', `Turn music ${music.active ? 'off' : 'on'}`);
  } catch { $('music').textContent = 'Music unavailable'; }
  finally { $('music').disabled = false; }
};
document.addEventListener('visibilitychange', () => { if (music.context) { if (document.hidden) music.context.suspend().catch(() => {}); else if (music.active) music.context.resume().catch(() => {}); } });
window.addEventListener('pagehide', () => music.stop());
updateContinue();
