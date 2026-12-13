import assert from 'node:assert/strict';
import { mkdirSync,writeFileSync } from 'node:fs';
import { launch } from './browser.mjs';
const b=await launch();
try {
 await b.page.goto('http://localhost:8080/?shot=playtest&seed=73');
 await b.page.waitForFunction(()=>window.__PLAYTEST__?.passed);
 const report=await b.page.evaluate(()=>window.__PLAYTEST__);
 assert.equal(report.passed,true);assert(report.casts>=10);assert.equal(report.phases.length,3);
 // A real keyboard cast, hook and fight through requestAnimationFrame.
 await b.page.goto('http://localhost:8080/?seed=73');
 await b.page.waitForFunction(()=>window.__GAME__);
 await b.page.keyboard.press('2');assert.equal(await b.page.evaluate(()=>window.__GAME__.spot),1);
 await b.page.keyboard.down('Space');await b.page.waitForTimeout(1150);await b.page.keyboard.up('Space');
 await b.page.waitForFunction(()=>window.__GAME__.mode==='bite',{},{timeout:10000});
 await b.page.keyboard.press('Space');
 let held=false;
 for(let n=0;n<500;n++){
  const s=await b.page.evaluate(()=>({mode:window.__GAME__.mode,tension:window.__GAME__.tension,run:window.__GAME__.run}));
  if(s.mode==='landed')break;assert.equal(s.mode,'fight');
  const reel=s.run?s.tension<.35:s.tension<.65;
  if(reel!==held){if(reel)await b.page.keyboard.down('Space');else await b.page.keyboard.up('Space');held=reel;}
  await b.page.waitForTimeout(50);
 }
 if(held)await b.page.keyboard.up('Space');
 const final=await b.page.evaluate(()=>({mode:window.__GAME__.mode,catches:window.__GAME__.catches.length,coins:window.__GAME__.coins}));
 assert.equal(final.mode,'landed');assert.equal(final.catches,1);assert(final.coins>24);
 await b.page.mouse.click(700,570);assert.equal(await b.page.evaluate(()=>window.__GAME__.mode),'ready');
 await b.page.mouse.click(1100,675);assert(await b.page.evaluate(()=>window.__GAME__.shop));
 await b.page.keyboard.press('ArrowRight');assert.equal(await b.page.evaluate(()=>window.__GAME__.shopFocus),1);
 if(b.errors.length)throw new Error(b.errors.join('\n'));
 mkdirSync('artifacts',{recursive:true});writeFileSync('artifacts/browser-playtest.json',JSON.stringify({passed:true,dayLoop:report,realInput:final},null,2)+'\n');
 console.log('PASS: Chromium full-day logic, real keyboard cast/hook/fight/catch, pointer ledger/shop.');
}finally{await b.close();}
