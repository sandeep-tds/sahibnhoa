const test = require('node:test');
const assert = require('node:assert/strict');
const {createPlayer,step,hearts,touchesHeart} = require('../engine.js');
const tick = (p,input,n=1) => {for(let i=0;i<n;i++)step(p,input,1/60);};
test('a jump clears the first platform and lands on its top',()=>{
  const p=createPlayer();p.x=145;step(p,{jump:true},1/60);let peak=p.y;
  for(let i=0;i<60;i++){step(p,{},1/60);peak=Math.min(peak,p.y);}
  assert.ok(peak<260,'jump has enough height to reach a heart');
  assert.equal(p.y+p.h,294);assert.equal(p.grounded,true);
});
test('each heart is reachable by travelling across the three platforms',()=>{
  const p=createPlayer(),found=new Set();
  const run=(input,n)=>{for(let i=0;i<n;i++){step(p,input,1/60);hearts.forEach((h,j)=>{if(touchesHeart(p,h))found.add(j);});}};
  run({right:true},39); // x 144: beneath the first heart
  run({jump:true},1);run({},50); // jump and land on platform one
  run({jump:true,right:true},1);run({right:true},50);run({},40); // travel to platform two
  run({right:true},53);run({},45); // drop onto platform three
  assert.deepEqual([...found].sort(),[0,1,2]);
});
test('the ground and world edges keep players safe',()=>{
  const p=createPlayer();tick(p,{left:true},120);assert.equal(p.x,0);
  tick(p,{right:true},300);assert.equal(p.x,622);
  tick(p,{},120);assert.equal(p.y+p.h,340);assert.equal(p.grounded,true);
});
test('a long frame cannot tunnel through the floor',()=>{
  const p=createPlayer();p.y=300;p.vy=600;step(p,{},2);assert.equal(p.y+p.h,340);
});
test('clock adjustments cannot move a character below the ground',()=>{
  const p=createPlayer();step(p,{right:true},-5);
  assert.equal(p.x,30);assert.equal(p.y,312);assert.equal(p.grounded,true);
});
