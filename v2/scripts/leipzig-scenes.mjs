import { drawCharacter } from './characters.mjs';
import { prepareCanvas } from './canvas.mjs';
import { element, button } from './dom.mjs';
import { box, oval, words, hhl, flower } from './scene-art.mjs';
export const LEIPZIG_STAGES=['trains','meeting','graduation'];
export class LeipzigScene {
  constructor(root,stage,onNext){
    this.stage=stage;this.onNext=onNext;this.stopped=false;
    this.section=element('section','story-scene journey-scene');this.section.dataset.stage=stage;
    this.canvas=element('canvas','journey-art');this.ctx=prepareCanvas(this.canvas,384,480);
    this.canvas.setAttribute('aria-label',stage==='later'?'Some time later, in a different place: a movie night shared by the three friends.':stage==='trains'?'Sahib and Hoa arrive in different train carriages in Leipzig.':stage==='meeting'?'Sahib and Hoa walk towards each other and meet at HHL Leipzig.':'A little time later: Sahib and Hoa graduate at HHL Leipzig in caps and gowns.');
    const copy={trains:'Different cities. Different carriages. The same new beginning.',meeting:'Two journeys meet at HHL Leipzig.',graduation:'A little time later… Caps, gowns and a reason to celebrate.',later:'This movie night happened much later, in another place. Some memories belong together.'};
    this.caption=element('p','cinematic-caption',copy[stage]);this.section.append(this.canvas,this.caption);
    if(stage!=='meeting'){this.action=button(stage==='trains'?'WATCH THEIR ARRIVAL →':stage==='graduation'?'CELEBRATE GRADUATION →':'REMEMBER THAT MOVIE NIGHT →',()=>stage==='trains'?this.animate(5600):this.onNext());this.section.append(this.action);}
    root.append(this.section);this.draw(stage==='trains'?0:1);if(stage==='meeting')this.animate(3200);
  }
  animate(duration){if(this.action)this.action.disabled=true;const start=performance.now();const frame=time=>{if(this.stopped)return;const p=Math.min(1,(time-start)/duration);this.draw(p);if(p<1)this.raf=requestAnimationFrame(frame);else this.onNext();};this.raf=requestAnimationFrame(frame);}
  train(ctx,y,x){box(ctx,x,y,348,69,'#e8e4d7',10);box(ctx,x,y+45,348,13,'#bd6672',2);for(let i=0;i<5;i++){box(ctx,x+15+i*67,y+12,43,26,'#6d8b9c',4);box(ctx,x+38+i*67,y+10,3,31,'#f3eadb');}for(const door of [83,218]){box(ctx,x+door,y+8,26,53,'#405a6c',3);box(ctx,x+door+4,y+12,18,22,'#bdd1d5',2);}for(let i=0;i<4;i++)oval(ctx,x+42+i*86,y+71,10,7,'#414b57');}
  draw(p){const ctx=this.ctx;box(ctx,0,0,384,480,this.stage==='later'?'#263149':'#dce3de');
    if(this.stage==='later'){for(let i=0;i<18;i++)oval(ctx,(i*83)%384,70+(i*47)%310,1.5,1.5,'#7e95af');words(ctx,'SOME TIME LATER…',192,150,25);words(ctx,'A different place.',192,201,19,'#cad6df');words(ctx,'The same three friends.',192,230,19,'#cad6df');for(let i=0;i<3;i++)drawCharacter(ctx,107+i*61,309,['sahib','hoa','friend'][i],2.5);return;}
    if(this.stage==='trains'){words(ctx,'LEIPZIG · ARRIVALS',192,44,21,'#365260');box(ctx,0,102,384,15,'#777f7d');words(ctx,'HAUPTBAHNHOF',192,98,13,'#365260');for(const y of [224,369]){box(ctx,0,y,384,36,'#d5c9b2');box(ctx,0,y+34,384,5,'#9d9588');}
      const arrived=Math.min(1,p/.25);this.train(ctx,146,-362+380*arrived);this.train(ctx,291,390-372*arrived);
      const sp=Math.max(0,Math.min(1,(p-.3)/.3)),hp=Math.max(0,Math.min(1,(p-.55)/.3));
      if(p>.3)drawCharacter(ctx,102+sp*54,190+sp*43,'sahib',2.7,sp<1,p*8);if(p>.55)drawCharacter(ctx,237-hp*33,334+hp*50,'hoa',2.7,hp<1,p*8);
      words(ctx,'A new chapter begins.',192,461,17,'#5d696b');return;}
    hhl(ctx,62,70,260,177);box(ctx,0,340,384,140,'#d1c5ad');box(ctx,0,330,384,10,'#b8ae98');for(const x of [32,346]){box(ctx,x-9,277,18,37,'#9e8777',3);for(let i=0;i<5;i++)flower(ctx,x-10+i*5,271+i%2*6,'#d5a5b0');}
    if(this.stage==='meeting'){words(ctx,'WHERE TWO JOURNEYS MEET',192,39,17,'#365260');drawCharacter(ctx,67+p*63,276,'sahib',3.2,p<1,p*8);drawCharacter(ctx,253-p*58,276,'hoa',3.2,p<1,p*8,-1);if(p>.7)words(ctx,'♥',191,290,23,'#bc6b85');}
    else{words(ctx,'A LITTLE TIME LATER…',192,39,18,'#365260');drawCharacter(ctx,115,278,'sahib-graduate',3.5);drawCharacter(ctx,211,278,'hoa-graduate',3.5);for(let i=0;i<23;i++)box(ctx,24+(i*41)%339,250+(i*29)%157,3,6,['#bc7c92','#d6b15c','#729c94'][i%3],1);words(ctx,'GRADUATION DAY',192,451,22,'#365260');}
  }
  destroy(){this.stopped=true;cancelAnimationFrame(this.raf);}
}
