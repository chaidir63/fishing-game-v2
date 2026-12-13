import { fishArt } from './fish-art.js';
import { drawAngler } from './scene.js';
import { ambient, splash, bobber } from './effects.js';
import { ellipse, line } from './draw.js';
export function drawAction(c,s,t) {
  const active=['fight','bite','landed'].includes(s.mode);
  const tip={x:active?472:444,y:active?229:174};
  ambient(c,t);
  // Ambient fish stay small and away from the hooked fish's silhouette.
  for(let i=0;i<4;i++){let x=330+i*233+Math.sin(t*.22+i)*27,y=505+i%2*46;fishArt(c,(s.spot+i)%5,x,y,.20+(i%2)*.06,Math.sin(t*.4+i)*.03,.24);}
  drawAngler(c,s,t,tip);
  if(['ready','charging','lost','end'].includes(s.mode)) {
    if(s.mode==='charging') {const x=480+s.power*440; c.setLineDash([5,8]);c.beginPath();c.moveTo(tip.x,tip.y);c.quadraticCurveTo(650,70,x,330);c.strokeStyle='#fff1b582';c.lineWidth=2;c.stroke();c.setLineDash([]);ellipse(c,x,330,23,6,'#f8e3a26e');}
    else line(c,[[tip.x,tip.y],[450,302]],'#f2e2aa',1);
    return;
  }
  const bx=570+s.power*310,by=332;
  if(s.mode==='casting') {
    const u=1-Math.max(0,s.timer)/.75,x=tip.x+(bx-tip.x)*u,y=tip.y+(by-tip.y)*u-Math.sin(u*Math.PI)*130;
    line(c,[[tip.x,tip.y],[x,y]],'#f8efce',1.5);bobber(c,x,y,t);return;
  }
  if(s.mode==='waiting'||s.mode==='bite') {
    c.beginPath();c.moveTo(tip.x,tip.y);c.quadraticCurveTo(640,250,bx,by);c.strokeStyle='#f8efce';c.lineWidth=2;c.stroke();
    bobber(c,bx,by,t,s.mode==='bite');
    if(s.mode==='bite'){fishArt(c,s.fish.id,bx-94,412,1.05,-.15,.8);line(c,[[bx,by+10],[bx+48,393]],'#f8efce',2);}
    return;
  }
  const landed=s.mode==='landed';
  const fx=landed?790:802+Math.sin(t*1.9)*12,fy=landed?391:420+Math.sin(t*2)*9;
  const size=landed?1.66:1.48,angle=landed?-.22:-.12+Math.sin(t*1.4)*.045;
  const mouthX=fx+139*size*Math.cos(angle),mouthY=fy+139*size*Math.sin(angle);
  // A wide pale line keeps the connection readable after thumbnail reduction.
  c.beginPath();c.moveTo(tip.x,tip.y);c.quadraticCurveTo(575,active?241:277,710,325);c.lineTo(mouthX,mouthY);c.strokeStyle='#173f4066';c.lineWidth=6;c.stroke();c.strokeStyle='#fff2c4';c.lineWidth=2.6;c.stroke();
  ellipse(c,fx,547,205,16,'#0e35413d');
  splash(c,fx-117,350,t,landed?1.12:.95);
  fishArt(c,s.fish.id,fx,fy,size,angle);
  // Lip hook and taut leader visibly meet.
  c.beginPath();c.arc(mouthX,mouthY+2,8,-.8,Math.PI);c.strokeStyle='#f4ead2';c.lineWidth=2.2;c.stroke();
  splash(c,fx+163,455,t+2,.43);
  if(landed) for(let i=0;i<9;i++){let x=fx-160+i*44,y=fy-125-Math.sin(i*2)*24;line(c,[[x-4,y],[x+4,y]],'#f5d687',1.5);line(c,[[x,y-4],[x,y+4]],'#f5d687',1.5);}
}
