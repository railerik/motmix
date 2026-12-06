import test from 'node:test';
import assert from 'node:assert/strict';
import {achievementList,ACHIEVEMENTS,dayOffset} from '../web/js/engine.mjs';
import {copy} from '../web/js/i18n.mjs';
const win=(answer='APPLE',lang='en',guesses=[answer])=>({answer,lang,guesses,status:'won'});
const badge=(records,id,today='2027-12-31')=>achievementList(records,today).find(b=>b.id===id);
test('all 23 achievements are distinct, translated and locked before any Daily wins',()=>{
 assert.equal(ACHIEVEMENTS.length,23);assert.equal(new Set(ACHIEVEMENTS.map(b=>b.id)).size,23);
 for(const b of achievementList({})){
  assert.equal(b.unlocked,false);assert.equal(b.unlockedOn,null);assert.equal(b.progress,0);
  for(const lang of ['en','fr']){assert.ok(copy[lang][b.id+'Badge']);assert.ok(copy[lang][b.id+'Detail']);assert.ok(copy[lang][b.tier]);}
 }
});
test('first-try and two-guess wins unlock separately and retain their earliest actual Daily date',()=>{
 const records={'2026-01-03':win(),'2026-01-02':win('APPLE','en',['ALLEY','APPLE']),'2026-01-01':{answer:'APPLE',lang:'en',guesses:['ALLEY'],status:'playing'}};
 assert.equal(badge(records,'first').unlockedOn,'2026-01-02');
 assert.equal(badge(records,'two').unlockedOn,'2026-01-02');
 assert.equal(badge(records,'one').unlockedOn,'2026-01-03');
 assert.equal(badge(records,'perfect').unlockedOn,'2026-01-03');
 assert.equal(badge(records,'one','2026-01-02').unlocked,false);
});
test('missed days and losses break progress toward streaks without revoking an earned badge',()=>{
 const gaps={'2026-01-01':win(),'2026-01-03':win(),'2026-01-04':win()};
 assert.equal(badge(gaps,'three').unlocked,false);assert.equal(badge(gaps,'three').progress,2);
 const records=Object.fromEntries(Array.from({length:7},(_,i)=>[dayOffset('2026-02-01',i),win()]));
 records['2026-02-08']={...win(),status:'lost'};records['2026-02-10']=win();
 assert.equal(badge(records,'week').unlockedOn,'2026-02-07');assert.equal(badge(records,'month').progress,7);
 assert.equal(badge(records,'week','2026-02-06').unlocked,false);
});
test('bilingual and cumulative milestones credit historical backups and exclude future games',()=>{
 const records=Object.fromEntries(Array.from({length:365},(_,i)=>[dayOffset('2026-01-01',i),i%2?win():win('POMME','fr')]));
 assert.equal(badge(records,'french').unlockedOn,'2026-01-09');assert.equal(badge(records,'english').unlockedOn,'2026-01-10');
 assert.equal(badge(records,'bilingual').unlockedOn,'2026-01-10');assert.equal(badge(records,'ten').unlockedOn,'2026-01-10');
 assert.equal(badge(records,'yearWins').unlockedOn,'2026-12-31');assert.equal(badge(records,'yearStreak').unlockedOn,'2026-12-31');
 assert.equal(badge(records,'yearWins','2026-12-30').progress,364);
 assert.deepEqual(achievementList(JSON.parse(JSON.stringify(records))),achievementList(records));
});
test('special round badges distinguish first-letter-free puzzles, long words and sixth-guess rescues',()=>{
 const records={'2026-01-01':win('APPLE','en',['GHOST','APPLE']),'2026-01-02':win('CONTAINER','en',['CONTAINER']),'2026-01-03':win('APPLE','en',['SLING','GHOST','BROWN','MOUND','CHIRP','APPLE'])};
 assert.equal(badge(records,'short').unlockedOn,'2026-01-01');assert.equal(badge(records,'perfect').unlockedOn,'2026-01-01');
 assert.equal(badge(records,'long').unlockedOn,'2026-01-02');assert.equal(badge(records,'last').unlockedOn,'2026-01-03');
 assert.equal(badge({'2026-01-04':win('POMME','fr',['AMPLE','POMME'])},'perfect').unlocked,false);
 assert.equal(badge({'2026-01-05':{...win(),status:'lost'}},'first').unlocked,false);
});
