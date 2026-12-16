/* Shared, deterministic platform physics. No framework or build step required. */
(function(root) {
  'use strict';
  const platforms = [{x:0,y:340,w:640,h:60},{x:110,y:294,w:100,h:12},{x:255,y:248,w:100,h:12},{x:405,y:284,w:100,h:12}];
  const hearts = [{x:150,y:269},{x:295,y:223},{x:450,y:259}];
  function createPlayer() { return {x:30,y:312,w:18,h:28,vx:0,vy:0,grounded:true,facing:1}; }
  function step(p,input,dt) {
    dt=Math.max(0,Math.min(dt,1/30));
    p.vx=((input.right?1:0)-(input.left?1:0))*175;
    if(p.vx) p.facing=Math.sign(p.vx);
    if(input.jump&&p.grounded) {p.vy=-345;p.grounded=false;}
    const oldBottom=p.y+p.h;
    p.vy+=900*dt;p.x=Math.max(0,Math.min(622,p.x+p.vx*dt));p.y+=p.vy*dt;p.grounded=false;
    for(const tile of platforms) {
      if(p.vy>=0&&oldBottom<=tile.y+0.5&&p.y+p.h>=tile.y&&p.x+p.w>tile.x&&p.x<tile.x+tile.w) {p.y=tile.y-p.h;p.vy=0;p.grounded=true;break;}
    }
    return p;
  }
  function touchesHeart(p,h) {return p.x<h.x+9&&p.x+p.w>h.x-9&&p.y<h.y+9&&p.y+p.h>h.y-9;}
  const api={platforms,hearts,createPlayer,step,touchesHeart};
  if(typeof module==='object'&&module.exports) module.exports=api;else root.QuestPhysics=api;
})(typeof window==='undefined'?globalThis:window);
