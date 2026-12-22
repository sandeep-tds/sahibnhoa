import { drawCharacter as drawSprite } from './characters.mjs';
import { canvasDensity } from './canvas.mjs';
import { drawCityBackdrop, drawStreetStructure } from './city-art.mjs';
export const MAP_COLUMNS = 16, MAP_ROWS = 16;
const TILE = 24, WIDTH = MAP_COLUMNS * TILE, HEIGHT = MAP_ROWS * TILE;
const rect = (ctx, x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
export { drawCharacter as drawSprite } from './characters.mjs';
export const MAPS = {
  sahib: { city: 'Delhi', grass: '#bfc89c', roof: '#9b7182', spawn: { x: 3, y: 9 }, gatekeeper: 'boss', landmarks: 'India Gate · CP / Connaught Place · Cyber Tower / Cyber City · Dwarka Sector 10 Metro', structures: [
    { x: 1, y: 1, w: 4, h: 4, type: 'india-gate' }, { x: 9, y: 1, w: 6, h: 4, type: 'igi-airport' },
    { x: 1, y: 6, w: 3, h: 2, type: 'chole-stall' }, { x: 13, y: 8, w: 2, h: 2, type: 'auto-rickshaw' }, { x: 0, y: 14, w: 16, h: 2, type: 'delhi-metro' },
    { x: 1, y: 10, w: 4, h: 3, type: 'connaught-place' }, { x: 10, y: 10, w: 4, h: 3, type: 'cyber-tower' },
  ], pois: [{ id: 'boss', name: 'Anand · IGI gate', x: 11, y: 6, sprite: 'anand' }, { id: 'monku', name: 'Monku', x: 5, y: 7, sprite: 'monku' }, { id: 'food', name: 'Chole bhature wala', x: 4, y: 6, sprite: 'vendor', ambient: true, lines: ['Chole bhature le lo!', 'Garam chole, garam bhature!'] }, { id: 'local', name: 'Dilliwala', x: 12, y: 8, sprite: 'friend', ambient: true, lines: ['Tu jaanta nahi mera baap kaun hai!', 'Bhai, metro aa gayi!'] }] },
  hoa: { city: 'Hanoi', grass: '#a8c7a2', roof: '#6c91a5', spawn: { x: 6, y: 9 }, gatekeeper: 'admissions', landmarks: 'Temple of Literature · Bún chả · Hồ Hoàn Kiếm', structures: [
    { x: 1, y: 1, w: 5, h: 4, type: 'literature-temple' }, { x: 9, y: 1, w: 6, h: 4, type: 'noi-bai-airport' },
    { x: 0, y: 6, w: 3, h: 2, type: 'bun-cha-stall' }, { x: 0, y: 9, w: 5, h: 6, type: 'hoan-kiem' },
    { x: 14, y: 7, w: 2, h: 3, type: 'hanoi-shophouse' }, { x: 10, y: 9, w: 3, h: 2, type: 'cyclo' },
    { x: 10, y: 12, w: 3, h: 3, type: 'mixue-shop' },
  ], pois: [{ id: 'admissions', name: 'Prof. Pierre Féniès', x: 11, y: 6, sprite: 'professor' }, { id: 'huyen', name: 'Huyen', x: 6, y: 6, sprite: 'huyen' }, { id: 'food', name: 'Bún chả vendor', x: 3, y: 7, sprite: 'vendor', ambient: true, lines: ['Bún chả nóng đây!', 'Cà phê sữa đá!', 'Chúc may mắn!'] }] },
  leipzig: { city: 'Leipzig', grass: '#c8c5ad', roof: '#7b7c98', spawn: { x: 7, y: 10 }, landmarks: 'HHL Leipzig · Altes Rathaus · Thomaskirche · Leipzig tram', structures: [
    { x: 5, y: 0, w: 6, h: 5, type: 'old-town-hall' }, { x: 0, y: 1, w: 4, h: 5, type: 'thomaskirche' },
    { x: 11, y: 1, w: 4, h: 5, type: 'hhl-leipzig' },
    { x: 10, y: 7, w: 5, h: 3, type: 'leipzig-cinema' }, { x: 1, y: 7, w: 4, h: 3, type: 'leipzig-cafe' },
    { x: 0, y: 14, w: 16, h: 2, type: 'leipzig-tram' },
  ], pois: [{ id: 'friend', name: 'Sandeep', x: 8, y: 8, sprite: 'friend' }, { id: 'cinema', name: 'Cinema', x: 12, y: 11, sprite: 'vendor' }, { id: 'coffee', name: 'Coffee vendor', x: 5, y: 8, sprite: 'vendor', ambient: true, lines: ['Kaffee? Frisch und heiß!', 'Ein schöner Tag in Leipzig!'] }] },
};
export function findPath(start, goal, walkable) {
  const key = point => `${point.x},${point.y}`, queue = [start], parents = new Map([[key(start), null]]);
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const point = queue[cursor];
    if (point.x === goal.x && point.y === goal.y) { const path = []; let next = point; while (parents.get(key(next))) { path.unshift(next); next = parents.get(key(next)); } return path; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const next = { x: point.x + dx, y: point.y + dy }; if (walkable(next.x, next.y) && !parents.has(key(next))) { parents.set(key(next), point); queue.push(next); } }
  }
  return null;
}
export class TownFollower {
  constructor(position, walkable, onStep = () => {}) {
    this.position = { ...position }; this.tile = { ...position };
    this.walkable = walkable; this.onStep = onStep; this.path = []; this.facing = 1;
  }
  follow(tile) {
    const tail = this.path.at(-1) || this.tile;
    const route = findPath(tail, tile, this.walkable);
    if (route) this.path.push(...route);
  }
  step(dt, speed = 4) {
    const next = this.path[0]; if (!next) return;
    const dx = next.x - this.position.x, dy = next.y - this.position.y;
    const distance = Math.hypot(dx, dy), step = dt * speed;
    if (dx) this.facing = Math.sign(dx);
    if (distance <= step) {
      const previous = this.tile; this.position = { ...next }; this.tile = { ...next };
      this.path.shift(); this.onStep(previous);
    } else { this.position.x += dx / distance * step; this.position.y += dy / distance * step; }
  }
}
export class TownWorld {
  constructor(canvas, id, position, onInteract, onMove, onNotice, party = {}) {
    this.canvas = canvas; this.view = canvas.getContext('2d'); this.scene = document.createElement('canvas'); this.scene.width = WIDTH; this.scene.height = HEIGHT; this.ctx = this.scene.getContext('2d');
    this.labels=[];this.ctx.fillText=(text,x,y)=>this.labels.push({text:String(text),x,y,font:this.ctx.font,color:this.ctx.fillStyle,align:this.ctx.textAlign});
    this.camera = { x: null, y: null, zoom: 1.6 }; this.overview = false;
    this.id = id; this.map = MAPS[id]; this.onInteract = onInteract; this.onMove = onMove; this.onNotice = onNotice; this.graduation = party.graduation;
    this.player = position && this.walkable(position.x, position.y) ? { ...position } : { ...(this.map.spawn || { x: 3, y: 9 }) };
    this.playerTile = { ...this.player }; this.path = []; this.pending = null; this.facing = 1; this.clock = 0; this.running = true; this.paused = false; this.last = 0; this.escorting = false;
    if (id === 'leipzig') {
      this.companion = new TownFollower(this.nearbyTile(this.player), (x, y) => this.walkable(x, y), tile => this.friend?.follow(tile));
      if (party.friendJoined) this.joinFriend(party.friendFromSquare);
    }
    this.events = new AbortController(); this.bark = null; this.nextBark = .8;
    canvas.addEventListener('pointerup', event => { if (this.paused || this.escorting) return; const bounds = canvas.getBoundingClientRect(), {x,y} = this.pointerTile(event,bounds); const airport = this.map.structures.find(building => building.type.endsWith('airport') && x >= building.x && x < building.x + building.w && y >= building.y && y < building.y + building.h); const poi = airport ? this.map.pois.find(poi => poi.id === this.map.gatekeeper) : this.closestPoi(x, y); if (poi) this.visit(poi.id); else this.walkTo(x, y); }, { signal: this.events.signal });
    window.addEventListener('keydown', event => {
      if (this.paused || this.escorting || ['INPUT', 'TEXTAREA'].includes(event.target.tagName)) return;
      const directions = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] };
      if (directions[event.key]) { event.preventDefault(); const [dx, dy] = directions[event.key]; this.walkTo(Math.round(this.player.x) + dx, Math.round(this.player.y) + dy); }
      if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); const poi = this.visiblePois().filter(poi => !poi.ambient).sort((a, b) => this.distance(a) - this.distance(b))[0]; if (poi && this.distance(poi) <= 2) this.visit(poi.id); else this.onNotice('Walk a little closer, then tap the character.'); }
    }, { signal: this.events.signal });
    this.resize = () => { if(!this.running)return;const bounds=this.canvas.getBoundingClientRect();this.density=canvasDensity();this.viewWidth=Math.max(1,bounds.width);this.viewHeight=Math.max(1,bounds.height);this.canvas.width=Math.round(this.viewWidth*this.density);this.canvas.height=Math.round(this.viewHeight*this.density);this.camera.x=null;this.camera.y=null;this.draw(); };
    this.observer = new ResizeObserver(this.resize); this.observer.observe(canvas); this.resize(); this.frame = this.frame.bind(this); this.raf = requestAnimationFrame(this.frame);
  }
  walkable(x, y) { return Number.isInteger(x) && Number.isInteger(y) && x >= 0 && x < MAP_COLUMNS && y >= 0 && y < MAP_ROWS && !this.map.structures.some(building => x >= building.x && x < building.x + building.w && y >= building.y && y < building.y + building.h); }
  nearbyTile(point) { return [[-1, 0], [0, 1], [1, 0], [0, -1]].map(([dx, dy]) => ({ x: point.x + dx, y: point.y + dy })).find(tile => this.walkable(tile.x, tile.y)) || { ...point }; }
  visiblePois() { return this.map.pois.filter(poi => !(this.friend && poi.id === 'friend')); }
  joinFriend(fromSquare = false) {
    if (this.id !== 'leipzig' || this.friend) return;
    const square = this.map.pois.find(poi => poi.id === 'friend');
    this.friend = new TownFollower(fromSquare ? { x: square.x, y: square.y } : this.nearbyTile(this.companion.tile), (x, y) => this.walkable(x, y));
    this.friend.follow(this.companion.tile);
  }
  escortToCinema() {
    if (this.id !== 'leipzig') return;
    this.joinFriend(true); this.visit('cinema'); this.escorting = Boolean(this.pending);
    this.onNotice('Sandeep joins you. Enjoy the walk to the cinema.');
  }
  closestPoi(x, y) { return this.visiblePois().map(poi => ({ poi, distance: Math.hypot(poi.x-x,poi.y-y) })).filter(item => item.distance <= 1.5).sort((a,b)=>a.distance-b.distance)[0]?.poi; }
  pointerTile(event, bounds) { return { x: Math.floor(((event.clientX-bounds.left)*(this.viewWidth||this.canvas.width)/bounds.width/this.camera.zoom+this.camera.x)/TILE), y: Math.floor(((event.clientY-bounds.top)*(this.viewHeight||this.canvas.height)/bounds.height/this.camera.zoom+this.camera.y)/TILE) }; }
  toggleOverview() { this.overview=!this.overview;this.camera.x=null;this.camera.y=null;this.draw(); }
  showBark(poi) { this.bark = { poi, text: poi.lines[Math.floor(Math.random()*poi.lines.length)], until: this.clock+3.4 }; this.onNotice(this.bark.text); }
  distance(point) { return Math.abs(point.x - this.player.x) + Math.abs(point.y - this.player.y); }
  route(goal) { return findPath({ x: Math.round(this.player.x), y: Math.round(this.player.y) }, goal, (x, y) => this.walkable(x, y)); }
  walkTo(x, y) {
    if (this.paused || this.escorting) return; this.pending = null;
    let goal = { x, y };
    if (!this.walkable(x, y)) { const options = []; for (let yy = 0; yy < MAP_ROWS; yy++) for (let xx = 0; xx < MAP_COLUMNS; xx++) if (this.walkable(xx, yy)) options.push({ x: xx, y: yy }); options.sort((a, b) => Math.abs(a.x - x) + Math.abs(a.y - y) - Math.abs(b.x - x) - Math.abs(b.y - y)); goal = options.find(option => this.route(option) !== null); }
    if (goal) { const path = this.route(goal); if (path) { this.player.x = Math.round(this.player.x); this.player.y = Math.round(this.player.y); this.playerTile = { ...this.player }; this.path = path; } }
  }
  visit(id) {
    if (this.paused || this.escorting) return; const poi = this.visiblePois().find(poi => poi.id === id); if (!poi) return; if (poi.ambient) this.showBark(poi);
    const options = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: poi.x + dx, y: poi.y + dy })).filter(point => this.walkable(point.x, point.y)).map(point => ({ point, path: this.route(point) })).filter(option => option.path !== null).sort((a, b) => a.path.length - b.path.length);
    if (!options.length) return; this.player.x = Math.round(this.player.x); this.player.y = Math.round(this.player.y); this.playerTile = { ...this.player }; this.path = options[0].path; this.pending = poi;
    if (!this.path.length) { this.pending = null; this.onInteract(poi); }
  }
  pause(value) { this.paused = value; }
  destroy() { this.running = false; cancelAnimationFrame(this.raf); this.events.abort(); this.observer.disconnect(); }
  frame(time) {
    if (!this.running) return; const dt = Math.max(0, Math.min((time - this.last) / 1000 || 0, .04)); this.last = time; this.clock += dt;
    if (!this.paused && !this.escorting && this.clock >= this.nextBark) { const people = this.map.pois.filter(poi=>poi.ambient); if (people.length) this.showBark(people[Math.floor(this.clock/7)%people.length]); this.nextBark = this.clock+7; }
    if (!this.paused && this.path.length) {
      const next = this.path[0], dx = next.x - this.player.x, dy = next.y - this.player.y, distance = Math.hypot(dx, dy), step = dt * (this.escorting ? 2.2 : 3.8);
      if (dx) this.facing = Math.sign(dx);
      if (distance <= step) { this.companion?.follow(this.playerTile); this.player = { ...next }; this.playerTile = { ...next }; this.path.shift(); this.onMove({ ...this.player }); }
      else { this.player.x += dx / distance * step; this.player.y += dy / distance * step; }
    }
    if (!this.paused) { this.companion?.step(dt, this.escorting ? 2.5 : 4); this.friend?.step(dt, this.escorting ? 2.8 : 4.2); }
    if (!this.paused && !this.path.length && this.pending && (!this.escorting || (!this.companion?.path.length && !this.friend?.path.length))) { const poi = this.pending; this.pending = null; this.escorting = false; this.onInteract(poi); }
    this.draw(); if (this.running) this.raf = requestAnimationFrame(this.frame);
  }
  building(building) {
    const ctx = this.ctx, x = building.x * TILE, y = building.y * TILE, w = building.w * TILE, h = building.h * TILE;
    if (drawStreetStructure(ctx, building, this.clock)) return;
    if (building.type === 'india-gate') {
      rect(ctx,x+9,y+24,w-18,h-28,'#c8a779'); rect(ctx,x+7,y+19,w-14,8,'#e5c894'); rect(ctx,x+15,y+8,w-30,12,'#dbbc89'); rect(ctx,x+26,y+3,w-52,6,'#c3a074');
      rect(ctx,x+9,y+28,13,h-32,'#b28d63'); rect(ctx,x+w-22,y+28,13,h-32,'#b28d63');
      rect(ctx,x+w/2-16,y+48,32,h-48,this.map.grass); rect(ctx,x+w/2-12,y+41,24,8,this.map.grass); rect(ctx,x+w/2-7,y+37,14,5,this.map.grass);
      rect(ctx,x+3,y+h-6,w-6,6,'#d9bc8d'); ctx.fillStyle='#765d47';ctx.font='6px monospace';ctx.textAlign='center';ctx.fillText('INDIA',x+w/2,y+33);this.landmarkLabel('INDIA GATE',x+w/2,y+h+11);return;
    }
    if (building.type === 'literature-temple') {
      rect(ctx,x+8,y+h-20,w-16,20,'#dfd5b5');rect(ctx,x+15,y+61,12,20,'#a99d84');rect(ctx,x+w-27,y+61,12,20,'#a99d84');
      rect(ctx,x+17,y+33,w-34,29,'#a65358');rect(ctx,x+13,y+29,w-26,6,'#7c5c63');rect(ctx,x+22,y+24,w-44,5,'#7c5c63');rect(ctx,x+31,y+20,w-62,4,'#7c5c63');
      rect(ctx,x+15,y+15,w-30,6,'#985b64');rect(ctx,x+25,y+10,w-50,5,'#985b64');rect(ctx,x+w/2-4,y+3,8,9,'#985b64');
      ctx.fillStyle='#ebd9b8';ctx.beginPath();ctx.arc(x+w/2,y+47,10,0,Math.PI*2);ctx.fill();rect(ctx,x+w/2-1,y+37,2,20,'#a65358');rect(ctx,x+w/2-10,y+46,20,2,'#a65358');
      rect(ctx,x+10,y+h-6,w-20,6,'#b7ad92');this.landmarkLabel('TEMPLE OF LITERATURE',x+w/2,y+h+11);return;
    }
    if (building.type.endsWith('airport')) {
      const igi=building.type==='igi-airport';rect(ctx,x+4,y+30,w-8,h-30,'#d5dddb');rect(ctx,x+9,y+39,w-18,36,'#83a8b5');
      for(let i=0;i<7;i++)rect(ctx,x+13+i*17,y+39,2,36,'#dae7e4');rect(ctx,x+8,y+55,w-16,2,'#dae7e4');rect(ctx,x+5,y+27,w-10,7,'#f5f0df');
      if(igi){rect(ctx,x+11,y+19,w-22,8,'#d5ddd4');rect(ctx,x+20,y+14,w-40,5,'#eef0df');}else{for(let i=0;i<4;i++){rect(ctx,x+11+i*30,y+21,27,6,'#eeeede');rect(ctx,x+17+i*30,y+16,15,5,'#eeeede');}}
      rect(ctx,x+w-23,y-2,8,25,'#a9b7bc');rect(ctx,x+w-30,y-10,22,9,'#7f9caa');rect(ctx,x+w-26,y-8,14,4,'#dbe8e4');
      rect(ctx,x+w/2-12,y+h-23,24,23,'#4b7587');rect(ctx,x+w/2-1,y+h-23,2,23,'#b4d1d1');
      ctx.fillStyle='#4a6579';ctx.font='7px monospace';ctx.textAlign='center';ctx.fillText(igi?'IGI AIRPORT':'NOI BAI',x+w/2,y+12);
      this.landmarkLabel(igi?'INDIRA GANDHI INTERNATIONAL':'NOI BAI INTERNATIONAL',x+w/2,y+h+11);return;
    }
    if (building.type === 'water') { rect(ctx, x, y, w, h, '#78b1bc'); for (let i = 0; i < 12; i++) rect(ctx, x + (i * 17) % Math.max(1, w - 10), y + 6 + (i * 13) % Math.max(1, h - 12), 9, 2, '#bbdadd'); return; }
    rect(ctx, x + 3, y + 12, w - 6, h - 12, '#ead9b6'); rect(ctx, x, y + 4, w, 13, this.map.roof); rect(ctx, x + 6, y, w - 12, 5, this.map.roof);
    for (let xx = 12; xx < w - 10; xx += 22) { rect(ctx, x + xx, y + 28, 10, 13, '#7f9fa5'); rect(ctx, x + xx + 4, y + 28, 2, 13, '#e5d7ba'); }
    rect(ctx, x + w / 2 - 8, y + h - 24, 16, 24, '#717d88'); rect(ctx, x + w / 2 + 3, y + h - 13, 2, 3, '#efd091');
    if (building.type === 'gateway') { rect(ctx, x - 1, y - 7, 16, h + 7, '#bca98c'); rect(ctx, x + w - 15, y - 7, 16, h + 7, '#bca98c'); rect(ctx, x + 30, y + 20, w - 60, h - 20, this.map.grass); rect(ctx, x + 24, y + 13, w - 48, 8, '#bca98c'); }
    if (building.type === 'pagoda') { rect(ctx, x + 18, y - 10, w - 36, 7, '#547d80'); rect(ctx, x + 27, y - 16, w - 54, 6, '#547d80'); rect(ctx, x + w / 2 - 3, y - 23, 6, 10, '#547d80'); }
    if (building.type === 'church') { rect(ctx, x + 4, y - 18, 15, 42, '#a3a7ad'); rect(ctx, x + w - 19, y - 18, 15, 42, '#a3a7ad'); rect(ctx, x + 8, y - 25, 7, 10, '#737588'); rect(ctx, x + w - 15, y - 25, 7, 10, '#737588'); }
    const names = { office: 'OFFICE', cafe: 'CHAI', campus: 'EXCHANGE', cinema: 'CINEMA' };
    if (names[building.type]) { rect(ctx, x + 6, y + 17, w - 12, 13, building.type === 'cinema' ? '#b96d84' : '#677f88'); ctx.fillStyle = '#fff4d5'; ctx.font = '8px monospace'; ctx.textAlign = 'center'; ctx.fillText(names[building.type], x + w / 2, y + 27); ctx.textAlign = 'left'; }
  }
  landmarkLabel(label,x,y) { const ctx=this.ctx;ctx.font='6px monospace';const width=ctx.measureText(label).width+8;rect(ctx,x-width/2,y-7,width,10,'#f4efda');ctx.fillStyle='#5e6c65';ctx.textAlign='center';ctx.fillText(label,x,y);ctx.textAlign='left'; }
  draw() {
    const ctx = this.ctx;this.labels=[];
    if (!drawCityBackdrop(ctx, this.id)) {
      rect(ctx, 0, 0, WIDTH, HEIGHT, this.map.grass);
      for (let y = 0; y < 12; y++) for (let x = 0; x < 16; x++) { if ((x * 7 + y * 11) % 4 === 0) { rect(ctx, x * TILE + 5, y * TILE + 10, 3, 3, '#90b482'); rect(ctx, x * TILE + 15, y * TILE + 18, 2, 2, '#c9dda7'); } }
      rect(ctx, 0, 8 * TILE, WIDTH, 2 * TILE, '#dfd5b3'); rect(ctx, 7 * TILE, 0, 2 * TILE, HEIGHT, '#dfd5b3');
      for (let i = 0; i < 16; i++) rect(ctx, i * TILE + 8, 9 * TILE, 8, 2, '#eee6cc');
    }
    this.map.structures.forEach(building => this.building(building));
    if(this.id==='sahib'){for(let i=0;i<6;i++)rect(ctx,11*TILE-16+i*8,7*TILE+3,8,4,i%2?'#c77b84':'#f5edda');rect(ctx,11*TILE-16,7*TILE+7,3,9,'#7c8583');}
    if (this.path.length) { const goal = this.path[this.path.length - 1]; ctx.strokeStyle = '#fff6d5'; ctx.lineWidth = 2; ctx.strokeRect(goal.x * TILE + 3, goal.y * TILE + 3, 18, 18); }
    this.present();
  }
  present() {
    const width=this.viewWidth,height=this.viewHeight,zoom=this.overview?Math.min(width/WIDTH,height/HEIGHT):Math.max(1.25,Math.min(width>600?2:1.5,height/HEIGHT));
    const visibleWidth=width/zoom,visibleHeight=height/zoom;
    const tx=visibleWidth>=WIDTH?(WIDTH-visibleWidth)/2:Math.max(0,Math.min(WIDTH-visibleWidth,this.player.x*TILE+12-visibleWidth/2));
    const ty=visibleHeight>=HEIGHT?(HEIGHT-visibleHeight)/2:Math.max(0,Math.min(HEIGHT-visibleHeight,this.player.y*TILE+12-visibleHeight/2));
    this.camera.x=this.camera.x===null?tx:this.camera.x+(tx-this.camera.x)*.18;this.camera.y=this.camera.y===null?ty:this.camera.y+(ty-this.camera.y)*.18;this.camera.zoom=zoom;
    this.view.setTransform(this.density,0,0,this.density,0,0);this.view.fillStyle={sahib:'#d9bf8d',hoa:'#cabb9e',leipzig:'#c9c7b8'}[this.id]||this.map.grass;this.view.fillRect(0,0,width,height);
    this.view.imageSmoothingEnabled=false;this.view.drawImage(this.scene,-this.camera.x*zoom,-this.camera.y*zoom,WIDTH*zoom,HEIGHT*zoom);
    this.view.save();this.view.translate(-this.camera.x*zoom,-this.camera.y*zoom);this.view.scale(zoom,zoom);
    const people = this.visiblePois().map(poi => ({ ...poi, moving: false }));
    if (this.companion) people.push({ ...this.companion.position, sprite: this.graduation ? 'hoa-graduate' : 'hoa', moving: this.companion.path.length > 0 && !this.paused, facing: this.companion.facing });
    if (this.friend) people.push({ ...this.friend.position, sprite: 'friend', moving: this.friend.path.length > 0 && !this.paused, facing: this.friend.facing });
    people.push({ ...this.player, sprite: this.id === 'hoa' ? 'hoa' : this.graduation ? 'sahib-graduate' : 'sahib', moving: this.path.length > 0 && !this.paused, facing: this.facing });
    for (const person of people.sort((a, b) => a.y - b.y)) drawSprite(this.view, person.x*TILE+4, person.y*TILE-8, person.sprite, 1, person.moving, this.clock, person.facing || 1);
    this.view.restore();
    for(const label of this.labels){const size=Math.min(14,Math.max(10,parseFloat(label.font.replace(/[^0-9.]/g,''))*zoom||11));this.view.font=(label.font.includes('bold')?'600 ':'400 ')+size+'px Arial, sans-serif';let x=(label.x-this.camera.x)*zoom;const y=(label.y-this.camera.y)*zoom;if(x<0||x>width||y<0||y>height)continue;if(['#5e6c65','#676857'].includes(label.color)&&label.align==='center'){const chipWidth=this.view.measureText(label.text).width+10;x=Math.max(chipWidth/2+4,Math.min(width-chipWidth/2-4,x));this.view.fillStyle='#fff6e4';this.view.beginPath();this.view.roundRect(x-chipWidth/2,y-size-3,chipWidth,size+7,3);this.view.fill();}this.view.fillStyle=label.color;this.view.textAlign=label.align;this.view.fillText(label.text,x,y);}
    this.view.textAlign='center';for(const poi of this.visiblePois().filter(poi=>!poi.ambient)){const x=(poi.x*TILE+27-this.camera.x)*zoom,y=(poi.y*TILE-2-this.camera.y)*zoom;this.view.fillStyle='#fff5dc';this.view.beginPath();this.view.roundRect(x-7,y-13,14,17,4);this.view.fill();this.view.fillStyle='#a15c76';this.view.font='bold 12px Arial';this.view.fillText('!',x,y);}
    this.drawBark();
    this.canvas.dataset.view=this.overview?'overview':'follow';this.canvas.dataset.zoom=zoom.toFixed(3);
    this.canvas.dataset.party = this.id === 'leipzig' ? this.friend ? 'Sahib, Hoa, Sandeep' : 'Sahib, Hoa' : this.map.city === 'Hanoi' ? 'Hoa' : 'Sahib';
  }
  drawBark() {
    if (!this.bark || this.clock>this.bark.until) return;
    const ctx=this.view,lines=[],maxWidth=Math.min(230,this.viewWidth-40);let line='';ctx.save();ctx.font='600 14px Arial, sans-serif';ctx.textAlign='left';
    for(const word of this.bark.text.split(' ')){const next=line?line+' '+word:word;if(ctx.measureText(next).width>maxWidth&&line){lines.push(line);line=word;}else line=next;}lines.push(line);
    const width=Math.min(this.viewWidth-16,Math.max(...lines.map(line=>ctx.measureText(line).width))+20),height=lines.length*19+16,zoom=this.camera.zoom;
    const x=Math.max(8,Math.min(this.viewWidth-width-8,(this.bark.poi.x*TILE+12-this.camera.x)*zoom-width/2)),y=Math.max(8,Math.min(this.viewHeight-height-8,(this.bark.poi.y*TILE-this.camera.y)*zoom-height-20));
    ctx.fillStyle='#fff5dc';ctx.strokeStyle='#a59b82';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(x,y,width,height,6);ctx.fill();ctx.stroke();ctx.clip();ctx.fillStyle='#655644';lines.forEach((line,i)=>ctx.fillText(line,x+10,y+21+i*19));ctx.restore();
    this.canvas.dataset.barkBounds=JSON.stringify({x,y,width,height});
  }
}
