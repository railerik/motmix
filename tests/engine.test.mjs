import test from "node:test";
import assert from "node:assert/strict";
import {scoreGuess,normalize,easternDay,nextReset,dailyPuzzle,createGame,applyGuess,keyboardMarks,calculateStats,expireRecords,eligible,shareText} from "../web/js/engine.mjs";
test("repeated letters use each answer occurrence once and exact matches first",()=>{
 assert.deepEqual(scoreGuess("APPLE","ALLEY"),["correct","present","absent","present","absent"]);
 assert.deepEqual(scoreGuess("ABBEY","BEEFY"),["present","present","absent","absent","correct"]);
 assert.deepEqual(scoreGuess("LEVEL","EERIE"),["present","correct","absent","absent","absent"]);
});
test("normalization supports French accents and ligatures",()=>{assert.equal(normalize("Écœuré"),"ECOEURE");assert.equal(normalize("garçon"),"GARCON");});
test("Eastern day has one global boundary and respects daylight saving",()=>{
 assert.equal(easternDay(new Date("2026-12-04T04:59:59Z")),"2026-12-03");
 assert.equal(easternDay(new Date("2026-12-04T05:00:00Z")),"2026-12-04");
 assert.equal(easternDay(new Date("2026-07-04T03:59:59Z")),"2026-07-03");
 assert.equal(easternDay(new Date("2026-07-04T04:00:00Z")),"2026-07-04");
 assert.ok(Math.abs(nextReset(new Date("2026-03-08T05:00:00Z"))-Date.parse("2026-03-09T04:00:00Z"))<1000);
 assert.ok(Math.abs(nextReset(new Date("2026-11-01T04:00:00Z"))-Date.parse("2026-11-02T05:00:00Z"))<1000);
});
test("daily selection is stable and language alternates",()=>{
 const entries=[{word:"pomme",lang:"fr",pos:"noun",region:"common"},{word:"tuque",lang:"fr",pos:"noun",region:"quebec"},{word:"godasse",lang:"fr",pos:"noun",region:"france"},{word:"apple",lang:"en",pos:"noun",region:"common"}];
 assert.equal(dailyPuzzle("2026-12-03",entries).lang,"fr");
 assert.equal(dailyPuzzle("2026-12-04",entries).lang,"en");
 assert.deepEqual(dailyPuzzle("2026-12-03",entries),dailyPuzzle("2026-12-03",[...entries].reverse()));
});
test("invalid words and repeat guesses cost no attempt; revealed letter is enforced",()=>{
 const accepted=new Set(["FORCER","PRENDRE","PRUNIER"]);
 let g=createGame({word:"prendre",lang:"fr"});
 assert.equal(applyGuess(g,"prunier",accepted).game.guesses.length,1);
 assert.equal(applyGuess(g,"forcers",accepted).error,"first");
 assert.equal(applyGuess(g,"pruuuuu",accepted).error,"dictionary");
 g=applyGuess(g,"prunier",accepted).game;
 assert.equal(applyGuess(g,"prunier",accepted).error,"repeat");
 assert.equal(applyGuess(g,"prendre",accepted).game.status,"won");
 assert.equal(applyGuess(createGame({word:"forcer",lang:"fr"}),"forcer",accepted).game.status,"won");
});
test("a keyboard never downgrades a known correct letter",()=>{
 const g={answer:"APPLE",guesses:["ALLEY","APPLE"]};
 assert.equal(keyboardMarks(g).L,"correct");
 assert.equal(keyboardMarks(g).E,"correct");
});
const won=(answer,lang="en",count=1)=>({answer,lang,status:"won",guesses:[...Array(count-1).fill("XXXXX"),answer]});
test("stats track wins, losses, averages and calendar-day streaks",()=>{
 const records={"2026-12-01":won("APPLE","en",2),"2026-12-02":won("POMME","fr",4),"2026-12-03":{answer:"MANGO",lang:"en",status:"lost",guesses:Array(6).fill("XXXXX")}};
 const stats=calculateStats(records,"2026-12-03");
 assert.equal(stats.played,3);assert.equal(stats.average,3);assert.equal(stats.current,0);assert.equal(stats.best,2);
 assert.equal(calculateStats(records,"2026-12-02").current,2);
 assert.equal(calculateStats({"2026-12-01":won("APPLE")},"2026-12-03").current,0);
 assert.equal(calculateStats({"2026-12-02":won("APPLE")},"2026-12-03").current,1);
});
test("unfinished past games expire exactly once",()=>{
 const records={"2026-12-02":{answer:"APPLE",lang:"en",guesses:["ALLEY"],status:"playing"}};
 const expired=expireRecords(records,"2026-12-03");
 assert.equal(expired["2026-12-02"].status,"lost");
 assert.equal(records["2026-12-02"].status,"playing");
 assert.deepEqual(expireRecords(expired,"2026-12-04"),expired);
});
test("French final accent aigu is excluded before normalizing",()=>{
 assert.equal(eligible({word:"liberté",lang:"fr",pos:"noun"}),false);
 assert.equal(eligible({word:"obsèques",lang:"fr",pos:"noun",inherentPlural:true}),true);
 assert.equal(eligible({word:"finir",lang:"fr",pos:"verb"}),true);
});
test("sharing only exposes feedback and not the secret word",()=>{
 const text=shareText(won("APPLE"),{date:"2026-12-03"});
 assert.ok(text.includes("1/6"));assert.ok(!text.includes("APPLE"));
});
