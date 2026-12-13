import assert from 'node:assert/strict';
import { readdirSync,readFileSync,writeFileSync,mkdirSync,statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { playtest } from '../game/src/playtest.js';
import { SvgCanvas } from './svg-canvas.mjs';
const reports=[];
for(const seed of [1,15,73,999])reports.push({seed,...playtest(seed)});
// Exercise the actual boot module and its event listeners in a minimal DOM.
// This complements the simulation tests; it is not a substitute for Chrome.
const listeners={},canvasListeners={},canvas={width:1280,height:720,getContext:()=>context,getBoundingClientRect:()=>({left:0,top:0,width:1280,height:720}),addEventListener:(n,f)=>canvasListeners[n]=f,focus(){},setPointerCapture(){}};
let context=new SvgCanvas(),frame;
globalThis.document={querySelector:s=>s==='#game'?canvas:{textContent:''}};
globalThis.window=globalThis;globalThis.location={search:'?seed=73'};globalThis.devicePixelRatio=1;
globalThis.ResizeObserver=class{constructor(f){this.f=f;}observe(){this.f();}};
globalThis.addEventListener=(n,f)=>listeners[n]=f;globalThis.requestAnimationFrame=f=>frame=f;
await import(pathToFileURL(resolve('game/src/main.js')));
let now=performance.now();function advance(n=1){for(let i=0;i<n;i++){now+=50;frame(now);context.elements=[];}}
function key(code,down=true){listeners[down?'keydown':'keyup']({code,repeat:false,preventDefault(){}});}
advance();const s=globalThis.__GAME__;
key('Digit2');key('Digit2',false);assert.equal(s.spot,1);
key('KeyH');key('KeyH',false);assert(s.help);const pausedClock=s.clock;advance(4);assert.equal(s.clock,pausedClock);key('KeyH');key('KeyH',false);
key('Space');advance(20);key('Space',false);assert.equal(s.mode,'casting');
for(let i=0;i<180&&s.mode!=='bite';i++)advance();assert.equal(s.mode,'bite');key('Space');key('Space',false);assert.equal(s.mode,'fight');
let pressed=false;
for(let i=0;i<1700&&s.mode==='fight';i++){
 const want=s.run?s.tension<.35:s.tension<.65;
 if(want!==pressed){key('Space',want);pressed=want;}advance();
}
if(pressed)key('Space',false);assert.equal(s.mode,'landed');assert.equal(s.catches.length,1);assert(s.coins>24);
canvasListeners.pointerdown({clientX:700,clientY:570,pointerId:1});assert.equal(s.mode,'ready');
canvasListeners.pointerdown({clientX:1100,clientY:675,pointerId:1});assert(s.shop);
key('ArrowRight');key('ArrowRight',false);assert.equal(s.shopFocus,1);
key('KeyG');key('KeyG',false);assert(!s.shop);
canvasListeners.pointerdown({clientX:680,clientY:400,pointerId:1});advance(18);canvasListeners.pointerup({pointerId:1});assert.equal(s.mode,'casting');
key('KeyP');key('KeyP',false);assert(s.paused);const c=s.clock;advance(3);assert.equal(s.clock,c);key('KeyP');key('KeyP',false);
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(dir+'/'+e.name):[dir+'/'+e.name]);}
const files=walk('game');for(const f of files){const body=readFileSync(f,'utf8');assert(!/(?:https?:|wss?:|ftp:|\/\/[a-zA-Z]|@import|url\s*\()/i.test(body),'Network reference: '+f);}
const images=spawnSync('python3',['scripts/check-images.py'],{encoding:'utf8'});assert.equal(images.status,0,images.stderr);
const shots=JSON.parse(readFileSync('shots.json'));assert.equal(shots.length,4);
for(const shot of shots){const f='screenshots/'+shot.name,b=readFileSync(f);assert(b.length>10240&&b.length<=262144);assert(b[0]===255&&b[1]===216);}
mkdirSync('out',{recursive:true});
function build(){const r=spawnSync(process.execPath,['main.ts'],{encoding:'utf8',env:{...process.env,MAKEFUN_OUTPUT_DIR:'out'}});assert.equal(r.status,0,r.stderr);return walk('out').sort().map(path=>({path,hash:createHash('sha256').update(readFileSync(path)).digest('hex'),bytes:statSync(path).size}));}
const first=build(),second=build();assert.deepEqual(first,second,'dossier and all output bytes must be identical');
const report={simulation:'PASS',reports,inputAndRenderSmoke:'PASS (minimal DOM, not Chrome)',offline:'PASS: '+files.length+' local game files',dossier:'PASS: two identical builds',output:first,browser:'BLOCKED: sandbox denies Chromium socket shutdown and local TCP listen',screenshots:'Canvas drawing functions rendered by SVG/Cairo fallback; Chrome capture pending'};
writeFileSync('VERIFICATION.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({simulation:report.simulation,seeds:reports.map(({seed,casts,earnings,purse})=>({seed,casts,earnings,purse})),input:report.inputAndRenderSmoke,offline:report.offline,dossier:report.dossier,sha256:first.find(f=>f.path==='out/dossier.json').hash,browser:report.browser,screenshots:report.screenshots},null,2));
