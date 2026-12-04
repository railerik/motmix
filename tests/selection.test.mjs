import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {playablePool,choosePractice,puzzleFromCalendar} from "../web/js/selection.mjs";
import {normalize,eligible,dayNumber,EPOCH} from "../web/js/engine.mjs";
const read=name=>JSON.parse(fs.readFileSync(new URL("../web/data/"+name,import.meta.url),"utf8").replace(/^\uFEFF/,""));
const curated=[...read("fr.json"),...read("en.json")];
const entries=playablePool([...read("fr-pool.json"),...read("en-pool.json")],curated);
const calendar=read("daily-calendar.json");
test("each language supports at least 1001 eligible answers with offline meanings",()=>{
 for(const lang of ["fr","en"]){
  const answers=entries.filter(e=>e.lang===lang);assert.ok(answers.length>1000,lang);
  const guesses=new Set(read(lang+"-guesses.json"));const unique=new Set();
  for(const e of answers){assert.ok(eligible(e));assert.ok(e.definition?.trim());assert.ok(guesses.has(normalize(e.word)));assert.ok(!unique.has(normalize(e.word)));unique.add(normalize(e.word));}
 }
});
test("French includes both regions, infinitives and inherent plurals but not ordinary inflections or final É",()=>{
 const guess=new Set(entries.filter(e=>e.lang==="fr").map(e=>normalize(e.word)));
 for(const word of ["FINIR","PRENDRE","FORCER","OBSEQUES"])assert.ok(guess.has(word),word);
 for(const word of ["FORCANT","FINISSONS","LIBERTE","BEAUTE","CHATS","CHEVAUX"])assert.ok(!guess.has(word),word);
 assert.ok(entries.filter(e=>e.region==="quebec").length>=30);
 assert.ok(entries.filter(e=>e.region==="france").length>=30);
});
test("entire frozen Daily calendar honors 365-day cooldown, language alternation, and discovery spacing",()=>{
 const prior=new Map(),lookup=new Map(entries.map(e=>[e.lang+":"+normalize(e.word),e]));
 let previousDiscovery=-100;const regions=new Set();const dates=Object.keys(calendar.days).sort();
 assert.equal(dates.length,3652);
 dates.forEach((date,index)=>{
  const puzzle=puzzleFromCalendar(date,calendar,lookup);assert.ok(puzzle);
  const e=puzzle.entry;assert.ok(eligible(e,5,10));regions.add(e.region);
  const offset=dayNumber(date)-dayNumber(EPOCH);
  assert.equal(e.lang,((offset%2)+2)%2===0?"fr":"en");
  const last=prior.get(puzzle.answer);if(last!==undefined)assert.ok(index-last>365,puzzle.answer+" repeated too early");
  prior.set(puzzle.answer,index);
  if(e.difficulty==="discovery"){assert.ok(index-previousDiscovery>=3);previousDiscovery=index;}
 });
 assert.ok(regions.has("quebec"));assert.ok(regions.has("france"));
});
test("Unlimited simulates 1600 rounds per language without repeating the previous1000",()=>{
 for(const language of ["fr","en"]){
  let history=[];let previousDiscovery=-10;
  for(let count=0;count<1600;count++){
   const e=choosePractice(entries,{language,history,count,rng:()=>.37});assert.ok(e,language+" exhausted at "+count);
   const word=normalize(e.word);assert.ok(!history.some(h=>h.word===word));
   if(e.difficulty==="discovery"){assert.ok(count-previousDiscovery>=3);previousDiscovery=count;}
   history.push({word,difficulty:e.difficulty});history=history.slice(-1000);
  }
 }
});
test("exhausted narrow filters do not silently recycle old answers",()=>{
 const pool=entries.filter(e=>e.lang==="fr"&&normalize(e.word).length===5);
 const history=pool.map(e=>({word:normalize(e.word),difficulty:e.difficulty})).slice(-1000);
 assert.equal(choosePractice(entries,{language:"fr",length:5,history,count:0}),null);
});
test("history is shared across languages and skips prevent immediate answer repeats",()=>{
 const common=[{word:"orange",lang:"fr",difficulty:"familiar"},{word:"orange",lang:"en",difficulty:"familiar"},{word:"apple",lang:"en",difficulty:"familiar"}];
 assert.equal(choosePractice(common,{history:[{word:"ORANGE",difficulty:"familiar"}]}).word,"apple");
});
