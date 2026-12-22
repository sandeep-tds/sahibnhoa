const rect = (ctx, x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
const label = (ctx, text, x, y, color = '#fff4d5') => { ctx.fillStyle = color; ctx.font = 'bold 9px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(text, x, y); ctx.textAlign = 'left'; };
function tree(ctx, x, y, tropical = false) {
  rect(ctx, x + 9, y + 12, 4, 20, '#947759');
  rect(ctx, x + 2, y + 5, 21, 16, tropical ? '#4d8c72' : '#68875b');
  rect(ctx, x + 6, y, 13, 23, tropical ? '#639b7b' : '#839b67');
  rect(ctx, x + 3, y + 7, 7, 5, '#9ab788');
}
export function drawCityBackdrop(ctx, id) {
  if (id === 'sahib') {
    rect(ctx, 0, 0, 384, 384, '#d9bf8d');
    rect(ctx, 0, 0, 161, 137, '#bfc89c');
    for (let y = 10; y < 132; y += 36) for (let x = 10; x < 154; x += 40) rect(ctx, x, y, 3, 2, '#9faa7d');
    rect(ctx, 166, 0, 43, 336, '#e8d6ad');
    rect(ctx, 0, 193, 384, 47, '#7d8480');
    rect(ctx, 0, 188, 384, 5, '#efdbb4');
    rect(ctx, 0, 235, 384, 5, '#efdbb4');
    for (let x = 9; x < 384; x += 35) rect(ctx, x, 217, 18, 2, '#f2e3b9');
    rect(ctx, 216, 120, 144, 68, '#9daba4');
    for (let i = 0; i < 7; i++) rect(ctx, 226 + i * 18, 177, 10, 2, '#ecdfb8');
    for (const [x,y] of [[130,50],[4,126]]) tree(ctx,x,y);
    // Keep the crossing; leave the landmark sightlines clear.
    for (let i = 0; i < 5; i++) rect(ctx, 172, 197 + i * 7, 29, 3, '#f0e9d4');
    rect(ctx,0,315,384,21,'#b6a180');for(let x=6;x<384;x+=24)rect(ctx,x,322,12,2,'#e5d2a6');
    for(const [x,y] of [[344,254]])tree(ctx,x,y);
    return true;
  }
  if (id === 'hoa') {
    rect(ctx, 0, 0, 384, 384, '#cabb9e');
    rect(ctx, 0, 0, 165, 141, '#a8c7a2');
    rect(ctx, 158, 0, 45, 384, '#c3b5a0');
    rect(ctx, 0, 197, 384, 27, '#bba694');
    for (let y = 0; y < 384; y += 12) for (let x = 163; x < 199; x += 12) rect(ctx,x+(y%24?5:0),y,8,1,'#d9c8ac');
    for (let x = 0; x < 384; x += 17) rect(ctx,x,208,10,1,'#d7c4a7');
    rect(ctx, 211, 120, 150, 72, '#b9c6b7');
    for (const [x,y] of [[135,17],[137,83],[4,120]]) tree(ctx,x,y,true);
    // Red lanterns over a narrow Old Quarter lane.
    rect(ctx, 16, 133, 144, 1, '#6e675b');
    for (let i = 0; i < 5; i++) { rect(ctx,29+i*27,133,1,7,'#7b6a58'); rect(ctx,25+i*27,140,9,11,'#bc5c54'); rect(ctx,27+i*27,143,5,5,'#df8a63'); rect(ctx,29+i*27,151,1,4,'#d5b159'); }
    // Parked scooters outside the airport.
    for (let i = 0; i < 3; i++) { const x = 309 + i * 20; rect(ctx,x,169,4,4,'#44454e'); rect(ctx,x+11,169,4,4,'#44454e'); rect(ctx,x+2,159,12,10,i%2?'#bb7370':'#638f88'); rect(ctx,x+12,155,3,7,'#e4d6ad'); rect(ctx,x+4,157,7,2,'#464853'); }
    rect(ctx,126,366,258,18,'#a3b392');for(let x=141;x<384;x+=28)rect(ctx,x,371,12,2,'#dbe0bb');tree(ctx,338,307,true);
    return true;
  }
  if (id === 'leipzig') {
    rect(ctx,0,0,384,384,'#c9c7b8');
    for(let y=5;y<336;y+=12)for(let x=3;x<384;x+=20)rect(ctx,x+(y%24?10:0),y,15,1,'#e0ddce');
    rect(ctx,97,130,170,133,'#dcd5c4');rect(ctx,0,264,384,72,'#bcbcae');
    for(const [x,y] of [[104,35],[330,42],[19,270],[326,277]])tree(ctx,x,y);
    for(let i=0;i<4;i++){rect(ctx,113+i*42,243,24,4,'#9a8172');rect(ctx,117+i*42,247,3,8,'#727768');rect(ctx,131+i*42,247,3,8,'#727768');}
    // A bicycle rack and flower planters in the old town square.
    for(let i=0;i<3;i++){ctx.strokeStyle='#647478';ctx.lineWidth=2;ctx.beginPath();ctx.arc(68+i*22,289,7,0,Math.PI*2);ctx.arc(79+i*22,289,7,0,Math.PI*2);ctx.stroke();rect(ctx,72+i*22,279,10,2,'#8a6f74');}
    for(const x of [143,222]){rect(ctx,x,148,15,10,'#9b7c69');rect(ctx,x+2,144,11,5,'#8d9f75');rect(ctx,x+6,143,3,3,'#b37585');}
    return true;
  }
  return false;
}
export function drawStreetStructure(ctx, building, clock = 0) {
  const { type } = building, x = building.x * 24, y = building.y * 24, w = building.w * 24, h = building.h * 24;
  if(type==='hhl-leipzig'){
    rect(ctx,x+3,y+13,w-6,h-13,'#e6dfcd');rect(ctx,x,y+5,w,11,'#8d8073');
    for(let floor=0;floor<3;floor++)for(let i=0;i<3;i++)rect(ctx,x+10+i*27,y+35+floor*22,16,14,'#83a0af');
    rect(ctx,x+w/2-12,y+h-25,24,25,'#657a86');rect(ctx,x+4,y+15,w-8,17,'#385269');label(ctx,'HHL LEIPZIG',x+w/2,y+27);return true;
  }
  if (type === 'chole-stall' || type === 'bun-cha-stall') {
    const delhi = type === 'chole-stall';
    rect(ctx,x+3,y+7,w-6,h-9,delhi?'#bd774e':'#a3805e');
    rect(ctx,x,y,w,11,delhi?'#db8252':'#547f6c');
    for(let i=0;i<w;i+=16)rect(ctx,x+i,y,8,11,delhi?'#f4d095':'#e5d9b6');
    rect(ctx,x+7,y+20,w-14,8,'#e0c494');
    rect(ctx,x+8,y+30,w-16,5,'#7a5a48');
    // Pots, bhature or noodle bowls, with gently rising steam.
    rect(ctx,x+12,y+15,16,8,'#526862');rect(ctx,x+10,y+14,20,2,'#dfddd0');
    for(let i=0;i<2;i++){const offset=(clock*8+i*5)%10;rect(ctx,x+16+i*6,y+12-offset,2,3,'#f0e6cd');}
    if(delhi){rect(ctx,x+35,y+16,12,6,'#f3d391');rect(ctx,x+39,y+13,7,3,'#f8dda5');rect(ctx,x+49,y+19,10,3,'#bf925b');}
    else {rect(ctx,x+34,y+17,14,6,'#f0e8ce');rect(ctx,x+36,y+16,10,2,'#758a5a');rect(ctx,x+50,y+15,12,7,'#48494a');rect(ctx,x+51,y+17,10,2,'#c38057');}
    label(ctx,delhi?'CHOLE':'BUN CHA',x+w/2,y+(delhi?38:42));
    if(delhi)label(ctx,'BHATURE',x+w/2,y+48);
    return true;
  }
  if (type === 'delhi-metro') {
    rect(ctx,x,y,w,h,'#b3aa97');rect(ctx,x,y+34,w,8,'#747875');
    rect(ctx,x,y+36,w,2,'#d2d8d5');rect(ctx,x,y+43,w,3,'#7a7367');
    for(let i=0;i<5;i++){const cx=x+32+i*66;rect(ctx,cx,y+5,62,29,'#e1e4dc');rect(ctx,cx,y+27,62,5,'#4e8baa');rect(ctx,cx+4,y+10,15,12,'#5b788e');rect(ctx,cx+23,y+9,13,22,'#a2b6bb');rect(ctx,cx+24,y+11,10,12,'#5d8191');rect(ctx,cx+40,y+10,16,12,'#5b788e');rect(ctx,cx+7,y+33,8,4,'#454a50');rect(ctx,cx+47,y+33,8,4,'#454a50');}
    rect(ctx,x+1,y+3,28,25,'#d3c199');label(ctx,'BLUE',x+15,y+11,'#6c6657');label(ctx,'LINE',x+15,y+20,'#6c6657');
    rect(ctx,x+w/2-88,y-10,176,13,'#fff4d5');label(ctx,'DWARKA SECTOR 10',x+w/2,y,'#445c72');
    return true;
  }
  if (type === 'auto-rickshaw') {
    rect(ctx,x+7,y+33,10,8,'#343d43');rect(ctx,x+31,y+33,9,8,'#343d43');
    rect(ctx,x+5,y+20,37,16,'#448463');rect(ctx,x+6,y+8,33,13,'#efd077');
    rect(ctx,x+12,y+17,13,10,'#486a6d');rect(ctx,x+29,y+15,9,12,'#b8d1b9');
    rect(ctx,x+26,y+25,15,7,'#ddb657');rect(ctx,x+39,y+29,4,3,'#f8e8a4');rect(ctx,x+8,y+31,15,3,'#356448');
    return true;
  }
  if(type==='mixue-shop'){
    rect(ctx,x+2,y+8,w-4,h-8,'#f4e8dc');rect(ctx,x,y+4,w,8,'#ab494d');rect(ctx,x+2,y+13,w-4,15,'#cf4d51');label(ctx,'MIXUE',x+w/2,y+24);
    rect(ctx,x+8,y+33,w-16,22,'#8daaa9');rect(ctx,x+10,y+h-19,w-20,19,'#ba454c');
    ctx.fillStyle='#fffaf0';ctx.beginPath();ctx.arc(x+w/2,y+41,7,0,Math.PI*2);ctx.fill();rect(ctx,x+w/2-4,y+46,8,5,'#fffaf0');
    ctx.fillStyle='#dfb383';ctx.beginPath();ctx.moveTo(x+w/2-5,y+51);ctx.lineTo(x+w/2+5,y+51);ctx.lineTo(x+w/2,y+63);ctx.closePath();ctx.fill();return true;
  }
  if (type === 'hanoi-shophouse') {
    rect(ctx,x+2,y+8,w-4,h-8,'#e4c17f');rect(ctx,x,y+4,w,8,'#8a6359');
    for(let floor=0;floor<2;floor++)for(let i=0;i<2;i++){rect(ctx,x+7+i*20,y+18+floor*21,13,14,'#537d67');rect(ctx,x+13+i*20,y+18+floor*21,1,14,'#c3c292');}
    rect(ctx,x+10,y+h-20,w-20,20,'#675f4c');rect(ctx,x+2,y+h-22,w-4,7,'#b7534e');label(ctx,'CA PHE',x+w/2,y+h-16);
    return true;
  }
  if (type === 'delhi-market') {
    rect(ctx,x+2,y+5,w-4,h-5,'#c38e62');rect(ctx,x,y,w,9,'#947359');rect(ctx,x+7,y+16,w-14,8,'#6f826a');label(ctx,'DELHI BAZAAR',x+w/2,y+23);
    for(let i=0;i<4;i++){rect(ctx,x+8+i*21,y+28,14,14,'#786951');rect(ctx,x+10+i*21,y+29,10,4,i%2?'#e5be71':'#b3b58a');}return true;
  }
  if (type === 'connaught-place') {
    rect(ctx,x+3,y+14,w-6,h-14,'#eae7da');rect(ctx,x+1,y+8,w-2,8,'#f8f3e6');rect(ctx,x+8,y+3,w-16,6,'#d4d0bf');
    rect(ctx,x+6,y+h-7,w-12,7,'#c9c6b8');rect(ctx,x+6,y+36,w-12,27,'#8f998e');
    for(let i=0;i<6;i++){const cx=x+7+i*14;rect(ctx,cx,y+18,8,13,'#a0b8b7');rect(ctx,cx-2,y+35,4,28,'#fff8e7');rect(ctx,cx-3,y+33,6,3,'#dddacb');}
    rect(ctx,x+5,y+30,w-10,5,'#d8d5c7');rect(ctx,x+2,y+63,w-4,3,'#f7f0df');label(ctx,'CP · CONNAUGHT PLACE',x+w/2,y+h+10,'#5e6c65');return true;
  }
  if (type === 'cyber-tower') {
    for(let i=0;i<3;i++){const cx=x+4+i*29,lift=i===1?24:12,top=y-lift;rect(ctx,cx,top,25,h+lift-10,['#7f9eaf','#648caa','#89aab7'][i]);rect(ctx,cx+2,top+2,3,h+lift-15,'#b8d5da');for(let floor=0;floor<7;floor++){rect(ctx,cx+7,top+7+floor*10,14,2,'#c3d8d8');rect(ctx,cx+12,top+4+floor*10,2,7,'#aec7ce');}}
    rect(ctx,x-1,y+h-15,w+2,15,'#577a85');label(ctx,'CYBER HUB',x+w/2,y+h-5);rect(ctx,x+8,y+h-1,w-16,2,'#b5c7bc');label(ctx,'CYBER TOWER · GURUGRAM',x+w/2,y+h+10,'#5e6c65');return true;
  }
  if (type === 'old-town-hall') {
    rect(ctx,x+3,y+41,w-6,h-41,'#dfc78d');rect(ctx,x,y+31,w,12,'#916d65');rect(ctx,x+7,y+24,w-14,7,'#a37f72');
    for(let i=0;i<6;i++){rect(ctx,x+9+i*22,y+18,14,9,'#a37f72');rect(ctx,x+13+i*22,y+13,6,5,'#a37f72');for(let row=0;row<2;row++){rect(ctx,x+10+i*22,y+51+row*23,11,15,'#777e72');rect(ctx,x+15+i*22,y+51+row*23,1,15,'#eadbbb');}}
    rect(ctx,x+w/2-13,y+14,26,39,'#d1bb8e');rect(ctx,x+w/2-9,y+4,18,11,'#718d87');rect(ctx,x+w/2-4,y-1,8,6,'#718d87');
    ctx.fillStyle='#f5e9c7';ctx.beginPath();ctx.arc(x+w/2,y+29,8,0,Math.PI*2);ctx.fill();rect(ctx,x+w/2,y+23,1,7,'#777b71');rect(ctx,x+w/2,y+29,5,1,'#777b71');
    rect(ctx,x+w/2-9,y+h-23,18,23,'#7b796b');label(ctx,'ALTES RATHAUS',x+w/2,y+h+10,'#676857');return true;
  }
  if (type === 'thomaskirche') {
    rect(ctx,x+13,y+48,w-21,h-48,'#ded1b3');rect(ctx,x+9,y+40,w-14,11,'#867c75');rect(ctx,x+20,y+31,w-36,10,'#867c75');
    rect(ctx,x+7,y+20,22,h-20,'#c9bda3');rect(ctx,x+10,y+10,16,13,'#737777');rect(ctx,x+14,y+3,8,8,'#737777');rect(ctx,x+17,y-4,2,9,'#737777');
    for(let i=0;i<3;i++){rect(ctx,x+38+i*17,y+68,8,24,'#7d9392');rect(ctx,x+40+i*17,y+64,4,4,'#7d9392');}rect(ctx,x+12,y+47,10,19,'#758584');label(ctx,'THOMASKIRCHE',x+w/2,y+h+10,'#676857');return true;
  }
  if (type === 'leipzig-cinema' || type === 'leipzig-cafe') {
    const cinema=type==='leipzig-cinema';rect(ctx,x+3,y+10,w-6,h-10,cinema?'#788595':'#cba98d');rect(ctx,x,y+3,w,10,cinema?'#505d73':'#79695f');
    rect(ctx,x+7,y+18,w-14,13,cinema?'#ae687d':'#688885');label(ctx,cinema?'KINO · CINEMA':'KAFFEE & KUCHEN',x+w/2,y+28);
    for(let i=0;i<3;i++){rect(ctx,x+12+i*(cinema?32:24),y+38,cinema?21:14,23,'#e7d9bd');rect(ctx,x+15+i*(cinema?32:24),y+41,cinema?15:8,16,['#aa7e91','#77a3a5','#b4a178'][i]);}
    rect(ctx,x+w-19,y+h-26,12,26,'#4e6270');return true;
  }
  if (type === 'leipzig-tram') {
    rect(ctx,x,y,w,h,'#9eaaa8');rect(ctx,x,y+37,w,2,'#626e70');rect(ctx,x,y+43,w,2,'#626e70');
    for(let i=0;i<4;i++){const cx=x+38+i*72;rect(ctx,cx,y+7,69,30,'#f0ce71');rect(ctx,cx,y+28,69,8,'#5d7f9d');for(let j=0;j<4;j++)rect(ctx,cx+5+j*15,y+12,11,13,'#819ca6');rect(ctx,cx+8,y+35,9,5,'#505963');rect(ctx,cx+52,y+35,9,5,'#505963');}
    label(ctx,'LEIPZIG TRAM',x+w/2,y+4,'#566c6b');return true;
  }
  if (type === 'cyclo') {
    for(const wx of [x+5,x+40,x+60]){ctx.strokeStyle='#596664';ctx.lineWidth=3;ctx.beginPath();ctx.arc(wx,y+35,8,0,Math.PI*2);ctx.stroke();}
    rect(ctx,x+7,y+23,30,13,'#bf625b');rect(ctx,x+13,y+15,22,10,'#d4b177');rect(ctx,x+6,y+5,32,5,'#a44e52');rect(ctx,x+7,y+9,2,22,'#647975');rect(ctx,x+35,y+9,2,22,'#647975');
    rect(ctx,x+37,y+30,25,2,'#596664');rect(ctx,x+53,y+16,3,18,'#596664');rect(ctx,x+48,y+15,14,3,'#596664');
    return true;
  }
  if (type === 'hoan-kiem') {
    rect(ctx,x,y,w,h,'#659b93');rect(ctx,x+3,y+3,w-6,h-6,'#7eaea0');
    for(let i=0;i<18;i++)rect(ctx,x+5+(i*31)%(w-15),y+8+(i*17)%(h-17),9,2,'#b8cfb3');
    rect(ctx,x+36,y+25,38,26,'#b2b78f');rect(ctx,x+43,y+14,23,34,'#d3c7a6');rect(ctx,x+40,y+11,29,5,'#797f6d');rect(ctx,x+47,y+4,15,8,'#b7b28f');
    for(let i=0;i<3;i++)rect(ctx,x+46+i*7,y+23,3,8,'#778779');
    label(ctx,'HO HOAN KIEM',x+w/2,y+h-7,'#e9ead1');
    return true;
  }
  return false;
}
export { drawBayBackdrop } from './bay-art.mjs';
