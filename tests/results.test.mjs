import test from 'node:test';
import assert from 'node:assert/strict';
import {roundPatterns,achievementList,scoreGuess,dayOffset} from '../web/js/engine.mjs';
import {resultDetails} from '../web/js/dialogs.mjs';
import {copy} from '../web/js/i18n.mjs';
const day='2026-12-05';
const win=(answer='APPLE',guesses=[answer],extra={})=>({answer,lang:'en',status:'won',guesses,day,...extra});
const lost=()=>({...win('APPLE',['GHOST','BROWN','CHIRP','MOUND','SLING','ZEBRA']),status:'lost'});
const badge=(records,id,today=day)=>achievementList(records,today).find(b=>b.id===id);
test('Daily has distinct translated messages for all six win counts and a supportive loss',()=>{
 const titles=[];
 for(let n=1;n<=6;n++){
  const details=resultDetails(win('APPLE',[...Array(n-1).fill('GHOST'),'APPLE']),'daily');
  titles.push(details.titleKey);
  for(const lang of ['en','fr'])for(const key of [details.titleKey,details.messageKey])assert.ok(copy[lang][key]);
 }
 assert.equal(new Set(titles).size,6);
 const details=resultDetails(lost(),'daily');
 assert.equal(details.titleKey,'dailyLoss');assert.equal(details.flavorKey,null);assert.deepEqual(details.badges,[]);
 for(const lang of ['en','fr'])assert.ok(copy[lang][details.messageKey]);
 assert.equal(resultDetails({...win(),status:'playing'},'daily'),null);
});
test('all-misplaced openings, immediate comebacks and mirror openings have exact winning criteria',()=>{
 assert.equal(roundPatterns(win('SNAIL',['NAILS','SNAIL'])).shuffle,true);
 assert.equal(roundPatterns(win('APPLE',['GHOST','APPLE'])).comeback,true);
 assert.equal(roundPatterns(win('APPLE',['GHOST','CHIRP','APPLE'])).comeback,false);
 assert.equal(roundPatterns(win('DRAWER',['REWARD','DRAWER'])).mirror,true);
 assert.equal(roundPatterns(win('LEVEL')).mirror,false,'A palindrome solved immediately is not a mirror opening');
 assert.deepEqual(roundPatterns({...win('SNAIL',['NAILS']),status:'lost'}),{perfect:false,shuffle:false,comeback:false,mirror:false});
});
test('duplicate occurrences and revealed correct letters cannot fake a full-yellow opening',()=>{
 assert.ok(scoreGuess('BANANA','ANANAB').every(mark=>mark==='present'));
 assert.equal(roundPatterns(win('BANANA',['ANANAB','BANANA'])).shuffle,true);
 assert.equal(roundPatterns(win('BANANA',['ANANAA','BANANA'])).shuffle,false);
 assert.equal(roundPatterns(win('CAPTAIN',['CAUTION','CAPTAIN'])).shuffle,false);
 assert.equal(roundPatterns(win('CAPTAIN',['CAUTION','CAPTAIN'])).comeback,false);
 assert.equal(roundPatterns(win('APPLE',['ALLEY','APPLE'])).perfect,false);
 assert.equal(roundPatterns(win('APPLE',['GHOST','MOUND','APPLE'])).perfect,true);
});
test('pattern flavor works after a badge was earned, and uses the selected palette',()=>{
 const g=win(),records={[dayOffset(day,-1)]:win('POMME',['POMME'],{lang:'fr'})};
 for(const [theme,key] of [['classic','dailyPerfectRed'],['green','dailyPerfectGreen'],['accessible','dailyPerfectNeutral']]){
  const details=resultDetails(g,'daily',records,theme);
  assert.equal(details.flavorKey,key);assert.ok(!details.badges.some(b=>b.id==='perfect'));
  for(const lang of ['en','fr'])assert.ok(copy[lang][key]);
 }
 assert.equal(resultDetails(win('DRAWER',['REWARD','DRAWER']),'daily').flavorKey,'dailyMirror');
 assert.equal(resultDetails(win('SNAIL',['NAILS','SNAIL']),'daily').flavorKey,'dailyShuffle');
 assert.equal(resultDetails(win('APPLE',['GHOST','APPLE']),'daily').flavorKey,'dailyComeback');
});
test('rare badges are reconstructed at their earliest historical date without moving old awards',()=>{
 const records={
  '2026-12-01':win('SNAIL',['NAILS','SNAIL']),
  '2026-12-02':win('APPLE',['GHOST','APPLE']),
  '2026-12-03':win('DRAWER',['REWARD','DRAWER']),
  '2026-12-04':win('DRAWER',['REWARD','DRAWER'])
 };
 assert.equal(badge(records,'shuffle').unlockedOn,'2026-12-01');
 assert.equal(badge(records,'comeback').unlockedOn,'2026-12-02');
 assert.equal(badge(records,'mirror').unlockedOn,'2026-12-03');
 assert.equal(badge(records,'mirror','2026-12-02').unlocked,false);
 assert.equal(badge(records,'first').unlockedOn,'2026-12-01');
 assert.deepEqual(achievementList(JSON.parse(JSON.stringify(records)),day),achievementList(records,day));
});
test('result awards show all achievements earned by this Daily, excluding older and future unlocks',()=>{
 const earlier=dayOffset(day,-1),later=dayOffset(day,1);
 const records={[earlier]:win('APPLE',['ALLEY','APPLE']),[later]:win('DRAWER',['REWARD','DRAWER'])};
 const g=win('SNAIL',['NAILS','SNAIL']);
 const snapshot=structuredClone(records),details=resultDetails(g,'daily',records);
 assert.deepEqual(details.badges.map(b=>b.id),['shuffle']);
 assert.ok(details.badges.every(b=>b.unlockedOn===day));assert.deepEqual(records,snapshot);
 assert.deepEqual(resultDetails(g,'daily',{...records,[day]:g}).badges,details.badges,'Reopening the same result remains accurate');
 const mirror=resultDetails(win('DRAWER',['REWARD','DRAWER']),'daily');
 assert.ok(mirror.badges.some(b=>b.id==='shuffle'));assert.ok(mirror.badges.some(b=>b.id==='mirror'));
});
test('losses, unfinished games and practice do not announce Daily pattern achievements',()=>{
 for(const mode of ['unlimited','quickfire']){
  const details=resultDetails(win('DRAWER',['REWARD','DRAWER']),mode);
  assert.equal(details.titleKey,'won');assert.equal(details.flavorKey,null);assert.deepEqual(details.badges,[]);
 }
 const g=lost(),details=resultDetails(g,'daily',{[day]:win()});
 assert.deepEqual(details.badges,[]);
 assert.ok(achievementList({[day]:g},day).every(b=>!b.unlocked));
 assert.deepEqual(resultDetails({...win(),day:undefined},'daily').badges,[]);
});
