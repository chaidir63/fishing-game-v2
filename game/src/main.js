import { createGame, tick, press, release, switchSpot, cycleBait, buy, newDay, say } from './logic.js';
import { drawScene } from './scene.js';
import { drawAction } from './action.js';
import { drawHud, hitboxes } from './hud.js';
import { audio } from './audio.js';
import { stage } from './staging.js';
const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d',{alpha:false}),status=document.querySelector('#status'),sound=audio();
const params=new URLSearchParams(location.search),s=params.has('shot')?stage(params):createGame(Number(params.get('seed'))||73);
window.__GAME__=s;
let dpr=1,last=performance.now(),held=false,pointerDown=false,shotFrame=params.has('shot');
function resize(){const r=canvas.getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);}
new ResizeObserver(resize).observe(canvas);resize();
const audioEvent=e=>{sound.emit(e);if(e==='bite')status.textContent='Bite! Press Space or click to set the hook.';if(e==='land')status.textContent=s.notice;};
function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*1280,y:(e.clientY-r.top)/r.height*720};}
function actionAt(x,y){for(let i=hitboxes.length-1;i>=0;i--){const b=hitboxes[i];if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)return b.id;}return null;}
function toggleShop(){if(['ready','lost','landed'].includes(s.mode))s.shop=!s.shop;else say(s,'Finish this cast before visiting the tackle house.');}
function clickAction(id){shotFrame=false;if(id?.startsWith('spot:'))switchSpot(s,+id.split(':')[1]);else if(id==='shop')toggleShop();else if(id==='help')s.help=!s.help;else if(id==='mute')s.muted=sound.toggle();else if(id==='bait')cycleBait(s);else if(id?.startsWith('buy:')){const[,kind,num]=id.split(':');buy(s,kind,+num);}else if(id==='continue'){press(s);}else if(id==='newday')newDay(s);}
canvas.addEventListener('pointerdown',e=>{canvas.focus();const p=point(e),id=actionAt(p.x,p.y);if(s.help&&id!=='help'){s.help=false;return;}if(s.mode==='end'&&id!=='newday'&&id!=='help'&&id!=='mute')return;if(id){clickAction(id);return;}if(s.help){s.help=false;return;}if(s.shop||s.mode==='end')return;shotFrame=false;pointerDown=true;held=true;press(s);canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointerup',e=>{if(!pointerDown)return;pointerDown=false;held=false;const charged=s.mode==='charging';if(charged)release(s);else if(s.mode==='bite')press(s);});
canvas.addEventListener('pointercancel',()=>{if(pointerDown){pointerDown=false;held=false;if(s.mode==='charging')release(s);}});
const down=new Set();
window.addEventListener('keydown',e=>{if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(down.has(e.code)||e.repeat)return;down.add(e.code);if(params.get('shot')!=='playtest')shotFrame=false;
 if(e.code==='Space'){held=true;press(s);}else if(e.code==='Digit1')switchSpot(s,0);else if(e.code==='Digit2')switchSpot(s,1);else if(e.code==='Digit3')switchSpot(s,2);
 else if(s.shop&&e.code==='ArrowRight')s.shopFocus=((s.shopFocus||0)+1)%5;else if(s.shop&&e.code==='ArrowLeft')s.shopFocus=((s.shopFocus||0)+4)%5;else if(s.shop&&e.code==='Enter'){const i=s.shopFocus||0;buy(s,i<3?'rod':'bait',i<3?i:i-2);}
 else if(e.code==='KeyG')toggleShop();else if(e.code==='KeyB')cycleBait(s);else if(e.code==='KeyH'||e.code==='Escape')s.help=!s.help;
 else if(e.code==='KeyP')s.paused=!s.paused;else if(e.code==='KeyM')s.muted=sound.toggle();else if(e.code==='KeyN'&&s.mode==='end')newDay(s);
});
window.addEventListener('keyup',e=>{down.delete(e.code);if(e.code==='Space'){held=false;if(s.mode==='charging')release(s);}});
window.addEventListener('blur',()=>{held=false;down.clear();if(s.mode==='charging')release(s);});
function sceneTime(){return shotFrame?17:s.elapsed;}
function render(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 if(s.event){audioEvent(s.event);s.event='';}
 if(!shotFrame)tick(s,dt,held);
 if(s.event){audioEvent(s.event);s.event='';}
 ctx.setTransform(canvas.width/1280,0,0,canvas.height/720,0,0);
 drawScene(ctx,s,sceneTime());
 drawAction(ctx,s,sceneTime());drawHud(ctx,s,sceneTime());
 if(!shotFrame&&Math.floor(now/750)%2===0&&s.mode==='bite') status.textContent='Bite — hook now';
 if(shotFrame){window.__SHOT_READY__=true;}
 requestAnimationFrame(render);
}
requestAnimationFrame(render);
