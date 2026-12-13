import { ellipse, line, path } from './draw.js';
import { noise } from './random.js';
export function rings(c,x,y,t,strong=false) {
  for(let i=0;i<4;i++){let u=(t*.55+i*.26)%1; c.beginPath();c.ellipse(x,y,12+u*(strong?116:59),4+u*17,0,0,Math.PI*2);c.strokeStyle='rgba(255,242,198,'+((1-u)*.8)+')';c.lineWidth=strong?2.5:1.2;c.stroke();}
}
export function splash(c,x,y,t,scale=1) {
  c.save();c.translate(x,y);c.scale(scale,scale);
  path(c,[[-96,1],[-70,-12],[-64,-40],[-48,-21],[-39,-68],[-20,-24],[-8,-39],[7,-11],[29,-38],[35,-71],[44,-20],[62,-42],[68,-14],[96,0],[53,12],[-39,14]],'#dbf2de9c');
  path(c,[[-97,2],[-70,-9],[-54,0],[-29,-12],[0,2],[30,-5],[51,2],[76,-8],[104,3],[66,16],[20,11],[-27,18],[-66,10]],'#fff4cd');
  for(let i=0;i<29;i++){let u=(noise(i+31)+t*.25)%1,a=noise(i+21)*Math.PI*2,rad=22+u*128;let xx=Math.cos(a)*rad,yy=-Math.abs(Math.sin(a))*rad*.8+u*u*27;ellipse(c,xx,yy,1.5+noise(i)*2,3+noise(i+3)*4,'#eff7dc',a);}
  c.restore();rings(c,x,y,t,true);
}
export function bobber(c,x,y,t,bite=false) {
  rings(c,x,y,t,bite);const yy=y+(bite?12:Math.sin(t*2)*3);
  line(c,[[x,yy-28],[x,yy+8]],'#fbf2ce',2);ellipse(c,x,yy-5,7,11,'#e9e7b1');c.save();c.beginPath();c.rect(x-9,yy-15,18,11);c.clip();ellipse(c,x,yy-5,7,11,'#c9603c');c.restore();
  if(bite) splash(c,x,y,t,.6);
}
export function ambient(c,t) {
  for(let i=0;i<16;i++){let x=310+noise(i+65)*840,y=595-(t*9+noise(i+84)*230)%260;c.beginPath();c.arc(x,y,1.4+noise(i)*2.2,0,Math.PI*2);c.strokeStyle='#c9ecce52';c.lineWidth=1;c.stroke();}
  // Delicate dragonflies over the far bank.
  for(let i=0;i<3;i++){let x=510+i*232+Math.sin(t*.7+i)*25,y=265+Math.sin(t*1.2+i)*8;line(c,[[x-5,y],[x+5,y]],'#294d4a',1.5);line(c,[[x-4,y-3],[x+4,y+3]],'#f8f0c9a0',2);}
}
