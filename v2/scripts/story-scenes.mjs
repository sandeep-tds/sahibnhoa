import { drawSprite } from './world.mjs';
import { element, button } from './dom.mjs';
import { prepareCanvas } from './canvas.mjs';
import { box, words } from './scene-art.mjs';
class StoryScene {
  constructor(root,complete,onStart,onComplete){
    this.complete=complete;this.onStart=onStart;this.onComplete=onComplete;this.stopped=false;
    this.section=element('section','story-scene');this.section.dataset.complete=String(complete);
    this.canvas=element('canvas','comic-canvas');this.context=prepareCanvas(this.canvas,384,480);
    this.caption=element('p','cinematic-caption');this.caption.setAttribute('role','status');
    this.section.append(this.canvas,this.caption);root.append(this.section);
  }
  animate(duration){this.action.disabled=true;this.onStart();const start=performance.now();const frame=time=>{if(this.stopped)return;const p=Math.min(1,(time-start)/duration);this.draw(p);if(p<1)this.frame=requestAnimationFrame(frame);else this.onComplete();};this.frame=requestAnimationFrame(frame);}
  destroy(){this.stopped=true;cancelAnimationFrame(this.frame);}
}
export class KnockoutScene extends StoryScene {
  constructor(root,complete,onStart,onComplete){
    super(root,complete,onStart,onComplete);this.section.classList.add('showdown');this.section.prepend(element('h2','','One last word.'));
    this.banner=element('div','swagger-banner','😎 THUG LIFE');this.banner.hidden=!complete;this.section.append(this.banner);
    if(!complete){this.action=button('THAT’S ENOUGH, ANAND →',()=>this.animate(3200));this.section.append(this.action);}
    this.draw(complete?1:0);
  }
  draw(p){
    const ctx=this.context,hit=p>=.34,swagger=p>=.7,sx=24+Math.min(1,p/.33)*81;
    this.section.dataset.stage=swagger?'swagger':hit?'knockout':'ready';this.banner.hidden=!swagger;this.section.classList.toggle('is-swagger',swagger);
    this.caption.hidden=swagger;this.caption.textContent=hit?'Anand: “Abe b***c***—AAAH!” …lights out. ✦ ✦':'Anand: “Mera gate hai, b***c***. Ab kya karega, lod**?”';
    this.canvas.setAttribute('aria-label',swagger?'Sahib poses beneath the Thug Life banner and says: Ab kaun hai, lod**? Anand lies knocked out beside him.':'Sahib faces Anand at IGI airport, then punches him in a cartoon knockout.');
    box(ctx,0,0,384,480,swagger?'#454655':'#d8ceb5');box(ctx,0,355,384,125,swagger?'#727078':'#aab6a3');
    box(ctx,15,30,354,42,swagger?'#292936':'#6c8988',3);words(ctx,'IGI · THE FINAL SHOWDOWN',192,57,17);
    for(let i=0;i<5;i++){box(ctx,17+i*74,88,62,132,swagger?'#686b78':'#bdd3d5',2);box(ctx,45+i*74,88,3,132,'#d3d5cd');}
    for(let i=0;i<6;i++)box(ctx,214+i*22,370,22,7,i%2?'#e2d4ac':'#bf7387');
    drawSprite(ctx,sx,245,'sahib',4.3,p>0&&!hit,p*5);
    if(!hit)drawSprite(ctx,273,246,'anand',4.1,false,0,-1);
    else{ctx.save();ctx.translate(304,383);ctx.rotate(Math.PI/2);drawSprite(ctx,-15,-10,'anand',3.5);ctx.restore();words(ctx,'✦ ✦ ✦',287,319,25,'#f0d288');words(ctx,'KO!',324,349,22,'#f4d597');}
    if(p>.23&&p<.48){box(ctx,sx+62,299,84,17,'#cb9b79',5);words(ctx,'POW!',222,275,32,'#fff0b9');}
    if(swagger){
      const drop=Math.min(1,(p-.7)/.18);box(ctx,sx+19,271-(1-drop)*62,18,10,'#14171d',2);box(ctx,sx+42,271-(1-drop)*62,18,10,'#14171d',2);box(ctx,sx+35,274-(1-drop)*62,8,3,'#14171d');
      box(ctx,sx+27,303,4,17,'#e6bb63');box(ctx,sx+46,303,4,17,'#e6bb63');box(ctx,sx+31,320,16,4,'#e6bb63');box(ctx,sx+61,288,12,27,'#35455f',3);box(ctx,sx+62,278,12,12,'#cb9b79',3);
      ctx.fillStyle='#fff5dd';ctx.strokeStyle='#d7b66d';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(17,421,258,43,9);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(130,422);ctx.lineTo(147,397);ctx.lineTo(164,422);ctx.fill();ctx.stroke();words(ctx,'Ab kaun hai, lod**?',146,449,21,'#302d39',700);words(ctx,'SAHIB WINS',327,452,10,'#f0ce8c');
    }
  }
}
export class DepartureScene extends StoryScene {
  constructor(root,complete,onStart,onComplete){
    super(root,complete,onStart,onComplete);this.section.classList.add('departure');this.section.prepend(element('h2','','A suitcase full of courage.'));
    this.canvas.setAttribute('aria-label','Hoa packs a suitcase, waves goodbye to Huyen, walks through Nội Bài airport and boards her flight.');
    if(!complete){this.action=button('PACK FOR THE NEXT CHAPTER →',()=>this.animate(6500));this.section.append(this.action);}
    this.draw(complete?1:0);
  }
  draw(p){const ctx=this.context,packing=p<.3;this.section.dataset.stage=packing?'packing':p<.85?'airport':'takeoff';
    this.caption.textContent=packing?'Hoa: “A few outfits. A little courage. A whole new chapter.”':p<.85?'Huyen: “Go get your adventure, Hoa! I’m cheering for you!”':'Hoa: “Here’s to everything waiting on the other side.” ✨';
    box(ctx,0,0,384,480,packing?'#e8dbc8':'#c4ded6');box(ctx,0,388,384,92,'#c9b69a');
    if(packing){words(ctx,'HANOI · A NEW BEGINNING',192,42,17,'#716454');box(ctx,22,69,139,138,'#8aaba6',3);box(ctx,31,77,121,122,'#c5dbd3',2);box(ctx,89,77,4,122,'#efe7d5');box(ctx,31,137,121,4,'#efe7d5');box(ctx,291,87,71,259,'#ae9583',4);box(ctx,326,92,2,248,'#d8b89d');
      drawSprite(ctx,125,240,'hoa',4.3);box(ctx,219,355,94,41,'#648e85',5);box(ctx,232,346,65,10,'#4b726b',3);box(ctx,219,p<.24?308:350,94,p<.24?39:9,'#88aca1',4);const y=278+Math.min(1,p/.2)*88;box(ctx,245,y,35,15,'#d590a4',2);box(ctx,254,y-8,16,13,'#d590a4',2);words(ctx,'ONE TICKET. SO MANY POSSIBILITIES.',192,452,15,'#736255');
    }else{box(ctx,14,35,356,42,'#547d79',3);words(ctx,'NỘI BÀI · DEPARTURES',192,63,19);for(let i=0;i<5;i++){box(ctx,16+i*73,103,65,131,'#e5eee2',3);box(ctx,20+i*73,107,57,123,'#aad1ce',2);}box(ctx,301,292,66,96,'#537c77',3);words(ctx,'GATE',334,316,13);words(ctx,'OPEN',334,344,13);drawSprite(ctx,18,283,'huyen',2.9);
      const travel=Math.min(1,(p-.3)/.55),x=91+travel*156;drawSprite(ctx,x,262,'hoa',4,p<.85,p*8);box(ctx,x-33,351,32,39,'#628a82',4);box(ctx,x-25,327,2,24,'#667370');box(ctx,x-25,325,16,3,'#667370');box(ctx,x-30,390,6,5,'#4c5756',2);box(ctx,x-10,390,6,5,'#4c5756',2);
      if(p>=.85){const flight=(p-.85)/.15,px=143+flight*164,py=174-flight*45;box(ctx,px,py,54,8,'#fff6db',4);box(ctx,px+19,py-15,16,36,'#fff6db',2);box(ctx,px-7,py-8,12,23,'#8faeaa',2);words(ctx,'♥',px-28,py+8,22,'#c57c91');}words(ctx,'HOA · CLEARED FOR TAKEOFF',192,452,17,'#5b7468');
    }
  }
}
