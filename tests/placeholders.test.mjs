import test from 'node:test';
import assert from 'node:assert/strict';
import {normalize,normalizeDraft,createGame,draftFromPaste,applyGuess,keyboardMarks} from '../web/js/engine.mjs';
import {copy} from '../web/js/i18n.mjs';
test('draft normalization preserves each dot position alongside accents and ligatures',()=>{
 assert.equal(normalizeDraft('f..cé.'),'F..CE.');
 assert.equal(normalizeDraft('cœur..'),'COEUR..');
 assert.equal(normalizeDraft('..É..Ç..'),'..E..C..');
 assert.equal(normalize('f..cé.'),'FCE','Dictionary normalization remains letters-only');
});
test('a placeholder never becomes a wildcard or disappears to make a valid submission',()=>{
 for(const extra of [{},{hintMode:'first'}]){
  const game=createGame({word:'forcer',lang:'fr'},extra),accepted=new Set(['FORCER']);
  for(const draft of ['F.RCER','FORCE.','......','FOR.CER']){
   const result=applyGuess(game,draft,accepted);
   assert.equal(result.error,'placeholder');assert.equal(result.game,game);
   assert.equal(result.game.guesses.length,0);assert.equal(result.game.status,'playing');
  }
  assert.equal(applyGuess(game,'FORCER',accepted).game.status,'won');
 }
 const short=createGame({word:'apple',lang:'en'});
 assert.equal(applyGuess(short,'.PPLE',new Set(['APPLE'])).error,'placeholder');
 assert.deepEqual(keyboardMarks(short),{});
});
test('pasting sketches preserves blanks and fixed first letters at the right positions',()=>{
 const quick=createGame({word:'forcer',lang:'fr'},{hintMode:'first'});
 assert.deepEqual(draftFromPaste(quick,'f..cer'),{draft:'F..CER'});
 assert.deepEqual(draftFromPaste(quick,'..cer'),{draft:'F..CER'});
 assert.deepEqual(draftFromPaste(quick,'.....'),{draft:'F.....'});
 assert.deepEqual(draftFromPaste(quick,'.'),{draft:'F.'});
 assert.deepEqual(draftFromPaste(quick,'......'),{error:'first'});
 assert.deepEqual(draftFromPaste(quick,'f......'),{error:'length'});
 const daily=createGame({word:'prendre',lang:'fr'});
 assert.deepEqual(draftFromPaste(daily,'..ndre'),{draft:'P..NDRE'});
 const short=createGame({word:'apple',lang:'en'});
 assert.deepEqual(draftFromPaste(short,'..ple'),{draft:'..PLE'});
});
test('placeholder controls and errors are explained in both languages',()=>{
 for(const lang of ['en','fr'])for(const key of ['placeholderKey','blankPlaceholder','placeholderError','quickFirstHint'])assert.ok(copy[lang][key]);
});
