import { TITLE, SPOTS, FISH, RODS, BAITS, phase, timeLabel, DAY_SECONDS } from './config.js';
import { text, panel, line, ellipse, path } from './draw.js';
import { fishArt } from './fish-art.js';
export const hitboxes=[];
function button(c,id,x,y,w,h,label,active=false,small=false){
  panel(c,x,y,w,h,active?'#e8ce89':'#173b3d',active?'#f3dfa3':'#52736b',5);
  text(c,label,x+w/2,y+h/2+(small?4:5),small?12:14,active?'#173b3d':'#eee6c8','sans-serif','center');hitboxes.push({id,x,y,w,h});
}
function bar(c,x,y,w,h,value,color){panel(c,x,y,w,h,'#0c282c',null,3);panel(c,x,y,w*Math.max(.001,value),h,color,null,3);}
export function drawHud(c,s,t){
  hitboxes.length=0;
  c.fillStyle='#102f32';c.fillRect(0,0,1280,80);line(c,[[0,79],[1280,79]],'#bca970',1);
  // Compass-like hook mark provides a small, distinctive emblem.
  c.beginPath();c.arc(36,38,15,-Math.PI*.75,Math.PI*.65);c.strokeStyle='#e7cc89';c.lineWidth=2;c.stroke();line(c,[[36,18],[36,44],[43,38]],'#e7cc89',2);
  text(c,TITLE,64,36,23,'#f2dfac','Georgia');text(c,'A FIELD GUIDE TO SLOW ADVENTURES',65,58,9,'#a5bdb0');
  for(let i=0;i<3;i++)button(c,'spot:'+i,434+i*183,20,173,40,(i+1)+'  '+SPOTS[i].name,s.spot===i);
  text(c,phase(s)+' / '+timeLabel(s),1036,35,15,'#f2dfac');text(c,'DAY '+String(s.day).padStart(2,'0'),1036,56,11,'#adbdac');
  button(c,'help',1178,23,31,32,'?',s.help);button(c,'mute',1219,23,37,32,s.muted?'♪×':'♪',false);
  bar(c,1037,65,121,2,s.clock/DAY_SECONDS,'#e7cc89');
  // Location card lives in the sky.
  text(c,SPOTS[s.spot].depth,32,115,11,'#244e47');text(c,SPOTS[s.spot].name,31,150,32,'#21493f','Georgia');
  text(c,SPOTS[s.spot].hint,32,174,12,'#32594c');
  if(s.mode==='fight'||s.mode==='bite'){
    const bx=s.mode==='bite'?650:548,by=s.mode==='bite'?270:230;
    panel(c,bx,by,190,40,'#e7cf88','#fff1bd',4);text(c,s.mode==='bite'?'BITE!  HOOK NOW':s.run?'RUNNING · EASE OFF':'TIRED · REEL IN',bx+95,by+25,15,'#173e3b','sans-serif','center');
    text(c,FISH[s.fish.id].short+' ON THE LINE',1004,190,11,'#30574c','sans-serif','center');
    text(c,s.fish.weight.toFixed(2)+' kg',1004,222,31,'#244d43','Georgia','center');
    if(s.mode==='fight'){
      panel(c,467,532,482,79,'#133b3deb','#89a88a',7);
      text(c,'LINE TENSION',483,553,10,'#c6d4b4');text(c,s.tension>.82?'DANGER':s.run?'RELEASE TO SOFTEN':'HOLD SPACE / MOUSE',932,553,10,s.tension>.82?'#f39c73':'#efdc9e','sans-serif','right');
      bar(c,483,563,306,12,1,'#76523f');panel(c,483+306*.27,563,306*.49,12,'#8caa72',null,1);
      line(c,[[483+306*s.tension,559],[483+306*s.tension,580]],'#fff5ce',4);
      text(c,'SLACK',483,594,9,'#9fb8a5');text(c,'SWEET ZONE',635,594,9,'#d7e5b7','sans-serif','center');text(c,'SNAP',788,594,9,'#e6af8a','sans-serif','right');
      text(c,'FISH ENERGY',816,571,9,'#c6d4b4');bar(c,816,581,115,8,s.stamina,'#e9cc85');text(c,Math.round(s.stamina*100)+'%',930,602,10,'#eadcb4','sans-serif','right');
    }
  }else if(s.mode==='landed'){
    text(c,'LANDED / No. '+String(s.catches.length).padStart(2,'0'),757,210,12,'#f4e8c5','sans-serif','center');
    text(c,FISH[s.fish.id].name,757,250,36,'#fff0c8','Georgia','center');
    panel(c,637,271,240,43,'#163d3dec','#b7c38d',5);text(c,s.fish.weight.toFixed(2)+' kg    +'+s.fish.value+' coins',757,299,23,'#f3dc9b','Georgia','center');
    button(c,'continue',540,548,340,46,'CATCH COUNTED · CAST AGAIN',true);
  }else if(!s.shop&&s.mode!=='end'){
    const msg=s.mode==='charging'?'RELEASE TO CAST':s.mode==='waiting'?'Watch the float. Wait for the dip.':s.mode==='casting'?'A little patience.':s.mode==='lost'?'The water gives. The water takes.':'Hold SPACE or the water to charge a cast';
    panel(c,451,546,506,60,'#153b3ce8','#82a384',6);text(c,msg,704,571,17,'#f5e4b4','Georgia','center');
    if(s.mode==='charging') {bar(c,490,583,427,7,s.power,'#e6c878');text(c,Math.round(RODS[s.rod].range*(.2+s.power*.8))+' m',934,591,11,'#f7eccb','sans-serif','right');}
    else text(c,s.mode==='waiting'?'SPACE on BITE to set the hook':'Short casts: panfish  /  Long casts: larger fish',704,592,11,'#b5ccad','sans-serif','center');
  }
  drawLedger(c,s);
  if(s.shop) drawShop(c,s);
  if(s.noticeTime>0 && !s.help && s.mode!=='landed') {panel(c,27,592,385,28,'#12393cde',null,4);text(c,s.notice,39,610,11,'#e5dfb6');}
  if(s.help) drawHelp(c);
  if(s.mode==='end') drawEnd(c,s);
  if(s.paused){panel(c,482,285,316,130,'#143a3bf5','#ddc88d');text(c,'The current can wait.',640,332,27,'#efdba4','Georgia','center');text(c,'P to resume',640,371,15,'#cad4b4','sans-serif','center');}
}
function drawLedger(c,s){
  c.fillStyle='#102f32';c.fillRect(0,634,1280,86);line(c,[[0,634],[1280,634]],'#a9af7b');
  const total=s.catches.reduce((a,f)=>a+f.weight,0);
  text(c,'TODAY’S CREEL',28,656,10,'#9ab5a4');text(c,String(s.catches.length).padStart(2,'0')+' fish',28,687,27,'#f1deab','Georgia');text(c,total.toFixed(2)+' kg',135,686,19,'#c5d3ad','Georgia');
  line(c,[[247,650],[247,704]],'#43665b');text(c,'THE DAY’S LEDGER',269,656,10,'#9ab5a4');
  text(c,'+'+s.earned,269,686,26,'#f1d68c','Georgia');text(c,'earned',354,685,10,'#afc4ac');text(c,'−'+s.spent+' tackle',269,707,10,'#9cb5a3');
  line(c,[[397,650],[397,704]],'#43665b');
  if(s.catches.length){const f=s.catches.at(-1);fishArt(c,f.id,433,676,.16);text(c,FISH[f.id].name,467,668,13,'#e2dfba');text(c,f.weight.toFixed(2)+' kg  /  +'+f.value+' coins',467,690,12,'#abc3aa');}
  else {text(c,'Your first catch awaits.',425,675,17,'#b5c8ac','Georgia');text(c,'Every fish is counted & sold on landing.',425,697,10,'#90ae9d');}
  line(c,[[653,650],[653,704]],'#43665b');text(c,'TACKLE / '+RODS[s.rod].range+' m RANGE',677,656,10,'#9ab5a4');text(c,RODS[s.rod].name,677,679,15,'#e9ddb3');
  button(c,'bait',677,689,199,22,'B  '+BAITS[s.bait].name,false,true);
  text(c,String(s.coins),1002,681,31,'#f1d68c','Georgia','right');text(c,'COINS',1001,704,10,'#9cb6a2','sans-serif','right');
  button(c,'shop',1028,655,170,42,s.shop?'CLOSE TACKLE  G':'TACKLE SHOP  G',s.shop);text(c,'H help  ·  P pause',1219,713,10,'#a3baaa','sans-serif','right');
}
function drawShop(c,s){
  panel(c,28,451,1224,171,'#143a3bf5','#c2bc85',7);text(c,'THE TACKLE HOUSE',47,479,18,'#efdca7','Georgia');text(c,'Buy once. Equip any time. ← → select · Enter to buy / equip.',264,478,12,'#a9c2a9');
  const items=[...RODS.map((v,id)=>({...v,id,kind:'rod'})),...BAITS.slice(1).map((v,i)=>({...v,id:i+1,kind:'bait'}))];
  items.forEach((item,i)=>{let x=47+i*238;const owned=(item.kind==='rod'?s.ownedRods:s.ownedBaits).includes(item.id),equipped=s[item.kind]===item.id;
    line(c,[[x,495],[x+217,495]],'#476c5e');text(c,item.name,x,519,16,'#f1dfb0','Georgia');text(c,item.kind==='rod'?item.range+' m cast · '+Math.round(item.strength*100)+'% pull':item.hint,x,542,11,'#adc5a8');
    if((s.shopFocus||0)===i)line(c,[[x,551],[x+216,551]],'#f3d58d',2);
    button(c,'buy:'+item.kind+':'+item.id,x,558,216,39,equipped?'EQUIPPED':owned?'EQUIP':item.price+' COINS',equipped);});
}
function drawHelp(c){
  panel(c,349,157,582,429,'#123538fa','#c6bd83',12);text(c,'Read the water. Read the run.',640,205,29,'#f3dda4','Georgia','center');
  const rows=[['01  CAST','Hold Space or the water. Release to choose distance.'],['02  HOOK','Wait for BITE. Press once within the gold ring.'],['03  FIGHT','Hold to reel when tired. Release during a run.'],['04  LAND','Stay in the green. Empty energy = a counted catch.'],['05  EXPLORE','1 / 2 / 3 change shore. G buys rods and lures.']];
  rows.forEach((r,i)=>{text(c,r[0],380,249+i*49,12,'#e5cc8e');text(c,r[1],380,269+i*49,13,'#c9d7b6');});
  text(c,'A day lasts four minutes. Help pauses the clock.',640,516,12,'#98b5a1','sans-serif','center');button(c,'help',495,535,290,34,'H / ESC · BACK TO THE WATER',true);
}
function drawEnd(c,s){
  panel(c,360,188,560,368,'#12383af5','#d2c38d',10);text(c,'A day well spent.',640,240,39,'#f2dc9f','Georgia','center');
  text(c,s.catches.length+' fish  ·  '+s.catches.reduce((a,f)=>a+f.weight,0).toFixed(2)+' kg',640,284,23,'#d6dfba','Georgia','center');
  text(c,'Catch earnings   +'+s.earned+' coins',640,330,19,'#e4d6a2','sans-serif','center');text(c,'Tackle invested   −'+s.spent+' coins',640,362,17,'#aec4aa','sans-serif','center');
  text(c,'Purse carried forward   '+s.coins+' coins',640,411,20,'#e8d28c','Georgia','center');button(c,'newday',476,455,328,48,'N  ·  FISH ANOTHER DAY',true);
  text(c,'Your rods and lures stay with you.',640,532,12,'#a8c2a7','sans-serif','center');
}
