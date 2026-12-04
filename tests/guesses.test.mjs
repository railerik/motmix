import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {applyGuess,createGame,createGuessDictionaries,normalize} from '../web/js/engine.mjs';
import {playablePool} from '../web/js/selection.mjs';
const read=name=>JSON.parse(fs.readFileSync(new URL('../web/data/'+name,import.meta.url),'utf8'));
const answers=playablePool([...read('fr-pool.json'),...read('en-pool.json')],[...read('fr.json'),...read('en.json')]);
const dictionaries=createGuessDictionaries({fr:[...read('fr-guesses.json'),...read('fr-inflected.json')],en:[...read('en-guesses.json'),...read('en-inflected.json')]},answers);
const assertAccepted=(lang,answer,guess)=>{
 const game=createGame({lang,word:answer});
 const result=applyGuess(game,guess,dictionaries[lang]);
 assert.equal(result.error,null,`${lang}: ${guess}`);
 assert.deepEqual(result.game.guesses,[normalize(guess)]);
 assert.equal(game.guesses.length,0,'The original saved game is not mutated');
};

test('French guesses accept plurals, conjugations, participles and final É without making them answers',()=>{
 for(const [answer,guess] of [['pomme','chats'],['pomme','finis'],['pomme','mangé'],['fromage','forçant'],['montagne','mangions'],['framboisier','finissaient'],['lumière','liberté'],['bateau','beauté'],['triangle','toujours']])assertAccepted('fr',answer,guess);
 const targets=new Set(answers.filter(e=>e.lang==='fr').map(e=>normalize(e.word)));
 for(const word of ['CHATS','FORCANT','MANGIONS','FINISSAIENT','LIBERTE','BEAUTE'])assert.equal(targets.has(word),false,word);
});

test('English guesses accept regular and irregular inflections plus regional spellings',()=>{
 for(const [answer,guess] of [['pencil','apples'],['pencil','played'],['pencil','walked'],['brick','talks'],['plumage','pencils'],['cardinal','children'],['rainbow','running'],['brick','teeth'],['brick','geese'],['trumpet','thought'],['whisper','written'],['crystal','colours'],['castle','colors'],['quarter','quickly']])assertAccepted('en',answer,guess);
 const targets=new Set(answers.filter(e=>e.lang==='en').map(e=>normalize(e.word)));
 for(const word of ['APPLES','PLAYED','WALKED','PENCILS','CHILDREN'])assert.equal(targets.has(word),false,word);
});

test('broader guesses retain language, length, first-letter and nonsense checks',()=>{
 assert.equal(applyGuess(createGame({lang:'en',word:'crystal'}),'forçant',dictionaries.en).error,'first');
 assert.equal(applyGuess(createGame({lang:'en',word:'freedom'}),'forçant',dictionaries.en).error,'dictionary');
 assert.equal(applyGuess(createGame({lang:'fr',word:'wagon'}),'walked',dictionaries.fr).error,'length');
 const game=createGame({lang:'fr',word:'pomme'});
 const result=applyGuess(game,'zzzzz',dictionaries.fr);
 assert.equal(result.error,'dictionary');assert.equal(result.game.guesses.length,0);
 assert.equal(dictionaries.fr.has('FINISSAIENT'),true);assert.equal(dictionaries.en.has('FINISSAIENT'),false);
 for(const entry of answers)assert.ok(dictionaries[entry.lang].has(normalize(entry.word)));
});

test('supplementary dictionaries retain broad coverage without punctuation or malformed spellings',()=>{
 for(const [lang,min] of [['fr',300000],['en',200000]]){
  const words=read(lang+'-inflected.json');assert.ok(words.length>=min);
  assert.equal(new Set(words).size,words.length);
  assert.ok(words.every(word=>/^[A-Z]{5,12}$/.test(word)));
 }
});
