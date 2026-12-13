import { createGame, press, release, tick, buy, switchSpot, newDay } from './logic.js';
import { phase, RODS, FIGHT_PATTERNS } from './config.js';
function assert(condition, label) { if (!condition) throw new Error('Playtest: ' + label); }
export function completeCast(s, power = .8) {
  press(s); tick(s,(power-.08)/.68); release(s);
  let steps=0;
  while(['casting','waiting'].includes(s.mode)&&steps++<1000) tick(s,.05);
  assert(s.mode==='bite','a cast reaches the bite window'); press(s);
  steps=0;
  while(s.mode==='fight'&&steps++<5000){
    const p=FIGHT_PATTERNS[s.fish.id];
    const nextRun=((s.fightTime+.02)%p.cycle)<p.run;
    tick(s,.02,nextRun?s.tension<.35:s.tension<.65);
  }
  assert(s.mode==='landed','a managed fight lands');
  return s.fish;
}
export function playtest(seed=73){
  const s=createGame(seed),events=[],phases=new Set();let casts=0;
  assert(!buy(s,'rod',2),'unaffordable purchase rejected');
  while(s.clock<235&&casts<20){
    if(s.mode==='landed') press(s);
    switchSpot(s,casts%3);phases.add(phase(s));
    const before=s.coins;const f=completeCast(s,.86);casts++;
    assert(s.catches.length===casts,'catch counted exactly once');assert(s.coins===before+f.value,'fish value credited');
    events.push({fish:f.id,weight:f.weight,value:f.value,spot:f.spot,time:f.time});
    press(s);
    if(!s.ownedRods.includes(1)&&s.coins>=80){assert(buy(s,'rod',1),'buy graphite');assert(RODS[s.rod].range>24,'rod increases range');}
    if(!s.ownedBaits.includes(1)&&s.coins>=28)assert(buy(s,'bait',1),'buy spinner');
    if(s.clock<235) tick(s,Math.min(3,235-s.clock));
  }
  if(s.mode==='landed')press(s);tick(s,240-s.clock+.1);
  assert(s.mode==='end','full day closes');assert(phases.size===3,'all three day phases visited');
  assert(s.earned===s.catches.reduce((n,f)=>n+f.value,0),'ledger sums catch values');
  assert(s.coins===24+s.earned-s.spent,'purse balances');assert(s.ownedRods.includes(1)&&s.ownedBaits.includes(1),'purchases persist');
  const purse=s.coins;newDay(s);assert(s.day===2&&s.catches.length===0&&s.coins===purse&&s.rod===1,'next day keeps tackle and purse');
  // Failure paths require reading the cue; constant reeling and missed hooks fail.
  const missed=createGame(seed);press(missed);tick(missed,1);release(missed);
  while(['casting','waiting'].includes(missed.mode))tick(missed,.1);tick(missed,1.7);assert(missed.mode==='lost','late hook fails');
  const mash=createGame(seed);press(mash);tick(mash,1);release(mash);while(['casting','waiting'].includes(mash.mode))tick(mash,.1);press(mash);for(let i=0;i<200&&mash.mode==='fight';i++)tick(mash,.1,true);assert(mash.mode==='lost','constant reeling snaps line');
  return {passed:true,casts,phases:[...phases],earnings:events.reduce((n,f)=>n+f.value,0),purse,events,checks:['cast','bite timing','managed fight','counted catch','balanced ledger','gear purchase','three spots','three phases','day closes','next day','missed hook','line snap']};
}
