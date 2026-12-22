import { TownWorld, MAPS, drawSprite } from './world.mjs';
import { ChessChallenge, PipeChallenge, element } from './puzzle-views.mjs';
import { MovieHangman } from './hangman.mjs';
import { SurfChallenge } from './surf-view.mjs?v=pixel-1';
import { GAME_CONFIG, whatsappLink } from './config.mjs?v=pixel-1';
import { KnockoutScene, DepartureScene } from './story-scenes.mjs';
import { sceneMusic } from './scene-music.mjs';
import { evaluatePipes } from './pipes.mjs';
import { hangmanMarkup } from './hangman-art.mjs';
import { prepareCanvas } from './canvas.mjs';
import { OakwoodScene, nextOakwoodStage, upgradeFinale } from './oakwood.mjs';
import { LeipzigScene } from './leipzig-scenes.mjs';
import { box, oval, dreamworks, seated } from './scene-art.mjs';
import { copyText } from './clipboard.mjs';
const button = (text, action, className = 'game-button') => { const node = element('button', className, text); node.onclick = action; return node; };

export class Adventure {
  constructor(gameCase, store, onExit, onRequestChapter, onChime, onSceneMusic = () => {}, onReset = () => {}) {
    this.store = store; this.onExit = onExit; this.onRequestChapter = onRequestChapter; this.onChime = onChime; this.onSceneMusic = onSceneMusic; this.onReset = onReset; this.active = false;
    this.root = element('section', 'adventure'); this.root.id = 'adventure'; this.root.hidden = true; gameCase.append(this.root);
    this.dialog = element('dialog', 'story-dialog'); this.dialog.id = 'story-dialog'; this.dialog.setAttribute('aria-label', 'Character conversation'); document.body.append(this.dialog);
    this.dialog.addEventListener('cancel', () => { this.dialogueToken++; this.world?.pause(false); });
  }
  start(chapter) {
    this.stop(); this.active = true; this.chapter = chapter; this.store.unlock(chapter.id); this.state = { ...this.store.level(chapter.id) };
    if (['sahib', 'hoa'].includes(chapter.id) && this.state.arcRevision !== 2) {
      this.set({ arcRevision: 2, phase: 'explore', position: null, chessHistory: [], chessMoves: 0, chessWon: false, rotations: null, punchDone: false, departureDone: false });
    }
    if(chapter.id==='halong'){const patch=upgradeFinale(this.state,this.store.data.completed.includes('halong'),GAME_CONFIG.surfTarget);if(Object.keys(patch).length)this.set(patch);}
    if (chapter.id === 'leipzig' && this.state.leipzigRevision !== 1) {
      if (['cinema','puzzle','reward','ticket','done','movie-memory'].includes(this.state.phase)) this.set({ leipzigRevision:1,introDone:true,metFriend:true,cinemaVisited:true,escortingCinema:false });
      else this.set({ leipzigRevision:1,phase:'leipzig-arrival',introStage:'trains',introDone:false,metFriend:false,escortingCinema:false });
    }
    if (!this.state.phase) this.state.phase = this.store.data.completed.includes(chapter.id) ? 'done' : chapter.id === 'halong' ? 'surf' : 'explore';
    this.session = new AbortController(); this.dialogueToken = 0; this.hangmanKeyInstalled = false; this.root.hidden = false;
    this.root.innerHTML = '<div class="level-heading"><div><p class="eyebrow quest-kicker"></p><h2 class="quest-city"></h2></div><button class="level-exit">← TITLE</button></div><p class="quest-objective" role="status"></p><div class="ticket-pocket"></div><div class="world-shell"><canvas id="town-map" tabindex="0" class="town-map" aria-label="Town exploration. Tap the path to walk, or tap a character to walk over and talk. Arrow keys move; Enter talks."></canvas><div class="map-actions"></div><p class="map-help">Tap the path to walk. Tap a character to talk.</p></div><div id="level-body" class="level-body"></div>';
    this.query('.quest-kicker').textContent = chapter.level; this.query('.quest-city').textContent = chapter.city; this.query('.level-exit').onclick = () => this.onExit(); this.body = this.query('#level-body');
    const info = element('aside', 'quest-info'); info.append(this.query('.quest-objective'),this.query('.ticket-pocket')); this.root.append(info); this.root.parentElement.dataset.playing = 'true';
    document.body.classList.add('playing');
    const controls=element('div','level-controls'), city=button('← CITY',()=>{this.set({phase:'explore'});this.render();},'level-city');city.setAttribute('aria-label','Explore the city');
    const reset=button('↺',()=>this.onReset(),'level-reset');reset.setAttribute('aria-label','Reset all progress');controls.append(city,this.query('.level-exit'),reset);this.query('.level-heading').append(controls);
    const portraits = element('div', 'player-portraits');
    for (const id of chapter.id === 'sahib' || chapter.id === 'hoa' ? [chapter.id] : ['sahib', 'hoa']) { const image = element('img'); image.src = `./assets/portraits/${id}.webp`; image.alt = id === 'sahib' ? 'Sahib' : 'Hoa'; portraits.append(image); }
    this.query('.level-heading>div').prepend(portraits);
    window.addEventListener('keydown', event => { if (this.chapter.id !== 'leipzig' || this.state.phase !== 'puzzle' || this.dialog.open || ['INPUT', 'TEXTAREA'].includes(event.target.tagName)) return; const letter = event.key.toUpperCase(); if (letter.length === 1 && letter >= 'A' && letter <= 'Z') { event.preventDefault(); this.guess(letter); } }, { signal: this.session.signal });
    this.render(); this.root.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  query(selector) { return this.root.querySelector(selector); }
  set(patch) { this.state = { ...this.state, ...patch }; this.store.update(this.chapter.id, patch); }
  objective(text) { this.query('.quest-objective').textContent = text; }
  stop() {
    this.active = false; this.world?.destroy(); this.world = null; this.puzzle?.destroy(); this.puzzle = null; this.surf?.destroy(); this.surf = null;
    this.cinematic?.destroy(); this.cinematic = null; this.onSceneMusic('adventure');
    this.root.parentElement.dataset.playing = 'false';
    document.body.classList.remove('playing');
    this.session?.abort(); if (this.dialog.open) this.dialog.close(); this.root.hidden = true;
  }
  clearViews() { this.world?.destroy(); this.world = null; this.puzzle?.destroy(); this.puzzle = null; this.surf?.destroy(); this.surf = null; this.cinematic?.destroy(); this.cinematic = null; this.body.replaceChildren(); }
  render() {
    this.clearViews(); this.query('.world-shell').hidden = this.state.phase !== 'explore';
    this.root.dataset.phase = this.state.phase; this.root.dataset.chapter = this.chapter.id;
    this.query('.quest-city').textContent=this.chapter.id==='halong'&&['oakwood','done'].includes(this.state.phase)?'Oakwood Island':this.chapter.id==='leipzig'&&['cinema','puzzle','movie-memory','ticket','reward'].includes(this.state.phase)?'Movie night':this.chapter.city;
    this.query('.level-city').hidden = ['explore','leipzig-arrival','movie-memory'].includes(this.state.phase) || !MAPS[this.chapter.id];
    const music = sceneMusic(this.chapter.id, this.state.phase, this.state); this.onSceneMusic(music.cue,music.intensity);
    this.query('.ticket-pocket').replaceChildren(...Object.entries(this.store.data.tickets).map(([id, code]) => element('span', 'ticket-chip', `${id === 'sahib' ? 'Sahib' : id === 'hoa' ? 'Hoa' : 'Movie'}: ${code}`)));
    if (this.state.phase === 'done') { if (this.chapter.id === 'halong') this.renderEnding(); else this.renderDone(); return; }
    if(this.state.phase==='oakwood'){this.renderOakwood();return;}
    if(this.state.phase==='leipzig-arrival'){this.renderLeipzigIntro();return;}
    if(this.state.phase==='movie-memory'){this.renderMovieMemory();return;}
    if(this.state.phase==='ticket'){this.renderTicket();return;}
    if (this.state.phase === 'reward') { this.renderReward(); return; }
    if (this.state.phase === 'explore') { this.renderTown(); return; }
    if (this.state.phase === 'cinema') { this.renderCinema(); return; }
    if (this.chapter.id === 'sahib') {
      if (this.state.chessWon) { this.set({ phase: 'reward' }); this.render(); return; }
      this.objective('White to play. Mate in three opens the IGI gate.');
      this.puzzle = new ChessChallenge(this.body, { history: this.state.chessHistory }, snapshot => { this.set({ chessHistory: snapshot.history, chessMoves: snapshot.round, chessWon: snapshot.won }); this.onSceneMusic('chess',snapshot.round/3); }, () => { if (!this.active) return; this.set({ phase: 'reward', chessWon: true }); this.onChime(); this.render(); });
    } else if (this.chapter.id === 'hoa') {
      this.objective('Connect IN → all three shapes → OUT.');
      this.puzzle = new PipeChallenge(this.body, this.state.rotations, rotations => { const pipeIntensity=evaluatePipes(rotations).powered.size/8; this.set({ rotations, pipeIntensity }); this.onSceneMusic('pipes',pipeIntensity); }, () => { this.set({ phase: 'reward' }); this.onChime(); this.render(); });
    } else if (this.chapter.id === 'leipzig') this.renderHangman();
    else this.renderSurf();
  }
  renderTown() {
    const id = this.chapter.id;
    if(id==='leipzig'&&!this.state.introDone){this.set({phase:'leipzig-arrival',introStage:this.state.introStage||'trains'});this.render();return;}
    this.objective(id === 'sahib' ? 'Talk to Monku, then face Anand at IGI.' : id === 'hoa' ? 'Meet Prof. Pierre Féniès at Nội Bài. Huyen is cheering you on.' : this.state.escortingCinema ? 'Three friends. One movie night. Off to the cinema!' : this.state.metFriend ? 'Sandeep is with you. Explore together or return to the cinema.' : 'Find Sandeep in the square.');
    this.world = new TownWorld(this.query('#town-map'), id, this.state.position, poi => this.interact(poi), position => this.set({ position }), message => this.query('.map-help').textContent = message, { friendJoined: this.state.metFriend, friendFromSquare: this.state.escortingCinema, graduation: this.state.graduationReady });
    this.query('.town-atmosphere')?.remove(); this.query('#town-map').after(element('p', 'town-atmosphere', MAPS[id].landmarks || ''));
    this.query('.map-tools')?.remove();const tools=element('div','map-tools'), overview=button('MAP',()=>{this.world.toggleOverview();overview.textContent=this.world.overview?'ZOOM IN':'MAP';overview.setAttribute('aria-pressed',String(this.world.overview));},'map-overview');overview.setAttribute('aria-label','Show entire city map');overview.setAttribute('aria-pressed','false');tools.append(overview);this.query('#town-map').after(tools);
    this.query('#town-map').setAttribute('aria-label', MAPS[id].city + '. ' + (MAPS[id].landmarks || 'Town square and cinema') + (id === 'leipzig' && this.state.metFriend ? '. Sahib, Hoa and Sandeep are walking together.' : '. Tap a character to walk over and talk.'));
    this.query('.map-actions').replaceChildren(...MAPS[id].pois.filter(poi => !poi.ambient && !(id === 'leipzig' && this.state.metFriend && poi.id === 'friend')).map(poi => button(`${poi.name} ↗`, () => this.world?.visit(poi.id), 'map-action')));
    if (id === 'leipzig' && this.state.escortingCinema) {
      this.query('.map-actions').replaceChildren(element('p', 'party-notice', 'SAHIB + HOA + SANDEEP → CINEMA'));
      this.world.escortToCinema();
    }
  }
  talk(speaker, lines, actionLabel = 'Back to the town', onDone = () => {}) {
    this.world?.pause(true); const token = ++this.dialogueToken; let line = 0;
    const show = () => {
      this.dialog.replaceChildren(); const header = element('div', 'speaker-heading'), avatar = element('div', 'speaker-avatar');
      if(speaker==='Sahib & Hoa'){const canvas=element('canvas');const ctx=prepareCanvas(canvas,60,64);drawSprite(ctx,2,5,'sahib-graduate',1.6);drawSprite(ctx,31,5,'hoa-graduate',1.6);avatar.append(canvas);} else if (speaker === 'Sahib' || speaker === 'Hoa') { const image = element('img'); image.src = `./assets/portraits/${speaker.toLowerCase()}.webp`; image.alt = ''; avatar.append(image); }
      else { const canvas = element('canvas');const ctx=prepareCanvas(canvas,60,64); const sprites = { Anand: 'anand', Monku: 'monku', Huyen: 'huyen', 'Prof. Pierre Féniès': 'professor', 'Chole bhature wala': 'vendor', 'Bún chả vendor': 'vendor' }; drawSprite(ctx, 13, 0, sprites[speaker] || 'friend', 2); avatar.append(canvas); }
      header.append(avatar, element('h2', '', speaker)); this.dialog.append(header, element('p', 'story-line', lines[line]));
      const next = button(line === lines.length - 1 ? actionLabel : 'NEXT →', () => { if (token !== this.dialogueToken || !this.active) return; if (line < lines.length - 1) { line++; show(); } else { this.dialog.close(); this.world?.pause(false); onDone(); } }); next.id = 'dialogue-next'; this.dialog.append(next); next.focus();
    };
    show(); if (!this.dialog.open) this.dialog.showModal();
  }
  interact(poi) {
    const id = this.chapter.id;
    if (poi.ambient) { this.talk(poi.name,[poi.lines[Math.floor(Math.random()*poi.lines.length)]]);return; }
    if (id === 'sahib' && poi.id === 'boss') this.talk('Anand', ['Oye Sahib, b***c***! IGI mein ghusna hai? Main bolun tabhi gate khulega. Samjha, ch****?', 'Ticket chahiye toh board pe aa. Teen chaal mein checkmate kar, warna yahin baith. Yeh gate abhi bhi mera hai! Sahib, lod**!'], 'TAKE THE CHESS CHALLENGE →', () => { this.set({ phase: 'puzzle' }); this.render(); });
    else if (id === 'sahib') this.talk('Monku', ['Bhai, Anand b***c*** phir IGI ka gatekeeper ban gaya? Is ch**** ko teen moves mein seedha kar. Tu nikal, duniya tera wait kar rahi hai!', 'Apna ghoda aur queen dekh. Is s**** ke king ko saans lene ki jagah hi mat de. Main yahin hoon, bhai!']);
    else if (id === 'hoa' && poi.id === 'admissions') this.talk('Prof. Pierre Féniès', ['Hoa, welcome. Before you board at Nội Bài, there is one operations test for your exchange programme.', 'Rotate the pipes to carry the flow from IN, through the circle, triangle and square, to OUT. When all three shapes are connected, their hidden letters will appear.'], 'TAKE THE ASSESSMENT →', () => { this.set({ phase: 'puzzle' }); this.render(); });
    else if (id === 'hoa') this.talk('Huyen', ['Hoa! You have worked so hard for this. I know you can do it!', 'Take a breath. I’m cheering for you all the way. Your next adventure is waiting!']);
    else if (poi.id === 'friend') this.talk('Sandeep', ['Congratulations, Sahib and Hoa! You have graduated! Look at you in your caps and gowns.'], 'LET’S CELEBRATE →', () => this.talk('Sahib & Hoa', ['Let’s celebrate with a movie!'], 'SANDEEP’S TURN →', () => this.talk('Sandeep', ['Yeah, that’s fun! I’m in.'], 'OFF TO A MOVIE NIGHT →', () => { this.set({ metFriend:true,escortingCinema:true });this.render(); })));
    else if (!this.state.metFriend) this.talk('Cinema usher', ['Sandeep is waiting in the square. Go say hello, then come back together.']);
    else if (this.state.escortingCinema) this.enterCinema();
    else this.talk('Cinema usher', ['Three seats. A little popcorn. One story to remember.'], 'STEP INTO THE SCREENING →', () => this.enterCinema());
  }
  enterCinema() { this.set({ phase:this.state.cinemaVisited?'cinema':'movie-memory',movieId:this.state.movieId||'dragon',cinemaVisited:true,escortingCinema:false,graduationReady:false });this.render(); }
  renderLeipzigIntro(){
    const stage=this.state.introStage||'trains';this.objective(stage==='graduation'?'A little time later: graduation at HHL Leipzig.':'Two arrivals. One meeting at HHL Leipzig.');
    this.cinematic=new LeipzigScene(this.body,stage,()=>{if(!this.active)return;if(stage==='trains')this.set({introStage:'meeting'});else if(stage==='meeting')this.set({introStage:'graduation'});else this.set({phase:'explore',introDone:true,graduationReady:true,position:{x:10,y:6}});this.render();});
  }
  renderMovieMemory(){this.objective('A different place, some time later. A movie night worth remembering.');this.cinematic=new LeipzigScene(this.body,'later',()=>{if(!this.active)return;this.set({phase:'cinema'});this.render();});}
  renderCinema() {
    this.objective('Three friends, seated together. A movie night from later in your story.');
    const canvas=element('canvas','cinema-canvas'),ctx=prepareCanvas(canvas,384,480);canvas.setAttribute('aria-label',this.state.movieId==='dragon'?'The three friends sit facing a cinema screen showing the DreamWorks moon and fishing-boy logo.':'The three friends sit facing a new movie screening.');
    box(ctx,0,0,384,480,'#25283e');box(ctx,29,35,326,244,'#e4dfcd',3);box(ctx,36,42,312,230,'#294b76');
    if(this.state.movieId==='dragon')dreamworks(ctx,192,146,1.25);else{oval(ctx,269,104,23,23,'#e8dcc2');for(let i=0;i<6;i++)box(ctx,48+i*52,181-i%3*24,42,75+i%3*24,'#697d98',3);}
    for(let i=0;i<5;i++){box(ctx,i*6,25,6,270,i%2?'#95647c':'#76495f');box(ctx,354+i*6,25,6,270,i%2?'#95647c':'#76495f');}
    for(let row=0;row<2;row++)for(let i=0;i<6;i++)box(ctx,10+i*64,398+row*43,46,33,'#754b62',6);
    seated(ctx,80,304,'sahib',2.8,true);seated(ctx,166,304,'hoa',2.8,true);seated(ctx,252,304,'friend',2.8,true);
    this.body.append(canvas,element('p','puzzle-copy','The lights come back on. What was that movie?'),button('STEP OUTSIDE & GUESS →',()=>{this.set({phase:'puzzle',guessed:this.state.guessed||[]});this.render();}));
  }
  renderHangman() {
    this.hangman = new MovieHangman(this.state.movieId, this.state.guessed); if (this.hangman.won) { this.set({ phase: 'reward', moviePassword: this.hangman.movie.password }); this.render(); return; }
    this.objective('A vowel is given. Five mistakes allowed.'); this.onSceneMusic('hangman',this.hangman.wrong.length/5);this.set({guessed:[...this.hangman.guessed]});
    const figure=element('div','hangman-figure');figure.dataset.mistakes=this.hangman.wrong.length;figure.innerHTML=hangmanMarkup(this.hangman.wrong.length);figure.prepend(element('h2','hangman-title','Name the movie.'));this.body.append(figure);
    this.body.append(element('p', 'eyebrow', 'LEIPZIG · THE MOVIE MEMORY'), element('h2', '', 'Name that movie.'), element('p', 'puzzle-copy hangman-instructions', 'Tap a letter. Spaces are given. Ask Sandeep for a hint.'));
    const word = element('div', 'movie-word');
    for (const part of this.hangman.movie.title.toUpperCase().split(' ')) { const group = element('span', 'word-group'); for (const letter of part) { const slot = element('span', 'letter-slot', this.hangman.guessed.has(letter) || this.hangman.lost ? letter : ''); slot.setAttribute('aria-label', this.hangman.guessed.has(letter) ? letter : 'blank'); group.append(slot); } word.append(group); }
    this.body.append(word);
    const status = element('p', 'game-status', `${5 - this.hangman.wrong.length} guesses left · Wrong letters: ${this.hangman.wrong.join(' ') || 'none'}`); status.setAttribute('role', 'status'); this.body.append(status);
    if (this.hangman.lost) {
      this.body.append(element('p', 'puzzle-copy', `That one was “${this.hangman.movie.title}”. Sandeep grins: another movie, another chance.`), button('TRY A DIFFERENT MOVIE ↺', () => { const movieId = this.hangman.nextMovie(); this.set({ movieId, guessed: [], phase: 'cinema', movieHint: false }); this.render(); })); return;
    }
    const keyboard = element('div', 'letter-keyboard'); for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') { const key = button(letter, () => this.guess(letter), 'letter-key'); key.dataset.letter = letter; key.disabled = this.hangman.guessed.has(letter); if (key.disabled) key.classList.add(this.hangman.letters.includes(letter) ? 'correct' : 'wrong'); keyboard.append(key); } this.body.append(keyboard);
    const hint=button('HINT FROM SANDEEP', () => { this.set({ movieHint: true });this.talk('Sandeep',[this.hangman.movie.clue],'BACK TO THE MOVIE'); }, 'game-button secondary');hint.id='film-hint';keyboard.append(hint);
  }
  guess(letter) {
    if (!this.hangman || this.hangman.won || this.hangman.lost) return; this.hangman.guess(letter); this.set(this.hangman.snapshot());
    if (this.hangman.won) { this.set({ phase: 'reward', moviePassword: this.hangman.movie.password }); this.onChime(); this.render(); } else { this.body.replaceChildren(); this.renderHangman(); }
  }
  renderSurf() {
    if(this.state.surfWon){this.set({phase:'oakwood',ceremonyStage:'arrival'});this.render();return;}
    this.objective(`Ride together to ${GAME_CONFIG.surfTarget}. Jump sharks and duck low storm clouds.`);
    this.surf = new SurfChallenge(this.body, GAME_CONFIG.surfTarget, this.state.best, best => this.set({ best: Math.max(this.state.best || 0, best) }), () => { this.set({ phase: 'oakwood', ceremonyStage: 'arrival', surfWon: true, best: GAME_CONFIG.surfTarget }); this.onChime(); this.render(); }, (status,score) => { if(this.active)this.onSceneMusic(status==='running'?'surf':['won','landing'].includes(status)?'triumph':'halong',score/GAME_CONFIG.surfTarget); }, () => this.set({surfWon:true,best:GAME_CONFIG.surfTarget}));
  }
  renderOakwood(){
    const stage=this.state.ceremonyStage||'arrival';if(stage==='kiss'&&!this.state.eyesDone){this.set({ceremonyStage:'eyes'});this.render();return;}this.objective(['dinner','envelope'].includes(stage)?'A ballroom dinner. An envelope. One last surprise.':'Sahib & Hoa. One forever.');
    const advance=()=>{if(!this.active)return;const next=nextOakwoodStage(stage);if(next==='letter'){this.store.complete('halong');this.set({phase:'done',ceremonyStage:'letter'});}else this.set({ceremonyStage:next,...(stage==='eyes'?{eyesDone:true}:{})});this.render();};
    this.cinematic=new OakwoodScene(this.body,stage,advance,()=>{this.onChime();this.onSceneMusic('letter');});
  }
  renderReward() {
    this.objective(this.chapter.id === 'sahib' ? 'Checkmate. Time for one last little scene.' : this.chapter.id === 'hoa' ? 'Assessment passed. Pack a little courage for your next chapter.' : 'A movie remembered. A new adventure begins.');
    if (this.chapter.id === 'sahib' && !this.state.punchDone) { this.renderPunch(); return; }
    if (this.chapter.id === 'hoa' && !this.state.departureDone) { this.renderDeparture(); return; }
    if (this.chapter.id === 'sahib') this.cinematic = new KnockoutScene(this.body, true, () => {}, () => {});
    if (this.chapter.id === 'hoa') this.cinematic = new DepartureScene(this.body, true, () => {}, () => {});
    if(this.cinematic){this.cinematic.section.append(button('VIEW YOUR TICKET →',()=>{this.set({phase:'ticket'});this.render();}));return;}
    this.renderTicket();
  }
  renderTicket(){
    this.objective('Your ticket is ready. A new chapter is waiting.');
    this.body.append(element('h2', '', this.chapter.id === 'hoa' ? 'Exchange approved.' : this.chapter.id === 'leipzig' ? 'All aboard.' : 'A ticket out.'), element('p', 'puzzle-copy', this.chapter.id === 'leipzig' ? 'Sandeep hands you two cruise tickets. There is a whole new shore waiting.' : this.chapter.id === 'hoa' ? 'Prof. Pierre Féniès approves your exchange. Huyen waves as you head through Nội Bài to your flight.' : 'The IGI gate is finally open. Delhi is behind you, and a new beginning is on your ticket.'), this.ticket(), button('TAKE THE TICKET →', () => { const code = this.chapter.id === 'sahib' ? 'Leipzig' : this.chapter.id === 'hoa' ? 'HHL' : this.state.moviePassword || 'HTTYD'; this.store.complete(this.chapter.id, code); this.set({ phase: 'done' }); this.render(); }));
  }
  ticket() {
    const card = element('div', 'boarding-pass'); card.append(element('p', 'eyebrow', this.chapter.id === 'leipzig' ? 'CRUISE · TWO PASSENGERS' : 'BOARDING PASS · ONE NEW BEGINNING'), element('h3', '', this.chapter.id === 'leipzig' ? 'HA LONG BAY' : 'LEIPZIG'), element('p', '', this.chapter.id === 'sahib' ? 'Sahib' : this.chapter.id === 'hoa' ? 'Hoa' : 'Sahib + Hoa'), element('small', '', this.chapter.id === 'leipzig' ? 'NEXT LEVEL PASSWORD' : 'YOUR HALF OF THE PASSWORD'), element('strong', 'password-reveal', this.chapter.id === 'sahib' ? 'Leipzig' : this.chapter.id === 'hoa' ? 'HHL' : this.state.moviePassword || this.store.data.tickets.leipzig || 'HTTYD')); return card;
  }
  renderPunch() {
    this.cinematic = new KnockoutScene(this.body, false, () => this.onSceneMusic('swagger'), () => { if (!this.active) return; this.set({ punchDone: true }); this.render(); });
  }
  renderDeparture() {
    this.cinematic = new DepartureScene(this.body, false, () => this.onSceneMusic('takeoff'), () => { if (!this.active) return; this.set({ departureDone: true }); this.render(); });
  }
  renderDone() {
    if(['sahib','hoa'].includes(this.chapter.id)){this.renderTicketJoiner();return;}
    this.objective('A milestone reached. Your ticket and progress are saved.'); this.body.append(element('h2', '', 'Ticket secured.'), this.ticket());
    if (this.chapter.id === 'leipzig') this.body.append(element('p', 'puzzle-copy', 'Keep the movie initials. Any of the three film passwords can take you to the next shore.'), button('SAIL TO THE NEXT CHAPTER →', () => this.onRequestChapter('halong')));
    this.body.append(button('REPLAY THIS CHAPTER ↺', () => { this.set({ phase: 'explore', chessHistory: [], chessMoves: 0, chessWon: false, rotations: null, guessed: [], movieId: 'dragon', movieHint: false, metFriend: false, introDone:false, introStage:'trains', graduationReady:false, cinemaVisited: false, escortingCinema: false, punchDone: false, departureDone: false, position: null }); this.render(); }, 'game-button secondary'));
  }
  renderTicketJoiner(){
    this.objective('Your progress is saved. Bring both ticket codes together.');
    const ownName=this.chapter.id==='sahib'?'Sahib':'Hoa',ownCode=this.store.data.tickets[this.chapter.id];const section=element('section','ticket-joiner');section.append(element('p','earned-ticket',ownCode?ownName+'’s ticket · '+ownCode:ownName+'’s beginning completed'),element('h2','','Bring your codes together.'),element('p','puzzle-copy','You can each play your own beginning. Enter both ticket codes to continue together.'));
    const form=element('form','ticket-code-form'),fields={};
    const status=element('p','game-status ticket-code-status');status.id='ticket-code-status';status.setAttribute('role','status');
    for(const id of ['sahib','hoa']){
      const name=id==='sahib'?'Sahib':'Hoa',group=element('div','ticket-code-group'),label=element('label','',name+'’s ticket code'),row=element('div','ticket-code-row'),input=element('input','ticket-code-input');input.id='ticket-code-'+id;input.type='text';input.placeholder='Enter code';input.autocomplete='off';input.autocapitalize='none';input.spellcheck=false;input.value=this.store.data.tickets[id]||this.state.ticketDraft?.[id]||'';input.setAttribute('aria-describedby','ticket-code-status');label.htmlFor=input.id;fields[id]=input;
      input.oninput=()=>{this.set({ticketDraft:{sahib:fields.sahib?.value||'',hoa:fields.hoa?.value||''}});status.textContent='';status.classList.remove('error');input.setAttribute('aria-invalid','false');};
      const replay=button('GET CODE ↺',()=>{this.store.unlock(id);this.store.update(id,{arcRevision:2,phase:'explore',position:null,chessHistory:[],chessMoves:0,chessWon:false,rotations:null,punchDone:false,departureDone:false});this.onRequestChapter(id);},'game-button secondary');replay.type='button';replay.setAttribute('aria-label','Replay '+name+'’s arc to find the ticket code');
      row.append(input,replay);group.append(label,row);form.append(group);
    }
    const submit=element('button','game-button','CONTINUE TOGETHER →');submit.type='submit';form.append(submit,status);
    form.onsubmit=event=>{event.preventDefault();const result=this.store.combineTickets({sahib:fields.sahib.value,hoa:fields.hoa.value});if(result.ok){this.onRequestChapter('leipzig');return;}for(const id of ['sahib','hoa'])fields[id].setAttribute('aria-invalid',String(result.ids.includes(id)));const names=result.ids.map(id=>id==='sahib'?'Sahib':'Hoa').join(' and ');status.textContent=result.reason==='missing'?'Add '+names+'’s ticket code. Ask your partner or use GET CODE to replay that beginning.':'Check '+names+'’s ticket code. Ask your partner or use GET CODE to find it again.';status.classList.add('error');fields[result.ids[0]].focus();};
    section.append(form,element('p','ticket-replay-note','GET CODE replays the selected beginning. Your other progress stays saved.'));this.body.append(section);
    this.body.append(button('REPLAY THE CELEBRATION ↺',()=>{this.set({phase:'reward',punchDone:false,departureDone:false});this.render();},'game-button secondary'));
  }
  renderEnding() {
    this.objective('A letter from Sandeep. An adventure to remember.');const ending=element('section','gift-ending');ending.id='gift-ending';
    ending.append(element('p','eyebrow','AN ENVELOPE FROM SANDEEP'),element('h2','','With lots of love.'),element('p','ending-score','Sahib & Hoa. One forever.'));
    const letter=element('article','gift-letter');letter.id='gift-letter';
    for(const paragraph of GAME_CONFIG.giftMessage.split(String.fromCharCode(10,10))){const match=paragraph.match(/^[*][*](.+)[*][*]$/);const p=element('p',match?'gift-section':'',match?'':paragraph);if(match)p.append(element('strong','',match[1]));letter.append(p);}ending.append(letter);
    const reveal=element('section','gift-reveal');reveal.append(element('hr'));for(const paragraph of GAME_CONFIG.giftReveal.split(String.fromCharCode(10,10)))reveal.append(element('p','',paragraph));
    const signal=element('a','game-button signal-button',GAME_CONFIG.signalLabel);signal.id='signal-button';signal.href=whatsappLink();signal.target='_blank';signal.rel='noopener noreferrer';
    const status=element('p','game-status copy-status');status.id='copy-status';status.setAttribute('role','status');
    const fallback=element('textarea','message-copy-text');fallback.id='message-copy-text';fallback.value=GAME_CONFIG.whatsappMessage;fallback.readOnly=true;fallback.hidden=true;fallback.setAttribute('aria-label','Secret wedding message. Select this text to copy.');
    const copy=button('COPY MESSAGE ⧉',async()=>{copy.disabled=true;const ok=await copyText(GAME_CONFIG.whatsappMessage);if(!this.active||!copy.isConnected)return;copy.disabled=false;if(ok){fallback.hidden=true;status.textContent='Copied. Paste it into your chat with Sandeep, then tap Send.';}else{fallback.hidden=false;status.textContent='Press and hold the message below to copy it, then paste it into your chat with Sandeep.';fallback.focus({preventScroll:true});fallback.select();}},'game-button secondary');copy.id='copy-message';
    reveal.append(element('p','signal-instructions',GAME_CONFIG.signalInstructions),signal,copy,status,fallback);ending.append(reveal);
    ending.append(button('REPLAY THE WEDDING ↺',()=>{this.set({phase:'oakwood',ceremonyStage:'arrival',eyesDone:false});this.render();},'game-button secondary'),button('RIDE ANOTHER WAVE ↺',()=>{this.set({phase:'surf',ceremonyStage:'arrival',surfWon:false,eyesDone:false});this.render();},'game-button secondary'));this.body.append(ending);
  }
}
