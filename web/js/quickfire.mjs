import {normalize} from "./engine.mjs";
export const QUICKFIRE_SECONDS=300;
export function quickfirePool(entries){
 return entries.filter(entry=>{
  const length=normalize(entry.word).length;
  return entry.difficulty!=="discovery"&&length>=6&&length<=8;
 });
}
export function createQuickRound(language="mixed",now=Date.now()){
 return {active:true,game:null,history:[],words:[],lives:3,score:0,
  duration:QUICKFIRE_SECONDS,language,reason:"time",deadline:now+QUICKFIRE_SECONDS*1000};
}
export function quickSecondsLeft(round,now=Date.now()){
 return round.active?Math.max(0,(round.deadline-now)/1000):QUICKFIRE_SECONDS;
}
