(() => {
  'use strict';
  // Personalise these two values before the wedding, if you like.
  const PASSWORD = 'sahibandhoa';
  const SAVE_KEY = 'sahib-hoa-journey-v1';
  const chapters = [
    {city:'Mumbai',name:'A boy. A beginning.',player:'Sahib',caption:'Every adventure starts with a little courage.',color:'#e9e3c5',sky:'#e9eedb',puzzle:'pack'},
    {city:'Hanoi',name:'A girl. A little light.',player:'Hoa',caption:'A different city. The same sky.',color:'#cddab5',sky:'#e5edd7',puzzle:'lanterns'},
    {city:'Leipzig',name:'And then, there were two.',player:'Sahib + Hoa',caption:'Two journeys find their meeting place.',color:'#d8d4c0',sky:'#e7eadc',puzzle:'letters'},
    {city:'Mannheim',name:'A little closer, every day.',player:'Hoa + Sahib',caption:'Hoa in Mannheim. A heart that travels.',color:'#ced9b8',sky:'#e6ecda',puzzle:'match'},
    {city:'Heidenheim',name:'Different cities. One team.',player:'Sahib + Hoa',caption:'Sahib in Heidenheim. Still on the same team.',color:'#d6d6b8',sky:'#e9ecda',puzzle:'circuit'},
    {city:'Hanoi',name:'The start of forever.',player:'Sahib + Hoa',caption:'Back to Hanoi. This time, to say “I do.”',color:'#e5d2b3',sky:'#f0e6d6',puzzle:'journey'}
  ];
  const $=id=>document.getElementById(id);
  const physics=window.QuestPhysics;
  const canvas=$('game'),ctx=canvas.getContext('2d');
  const input={left:false,right:false,jump:false};
  let stage=0,player=physics.createPlayer(),collected=new Set(),running=false,unlocked=false,gateReady=true;
  let lastTime=0,clock=0,sound=false,audioContext,puzzleToken=0,puzzleState={},jumpQueued=false;
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stored;try {stored=JSON.parse(localStorage.getItem(SAVE_KEY));} catch {}
  const save=()=>{try {localStorage.setItem(SAVE_KEY,JSON.stringify({unlocked,stage,hearts:[...collected]}));} catch {}};
  function clearInput(){jumpQueued=false;Object.keys(input).forEach(k=>input[k]=false);document.querySelectorAll('[data-control]').forEach(b=>b.classList.remove('pressed'));}
  function tone(freq=440,duration=.1){if(!sound)return;try{audioContext ||= new (window.AudioContext||window.webkitAudioContext)();audioContext.resume();const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.type='triangle';osc.frequency.value=freq;gain.gain.setValueAtTime(.045,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+duration);osc.connect(gain);gain.connect(audioContext.destination);osc.start();osc.stop(audioContext.currentTime+duration);}catch{}}
  $('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'Sound on':'Sound off';$('sound').setAttribute('aria-label',sound?'Turn sound off':'Turn sound on');tone(660);};
  $('unlock-form').onsubmit=e=>{e.preventDefault();if($('password').value.trim().toLowerCase()!==PASSWORD){$('password-error').textContent='That secret isn’t quite right. Try the one in your envelope.';return;}unlocked=true;stage=0;collected.clear();save();startChapter();};
  function showSection(section){['welcome','adventure','ending'].forEach(id=>$(id).hidden=id!==section);}
  function startChapter(restore=false){
    if(stage>=chapters.length){finish();return;}
    showSection('adventure');player=physics.createPlayer();if(!restore)collected.clear();gateReady=true;clearInput();running=true;
    const c=chapters[stage];$('chapter').textContent=`CHAPTER 0${stage+1} / 06 · ${c.name.toUpperCase()}`;$('city').textContent=c.city;$('player-label').textContent=`▶ ${c.player.toUpperCase()}`;$('mission').textContent=c.caption;
    $('route').replaceChildren(...chapters.map((c,i)=>{const span=document.createElement('span');span.textContent=`${i<stage?'✓ ':''}${c.city}`;span.className=i===stage?'active':i<stage?'done':'';if(i===stage)span.setAttribute('aria-current','step');return span;}));
    updateHearts();save();canvas.focus({preventScroll:true});
  }
  function updateHearts(){$('hearts').textContent=physics.hearts.map((_,i)=>collected.has(i)?'♥':'♡').join(' ');$('hearts').setAttribute('aria-label',`${collected.size} of 3 hearts collected`);}
  function advance(){puzzleToken++;$('puzzle').close();stage++;startChapter();tone(784,.2);window.scrollTo({top:0,behavior:reducedMotion?'instant':'smooth'});}
  $('skip').onclick=advance;$('next').onclick=advance;
  function reset(){puzzleToken++;$('puzzle').close();stage=0;collected.clear();startChapter();}
  $('restart').onclick=()=>{if(window.confirm('Start your journey again from Mumbai?'))reset();};$('replay').onclick=reset;
  function finish(){running=false;clearInput();showSection('ending');$('gift').hidden=true;$('open-gift').hidden=false;save();}
  $('open-gift').onclick=()=>{$('gift').hidden=false;$('open-gift').hidden=true;tone(523,.25);setTimeout(()=>tone(659,.25),150);setTimeout(()=>tone(784,.4),300);$('gift').scrollIntoView({behavior:reducedMotion?'instant':'smooth',block:'nearest'});};
  const keyControls={ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',ArrowUp:'jump',w:'jump',W:'jump',' ':'jump'};
  window.addEventListener('keydown',e=>{if(!running||$('puzzle').open||!keyControls[e.key])return;e.preventDefault();input[keyControls[e.key]]=true;if(keyControls[e.key]==='jump'&&!e.repeat)jumpQueued=true;});
  window.addEventListener('keyup',e=>{if(keyControls[e.key])input[keyControls[e.key]]=false;});
  window.addEventListener('blur',clearInput);document.addEventListener('visibilitychange',clearInput);
  document.querySelectorAll('[data-control]').forEach(button=>{const key=button.dataset.control;button.addEventListener('pointerdown',e=>{e.preventDefault();button.setPointerCapture(e.pointerId);input[key]=true;if(key==='jump')jumpQueued=true;button.classList.add('pressed');});const up=()=>{input[key]=false;button.classList.remove('pressed');};button.addEventListener('pointerup',up);button.addEventListener('pointercancel',up);button.addEventListener('lostpointercapture',up);});
  function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);}
  function heart(c,x,y,scale=1,color='#bf593f'){const rows=['0110110','1111111','1111111','0111110','0011100','0001000'];rows.forEach((row,ry)=>[...row].forEach((cell,rx)=>{if(cell==='1')rect(c,x+rx*scale,y+ry*scale,scale,scale,color);}));}
  function character(c,x,y,type='Sahib',scale=1,facing=1,walk=0){
    c.save();c.translate(Math.round(x),Math.round(y));if(facing<0){c.translate(18*scale,0);c.scale(-1,1);}c.scale(scale,scale);
    const hoa=type==='Hoa',hair='#34382f',skin=hoa?'#d7a275':'#b98158',shirt=hoa?'#c97455':'#405867';
    rect(c,4,0,10,5,hair);rect(c,3,3,12,9,skin);rect(c,3,3,3,5,hair);rect(c,5,0,9,3,hair);if(hoa){rect(c,2,6,3,13,hair);rect(c,13,4,3,16,hair);rect(c,12,1,3,2,'#d6b353');}
    rect(c,11,6,2,2,'#29352f');rect(c,8,12,3,2,skin);rect(c,4,14,10,9,shirt);rect(c,2,14,3,8,shirt);rect(c,14,14,3,8,shirt);rect(c,2,21,3,3,skin);rect(c,14,21,3,3,skin);
    if(hoa){rect(c,3,20,12,4,shirt);rect(c,5,24,3,3,skin);rect(c,11,24,3,3,skin);}else{rect(c,5,23,3,4,'#3e4846');rect(c,11,23,3,4,'#3e4846');}
    const stride=walk?Math.floor(clock*10)%2:0;rect(c,4-stride,27,5,2,'#303d35');rect(c,10+stride,27,5,2,'#303d35');c.restore();
  }
  function cloud(c,x,y,s=1){rect(c,x+8*s,y,28*s,6*s,'#f8f8ec');rect(c,x,y+6*s,48*s,8*s,'#f8f8ec');rect(c,x+4*s,y+14*s,39*s,3*s,'#f8f8ec');}
  function building(c,x,y,w,h,color,roof=false){rect(c,x,y,w,h,color);if(roof){rect(c,x-3,y-4,w+6,4,'#899b80');rect(c,x+5,y-8,w-10,4,'#899b80');}for(let xx=6;xx<w-4;xx+=13)for(let yy=10;yy<h-4;yy+=18)rect(c,x+xx,y+yy,4,7,'#b3bd9f');}
  function landmark(c,city,x,y){
    const stone='#a4b091',dark='#83977a',light='#bac4a7';
    if(city==='Mumbai'){rect(c,x,y+42,116,57,stone);rect(c,x-5,y+37,126,7,dark);rect(c,x+6,y+12,20,78,stone);rect(c,x+90,y+12,20,78,stone);rect(c,x+3,y+8,26,6,dark);rect(c,x+87,y+8,26,6,dark);rect(c,x+9,y+2,14,7,stone);rect(c,x+93,y+2,14,7,stone);rect(c,x+43,y+54,30,45,'#e9eedb');rect(c,x+49,y+48,18,9,'#e9eedb');rect(c,x+31,y+29,54,13,light);rect(c,x+35,y+25,46,4,dark);}
    else if(city==='Hanoi'){rect(c,x+18,y+49,85,49,stone);rect(c,x+30,y+10,61,12,stone);rect(c,x+25,y+7,71,5,dark);rect(c,x+39,y+2,43,5,dark);rect(c,x+56,y-7,9,10,dark);rect(c,x+14,y+43,93,8,dark);rect(c,x+7,y+38,107,5,dark);rect(c,x+25,y+29,71,9,dark);rect(c,x+38,y+22,8,19,stone);rect(c,x+73,y+22,8,19,stone);rect(c,x+54,y+65,17,33,'#cfdbb8');rect(c,x+29,y+59,9,15,light);rect(c,x+83,y+59,9,15,light);}
    else if(city==='Leipzig'){building(c,x+15,y+42,80,57,stone);rect(c,x+1,y+11,24,87,stone);rect(c,x+87,y+11,24,87,stone);for(let i=0;i<5;i++){rect(c,x+2+i*2,y+8-i*6,22-i*4,6,dark);rect(c,x+88+i*2,y+8-i*6,22-i*4,6,dark);}rect(c,x+10,y+32,5,22,light);rect(c,x+97,y+32,5,22,light);rect(c,x+49,y+64,16,35,dark);}
    else if(city==='Mannheim'){rect(c,x+30,y+19,58,79,stone);rect(c,x+25,y+17,68,7,dark);rect(c,x+33,y+8,52,9,stone);rect(c,x+40,y+2,38,6,dark);rect(c,x+53,y-5,12,8,dark);rect(c,x+24,y+90,70,9,dark);for(let i=0;i<4;i++)rect(c,x+38+i*12,y+39,5,31,light);rect(c,x+6,y+97,107,4,stone);}
    else{rect(c,x+8,y+50,105,49,stone);rect(c,x,y+12,28,87,stone);rect(c,x+87,y+28,29,71,stone);rect(c,x-3,y+7,34,9,dark);for(let i=0;i<3;i++)rect(c,x+i*12,y,7,9,stone);rect(c,x+84,y+24,35,8,dark);for(let i=0;i<3;i++)rect(c,x+87+i*12,y+18,7,9,stone);rect(c,x+48,y+70,22,29,dark);}
  }
  function background(c,city,sky,ground,t,cover=false){
    rect(c,0,0,640,400,sky);cloud(c,42,47,1.2);cloud(c,460,30,1.4);cloud(c,290,80,.65);rect(c,542,58,25,25,'#e5d291');rect(c,548,52,13,37,'#e5d291');
    for(let i=0;i<8;i++){const x=i*91-20,top=210+(i%3)*14;building(c,x,top,65,100,'#ced6bc',i%2===0);}landmark(c,city,cover?255:460,186);
    rect(c,0,320,640,80,ground);rect(c,0,318,640,6,'#a8bb87');rect(c,0,337,640,3,'#92a575');
    for(let i=0;i<24;i++){const x=(i*79+21)%640,y=350+(i*17)%45;rect(c,x,y,3,3,'#b1b995');if(i%3===0){rect(c,x,y-6,2,6,'#8ba377');rect(c,x-2,y-8,6,3,i%2?'#c68562':'#eee4b3');}}
    for(let i=0;i<16;i++)rect(c,12+i*42,375,20,2,'#f5f0d9');
    if(stage===5&&!cover){for(let i=0;i<10;i++){const x=30+i*63;rect(c,x,113,1,20,'#92a575');rect(c,x-4,126,9,12,i%2?'#bc7155':'#d2af5e');}rect(c,0,112,640,1,'#a9b393');}
  }
  function draw(){
    const c=chapters[Math.min(stage,5)];background(ctx,c.city,c.sky,c.color,clock);
    physics.platforms.slice(1).forEach((p,i)=>{rect(ctx,p.x,p.y,p.w,p.h,'#a8b388');rect(ctx,p.x,p.y,p.w,4,'#6f8c63');for(let j=0;j<4;j++)rect(ctx,p.x+8+j*26,p.y+7,9,2,'#8fa276');});
    physics.hearts.forEach((h,i)=>{if(!collected.has(i)){const bob=reducedMotion?0:Math.sin(clock*3+i)*2;heart(ctx,h.x-7,h.y-6+bob,2);}});
    rect(ctx,593,265,3,75,'#657c58');rect(ctx,596,265,26,17,collected.size===3?'#bf593f':'#8c9b76');heart(ctx,602,270,1,'#f9f0d9');rect(ctx,587,337,16,3,'#657c58');
    ctx.font='9px monospace';ctx.fillStyle='#657958';ctx.fillText(collected.size===3?'YOUR NEXT CHAPTER':'COLLECT 3 HEARTS',453,365);
    if(stage>=2){const companion=chapters[stage].player.startsWith('Hoa')?'Sahib':'Hoa';const companionX=player.x>35?player.x-24:player.x+24;character(ctx,companionX,player.y+2,companion,1,player.facing,player.vx&&!reducedMotion);}character(ctx,player.x,player.y,chapters[stage].player.startsWith('Hoa')?'Hoa':'Sahib',1,player.facing,player.vx&&!reducedMotion);
  }
  function frame(timestamp){const dt=Math.max(0,Math.min((timestamp-lastTime)/1000||0,1/30));lastTime=timestamp;clock+=dt;if(running&&!$('puzzle').open&&!document.hidden){const wasGrounded=player.grounded;physics.step(player,{...input,jump:input.jump||jumpQueued},dt);jumpQueued=false;if(wasGrounded&&!player.grounded&&player.vy<0)tone(280,.06);physics.hearts.forEach((h,i)=>{if(!collected.has(i)&&physics.touchesHeart(player,h)){collected.add(i);updateHearts();save();tone(520+collected.size*100);}});if(player.x<540)gateReady=true;if(player.x>575&&collected.size===3&&gateReady){gateReady=false;openPuzzle();}draw();}requestAnimationFrame(frame);}
  function drawCover(){const c=$('cover').getContext('2d');background(c,'Leipzig','#e4ead4','#d2d9b7',0,true);character(c,200,256,'Sahib',2.8);character(c,381,256,'Hoa',2.8,-1);heart(c,302,211,5);c.fillStyle='#677c5c';c.font='10px monospace';c.textAlign='center';c.fillText('SOME THINGS ARE WORTH THE JOURNEY.',320,37);c.textAlign='left';rect(c,255,354,135,2,'#f4ecd5');for(let i=0;i<5;i++)rect(c,276+i*22,354,9,2,'#d2d9b7');}
  function message(text){$('puzzle-message').textContent=text;}
  function solved(text='A little milestone, a little closer. ♥'){puzzleState.solved=true;message(text);$('next').hidden=false;$('next').textContent=stage===5?'To the wedding →':'Next chapter →';$('hint').hidden=true;tone(784,.2);document.querySelectorAll('#puzzle-content button').forEach(b=>b.disabled=true);$('next').focus();}
  function button(text,callback,className='tile'){const b=document.createElement('button');b.textContent=text;b.className=className;b.onclick=callback;return b;}
  function tiles(items,callback){const container=document.createElement('div');container.className='tiles';items.forEach((text,i)=>container.append(button(text,e=>callback(i,e.currentTarget))));$('puzzle-content').append(container);return [...container.children];}
  function setup(title,copy,hint){$('puzzle-title').textContent=title;$('puzzle-copy').textContent=copy;puzzleState.hint=hint;}
  function openPuzzle(){
    clearInput();puzzleToken++;puzzleState={solved:false};$('puzzle-content').replaceChildren();$('next').hidden=true;$('hint').hidden=false;message('');$('puzzle').showModal();
    const type=chapters[stage].puzzle;
    if(type==='pack'){
      setup('Pack a little love.','Before Sahib leaves Mumbai, pack these in order: a passport for the miles, a heart for the journey, a ring for forever.','Tap Passport → Heart → Ring.');let progress=0;const expected=[1,2,0];
      tiles(['◇ Ring','▣ Passport','♥ Heart'],(i,b)=>{if(i===expected[progress]){b.classList.add('selected');b.disabled=true;progress++;tone(440+progress*100);message(`${progress} / 3 packed`);if(progress===3)solved('Packed and ready. Next stop: Hoa’s beginning.');}else message('Not yet. Follow the order in the little packing note.');});
    } else if(type==='lanterns'){
      setup('A light in Hanoi.','Watch four lanterns glow. Then tap them in the same order to light Hoa’s way.','The lanterns glow: Rose → Gold → Jade → Rose.');
      const sequence=[0,1,2,0];let progress=0,ready=false;const bs=tiles(['Rose','Gold','Jade'],(i)=>{if(!ready||puzzleState.solved)return;if(i===sequence[progress]){progress++;tone(440+i*140);message(`${progress} / 4 lights remembered`);if(progress===4)solved('A little light can travel a very long way.');}else{progress=0;message('A fresh start. Try again, or ask for a little hint.');}});
      const replay=button('Watch the lights ↺',()=>watch(),'quiet');$('puzzle-content').append(replay);
      function watch(){const token=++puzzleToken;ready=false;progress=0;bs.forEach(b=>{b.disabled=true;b.classList.remove('lit');});replay.disabled=true;message('Watch the lanterns…');sequence.forEach((n,i)=>{setTimeout(()=>{if(token!==puzzleToken)return;bs[n].classList.add('lit');tone(440+n*140);message(`Light ${i+1}: ${['Rose','Gold','Jade'][n]}`);},400+i*800);setTimeout(()=>{if(token===puzzleToken)bs[n].classList.remove('lit');},950+i*800);});setTimeout(()=>{if(token!==puzzleToken)return;ready=true;bs.forEach(b=>b.disabled=false);replay.disabled=false;message('Your turn. Four taps to light the way.');},3600);}watch();
    } else if(type==='letters'){
      setup('The place they found each other.','Seven letters. One city. Put their meeting place back together.','Their paths met in LEIPZIG.');const letters=['Z','I','L','G','P','E','I'];let answer='';const line=document.createElement('div');line.className='answer-line';line.textContent='_ _ _ _ _ _ _';$('puzzle-content').append(line);
      const bs=tiles(letters,(i,b)=>{answer+=letters[i];b.disabled=true;line.textContent=answer;if(answer.length===7){if(answer==='LEIPZIG')solved('Leipzig. Where two stories became one.');else message('Almost! Clear the letters and try their meeting city again.');}});$('puzzle-content').append(button('Clear letters ↺',()=>{answer='';line.textContent='_ _ _ _ _ _ _';bs.forEach(b=>b.disabled=false);message('');},'quiet'));
    } else if(type==='match'){
      setup('Two addresses. One love.','Match each person to their city. Start with Hoa, then find Sahib.','Hoa lives in Mannheim. Sahib lives in Heidenheim.');let progress=0;const labels=['Heidenheim','Mannheim','Leipzig'];const prompt=document.createElement('div');prompt.className='answer-line';prompt.style.letterSpacing='0';prompt.style.fontSize='16px';prompt.textContent='HOA → ?';$('puzzle-content').append(prompt);
      tiles(labels,(i,b)=>{if(i===(progress===0?1:0)){progress++;b.classList.add('selected');b.disabled=true;prompt.textContent=progress===1?'SAHIB → ?':'HOA ↔ SAHIB';if(progress===2)solved('Different addresses. Always on the same team.');else message('Hoa found her city. Now find Sahib’s.');}else message('A little detour! Try another city.');});
    } else if(type==='circuit'){
      setup('Close the distance.','Connect the little path from Sahib to Hoa. Tap the three middle tiles to rotate them until the line runs across.','Rotate all three tiles to a horizontal line: ━ ━ ━.');
      const values=[0,1,0];const container=document.createElement('div');container.className='tiles';const from=document.createElement('span');from.className='tile';from.textContent='S';container.append(from);
      values.forEach((value,i)=>{const b=button(value?'━':'┃',()=>{values[i]=1-values[i];b.textContent=values[i]?'━':'┃';b.classList.toggle('selected',!!values[i]);tone(440+i*80);if(values.every(Boolean))solved('Connection made. Next stop: forever in Hanoi.');});b.setAttribute('aria-label',`Rotate path tile ${i+1}`);b.classList.toggle('selected',!!value);container.append(b);});const to=document.createElement('span');to.className='tile';to.textContent='H';container.append(to);$('puzzle-content').append(container);
    } else {
      setup('All roads lead to you.','Put their story in order. From two beginnings to the wedding in Hanoi.','Beginnings → Leipzig → Two German cities → Wedding in Hanoi.');const expected=[2,0,3,1];let progress=0;
      tiles(['Meet in Leipzig','Marry in Hanoi','Mumbai + Hanoi','Mannheim + Heidenheim'],(i,b)=>{if(i===expected[progress]){progress++;b.classList.add('selected');b.disabled=true;tone(480+progress*80);message(`${progress} / 4 chapters in place`);if(progress===4)solved('Every mile brought you here. Your surprise is waiting. ♥');}else message('Follow the story from its two beginnings.');});
    }
  }
  $('hint').onclick=()=>message(puzzleState.hint);
  $('close-puzzle').onclick=()=>{$('puzzle').close();puzzleToken++;clearInput();canvas.focus({preventScroll:true});};
  $('puzzle').addEventListener('cancel',()=>{puzzleToken++;clearInput();});
  drawCover();requestAnimationFrame(frame);
  if(stored?.unlocked&&Number.isInteger(stored.stage)&&stored.stage>=0&&stored.stage<=6){unlocked=true;stage=stored.stage;collected=new Set((Array.isArray(stored.hearts)?stored.hearts:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<3));startChapter(true);}
})();
