import test from 'node:test';
import assert from 'node:assert/strict';
import { createChessPosition, CHESS_STEPS } from '../v2/scripts/puzzle-views.mjs';
import { chooseAnandMove, findForcedMate, MIDGAME_FEN } from '../v2/scripts/chess-engine.mjs';
import { PIPE_INITIAL, PIPE_SOLUTION, PIPE_STATIONS, evaluatePipes, revealedPipeLetters } from '../v2/scripts/pipes.mjs';
import { MovieHangman, MOVIES } from '../v2/scripts/hangman.mjs';
import { SurfEngine } from '../v2/scripts/surf.mjs';
import { ProgressStore } from '../v2/scripts/progress.mjs';
import { MAPS, MAP_COLUMNS, MAP_ROWS, TownWorld, TownFollower, findPath } from '../v2/scripts/world.mjs';
import { resolvePassword } from '../v2/scripts/passwords.mjs';
import { GAME_CONFIG, whatsappLink } from '../v2/scripts/config.mjs';
import { OAKWOOD_STAGES, nextOakwoodStage, upgradeFinale } from '../v2/scripts/oakwood.mjs';
import { sceneMusic } from '../v2/scripts/scene-music.mjs';
import { SCREEN_CUES } from '../v2/scripts/music-cues.mjs';
import { TitleMusic } from '../v2/scripts/audio.mjs';
import { hangmanMarkup } from '../v2/scripts/hangman-art.mjs';
test('the midgame solution is legal and ends in checkmate', () => {
  const game = createChessPosition();
  for (const step of CHESS_STEPS) { assert.ok(game.move(step.white)); if (step.black) assert.ok(game.move(step.black)); }
  assert.equal(game.isCheckmate(), true);
  for (let round = 0; round < 3; round++) assert.equal(createChessPosition(round).turn(), 'w');
});
test('the initial midgame is a forced mate in exactly three white moves', () => {
  const game = createChessPosition();
  assert.equal(findForcedMate(game, 1), null);
  assert.equal(findForcedMate(game, 2), null);
  const mate = findForcedMate(game, 3);
  assert.equal(mate.distance, 3);
  assert.deepEqual(mate.line, ['Nh6+', 'Kh8', 'Qg8+', 'Rxg8', 'Nf7#']);
  assert.equal(game.fen(), MIDGAME_FEN, 'search leaves the player position untouched');
});
test('an alternative legal move is accepted, Anand replies legally, and history restores the board', () => {
  const game = createChessPosition();
  assert.equal(game.move({ from: 'a1', to: 'b1' }).san, 'Rb1');
  const beforeReply = game.fen(), reply = chooseAnandMove(game);
  assert.equal(game.fen(), beforeReply, 'opponent search does not change the position');
  assert.ok(game.moves().includes(reply.san));
  game.move(reply);
  const restored = createChessPosition(game.history());
  assert.equal(restored.fen(), game.fen());
  assert.deepEqual(restored.history(), game.history());
  assert.equal(restored.turn(), 'w');
  assert.equal(createChessPosition(['Rb1']).turn(), 'b', 'an interrupted turn resumes with Anand');
});
test('the operations route connects every required station and the outlet', () => {
  assert.equal(evaluatePipes(PIPE_INITIAL).solved, false);
  const solved = evaluatePipes(PIPE_SOLUTION); assert.equal(solved.solved, true);
  for (const index of [5, 2, 7, 11]) assert.ok(solved.powered.has(index));
  const broken = [...PIPE_SOLUTION]; broken[11] = 2; assert.equal(evaluatePipes(broken).solved, false);
});
test('the three shapes hide their letters until the entire route is connected', () => {
  assert.deepEqual(PIPE_STATIONS.map(station => station.shape), ['circle', 'triangle', 'square']);
  assert.equal(revealedPipeLetters(PIPE_INITIAL), '');
  assert.equal(revealedPipeLetters(PIPE_SOLUTION), 'HHL');
  const broken = [...PIPE_SOLUTION]; broken[11] = 2;
  assert.equal(revealedPipeLetters(broken), '');
});
test('hangman loses after five wrong guesses and retries with another movie', () => {
  const game = new MovieHangman(); for (const letter of 'BCEFJ') game.guess(letter);
  assert.equal(game.lost, true); assert.equal(game.nextMovie(() => 0), 'odyssey'); assert.equal(game.nextMovie(() => .99), 'ballerina');
  assert.equal(new MovieHangman('odyssey').nextMovie(() => 0), 'ballerina');
  const restored = new MovieHangman(game.movieId, game.snapshot().guessed); assert.equal(restored.lost, true);
});
test('each movie can be won and earns a working next-level password', () => {
  for (const [id, movie] of Object.entries(MOVIES)) { const game = new MovieHangman(id); game.letters.forEach(letter => game.guess(letter)); assert.equal(game.won, true); assert.equal(resolvePassword(movie.password, 'halong').ok, true); }
});
test('saved checkpoints survive a reload and both tickets unlock Leipzig', () => {
  const memory = new Map(), storage = { getItem: key => memory.get(key), setItem: (key, value) => memory.set(key, value) };
  const first = new ProgressStore(storage); first.unlock('sahib'); first.update('sahib', { phase: 'puzzle', chessMoves: 2 });
  const resumed = new ProgressStore(storage); assert.equal(resumed.data.active, 'sahib'); assert.equal(resumed.level('sahib').chessMoves, 2);
  resumed.complete('sahib', 'Leipzig'); assert.equal(resumed.data.unlocked.includes('leipzig'), false);
  resumed.complete('hoa', 'HHL'); assert.equal(resumed.data.unlocked.includes('leipzig'), true);
  resumed.complete('leipzig', 'HTTYD'); assert.equal(resumed.data.unlocked.includes('halong'), true);
  assert.deepEqual(new ProgressStore(storage).data.tickets, { sahib: 'Leipzig', hoa: 'HHL', leipzig: 'HTTYD' });
});
test('pathfinding avoids buildings and every story character is reachable', () => {
  const route = findPath({ x: 0, y: 0 }, { x: 2, y: 0 }, (x, y) => x >= 0 && x < 3 && y >= 0 && y < 3 && !(x === 1 && y === 0));
  assert.equal(route.length, 4); assert.ok(!route.some(point => point.x === 1 && point.y === 0));
  for (const map of Object.values(MAPS)) {
    const walkable = (x, y) => x >= 0 && x < MAP_COLUMNS && y >= 0 && y < MAP_ROWS && !map.structures.some(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
    const spawn = map.spawn || { x: 3, y: 9 }; assert.ok(walkable(spawn.x, spawn.y));
    for (const poi of map.pois) assert.ok([[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy]) => walkable(poi.x+dx,poi.y+dy) && findPath(spawn, { x: poi.x+dx, y: poi.y+dy }, walkable) !== null), map.city + ': ' + poi.name + ' is reachable');
  }
});
test('a jump clears sharks and ducking clears low storm clouds', () => {
  const shark = new SurfEngine(); shark.spawnIn = 999; shark.obstacles = [{ x: 85, y: 166, w: 30, h: 22 }]; shark.step(1 / 60); assert.equal(shark.status, 'lost');
  const jump = new SurfEngine(); jump.spawnIn = 999; jump.height = 50; jump.obstacles = [{ x: 85, y: 166, w: 30, h: 22 }]; jump.step(1 / 60); assert.equal(jump.status, 'running');
  const cloud = new SurfEngine(); cloud.spawnIn = 999; cloud.obstacles = [{ x: 85, y: 124, w: 38, h: 28 }]; cloud.step(1 / 60, { duck: true }); assert.equal(cloud.status, 'running');
});
test('the full runner is winnable at 368 with timely jumps and ducks', () => {
  for (const seed of [1, 21, 731, 999]) {
    const game = new SurfEngine(368, seed);
    for (let frame = 0; frame < 3600 && game.status === 'running'; frame++) {
      const obstacle = game.obstacles.filter(o => o.x + o.w > 73 && o.type !== 'high-cloud').sort((a, b) => a.x - b.x)[0];
      if (obstacle?.type === 'shark' && obstacle.x < 162 && game.height === 0) game.jump();
      game.step(1 / 60, { duck: obstacle?.type === 'cloud' && obstacle.x < 230 });
    }
    assert.equal(game.status, 'won', `seed ${seed} remains fair`); assert.equal(game.score, 368);
  }
});
test('changing the target changes the displayed score without making the run longer', () => { const game = new SurfEngine(1000); game.spawnIn = 999; for (let i = 0; i < 3010; i++) game.step(1 / 60); assert.equal(game.status, 'won'); assert.equal(game.score, 1000); });
test('the final signal safely prefills WhatsApp and supports the contact picker', () => { assert.ok(whatsappLink('', 'hello').startsWith('https://wa.me/?text=')); const link = whatsappLink('+91 12345', 'A secret & a wave'); assert.equal(new URL(link).pathname, '/9112345'); assert.equal(new URL(link).searchParams.get('text'), 'A secret & a wave'); });
test('each city and challenge selects its own score and the letter has a quiet theme', () => {
  assert.equal(sceneMusic('sahib','explore').cue,'delhi'); assert.equal(sceneMusic('hoa','explore').cue,'hanoi'); assert.equal(sceneMusic('leipzig','explore').cue,'leipzig');
  assert.equal(sceneMusic('sahib','puzzle').cue,'chess'); assert.equal(sceneMusic('hoa','puzzle').cue,'pipes'); assert.equal(sceneMusic('leipzig','cinema').cue,'cinema'); assert.equal(sceneMusic('leipzig','puzzle').cue,'hangman');
  assert.equal(sceneMusic('halong','surf').cue,'halong'); assert.equal(sceneMusic('halong','done').cue,'letter');
  const music=new TitleMusic();for(const mode of Object.keys(SCREEN_CUES)){music.setMode(mode);assert.equal(music.mode,mode);assert.ok(music.eighth()>0);}
  for(const mode of ['chess','pipes','hangman','surf']){music.setMode(mode);music.setIntensity(0);const calm=music.eighth();music.setIntensity(1);assert.ok(music.eighth()<calm,mode+' increases its pace');}
});
test('five incorrect letters progressively draw the actual hangman', () => {
  const game=new MovieHangman();let mistakes=0;
  for(const letter of 'BCEFJ'){game.guess(letter);mistakes++;assert.equal(game.wrong.length,mistakes);assert.equal((hangmanMarkup(game.wrong.length).match(/data-part=/g)||[]).length,mistakes);}
  assert.equal(game.lost,true);assert.ok(hangmanMarkup(5).includes('data-part="legs"'));assert.equal((hangmanMarkup(0).match(/data-part=/g)||[]).length,0);
});
test('nearby people select correctly and ambient vendors offer their street chatter', () => {
  const world=Object.assign(Object.create(TownWorld.prototype),{map:MAPS.sahib,paused:false}); assert.equal(world.closestPoi(4,6).id,'food');assert.equal(world.closestPoi(5,7).id,'monku');
  let bark=null,spoken=null;world.showBark=poi=>bark=poi;world.onInteract=poi=>spoken=poi;world.player={x:4,y:6};world.walkable=()=>true;world.route=()=>[];TownWorld.prototype.visit.call(world,'food');assert.equal(bark.id,'food');assert.ok(bark.lines.length);assert.equal(spoken.ambient,true);
  assert.equal(MAPS.leipzig.pois.find(poi=>poi.id==='friend').name,'Sandeep');
});
test('Delhi has Connaught Place, Cyber Tower and a metro on their respective sides', () => {
  const structures=MAPS.sahib.structures,cp=structures.find(item=>item.type==='connaught-place'),cyber=structures.find(item=>item.type==='cyber-tower');
  assert.ok(cp.x<8);assert.ok(cyber.x>8);assert.ok(structures.some(item=>item.type==='delhi-metro'));assert.match(MAPS.sahib.landmarks,/Dwarka Sector 10/);
});
test('reset removes every chapter and checkpoint while preserving unrelated browser data', () => {
  const memory=new Map([['unrelated','keep me']]),storage={getItem:key=>memory.get(key),setItem:(key,value)=>memory.set(key,value),removeItem:key=>memory.delete(key)};
  const store=new ProgressStore(storage);store.complete('sahib','Leipzig');store.complete('hoa','HHL');store.complete('leipzig','HTTYD');store.complete('halong');store.update('halong',{best:500});store.update('sahib',{chessHistory:['Nh6+']});
  store.reset();assert.deepEqual(store.data,{unlocked:[],completed:[],active:null,levels:{},tickets:{}});assert.equal(memory.has('sahib-hoa-v2-progress'),false);assert.equal(memory.get('unrelated'),'keep me');assert.deepEqual(new ProgressStore(storage).data,store.data);
});
test('reset also persists an empty save when storage has no removeItem method', () => {
  const memory=new Map(),storage={getItem:key=>memory.get(key),setItem:(key,value)=>memory.set(key,value)};const store=new ProgressStore(storage);store.unlock('hoa');store.reset();assert.equal(new ProgressStore(storage).data.active,null);assert.deepEqual(new ProgressStore(storage).data.unlocked,[]);
});
test('camera transforms pointer coordinates back to the correct town tile', () => {
  const world={canvas:{width:384,height:640},camera:{zoom:2,x:48,y:24}};
  assert.deepEqual(TownWorld.prototype.pointerTile.call(world,{clientX:58,clientY:68},{left:10,top:20,width:384,height:640}),{x:3,y:2});
});
test('party followers take walkable routes around corners and pass the trail to the next friend', () => {
  const walkable = (x, y) => x >= 0 && x < 5 && y >= 0 && y < 4 && !(x === 1 && y === 0);
  const visited = [], sandeep = new TownFollower({ x: 0, y: 2 }, walkable);
  const hoa = new TownFollower({ x: 0, y: 0 }, walkable, tile => { visited.push(tile); sandeep.follow(tile); });
  hoa.follow({ x: 2, y: 0 }); hoa.follow({ x: 3, y: 0 }); hoa.follow({ x: 3, y: 1 });
  for (let frame = 0; frame < 1000; frame++) { hoa.step(1 / 60); sandeep.step(1 / 60); assert.ok(walkable(hoa.tile.x, hoa.tile.y)); assert.ok(walkable(sandeep.tile.x, sandeep.tile.y)); }
  assert.deepEqual(hoa.position, { x: 3, y: 1 }); assert.deepEqual(sandeep.position, { x: 3, y: 0 });
  assert.ok(visited.some(tile => tile.y === 1 && tile.x === 1), 'Hoa walked around the blocked tile');
  assert.equal(hoa.path.length, 0); assert.equal(sandeep.path.length, 0);
});
test('368 is the default goal and the runner never overshoots it',()=>{assert.equal(GAME_CONFIG.surfTarget,368);const game=new SurfEngine();assert.equal(game.target,368);game.spawnIn=999;for(let i=0;i<3100;i++)game.step(1/60);assert.equal(game.score,368);assert.equal(game.status,'won');});
test('Oakwood progresses through outfits, rings, a kiss and envelope delivery before the letter',()=>{let stage='arrival';const journey=[stage];while(stage!=='letter'){stage=nextOakwoodStage(stage);journey.push(stage);}assert.deepEqual(journey,OAKWOOD_STAGES);assert.equal(nextOakwoodStage('letter'),'letter');assert.equal(sceneMusic('halong','oakwood',{ceremonyStage:'rings'}).cue,'wedding');assert.equal(sceneMusic('halong','oakwood',{ceremonyStage:'dinner'}).cue,'ballroom');});
test('older finishes enter the new island sequence and newer checkpoints stay intact',()=>{const upgrade=upgradeFinale({phase:'done',best:500},true,368);assert.equal(upgrade.phase,'oakwood');assert.equal(upgrade.ceremonyStage,'arrival');assert.equal(upgrade.best,368);assert.equal(upgrade.surfWon,true);assert.equal(upgradeFinale({best:250},false,368).best,184);assert.equal(upgradeFinale({finaleRevision:1,phase:'oakwood',ceremonyStage:'vows-hoa'},false,368).ceremonyStage,'kiss');assert.equal(upgradeFinale({finaleRevision:1,phase:'done'},true,368).ceremonyStage,'envelope');assert.deepEqual(upgradeFinale({finaleRevision:2,phase:'oakwood',ceremonyStage:'kiss'},false,368),{});});
test('the final letter contains Sandeep’s supplied sections and gift reveal',()=>{assert.ok(GAME_CONFIG.giftMessage.startsWith('Dear Hoa & Sahib,'));assert.equal((GAME_CONFIG.giftMessage.match(/[*][*]/g)||[]).length,6);assert.ok(GAME_CONFIG.giftMessage.endsWith('With lots of love,\nSandeep'));assert.ok(GAME_CONFIG.giftMessage.includes("a massive brother-shaped hole in my life."));assert.ok(GAME_CONFIG.giftReveal.includes('your real wedding gift will be on its way!'));assert.match(GAME_CONFIG.signalLabel,/SECRET MESSAGE/);assert.equal(new URL(whatsappLink()).searchParams.get('text'),'Hoa & Sahib Together Forever!! We reached Oakwood Island. Our wedding adventure is complete!');assert.match(GAME_CONFIG.signalInstructions,/Choose Sandeep/);});
test('each hangman round starts with a correct vowel without using a mistake',()=>{for(const id of Object.keys(MOVIES)){const game=new MovieHangman(id);assert.ok('AEIOU'.includes(game.freeVowel));assert.ok(game.guessed.has(game.freeVowel));assert.equal(game.wrong.length,0);assert.ok(!game.won);assert.deepEqual(new MovieHangman(id,game.snapshot().guessed).snapshot(),game.snapshot());}});

test('two valid ticket halves unlock Leipzig without completing the other local arc',()=>{for(const own of ['sahib','hoa']){const memory=new Map(),storage={getItem:key=>memory.get(key),setItem:(key,value)=>memory.set(key,value)},store=new ProgressStore(storage);store.complete(own,own==='sahib'?'Leipzig':'HHL');const before=JSON.stringify(store.data);assert.equal(store.combineTickets({sahib:'wrong',hoa:'HHL'}).ok,false);assert.equal(JSON.stringify(store.data),before);assert.equal(store.combineTickets({sahib:'LEIPZIG',hoa:'hhl'}).ok,true);assert.deepEqual(store.data.completed,[own]);assert.ok(store.data.unlocked.includes('leipzig'));assert.equal(store.data.active,'leipzig');assert.deepEqual(new ProgressStore(storage).data.tickets,{sahib:'Leipzig',hoa:'HHL'});}});
