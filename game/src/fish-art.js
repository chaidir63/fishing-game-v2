import { path, ellipse, line } from './draw.js';
import { noise } from './random.js';
// Fish face right; local anatomy is drawn at a consistent 300-unit length.
export function fishArt(c, id, x, y, size = 1, angle = 0, opacity = 1) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(size, size); c.globalAlpha *= opacity;
  const gill = id === 1, cat = id === 2, bass = id === 3, trout = id === 4;
  const back = ['#5f7741','#477b6d','#4a777c','#486d45','#5d8884'][id];
  const mid = ['#e4b842','#d6ae65','#8faca4','#9caf68','#c6bfb0'][id];
  const belly = ['#ffe39a','#edc686','#d4d7bc','#dbe2a0','#f7e5c5'][id];
  const h = gill ? 79 : cat ? 44 : bass ? 63 : 55;
  // Forked tail, articulated rays, spiny dorsal and paired ventral fins.
  path(c,[[-104,-9],[-171,-62],[-157,-7],[-174,55],[-106,17]],mid,'#284e48',2.5);
  for(let i=0;i<7;i++) line(c,[[-111,4],[-161,-44+i*15]],'#577b60',1.1);
  const dorsal = [[-78,-h*.6],[-75,-h-18],[-57,-h+1],[-49,-h-31],[-35,-h+1],[-23,-h-34],[-10,-h+1],[4,-h-26],[19,-h+5],[37,-h-14],[61,-h*.55]];
  path(c,cat ? [[-55,-30],[-30,-88],[17,-39]] : trout ? [[-69,-39],[-60,-77],[-38,-82],[9,-63],[22,-47]] : dorsal,back,'#335a4b',2);
  for(let i=0;i<6&&!cat&&!trout;i++) line(c,[[-60+i*19,-h+4],[-49+i*18,-h-20]],'#d6ca78',1);
  path(c,[[-57,h*.7],[-38,h+39],[0,h+11],[23,h*.6]],'#c6a45b','#365b4d',2);
  path(c,[[29,h*.6],[58,h+30],[91,h*.55]],'#d6b773','#365b4d',2);
  const grad=c.createLinearGradient(0,-h,0,h); grad.addColorStop(0,back); grad.addColorStop(.4,mid); grad.addColorStop(1,belly);
  c.beginPath(); c.moveTo(-119,0); c.bezierCurveTo(-87,-h,35,-h*1.27,106,-h*.44);
  c.bezierCurveTo(128,-h*.26,134,-4,139,4); c.lineTo(126,14);
  c.bezierCurveTo(105,h*1.08,-14,h*1.31,-83,h*.47); c.bezierCurveTo(-100,h*.2,-110,11,-119,0);
  c.fillStyle=grad;c.fill();c.strokeStyle='#2a5146';c.lineWidth=2.5;c.stroke();
  c.save();
  c.beginPath();c.ellipse(0,0,110,h*.82,0,0,Math.PI*2);c.clip();
  if(id===0) for(let i=0;i<6;i++) path(c,[[-91+i*31,-68],[-75+i*31,-56],[-64+i*31,25],[-75+i*31,45],[-84+i*31,-6]],'#445d36b8');
  if(bass) { path(c,[[-113,-6],[-63,-16],[-21,-8],[30,-12],[82,-1],[48,11],[0,14],[-53,6]],'#315d3d'); for(let i=0;i<15;i++) ellipse(c,-86+i*11,noise(i)*14-7,6,5,'#94a86a'); }
  if(trout) { const pink=c.createLinearGradient(0,-25,0,28);pink.addColorStop(0,'#bd8580');pink.addColorStop(.6,'#dca49a');pink.addColorStop(1,'#d9c5ac');c.fillStyle=pink;c.fillRect(-119,-18,245,36); }
  if(trout||cat||gill) for(let i=0;i<65;i++) { const px=-105+noise(i+28)*204,py=-h+noise(i+121)*h*1.7;ellipse(c,px,py,trout?2.5:1.5,trout?2:1,back); }
  for(let row=0;row<6;row++) for(let col=0;col<14;col++) { const px=-95+col*14+(row%2)*7,py=-h*.65+row*h*.23; c.beginPath();c.arc(px,py,6,-.7,.8);c.strokeStyle='#fff4c52b';c.lineWidth=.8;c.stroke(); }
  c.restore();
  // Gill plate, pectoral fin, cheek, eye and open jaw give the head structure.
  c.beginPath();c.moveTo(69,-h*.65);c.bezierCurveTo(42,-18,46,26,75,h*.65);c.strokeStyle='#466b55';c.lineWidth=3;c.stroke();
  path(c,[[48,9],[-5,18],[12,44],[50,22]],'#ba994fab','#4c7158',1.5);
  for(let i=0;i<5;i++) line(c,[[46,15],[9+i*6,25+i*3]],'#e3cb83',.8);
  if(gill) ellipse(c,54,-19,15,11,'#173f40',-.3);
  ellipse(c,100,-18,11,12,'#f3d16d');ellipse(c,102,-18,6.5,8,'#142e30');ellipse(c,104,-21,2.4,2.8,'#fffbe6');
  c.beginPath();c.moveTo(139,4);c.lineTo(105,9);c.lineTo(126,20);c.strokeStyle='#2e4c3f';c.lineWidth=bass?5:2.5;c.stroke();
  if(bass) {c.beginPath();c.moveTo(137,3);c.lineTo(146,20);c.lineTo(115,30);c.lineTo(92,21);c.strokeStyle='#e5d895';c.lineWidth=6;c.stroke();}
  if(cat) for(let i=0;i<3;i++) {c.beginPath();c.moveTo(125,10+i*4);c.quadraticCurveTo(151,26+i*13,182-i*17,8+i*24);c.strokeStyle='#d3d8b6';c.lineWidth=2;c.stroke();}
  c.restore();
}
