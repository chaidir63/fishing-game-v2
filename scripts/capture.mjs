import { spawnSync } from 'node:child_process';
import { readFileSync, mkdirSync, statSync } from 'node:fs';
import { launch } from './browser.mjs';
mkdirSync('artifacts',{recursive:true});mkdirSync('screenshots',{recursive:true});
const b=await launch();
try{
 for(const shot of JSON.parse(readFileSync('shots.json','utf8'))){
  await b.page.goto('http://localhost:8080/'+shot.query);await b.page.waitForFunction(()=>window.__SHOT_READY__);
  let pixels=await b.page.evaluate(()=>{let d=document.querySelector('canvas').getContext('2d').getImageData(0,0,1280,720).data,sum=0,sq=0;for(let i=0;i<d.length;i+=100){sum+=d[i];sq+=d[i]*d[i];}let n=d.length/100;return {mean:sum/n,variance:sq/n-(sum/n)**2};});
  if(pixels.variance<100)throw new Error('Blank canvas '+shot.name);
  for(let attempt=0;attempt<3;attempt++){await b.page.screenshot({path:'screenshots/'+shot.name,type:'jpeg',quality:88});const check=spawnSync('python3',['scripts/check-images.py','screenshots/'+shot.name]);if(check.status===0)break;await b.page.waitForTimeout(180);}
  const bytes=statSync('screenshots/'+shot.name).size;if(bytes<=10240||bytes>262144)throw new Error('Screenshot size '+bytes);
  const check=spawnSync('python3',['scripts/check-images.py','screenshots/'+shot.name],{encoding:'utf8'});if(check.status!==0)throw new Error(check.stderr);console.log(shot.name,bytes,'bytes',JSON.stringify(pixels));
 }
 if(b.errors.length)throw new Error(b.errors.join('\n'));
}finally{await b.close();}
