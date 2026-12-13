import { path, ellipse, line, text } from './draw.js';
import { noise } from './random.js';
import { palette } from './palette.js';
function tree(c,x,y,h,color,conifer=false) {
  line(c,[[x,y],[x-h*.03,y-h*.9]],color,Math.max(1.5,h*.045));
  if(conifer) for(let j=0;j<5;j++) {let yy=y-h+j*h*.14,ww=h*(.13+j*.045);path(c,[[x,yy-h*.1],[x-ww,yy+h*.32],[x+ww,yy+h*.26]],color);}
  else {for(let i=0;i<13;i++) {const xx=x+(noise(i+x)-.5)*h*.65,yy=y-h*(.6+noise(i+3+x)*.35);line(c,[[x,y-h*.3],[xx,yy]],color,h*.027);path(c,[[xx-h*.19,yy],[xx-h*.11,yy-h*.15],[xx+h*.04,yy-h*.2],[xx+h*.19,yy-h*.06],[xx+h*.22,yy+h*.07],[xx,yy+h*.13]],color);}}
}
function boulder(c,x,y,w,h,shade='#536e68') {
  path(c,[[x-w*.55,y],[x-w*.47,y-h*.57],[x-w*.2,y-h],[x+w*.22,y-h*.92],[x+w*.53,y-h*.31],[x+w*.6,y]],shade,'#315c5a',1);
  path(c,[[x-w*.47,y-h*.57],[x-w*.2,y-h],[x+w*.22,y-h*.92],[x+w*.04,y-h*.55],[x-w*.14,y-h*.29]],'#a4b0a06b');
  line(c,[[x+w*.04,y-h*.55],[x+w*.22,y-h*.08]],'#385a58',2);
}
function reeds(c,x,y,height,t) {
  for(let i=0;i<12;i++) {const xx=x+(noise(i+x)-.5)*65,h=height*(.5+noise(i+45)*.6),bend=Math.sin(t*.6+i)*6;c.beginPath();c.moveTo(xx,y);c.quadraticCurveTo(xx-8,y-h*.6,xx+bend,y-h);c.strokeStyle=i%2?'#345c42':'#77905a';c.lineWidth=2.2;c.stroke();
    if(i%3===0) {line(c,[[xx+bend,y-h+14],[xx+bend,y-h-6]],'#694e35',5);}
    path(c,[[xx,y-h*.2],[xx-27,y-h*.7],[xx-10,y-h*.48]],'#628450');
  }
}
export function drawScene(c,s,t) {
  const p=palette(s);const sky=c.createLinearGradient(0,65,0,290);p.sky.forEach((v,i)=>sky.addColorStop(i/2,v));c.fillStyle=sky;c.fillRect(0,0,1280,720);
  // Soft sun halo and wisps of brushed cirrus.
  const sunX=s.spot===2?1030:950,sunY=151;
  const halo=c.createRadialGradient(sunX,sunY,10,sunX,sunY,150);halo.addColorStop(0,'#fff1cda1');halo.addColorStop(1,'#fff1cd00');c.fillStyle=halo;c.fillRect(sunX-150,70,300,280);ellipse(c,sunX,sunY,33,33,'#fff1ce');
  for(let i=0;i<32;i++) {let x=noise(i+1)*1400-80,y=100+noise(i+9)*90;line(c,[[x,y],[x+50+noise(i)*75,y-4],[x+120+noise(i+3)*80,y-3]],'#fff5de55',1+noise(i+5)*6);}
  path(c,[[0,250],[90,219],[156,225],[248,187],[321,204],[393,182],[487,226],[561,214],[645,237],[731,201],[790,207],[869,186],[940,208],[1020,183],[1110,220],[1198,194],[1280,217],[1280,305],[0,305]],p.far);
  path(c,[[0,252],[70,240],[150,257],[247,230],[340,252],[429,240],[535,264],[631,249],[741,263],[850,240],[930,253],[1020,227],[1118,241],[1202,228],[1280,250],[1280,305],[0,305]],p.near);
  for(let i=0;i<50;i++) {let x=i*28+noise(i)*12;tree(c,x,263+noise(i+3)*9,24+noise(i+18)*49,p.near,s.spot===2);}
  // Distant reflected trees pull the horizon into the lake.
  c.fillStyle=p.top;c.fillRect(0,280,1280,340);
  for(let i=0;i<70;i++){let x=noise(i+14)*1280;line(c,[[x,284],[x+noise(i)*35-17,314+noise(i+50)*40]],'#315e6115',4+noise(i+11)*9);}
  const water=c.createLinearGradient(0,295,0,650);water.addColorStop(0,p.top);water.addColorStop(.4,p.mid);water.addColorStop(1,p.bottom);c.fillStyle=water;c.fillRect(0,295,1280,360);
  // Submerged shafts are clipped at the waterline.
  c.save();c.beginPath();c.rect(0,297,1280,340);c.clip();c.globalCompositeOperation='screen';
  for(let i=0;i<7;i++){let x=260+i*146;const ray=c.createLinearGradient(x,290,x-160,640);ray.addColorStop(0,'#f7efae24');ray.addColorStop(1,'#fff7cf00');path(c,[[x,294],[x+45,294],[x-60,660],[x-210,660]],ray);}
  c.restore();
  // An uneven sand shelf and stones fill the bottom of the cutaway.
  path(c,[[0,559],[120,551],[230,571],[354,549],[485,577],[590,568],[716,584],[852,558],[975,572],[1115,547],[1280,558],[1280,660],[0,660]],p.sand);
  path(c,[[0,586],[130,575],[320,599],[490,589],[680,611],[852,593],[1020,600],[1160,574],[1280,582],[1280,660],[0,660]],'#487b6a88');
  for(let i=0;i<150;i++){let x=noise(i+61)*1280,y=566+noise(i+24)*63;ellipse(c,x,y,1+noise(i+4)*3,1,'#d4d1a046');}
  for(let i=0;i<19;i++) boulder(c,noise(i+700)*1280,590+noise(i+80)*35,12+noise(i+51)*46,10+noise(i+32)*24,'#5a8173');
  for(let i=0;i<26;i++){let x=noise(i+118)*1280,y=608,h=30+noise(i+140)*74;for(let j=0;j<4;j++) {let bend=Math.sin(t*.6+i+j)*10;c.beginPath();c.moveTo(x+j*4,y);c.bezierCurveTo(x-18+j*4,y-h*.4,x+20+bend,y-h*.7,x+bend,y-h);c.strokeStyle=['#2d675a','#477f62','#729d6b'][i%3];c.lineWidth=3+j*.7;c.stroke();}}
  // Thin strokes are moving surface glints; dark ripples preserve depth.
  for(let i=0;i<80;i++){let x=(noise(i+22)*1400+t*(2+i%3))%1400-60,y=296+noise(i+30)*219,len=8+noise(i+41)*57;line(c,[[x,y],[x+len,y-1]],i%3?'#e5efc22a':'#173f4c22',1);}
  for(let i=0;i<22;i++){let y=287+i*4.2;let w=25+i*7;line(c,[[sunX-w+Math.sin(i+t)*14,y],[sunX+w+Math.sin(i*4)*15,y]],'#fff2c559',1.3);}
  if(s.spot===1){
    path(c,[[0,300],[80,280],[180,303],[250,325],[208,352],[100,355],[0,337]],'#536f47');
    reeds(c,45,335,120,t);reeds(c,135,336,96,t);reeds(c,1217,345,155,t);reeds(c,1155,327,108,t);
    for(let i=0;i<13;i++){let x=i<7?210+noise(i+8)*220:1040+noise(i)*220,y=320+noise(i+5)*95;ellipse(c,x,y,26,7,'#376f52',-.1);path(c,[[x,y],[x+24,y-6],[x+11,y-1]],'#94ad6e');if(i%4===0){ellipse(c,x-8,y-9,7,3,'#f4cfb5');path(c,[[x-13,y-8],[x-10,y-20],[x-5,y-10]],'#f4d8bd');}}
    // Overhanging willow at the outer edge.
    line(c,[[1260,290],[1250,155],[1280,85]],'#3d6556',15);
    for(let i=0;i<15;i++){let x=1055+i*16,y=94+Math.sin(i*.2)*25;c.beginPath();c.moveTo(1270,111);c.quadraticCurveTo(x,100,x-18,y+115+noise(i)*60);c.strokeStyle='#608765';c.lineWidth=3;c.stroke();for(let j=0;j<6;j++) ellipse(c,x-12+j*2,y+35+j*20,4,10,'#73956b',.4);}
  } else if(s.spot===2) {
    boulder(c,1110,345,170,132,'#667f7b');boulder(c,1235,373,162,179,'#4d6c6b');boulder(c,1146,568,190,130,'#345e66');boulder(c,1265,592,202,183,'#2d535c');boulder(c,82,361,154,102,'#78948a');
    tree(c,1224,266,175,'#355f58',true);tree(c,1185,259,119,'#426f61',true);
  } else {reeds(c,1210,339,88,t);boulder(c,1215,396,104,58,'#77977e');}
  // Near pier, perspective planks and pilings.
  path(c,[[0,329],[144,329],[260,385],[0,409]],'#8a6340','#463f30',2);
  for(let i=0;i<9;i++) line(c,[[i*28,405-i*2.3],[i*16,331]],'#d0a168',3);
  path(c,[[0,409],[260,385],[260,398],[0,425]],'#634e36');
  for(const [x,y] of [[51,413],[213,396]]) {path(c,[[x,y],[x+15,y-1],[x+13,541],[x+1,541]],'#4e5b42');line(c,[[x+3,y+10],[x+4,530]],'#b09358',2);ellipse(c,x+7,541,22,4,'#082f3b50');}
  // Bucket and folded landing net remain on land.
  path(c,[[36,335],[65,333],[61,359],[39,361]],'#496f6b','#243f3d',2);ellipse(c,50,334,15,5,'#9db1a1');line(c,[[37,333],[40,322],[59,322],[65,333]],'#bec5a7',2);
}
export function drawAngler(c,s,t,tip) {
  // A small, graphic shore figure anchors the oversized underwater action.
  ellipse(c,143,333,33,9,'#243f3a66');
  line(c,[[132,295],[125,328],[147,331]],'#263f3c',13);line(c,[[152,295],[165,325],[183,327]],'#213c3c',12);
  path(c,[[124,244],[147,238],[166,287],[157,305],[123,299],[116,278]],'#d08b4f','#634f38',2);
  path(c,[[122,247],[117,275],[137,281],[141,245]],'#e8b467');
  ellipse(c,139,224,14,20,'#deb18a',-.15);ellipse(c,137,211,24,6,'#514e39',-.1);path(c,[[119,210],[124,194],[145,191],[154,209]],'#7b7550');line(c,[[123,207],[149,206]],'#d8b86f',3);
  line(c,[[153,250],[177,265],[203,249]],'#e1ae7f',10);line(c,[[128,253],[151,273],[195,259]],'#efc18d',10);
  // Bent rod with a highlight and visible guides.
  const active=['fight','bite','landed'].includes(s.mode);c.beginPath();c.moveTo(193,261);c.bezierCurveTo(260,active?160:194,388,active?132:153,tip.x,tip.y);c.strokeStyle='#213e3b';c.lineWidth=8;c.stroke();c.strokeStyle='#dcb672';c.lineWidth=4;c.stroke();
  line(c,[[190,271],[212,238]],'#5d4931',9);ellipse(c,201,262,10,10,'#cad0b5');ellipse(c,201,262,5,5,'#4d6b5c');
  for(let i=1;i<6;i++) {let u=i/5,v=1-u;const px=v*v*v*193+3*v*v*u*260+3*v*u*u*388+u*u*u*tip.x,py=v*v*v*261+3*v*v*u*(active?160:194)+3*v*u*u*(active?132:153)+u*u*u*tip.y;ellipse(c,px,py,3,3,'#f2d58d');}
}
