// Original, scalable cartoon characters. Curves stay clean at phone pixel density.
const round = (ctx,x,y,w,h,r,color) => {ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();};
const oval = (ctx,x,y,rx,ry,color) => {ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
export function drawCharacter(ctx,x,y,type='sahib',scale=1,walking=false,clock=0,facing=1,pose={}){
  const wedding=type.endsWith('-wedding'),graduate=type.endsWith('-graduate');if(wedding||graduate)type=type.split('-')[0];
  const female=type==='hoa'||type==='huyen',boss=type==='anand',vendor=type==='vendor',professor=type==='professor',friend=type==='friend'||type==='monku',huyen=type==='huyen';
  const skin=female||type==='mc'?'#e9bda0':boss?'#c29875':'#cb9b79',hair=professor?'#aaa9a3':'#292b36',shirt=graduate?'#303342':wedding?(female?'#fff8ed':'#202837'):type==='mc'?'#3b785c':huyen?'#a391c3':type==='hoa'?'#d58399':boss?'#566897':vendor?'#e3c39c':professor?'#916f79':friend?'#74ae9d':'#35455f';
  const stride=walking?Math.sin(clock*11)*1.1:0,bob=walking?Math.abs(Math.sin(clock*11))*.3:0;
  ctx.save();ctx.translate(x,y-bob);if(facing<0){ctx.translate(17*scale,0);ctx.scale(-1,1);}ctx.scale(scale,scale);
  oval(ctx,9,31,7,1.1,'#26334325');
  if(wedding&&female){const alpha=ctx.globalAlpha;ctx.globalAlpha=alpha*.65;round(ctx,.7,.2,16,26,5,'#fffdf1');ctx.globalAlpha=alpha;}
  if(female){round(ctx,2,1,13,19,5,hair);oval(ctx,8.7,6.4,6.4,6.3,hair);}
  round(ctx,4.8,22,4.2,8,1.4,'#394151');round(ctx,10,22,4,8,1.4,'#394151');
  round(ctx,4-stride,28.6,5.3,2.2,1,'#252b3a');round(ctx,9.5+stride,28.6,5.3,2.2,1,'#252b3a');
  round(ctx,4,12.5,10.4,11.5,2.6,shirt);round(ctx,2,13.7,3.3,9.5,1.5,shirt);
  round(ctx,2.2,21.8,2.9,3,1.2,skin);
  if(pose.closeEyesGesture){const p=Math.min(1,pose.closeEyesGesture),handY=23-p*19;ctx.strokeStyle=shirt;ctx.lineWidth=3.2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(14.5,15);ctx.quadraticCurveTo(19,14,18,handY+2);ctx.stroke();oval(ctx,18,handY,1.7,2,skin);round(ctx,16.8,handY-3,.9,3.7,.4,skin);round(ctx,18.2,handY-3.7,.9,4.1,.4,skin);}else{round(ctx,13.3,13.7,3.3,9.5,1.5,shirt);round(ctx,13.7,21.8,2.7,3,1.2,skin);}
  round(ctx,7.2,12.1,3.4,2.9,.8,skin);round(ctx,7,14.5,4.4,8.7,1,wedding?'#fff8e9':female?'#f6e6c8':friend?'#a9cdbc':'#659f98');
  ctx.strokeStyle=female?'#ad697f':'#22354c';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(6.7,14);ctx.lineTo(5.8,18);ctx.moveTo(11.7,14);ctx.lineTo(12.4,18);ctx.stroke();
  if(type==='sahib'&&!wedding){oval(ctx,8,17,.6,.5,'#dab47f');oval(ctx,10.4,19,.6,.5,'#d594a5');oval(ctx,8.2,21,.5,.5,'#d9c2a2');}
  if(wedding&&female){ctx.fillStyle='#fff8ed';ctx.beginPath();ctx.moveTo(5,19);ctx.lineTo(13,19);ctx.lineTo(18,30);ctx.quadraticCurveTo(9,32,0,30);ctx.closePath();ctx.fill();ctx.strokeStyle='#d6ceb9';ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(7,21);ctx.lineTo(5,29);ctx.moveTo(11,21);ctx.lineTo(13,29);ctx.stroke();}
  if(wedding&&!female){round(ctx,7.1,14,2.2,1.6,.4,'#202837');round(ctx,9.4,14,2.2,1.6,.4,'#202837');oval(ctx,9.3,14.8,.55,.6,'#202837');oval(ctx,5.6,17,.9,.9,'#d89aa7');round(ctx,8.8,18,.6,3,.2,'#202837');}
  if(vendor)round(ctx,6.2,14,6.2,11,1,'#f5e8ca');
  if(professor){round(ctx,12.5,18,4.5,7,.8,'#537b8a');round(ctx,13.2,18.8,2.5,5.3,.2,'#e5ddbe');}
  oval(ctx,4.2,7.2,1.3,1.7,skin);oval(ctx,13.4,7.2,1.2,1.7,skin);round(ctx,4.2,1.2,9.4,11,4,skin);
  if(!female){round(ctx,3.5,.2,10.7,4,2.3,hair);ctx.fillStyle=hair;ctx.beginPath();ctx.moveTo(4,3);ctx.lineTo(8,1);ctx.lineTo(12,2);ctx.lineTo(13.7,5);ctx.lineTo(13.7,3);ctx.lineTo(4,3);ctx.fill();}
  else{round(ctx,3.5,.4,10.4,3.2,2.3,hair);ctx.fillStyle=hair;ctx.beginPath();ctx.moveTo(4,1);ctx.lineTo(8.5,1);ctx.lineTo(6.8,4.7);ctx.lineTo(4,5.8);ctx.fill();}
  if(wedding&&female){oval(ctx,12.5,2.1,1.5,1.2,'#fff9e6');oval(ctx,11.2,1.8,1.1,.9,'#efc4c5');}
  if(graduate){round(ctx,3,16,12.5,12,1,'#303342');round(ctx,7.7,13,2.8,14,.4,'#d8b967');round(ctx,4.1,-1.1,10,3.6,1,'#272a37');ctx.fillStyle='#272a37';ctx.beginPath();ctx.moveTo(1,-1);ctx.lineTo(9,-4);ctx.lineTo(17,-1);ctx.lineTo(9,2);ctx.closePath();ctx.fill();ctx.strokeStyle='#d8b967';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(9,-1);ctx.lineTo(16,1);ctx.lineTo(16,6);ctx.stroke();}
  if(type==='mc'){round(ctx,7.7,14,2.4,8,.5,'#fff4db');round(ctx,14,17,1.4,5,.3,'#202835');oval(ctx,14.7,16.6,1.5,1.6,'#202835');}
  if(boss){round(ctx,3.3,-1.2,11.7,6,2.8,'#7286af');ctx.strokeStyle='#a2afd0';ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(4.5,1);ctx.quadraticCurveTo(9,-1,13.8,1);ctx.moveTo(4.2,3);ctx.quadraticCurveTo(9,1.1,14,3);ctx.stroke();round(ctx,5.2,9,7.8,5.6,2.5,hair);}
  if(vendor)round(ctx,3.4,-.5,10.6,2.8,1.5,'#f4e8c7');
  const glasses=['sahib','hoa','anand','professor'].includes(type);
  if(pose.eyesClosed){ctx.strokeStyle='#222636';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(5.3,6.3);ctx.quadraticCurveTo(6.5,7.7,7.8,6.3);ctx.moveTo(10.3,6.3);ctx.quadraticCurveTo(11.5,7.7,12.8,6.3);ctx.stroke();}
  else if(glasses){round(ctx,4.7,5.8,4.2,3,1,'#222636');round(ctx,9.8,5.8,4.1,3,1,'#222636');ctx.strokeStyle='#222636';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(8.7,6.7);ctx.lineTo(10,6.7);ctx.stroke();round(ctx,5.6,6.2,1.5,.4,.2,'#ede7d255');round(ctx,10.7,6.2,1.5,.4,.2,'#ede7d255');}
  else{oval(ctx,6.5,6.9,.55,.8,'#222636');oval(ctx,11.5,6.9,.55,.8,'#222636');}
  ctx.strokeStyle='#a77762';ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(9.1,7.4);ctx.lineTo(8.8,8.6);ctx.lineTo(9.6,8.7);ctx.stroke();
  ctx.strokeStyle=female?'#af6d73':'#805d53';ctx.lineWidth=.55;ctx.beginPath();ctx.moveTo(7.6,10.1);ctx.quadraticCurveTo(9.2,11.1,10.8,10);ctx.stroke();ctx.restore();
}
