import { createGame, press, buy, switchSpot } from './logic.js';
import { completeCast, playtest } from './playtest.js';
export function stage(query) {
 const seed=Number(query.get('seed'))||73,s=createGame(seed),name=query.get('shot');
 if(name==='playtest'){window.__PLAYTEST__=playtest(seed);return s;}
 // A reproducible morning's catches fund the equipment shown in every portrait.
 for(let i=0;i<5;i++){
  switchSpot(s,i%3);completeCast(s,.84);press(s);
  if(s.coins>=80&&!s.ownedRods.includes(1))buy(s,'rod',1);
  if(s.coins>=28&&!s.ownedBaits.includes(1))buy(s,'bait',1);
 }
 s.noticeTime=0;s.elapsed=17;
 if(name==='cover'){
  switchSpot(s,0);s.clock=130;completeCast(s,.78);
  // Rewind only the current catch to its in-progress fight; previous catches stay accounted.
  const f=s.catches.pop();s.coins-=f.value;s.earned-=f.value;s.landed--;s.fish=f;
  s.clock=130;s.mode='fight';s.fightTime=3.6;s.run=false;s.tension=.52;s.stamina=.48;
 }else if(name==='cast'){
  switchSpot(s,1);s.clock=28;
  if(s.coins>=45)buy(s,'bait',2);
  s.mode='charging';s.power=.79;s.distance=31;s.fish=null;
 }else if(name==='catch'){
  switchSpot(s,2);s.clock=155;completeCast(s,.94);s.clock=203;
 }else if(name==='ledger'){
  switchSpot(s,2);s.clock=178;completeCast(s,.9);press(s);s.clock=209;s.shop=true;
 }
 s.noticeTime=0;
 return s;
}
