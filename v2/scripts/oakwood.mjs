import { drawCharacter } from './characters.mjs';
import { prepareCanvas } from './canvas.mjs';
import { element, button } from './dom.mjs';
import { box, oval, words, flower, seated, weddingGuest } from './scene-art.mjs';
export const OAKWOOD_STAGES=['arrival','outfits','rings','eyes','kiss','celebration','dinner','envelope','letter'];
export function nextOakwoodStage(stage){const i=OAKWOOD_STAGES.indexOf(stage);return OAKWOOD_STAGES[Math.min(OAKWOOD_STAGES.length-1,Math.max(0,i+1))];}
export function upgradeFinale(saved,completed,target){
  if(saved.finaleRevision===2)return {};
  if(saved.finaleRevision===1){
    const stage=({'vows-sahib':'rings','vows-hoa':'kiss',dinner:'envelope'})[saved.ceremonyStage]||saved.ceremonyStage||'arrival';
    return {finaleRevision:2,phase:saved.phase==='done'?'oakwood':saved.phase||'surf',ceremonyStage:saved.phase==='done'?'envelope':stage};
  }
  const finished=completed||saved.phase==='done',oldTarget=saved.surfTarget||500;
  return {finaleRevision:2,phase:finished?'oakwood':'surf',ceremonyStage:'arrival',surfWon:finished,surfTarget:target,best:Math.min(target,Math.round((Number(saved.best)||0)*target/oldTarget))};
}
function palm(ctx,x,y,flip=1){ctx.strokeStyle='#a88860';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(x,y+112);ctx.quadraticCurveTo(x-14*flip,y+50,x,y);ctx.stroke();for(let i=0;i<5;i++){ctx.strokeStyle=i%2?'#648e73':'#779f7a';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+(i-2)*13,y-18,x+(i-2)*24,y+12+Math.abs(i-2)*5);ctx.stroke();}}
function bouquet(ctx,x,y,scale=1){box(ctx,x-5*scale,y+4*scale,10*scale,12*scale,'#b6bd9b',3);for(let i=0;i<9;i++)flower(ctx,x+Math.cos(i*2.4)*8*scale,y+Math.sin(i*2.4)*7*scale,['#dfacb9','#fff4df','#e8c49f'][i%3],scale);}
function island(ctx,eyesClosed=false){
  box(ctx,0,0,384,480,'#dce9df');box(ctx,0,165,384,177,'#83b9c3');oval(ctx,315,53,25,25,'#f2d8a1');
  for(let i=0;i<5;i++){const x=i*91-24;box(ctx,x,123+i%2*16,68,53,'#a5c0ae',18);}
  for(let i=0;i<16;i++)box(ctx,(i*43)%384,182+i%6*23,19,2,'#c0dadd',1);
  oval(ctx,192,447,265,150,'#e7d7b4');palm(ctx,29,159);palm(ctx,356,155,-1);
  ctx.fillStyle='#fff6e1';ctx.beginPath();ctx.moveTo(142,321);ctx.lineTo(243,321);ctx.lineTo(286,480);ctx.lineTo(98,480);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#fff6e8';ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(105,330);ctx.lineTo(105,225);ctx.bezierCurveTo(105,115,279,115,279,225);ctx.lineTo(279,330);ctx.stroke();
  for(let i=0;i<17;i++){const a=Math.PI+i*Math.PI/16;bouquet(ctx,192+87*Math.cos(a),225+78*Math.sin(a),.8);}
  for(const x of [105,279])for(let i=0;i<5;i++)bouquet(ctx,x,246+i*17,.75);
  for(const [column,x] of [34,76,307,349].entries())for(let row=0;row<3;row++)weddingGuest(ctx,x-14,333+row*39,column*3+row,eyesClosed);
  for(const x of [117,267])for(let i=0;i<6;i++)bouquet(ctx,x+(i%2?3:-3),343+i*23,.65);
  bouquet(ctx,82,305,1.3);bouquet(ctx,303,310,1.3);drawCharacter(ctx,297,240,'mc',2.15,false,0,1,{eyesClosed});
  box(ctx,117,24,150,25,'#fff5dc',3);words(ctx,'OAKWOOD ISLAND',192,42,14,'#526b66');
}
export function drawBallroom(ctx,p=1){
  const wall=ctx.createLinearGradient(0,0,0,340);wall.addColorStop(0,'#cdbfac');wall.addColorStop(1,'#e8d6b4');box(ctx,0,0,384,480,wall);box(ctx,0,332,384,148,'#c5a781');
  for(let x=0;x<384;x+=48)box(ctx,x,332,1,148,'#b79572');for(let y=353;y<480;y+=31)box(ctx,0,y,384,1,'#b79572');
  for(const x of [31,148,265]){box(ctx,x,68,88,139,'#f4e3c5',30);box(ctx,x+8,77,72,121,'#687d94',26);box(ctx,x+42,77,3,121,'#ead1a9');box(ctx,x+8,138,72,3,'#ead1a9');box(ctx,x-4,69,13,145,'#9c7481',3);box(ctx,x+79,69,13,145,'#9c7481',3);}
  box(ctx,324,219,47,114,'#775d5c',5);box(ctx,330,224,35,109,'#405065',3);oval(ctx,354,276,2,2,'#eed7a7');
  ctx.strokeStyle='#a18154';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(192,0);ctx.lineTo(192,62);ctx.moveTo(149,67);ctx.quadraticCurveTo(192,113,235,67);ctx.stroke();for(const x of [149,170,192,213,235]){box(ctx,x-1,61,2,23,'#a18154');oval(ctx,x,61,4,7,'#fff3ba');}words(ctx,'THE WEDDING DINNER',192,37,17,'#71565a');
  for(const [x,y] of [[26,275],[337,368],[35,414]]){oval(ctx,x+13,y,32,12,'#efe5d1');box(ctx,x-9,y,44,21,'#efe5d1',4);bouquet(ctx,x+12,y-7,.9);}
  seated(ctx,133,218,'hoa-wedding',3);seated(ctx,218,218,'sahib-wedding',3);
  const walk=Math.min(1,p/.75);drawCharacter(ctx,350-walk*289,241,'friend',2.7,walk<1,p*8,-1);
  oval(ctx,192,292,119,27,'#fff4df');box(ctx,79,292,227,40,'#fff4df',13);box(ctx,93,331,5,64,'#9d7d5e');box(ctx,284,331,5,64,'#9d7d5e');
  for(const x of [159,247]){oval(ctx,x,288,17,7,'#d3c3a6');oval(ctx,x,286,14,5,'#fffef5');box(ctx,x+21,267,2,20,'#e9d5a9');oval(ctx,x+22,264,5,7,'#f2e0bb');}bouquet(ctx,202,283,1.1);
  if(p>.7){const give=Math.min(1,(p-.7)/.3),x=91+give*34,y=279+give*23;box(ctx,x,y,31,18,'#fff8e7',2);ctx.strokeStyle='#b79980';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+15,y+11);ctx.lineTo(x+31,y);ctx.stroke();oval(ctx,x+15,y+11,2.5,2.5,'#b97c8a');}
  words(ctx,p<1?'A friend. An envelope. One more surprise.':'An envelope from Sandeep.',192,454,16,'#70575d');
}
function openingEnvelope(ctx,p){
  drawBallroom(ctx,1);ctx.save();ctx.fillStyle='#eae0cf';ctx.globalAlpha=.82;ctx.fillRect(0,0,384,480);ctx.globalAlpha=1;
  const open=Math.max(0,Math.min(1,(p-.15)/.55)),rise=Math.max(0,Math.min(1,(p-.4)/.5));
  words(ctx,'A FEW WORDS FROM SANDEEP',192,64,16,'#745964');
  ctx.fillStyle='#deceba';ctx.beginPath();ctx.moveTo(56,261);ctx.lineTo(192,261-110*open);ctx.lineTo(328,261);ctx.closePath();ctx.fill();
  box(ctx,64,260-rise*130,256,170+rise*75,'#fffaf0',4);words(ctx,'Dear Hoa & Sahib,',192,291-rise*130,18,'#a1687e');
  ctx.strokeStyle='#d6c9b6';ctx.lineWidth=2;for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(87,316-rise*130+i*17);ctx.lineTo(291-i%2*25,316-rise*130+i*17);ctx.stroke();}
  ctx.fillStyle='#f0e4d1';ctx.beginPath();ctx.roundRect(56,261,272,142,7);ctx.fill();ctx.strokeStyle='#bca58f';ctx.lineWidth=1.5;ctx.stroke();
  ctx.beginPath();ctx.moveTo(57,263);ctx.lineTo(192,341);ctx.lineTo(327,263);ctx.moveTo(57,402);ctx.lineTo(156,321);ctx.moveTo(327,402);ctx.lineTo(228,321);ctx.stroke();
  if(open<.55){ctx.fillStyle='#e7d8c2';ctx.beginPath();ctx.moveTo(57,261);ctx.lineTo(192,261+80*(1-open/.55));ctx.lineTo(327,261);ctx.closePath();ctx.fill();oval(ctx,192,323-65*open,9*(1-open),9*(1-open),'#b87a8e');}
  if(p>.9){ctx.globalAlpha=(p-.9)/.1;ctx.fillStyle='#f4f0df';ctx.fillRect(0,0,384,480);}ctx.restore();
}
function ring(ctx,x,y){ctx.strokeStyle='#e6b64d';ctx.lineWidth=2.6;ctx.beginPath();ctx.ellipse(x,y,4.8,6,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#fff8d6';ctx.beginPath();ctx.moveTo(x,y-9);ctx.lineTo(x+3,y-6);ctx.lineTo(x,y-3);ctx.lineTo(x-3,y-6);ctx.closePath();ctx.fill();}
const COPY={arrival:'The waves settle. Your wedding island is waiting.',outfits:'A little costume change for the biggest adventure of all.',rings:'A ring for Hoa. A ring for Sahib. Two promises, together.',eyes:'Sahib has one tiny request for the guests…',kiss:'A kiss, a shower of hearts, and a new chapter together.',celebration:'Sahib & Hoa. One forever. Let’s celebrate.',dinner:'Sahib and Hoa take their seats. Sandeep arrives with an envelope.',envelope:'A little something from Sandeep. Open it when you’re ready.'};
const ACTION={arrival:'STEP ASHORE →',outfits:'CHANGE INTO WEDDING CLOTHES →',rings:'EXCHANGE RINGS 💍',kiss:'SEAL IT WITH A KISS ♥',celebration:'TO THE BALLROOM →',envelope:'READ THE LETTER →'};
export class OakwoodScene {
  constructor(root,stage,onNext=()=>{},onOpen=()=>{}){
    this.stage=OAKWOOD_STAGES.includes(stage)?stage:'arrival';this.onNext=onNext;this.onOpen=onOpen;this.stopped=false;this.opening=false;
    this.section=element('section','oakwood-scene');this.section.dataset.stage=this.stage;this.canvas=element('canvas','oakwood-art');this.context=prepareCanvas(this.canvas,384,480);
    this.canvas.setAttribute('aria-label',['dinner','envelope'].includes(stage)?'Sahib and Hoa sit in a decorated ballroom. Sandeep walks in and hands them an envelope.':'Oakwood Island: a flower-filled wedding altar, seated guests and a Vietnamese MC in a green suit. Sahib and Hoa exchange rings and kiss.');
    this.caption=element('p','cinematic-caption',COPY[this.stage]);this.section.append(this.canvas,this.caption);
    if(ACTION[this.stage]){this.action=button(ACTION[this.stage],()=>{if(this.stage==='envelope'){this.opening=true;this.section.dataset.opening='true';this.canvas.setAttribute('aria-label','Sandeep’s envelope opens and a handwritten letter slides out.');this.caption.textContent='A few words, just for the two of you.';this.action.textContent='OPENING YOUR LETTER…';this.onOpen();this.animate(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?350:2300);}else if(['outfits','rings','kiss','celebration'].includes(this.stage))this.animate(this.stage==='rings'?4600:this.stage==='kiss'?3500:2800);else this.onNext();});this.section.append(this.action);}
    root.append(this.section);this.draw(this.stage==='envelope'?1:0);if(this.stage==='dinner')this.animate(4500);if(this.stage==='eyes')this.animate(3600);
  }
  animate(duration){if(this.action)this.action.disabled=true;const start=performance.now();const frame=time=>{if(this.stopped)return;const p=Math.min(1,(time-start)/duration);this.draw(p);if(p<1)this.frame=requestAnimationFrame(frame);else this.onNext();};this.frame=requestAnimationFrame(frame);}
  draw(p){const ctx=this.context;if(this.opening){openingEnvelope(ctx,p);return;}if(['dinner','envelope'].includes(this.stage)){drawBallroom(ctx,p);return;}
    const eyesClosed=this.stage==='kiss'||this.stage==='eyes'&&p>=.45;island(ctx,eyesClosed);this.section.dataset.crowdEyes=eyesClosed?'closed':'open';
    const wedding=!['arrival','outfits'].includes(this.stage);let hoaX=126,sahibX=198,y=244;
    if(this.stage==='arrival'){hoaX=103;sahibX=175;y=314;}
    const approach=Math.min(1,p/.68),move=21*approach*approach*(3-2*approach);
    if(this.stage==='kiss'){hoaX+=move;sahibX-=move;}if(this.stage==='celebration'){hoaX+=21+p*82;sahibX-=21-p*82;y+=p*50;}
    this.canvas.dataset.hoaX=hoaX;this.canvas.dataset.sahibX=sahibX;
    if(this.stage==='outfits'){ctx.save();ctx.globalAlpha=1-p;drawCharacter(ctx,hoaX,y,'hoa',3);drawCharacter(ctx,sahibX,y,'sahib',3);ctx.globalAlpha=p;drawCharacter(ctx,hoaX,y,'hoa-wedding',3);drawCharacter(ctx,sahibX,y,'sahib-wedding',3);ctx.restore();for(let i=0;i<8;i++)words(ctx,'✦',113+i*23,240+Math.sin(i+p*8)*12,16,'#c39b56');}
    else{const moving=(this.stage==='kiss'&&approach<1&&p>0)||(this.stage==='celebration'&&p>0);drawCharacter(ctx,hoaX,y,wedding?'hoa-wedding':'hoa',3,moving,p*5,1);drawCharacter(ctx,sahibX,y,wedding?'sahib-wedding':'sahib',3,moving,p*5,-1,{closeEyesGesture:this.stage==='eyes'?Math.min(1,p/.25):0});}
    if(this.stage==='rings'){
      const second=p>=.5,t=Math.min(1,(second?p-.5:p)/.46),from=second?hoaX+45:sahibX+6,to=second?sahibX+6:hoaX+45;
      this.section.dataset.ringDirection=second?'hoa-to-sahib':'sahib-to-hoa';this.caption.textContent=second?'Hoa slips a ring onto Sahib’s finger.':'Sahib slips a ring onto Hoa’s finger.';
      ctx.strokeStyle=second?'#fff3dc':'#202837';ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(from,y+48);ctx.quadraticCurveTo(from+(to-from)*.3,y+59,from+(to-from)*t*.5,y+65);ctx.stroke();oval(ctx,from+(to-from)*t*.5,y+65,3.8,3.8,second?'#e9bda0':'#cb9b79');
      ring(ctx,from+(to-from)*t,y+65-Math.sin(t*Math.PI)*14);if(second)ring(ctx,hoaX+45,y+65);if(p>.96)ring(ctx,sahibX+6,y+65);
      words(ctx,second?'HOA → SAHIB':'SAHIB → HOA',192,228,14,'#a98045');
    }
    if(this.stage==='eyes'&&p>.12){
      ctx.fillStyle='#fff7e6';ctx.strokeStyle='#b6a181';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(57,128,270,68,9);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(226,195);ctx.lineTo(226,238);ctx.lineTo(249,195);ctx.fill();ctx.stroke();words(ctx,'Everyone, eyes closed!',192,153,17,'#5c4c58');words(ctx,'This scene is invite-only! 😎',192,179,16,'#5c4c58');
      this.caption.textContent=eyesClosed?'The guests close their eyes. No sneak peeks! 🤭':'Sahib: “Everyone, eyes closed! This scene is invite-only!” 😎';
    }
    if(this.stage==='eyes')this.canvas.setAttribute('aria-label',eyesClosed?'Sahib raises his hand with a cheeky grin. The guests and wedding host close their eyes before the kiss.':'Hoa stands on the left and Sahib on the right. Sahib raises his hand and asks everyone to close their eyes.');
    if(this.stage==='kiss'){this.canvas.setAttribute('aria-label','Hoa on the left and Sahib on the right both move towards each other for a kiss, with floating hearts. The guests keep their eyes closed.');if(p>.25)for(let i=0;i<9;i++)words(ctx,'♥',164+(i*19)%75,256-(p*140+i*23)%145,12+i%3*5,'#ca859e');}
    if(['eyes','kiss','celebration'].includes(this.stage)){ring(ctx,hoaX+45,y+65);ring(ctx,sahibX+6,y+65);}
    if(this.stage==='arrival')box(ctx,hoaX-5,y+94,130,6,'#e898ac',3);
    if(this.stage==='celebration'&&p>.55){ctx.save();ctx.globalAlpha=(p-.55)/.45;drawBallroom(ctx,0);ctx.restore();}
  }
  destroy(){this.stopped=true;cancelAnimationFrame(this.frame);}
}
