import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createQuickRound,quickSecondsLeft,quickfirePool} from '../web/js/quickfire.mjs';
import {createGame,prefixFor,suffixFor,draftLimitFor,guessFromDraft,draftFromPaste,applyGuess,keyboardMarks,scoreGuess} from '../web/js/engine.mjs';
import {playablePool} from '../web/js/selection.mjs';
const quickGame=word=>createGame({word,lang:'en'},{hintMode:'ends'});
test('Quickfire lasts exactly five minutes using elapsed time even across background gaps',()=>{
 const now=1700000000000,round=createQuickRound('fr',now);
 assert.equal(round.duration,300);assert.equal(round.lives,3);assert.equal(round.language,'fr');
 assert.equal(quickSecondsLeft(round,now),300);
 assert.equal(quickSecondsLeft(round,now+180000),120);
 assert.equal(quickSecondsLeft(round,now+299000),1);
 assert.equal(quickSecondsLeft(round,now+300000),0);
 assert.equal(quickSecondsLeft(round,now+900000),0);
 assert.equal(quickSecondsLeft({...round,active:false},now+900000),300);
});
test('Quickfire selects only familiar 6–8-letter answers in both real language pools',()=>{
 const read=name=>JSON.parse(fs.readFileSync(new URL('../web/data/'+name+'.json',import.meta.url)));
 const entries=playablePool([...read('fr-pool'),...read('en-pool')],[...read('fr'),...read('en')]);
 const pool=quickfirePool(entries);
 for(const lang of ['fr','en'])for(const length of [6,7,8])assert.ok(pool.some(e=>e.lang===lang&&e.key.length===length));
 assert.ok(pool.every(e=>e.key.length>=6&&e.key.length<=8&&e.difficulty!=='discovery'));
 assert.deepEqual(quickfirePool([{word:'apple'},{word:'elephant'},{word:'butterfly'},{word:'banana',difficulty:'discovery'}]).map(e=>e.word),['elephant']);
});
test('both Quickfire ends are given even at six letters; ordinary hints remain unchanged',()=>{
 for(const word of ['banana','balloon','elephant']){
  const g=quickGame(word);
  assert.equal(prefixFor(g),g.answer[0]);assert.equal(suffixFor(g),g.answer.at(-1));
  assert.equal(draftLimitFor(g),g.answer.length-1);
  assert.equal(keyboardMarks(g)[g.answer[0]],'correct');
  assert.equal(keyboardMarks(g)[g.answer.at(-1)],'correct');
 }
 for(const word of ['apple','banana'])assert.equal(prefixFor(createGame({word,lang:'en'})),'');
 const ordinary=createGame({word:'balloon',lang:'en'});
 assert.equal(prefixFor(ordinary),'B');assert.equal(suffixFor(ordinary),'');
 assert.equal(draftLimitFor(ordinary),7);
});
test('Quickfire rejects mismatched ends without using attempts and accepts dictionary inflections',()=>{
 const g=quickGame('banana'),accepted=new Set(['BANANA','BANDIT','CABANA','BALATA']);
 assert.equal(applyGuess(g,'cabana',accepted).error,'first');
 assert.equal(applyGuess(g,'bandit',accepted).error,'last');
 assert.equal(g.guesses.length,0);
 const result=applyGuess(g,'balata',accepted);
 assert.equal(result.error,null);assert.equal(result.game.guesses.length,1);
 assert.equal(result.game.hintMode,'ends');
 assert.equal(applyGuess(result.game,'balata',accepted).error,'repeat');
 assert.equal(applyGuess(result.game,'banana',accepted).game.status,'won');
 const f=quickGame('flower');
 assert.equal(applyGuess(f,'faster',new Set(['FASTER'])).error,null);
});
test('middle drafts assemble a complete word while short drafts still cost no attempt',()=>{
 const g=quickGame('banana'),accepted=new Set(['BANANA']);
 assert.equal(guessFromDraft(g,'BANAN'),'BANANA');
 assert.equal(applyGuess(g,guessFromDraft(g,'B'),accepted).error,'length');
 assert.equal(applyGuess(g,guessFromDraft(g,'BANAN'),accepted).game.status,'won');
 assert.equal(guessFromDraft(createGame({word:'apple',lang:'en'}),'APPLE'),'APPLE');
});
test('pasting accepts whole words or middle letters and preserves both locked hints',()=>{
 const g=quickGame('flâner');
 assert.deepEqual(draftFromPaste(g,'flâner'),{draft:'FLANE'});
 assert.deepEqual(draftFromPaste(g,'lane'),{draft:'FLANE'});
 assert.deepEqual(draftFromPaste(g,'flane'),{draft:'FLANE'});
 assert.deepEqual(draftFromPaste(g,'flanes'),{error:'last'});
 assert.deepEqual(draftFromPaste(g,'glaner'),{error:'first'});
 assert.deepEqual(draftFromPaste(g,'flanerie'),{error:'length'});
 assert.deepEqual(draftFromPaste(createGame({word:'banana',lang:'en'}),'banana'),{draft:'BANANA'});
});
test('a fixed suffix reserves its occurrence before other duplicate letters are scored',()=>{
 const g=quickGame('pepper');
 assert.deepEqual(scoreGuess(g.answer,'PREFER'),['correct','absent','present','absent','correct','correct']);
 const result=applyGuess(g,'prefer',new Set(['PREFER']));
 assert.equal(result.error,null);assert.equal(keyboardMarks(result.game).R,'correct');
});
