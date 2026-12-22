import { SurfEngine } from './surf.mjs';
import { drawSprite } from './world.mjs';
import { element } from './puzzle-views.mjs';
import { drawBayBackdrop, shark, cloud, landingShore } from './bay-art.mjs';
import { canvasDensity } from './canvas.mjs';
const rect = (ctx, x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
export class SurfChallenge {
  constructor(root, target, best, onBest, onWin, onPhase = () => {}, onLanding = () => {}) {
    this.root = root; this.target = target; this.best = best || 0; this.onBest = onBest; this.onWin = onWin; this.onPhase = onPhase; this.onLanding = onLanding; this.landing = false; this.landingElapsed = 0; this.events = new AbortController(); this.duck = false; this.running = false; this.engine = null; this.render(); this.onPhase('ready',0);
    this.swipeDuckUntil=0;this.gesture=null;
    this.canvas.addEventListener('pointerdown',event=>{if(!this.running||this.landing||event.isPrimary===false)return;event.preventDefault();this.gesture={id:event.pointerId,x:event.clientX,y:event.clientY,used:false};try{this.canvas.setPointerCapture(event.pointerId);}catch{}},{signal:this.events.signal});
    this.canvas.addEventListener('pointermove',event=>this.swipe(event),{signal:this.events.signal});
    this.canvas.addEventListener('pointerup',event=>{this.swipe(event);if(this.gesture?.id===event.pointerId)this.gesture=null;},{signal:this.events.signal});
    this.canvas.addEventListener('pointercancel',()=>this.gesture=null,{signal:this.events.signal});
    this.canvas.addEventListener('lostpointercapture',()=>this.gesture=null,{signal:this.events.signal});
    this.resize=()=>{if(this.events.signal.aborted)return;const bounds=this.canvas.getBoundingClientRect(),density=canvasDensity();this.logicalHeight=bounds.height*384/Math.max(1,bounds.width);this.outputScale=bounds.width*density/384;this.canvas.width=Math.max(1,Math.round(bounds.width*density));this.canvas.height=Math.max(1,Math.round(bounds.height*density));this.draw();};this.observer=new ResizeObserver(this.resize);this.observer.observe(this.canvas);this.resize();
    window.addEventListener('keydown', event => { if (!this.running) return; if ([' ', 'ArrowUp', 'w'].includes(event.key)) { event.preventDefault(); if (!event.repeat) this.engine.jump(); } if (['ArrowDown', 's'].includes(event.key)) { event.preventDefault(); this.duck = true; } }, { signal: this.events.signal });
    window.addEventListener('keyup', event => { if (['ArrowDown', 's'].includes(event.key)) this.duck = false; }, { signal: this.events.signal });
    window.addEventListener('blur', () => {this.duck=false;this.swipeDuckUntil=0;this.gesture=null;}, { signal: this.events.signal });
  }
  swipe(event){
    const gesture=this.gesture;if(!this.running||this.landing||!gesture||gesture.id!==event.pointerId||gesture.used)return;
    const dy=event.clientY-gesture.y,dx=event.clientX-gesture.x;if(Math.abs(dy)<28||Math.abs(dy)<Math.abs(dx)*1.15)return;
    event.preventDefault();gesture.used=true;if(dy<0){this.swipeDuckUntil=0;this.engine.jump();this.canvas.dataset.gesture='jump';}else{this.swipeDuckUntil=performance.now()+900;this.canvas.dataset.gesture='duck';}
  }
  render() {
    this.root.replaceChildren(); const intro = element('div', 'puzzle-intro'); intro.append(element('p', 'eyebrow', 'HA LONG BAY · SAHIB & HOA'), element('h2', '', 'Ride the next wave.'), element('p', 'puzzle-copy', 'Jump over sharks. Hold DUCK under low storm clouds. Reach the secret score in one run.')); this.root.append(intro);
    const hud=element('div','surf-score');hud.setAttribute('aria-label','Surfing score');this.score=element('strong','','0 / '+this.target);this.scoreTitle=element('span','','THE FINAL SHORE');this.bestLabel=element('small','','BEST '+this.best);hud.append(this.scoreTitle,this.score,this.bestLabel);
    this.canvas = element('canvas', 'surf-canvas'); this.canvas.id = 'surf-canvas'; this.canvas.width = 384; this.canvas.height = 384; this.canvas.setAttribute('aria-label', 'Ha Long Bay: limestone islands, junk boats and Sahib and Hoa surfing together. Swipe up to jump, swipe down to duck. Keyboard and buttons also work.'); this.ctx = this.canvas.getContext('2d');
    const controls = element('div', 'surf-controls'), jump = element('button', 'game-button', 'JUMP ↑'), duck = element('button', 'game-button secondary', 'HOLD DUCK ↓'); jump.id = 'surf-jump'; duck.id = 'surf-duck';
    jump.onpointerdown = event => { event.preventDefault(); if (this.running && !this.landing) this.engine.jump(); }; jump.onclick = () => { if (this.running && !this.landing) this.engine.jump(); };
    duck.onpointerdown = event => { event.preventDefault(); duck.setPointerCapture(event.pointerId); this.duck = true; }; const release = () => this.duck = false; duck.onpointerup = release; duck.onpointercancel = release; duck.onlostpointercapture = release;
    controls.append(jump, duck); this.message = element('p', 'game-status', 'Swipe up to jump, down to duck—or use the buttons.'); this.message.setAttribute('role', 'status');
    this.startButton = element('button', 'game-button wide', 'START SURFING →'); this.startButton.id = 'surf-start'; this.startButton.onclick = () => this.start();const stage=element('div','surf-stage');stage.append(this.canvas,hud); this.root.append(stage, controls, this.message, this.startButton); this.draw();
  }
  start() { cancelAnimationFrame(this.raf); this.engine = new SurfEngine(this.target); this.duck = false; this.swipeDuckUntil=0;this.gesture=null;this.running = true; this.landing = false; this.landingElapsed = 0; this.startButton.hidden = true; this.message.textContent = 'Swipe ↑ to jump, ↓ to duck. Buttons work too.'; this.onPhase('running',0); this.last = performance.now(); this.frame = this.frame.bind(this); this.raf = requestAnimationFrame(this.frame); }
  destroy() { this.running = false; cancelAnimationFrame(this.raf); this.events.abort(); this.observer.disconnect(); if (this.engine && this.engine.score > this.best) this.onBest(this.engine.score); }
  frame(time) {
    if (!this.running) return; const dt=Math.max(0,Math.min((time-this.last)/1000,1/30));this.last=time;
    if(this.landing){
      if(!document.hidden)this.landingElapsed+=dt;this.draw();
      if(this.landingElapsed>=4){this.running=false;this.onWin();return;}
    }else{
      if(!document.hidden)this.engine.step(dt,{duck:this.duck||time<this.swipeDuckUntil});this.score.textContent=this.engine.score+' / '+this.target;this.draw();
      this.onPhase(this.engine.status,this.engine.score);
      if(this.engine.status==='won'){this.landing=true;this.duck=false;this.engine.duck=false;this.best=this.target;this.bestLabel.textContent='BEST '+this.best;this.onBest(this.target);this.onLanding();this.scoreTitle.textContent='OAKWOOD ISLAND AHEAD';this.message.textContent='The waves settle. A wedding island appears on the horizon…';this.onPhase('landing',this.target);}
      if(this.engine.status==='lost'){this.running=false;this.best=Math.max(this.best,this.engine.score);this.onBest(this.best);this.message.textContent='A little wipeout at '+this.engine.score+'. Your earlier chapters are safe. Try the next wave.';this.startButton.textContent='TRY ANOTHER WAVE ↺';this.startButton.hidden=false;return;}
    }
    this.raf=requestAnimationFrame(this.frame);
  }
  draw() {
    const ctx = this.ctx, model = this.engine, elapsed = (model?.elapsed || 0) + this.landingElapsed*.4, height = (model?.height || 0)*(1-Math.min(1,this.landingElapsed));
    const output=this.outputScale||1,sceneHeight=this.logicalHeight||384;ctx.setTransform(output,0,0,output,0,0);
    const offset=Math.max(30,Math.round(sceneHeight*.7-197));this.canvas.dataset.offset=offset;this.canvas.dataset.logicalHeight=sceneHeight;
    drawBayBackdrop(ctx,elapsed,sceneHeight,offset); if(this.landing)landingShore(ctx,sceneHeight,offset,Math.min(1,this.landingElapsed/4)); ctx.save(); ctx.translate(0,offset);
    for (let i = 0; i < 18; i++) { const x = ((i * 31 - elapsed * 75) % 410 + 410) % 410 - 20, y = 168 + i % 4 * 21; rect(ctx, x, y, 18, 2, '#c2e0e5'); }
    if(!this.landing)for(const obstacle of model?.obstacles||[]){if(obstacle.type==='shark')shark(ctx,obstacle.x,obstacle.y);else cloud(ctx,obstacle.x,obstacle.y,obstacle.type==='cloud');}
    ctx.translate(Math.min(1,this.landingElapsed/4)*142,0);
    ctx.save(); if (model?.duck) { ctx.translate(0, 165 - height); ctx.scale(1, .6); drawSprite(ctx, 74, 0, 'sahib', 1.25); drawSprite(ctx, 95, 0, 'hoa', 1.25); } else { drawSprite(ctx, 74, 148 - height, 'sahib', 1.25); drawSprite(ctx, 95, 148 - height, 'hoa', 1.25); } ctx.restore();
    rect(ctx, 65, 187 - height, 60, 4, '#f089ac'); rect(ctx, 70, 191 - height, 50, 2, '#ce739b'); rect(ctx, 62, 185 - height, 6, 4, '#f089ac'); rect(ctx, 123, 185 - height, 5, 4, '#f089ac');
    ctx.restore();
    if(this.landingElapsed>3.5){ctx.save();ctx.globalAlpha=(this.landingElapsed-3.5)/.5;ctx.fillStyle='#dce9df';ctx.fillRect(0,0,384,sceneHeight);ctx.restore();}
  }
}
