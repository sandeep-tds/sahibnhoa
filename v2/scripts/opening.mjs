import { chapters, resolvePassword } from './passwords.mjs';
import { TitleMusic } from './audio.mjs?v=enter-1';
import { ProgressStore } from './progress.mjs';
import { Adventure } from './adventure.mjs?v=pixel-1';
const $ = id => document.getElementById(id);
const music = new TitleMusic();
const MUSIC_KEY='sahib-hoa-v2-music';
let musicEnabled=true,entered=false,observedAudio=null;
try{musicEnabled=localStorage.getItem(MUSIC_KEY)!=='off';}catch{}
const store = new ProgressStore(), titleScreen = document.querySelector('.title-screen');
let selectedId = null, directCityChapter = null, returnTarget = $('play-sahib');
const adventure = new Adventure(document.querySelector('.game-case'), store, returnTitle, requestChapter, () => { if (music.active) [72, 76, 79].forEach((note, index) => music.tone(note, music.context.currentTime + index * .07, .25, 'triangle', .045, 3000)); }, (cue,intensity=0) => { music.setMode(cue); music.setIntensity(intensity); $('music').dataset.track = music.mode; $('music').dataset.intensity=music.intensity.toFixed(2); }, openReset);
function updateContinue() {
  $('continue').hidden = !store.data.active;
  const chapter = chapters.find(chapter => chapter.id === store.data.active);
  if (chapter) $('continue-detail').textContent = 'Return to your saved chapter';
}
function setMessage(message, error = false) {
  $('password-message').textContent = message; $('password-message').classList.toggle('error', error);
  $('password').setAttribute('aria-invalid', String(error));
}
function openPassword(chapter, origin, enterCity = false) {
  directCityChapter = enterCity ? chapter.id : null;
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
  $('password-dialog').close(); selectedId = null; directCityChapter = null; $('password').value = ''; returnTarget.focus({ preventScroll: true });
}
function showScene(chapter, enterCity = directCityChapter === chapter.id) {
  if ($('password-dialog').open) $('password-dialog').close();
  if (enterCity && chapter.id !== 'halong') store.update(chapter.id,{phase:'explore'});
  directCityChapter = null;
  titleScreen.hidden = true; adventure.start(chapter); updateContinue();
}
function returnTitle() { adventure.stop(); titleScreen.hidden = false; selectedId = null; updateContinue(); window.scrollTo({ top: 0, behavior: 'instant' }); returnTarget.focus({ preventScroll: true }); }
function requestChapter(id) {
  returnTitle(); const chapter = chapters.find(chapter => chapter.id === id); if (!chapter) return;
  if (store.data.unlocked.includes(id)) showScene(chapter); else openPassword(chapter, id === 'sahib' ? $('play-sahib') : id === 'hoa' ? $('play-hoa') : $('chapters'));
}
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
    const unlocked = store.data.unlocked.includes(chapter.id), button = document.createElement('button');
    button.className = `chapter-button${unlocked ? ' unlocked' : ''}`; button.dataset.chapter = chapter.id;
    const content = document.createElement('span'), kicker = document.createElement('small'), city = document.createElement('strong'), badge = document.createElement('span');
    kicker.textContent = chapter.level; city.textContent = unlocked ? chapter.city + ' · ' + chapter.name : chapter.name; badge.textContent = store.data.completed.includes(chapter.id) ? 'DONE ↗' : unlocked ? 'PLAY ↗' : 'ENTER PASSWORD →'; badge.className = 'badge';
    content.append(kicker, city); button.append(content, badge);
    button.onclick = () => {
      $('chapter-dialog').close(); returnTarget = $('chapters');
      if (unlocked) showScene(chapter); else openPassword(chapter, $('chapters'));
    };
    return button;
  })); $('chapter-dialog').showModal();
};
$('close-chapters').onclick = () => { $('chapter-dialog').close(); $('chapters').focus(); };
$('continue').onclick = () => {
  const chapter = chapters.find(chapter => chapter.id === store.data.active);
  if (chapter) { returnTarget = $('continue'); showScene(chapter); }
};
function openReset(origin = $('reset-shortcut')) {
  for (const id of ['password-dialog','chapter-dialog']) if ($(id).open) $(id).close();
  returnTarget = origin; returnTitle(); $('reset-dialog').showModal(); $('cancel-reset').focus();
}
function closeReset() { $('reset-dialog').close(); returnTarget.focus(); }
$('reset-progress').onclick = () => openReset($('reset-progress'));
$('reset-shortcut').onclick = () => openReset($('reset-shortcut'));
$('cancel-reset').onclick = closeReset;
$('reset-dialog').addEventListener('cancel',event=>{event.preventDefault();closeReset();});
$('confirm-reset').onclick = () => {
  adventure.stop(); store.reset(); selectedId=null; directCityChapter=null; returnTarget=$('play-sahib');
  $('reset-dialog').close(); titleScreen.hidden=false; updateContinue();
  $('reset-status').hidden=false; $('reset-status').textContent='All progress reset. Choose a character to begin again.';
  history.replaceState(null,'',location.pathname); $('play-sahib').focus();
};
function showMusicState(){
  const control=$('music');control.replaceChildren();const symbol=document.createElement('span');symbol.textContent='♫';symbol.setAttribute('aria-hidden','true');control.append(symbol,document.createTextNode('Music '+(musicEnabled?'on':'off')));
  const playing=music.active&&music.context?.state==='running';
  control.setAttribute('aria-pressed',String(musicEnabled));control.setAttribute('aria-label','Turn music '+(musicEnabled?'off':'on'));control.dataset.state=playing?'playing':musicEnabled?'ready':'muted';
}
function saveMusicPreference(){try{localStorage.setItem(MUSIC_KEY,musicEnabled?'on':'off');}catch{}}
function startMusic(){
  if(!entered||!musicEnabled)return;
  try{
    // Start sources inside the gesture, before waiting for Android to resume.
    const started=music.start();
    if(observedAudio!==music.context){observedAudio=music.context;observedAudio.addEventListener('statechange',showMusicState);}
    started.then(()=>{if(!musicEnabled)music.stop();showMusicState();}).catch(()=>{showMusicState();});
  }catch{showMusicState();}
  showMusicState();
}
function startOnGesture(event){if(!entered||!musicEnabled||event.target?.closest?.('#music'))return;startMusic();}
document.addEventListener('pointerup',startOnGesture,{capture:true});
document.addEventListener('touchend',startOnGesture,{capture:true});
document.addEventListener('click',startOnGesture,{capture:true});
document.addEventListener('keydown',startOnGesture,{capture:true});
$('enter-game').onclick=()=>{
  if(entered)return;
  entered=true;startMusic();
  document.querySelector('.welcome-entry').hidden=true;
  document.querySelector('.entry-panel').hidden=false;
  document.querySelector('.topbar').hidden=false;
  document.querySelector('.game-case').classList.remove('awaiting-entry');
  $('play-sahib').focus({preventScroll:true});
  openRequestedChapter();
};
$('music').onclick=()=>{
  musicEnabled=!musicEnabled;saveMusicPreference();
  if(musicEnabled)startMusic();else music.stop();
  showMusicState();
};
showMusicState();
document.addEventListener('visibilitychange', () => { if (music.context) { if (document.hidden) music.context.suspend().catch(() => {}); else if (music.active) music.context.resume().catch(() => {}); } });
window.addEventListener('pagehide', () => music.stop());
updateContinue();
const requestedChapter=chapters.find(chapter=>chapter.id===new URLSearchParams(location.search).get('chapter'));
function openRequestedChapter(){if(requestedChapter){returnTarget=$('chapters');if(store.data.unlocked.includes(requestedChapter.id))showScene(requestedChapter,requestedChapter.id!=='halong');else openPassword(requestedChapter,$('chapters'),requestedChapter.id!=='halong');}}
