import { writeFileSync,readFileSync,mkdirSync,statSync,unlinkSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { SvgCanvas } from './svg-canvas.mjs';
import { drawScene } from '../game/src/scene.js';
import { drawAction } from '../game/src/action.js';
import { drawHud } from '../game/src/hud.js';
import { stage } from '../game/src/staging.js';
mkdirSync('artifacts',{recursive:true});
for(const shot of JSON.parse(readFileSync('shots.json'))){
 const state=stage(new URLSearchParams(shot.query.slice(1))),c=new SvgCanvas();drawScene(c,state,17);drawAction(c,state,17);drawHud(c,state,17);
 const svg='artifacts/'+shot.name+'.svg',jpg='artifacts/'+shot.name;writeFileSync(svg,c.toSvg());
 const p=spawnSync('python3',['scripts/rasterize.py',svg,jpg],{encoding:'utf8'});if(p.status!==0)throw new Error(p.stderr);unlinkSync(jpg+'.png');
 const n=statSync(jpg).size;if(n<10240||n>262144)throw new Error('Invalid size: '+n);console.log(jpg,n);
}
