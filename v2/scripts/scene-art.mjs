import { drawCharacter } from './characters.mjs';
export const box=(ctx,x,y,w,h,color,r=0)=>{ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();};
export const oval=(ctx,x,y,rx,ry,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
export function words(ctx,value,x,y,size=16,color='#fff5dd',weight=600){ctx.fillStyle=color;ctx.font=weight+' '+size+'px Arial, sans-serif';ctx.textAlign='center';ctx.fillText(value,x,y);ctx.textAlign='left';}
export function flower(ctx,x,y,color='#e5a9b8',scale=1){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;oval(ctx,x+Math.cos(a)*3*scale,y+Math.sin(a)*3*scale,2.8*scale,2.8*scale,color);}oval(ctx,x,y,1.7*scale,1.7*scale,'#e8c883');}
export function seated(ctx,x,y,type,scale=2,back=false){
  if(!back){box(ctx,x-3*scale,y+12*scale,25*scale,23*scale,'#9f7c69',3*scale);drawCharacter(ctx,x,y,type,scale);return;}
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  const female=type.startsWith('hoa');
  box(ctx,0,9,21,24,'#754b62',3);box(ctx,2,13,17,17,female?'#d58399':type==='friend'?'#74ae9d':'#35455f',4);
  oval(ctx,10.5,8,6.2,6.7,'#292b36');if(female)box(ctx,4,5,13,16,'#292b36',4);
  box(ctx,-2,22,25,14,'#a36f82',3);box(ctx,1,35,3,6,'#4d3d4b',1);box(ctx,17,35,3,6,'#4d3d4b',1);ctx.restore();
}
export function weddingGuest(ctx,x,y,index,eyesClosed=false){
  ctx.save();ctx.translate(x,y);ctx.scale(1.3,1.3);
  const skin=index%3===0?'#c89a7c':'#e2bca0',shirt=['#719c90','#b58c9d','#8a94ac','#bda67c'][index%4];
  box(ctx,-2,8,24,24,'#aa7e8f',3);box(ctx,2,12,17,13,shirt,3);box(ctx,3,22,6,9,'#535766',2);box(ctx,12,22,6,9,'#535766',2);
  oval(ctx,10.5,6.3,7,7.2,skin);box(ctx,3,-.8,15,4.5,index%4===0?'#8a8781':'#34313c',3);
  ctx.strokeStyle='#3b313b';ctx.lineWidth=1.1;ctx.lineCap='round';
  if(eyesClosed){ctx.beginPath();ctx.moveTo(6,5.6);ctx.quadraticCurveTo(7.5,7.1,9,5.6);ctx.moveTo(12,5.6);ctx.quadraticCurveTo(13.5,7.1,15,5.6);ctx.stroke();}
  else{oval(ctx,7.5,5.6,.8,1,'#3b313b');oval(ctx,13.5,5.6,.8,1,'#3b313b');}
  ctx.strokeStyle='#986e64';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(8.5,10);ctx.quadraticCurveTo(10.7,11,12.5,10);ctx.stroke();box(ctx,-1,23,24,5,'#bf9aa9',2);ctx.restore();
}
export function hhl(ctx,x,y,w,h){
  box(ctx,x,y,w,h,'#e6dfcd',3);box(ctx,x-4,y+4,w+8,12,'#8e8174',2);
  for(let floor=0;floor<3;floor++)for(let i=0;i<4;i++)box(ctx,x+12+i*(w-24)/4,y+32+floor*27,(w-44)/4,17,'#86a2ad',1);
  box(ctx,x+w/2-14,y+h-32,28,32,'#667b88',2);box(ctx,x+8,y+15,w-16,19,'#3b5368',2);words(ctx,'HHL LEIPZIG',x+w/2,y+29,12);
}
export function dreamworks(ctx,x,y,scale=1){
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  oval(ctx,0,-12,26,26,'#fff4d7');oval(ctx,10,-21,25,25,'#294b76');
  oval(ctx,-15,-5,3.4,3.4,'#fff4d7');box(ctx,-18,-2,7,10,'#fff4d7',2);
  ctx.strokeStyle='#fff4d7';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-13,7);ctx.lineTo(-4,11);ctx.lineTo(-7,17);ctx.moveTo(-12,1);ctx.lineTo(9,7);ctx.lineTo(20,-14);ctx.lineTo(22,31);ctx.stroke();
  words(ctx,'DreamWorks',0,51,24,'#fff4d7',700);words(ctx,'A N I M A T I O N',0,68,8,'#e6ecf2',500);ctx.restore();
}
