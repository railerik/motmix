import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createQuickRound,quickSecondsLeft,quickfirePool} from '../web/js/quickfire.mjs';
import {createGame,prefixFor,draftFromPaste,applyGuess,keyboardMarks,scoreGuess} from '../web/js/engine.mjs';
import {playablePool} from '../web/js/selection.mjs';
const quickGame=word=>createGame({word,lang:'en'},{hintMode:'first'});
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
test('Quickfire only reveals the first letter, including at six letters',()=>{
 for(const word of ['banana','balloon','elephant']){
  const g=quickGame(word);
  assert.equal(prefixFor(g),g.answer[0]);
  assert.deepEqual(keyboardMarks(g),{[g.answer[0]]:'correct'});
 }
 for(const word of ['apple','banana'])assert.equal(prefixFor(createGame({word,lang:'en'})),'');
 assert.equal(prefixFor(createGame({word:'balloon',lang:'en'})),'B');
});
test('Quickfire accepts other endings and dictionary inflections while retaining the first-letter rule',()=>{
 const g=quickGame('banana'),accepted=new Set(['BANANA','BANDIT','CABANA','BANGED']);
 assert.equal(applyGuess(g,'cabana',accepted).error,'first');
 let result=applyGuess(g,'bandit',accepted);
 assert.equal(result.error,null);assert.equal(result.game.guesses.length,1);
 assert.equal(result.game.hintMode,'first');
 assert.equal(applyGuess(result.game,'bandit',accepted).error,'repeat');
 result=applyGuess(result.game,'banged',accepted);
 assert.equal(result.error,null);assert.equal(result.game.guesses.length,2);
 assert.equal(applyGuess(result.game,'banana',accepted).game.status,'won');
});
test('Quickfire requires the player to supply the final letter',()=>{
 const g=quickGame('banana'),accepted=new Set(['BANANA']);
 assert.equal(applyGuess(g,'BANAN',accepted).error,'length');
 assert.equal(g.guesses.length,0);
 assert.equal(applyGuess(g,'BANANA',accepted).game.status,'won');
});
test('pasted Quickfire guesses retain any ending and can omit only the given first letter',()=>{
 const g=quickGame('flâner');
 assert.deepEqual(draftFromPaste(g,'flâner'),{draft:'FLANER'});
 assert.deepEqual(draftFromPaste(g,'lanes'),{draft:'FLANES'});
 assert.deepEqual(draftFromPaste(g,'flanes'),{draft:'FLANES'});
 assert.deepEqual(draftFromPaste(g,'glaner'),{error:'first'});
 assert.deepEqual(draftFromPaste(g,'flanerie'),{error:'length'});
 assert.deepEqual(draftFromPaste(createGame({word:'banana',lang:'en'}),'banana'),{draft:'BANANA'});
});
test('the final letter becomes a clue only after a submitted guess',()=>{
 const g=quickGame('pepper');
 assert.equal(keyboardMarks(g).R,undefined);
 assert.deepEqual(scoreGuess(g.answer,'PREFER'),['correct','absent','present','absent','correct','correct']);
 const result=applyGuess(g,'prefer',new Set(['PREFER']));
 assert.equal(result.error,null);assert.equal(keyboardMarks(result.game).R,'correct');
});
