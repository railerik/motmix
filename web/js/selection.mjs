import {normalize,eligible,hash,shuffled,dayNumber,dayOffset,EPOCH} from "./engine.mjs";
export function playablePool(pool,curated) {
  const known=new Set(curated.map(e=>e.lang+":"+normalize(e.word)));
  return pool.filter(e=>eligible(e)&&((e.difficulty||"familiar")==="familiar"||known.has(e.lang+":"+normalize(e.word))))
    .map(e=>({...e,key:normalize(e.word),difficulty:e.difficulty||(e.region==="common"?"familiar":"discovery")}));
}
export function choosePractice(entries,{language="mixed",length="any",history=[],count=0,exclude=[],rng=Math.random}={}) {
  const used=new Set([...history.slice(-1000).map(h=>typeof h==="string"?h:h.word),...exclude]);
  const pool=entries.filter(e=>(language==="mixed"||e.lang===language)&&(length==="any"||normalize(e.word).length===Number(length))&&!used.has(normalize(e.word)));
  const canDiscover=!history.slice(-2).some(h=>h.difficulty==="discovery");
  const wantDiscovery=canDiscover&&count%4===3;
  let candidates=pool.filter(e=>(e.difficulty==="discovery")===wantDiscovery);
  if(!candidates.length)candidates=pool.filter(e=>e.difficulty!=="discovery");
  if(!candidates.length)return null;
  return candidates[Math.min(candidates.length-1,Math.floor(rng()*candidates.length))];
}
export function buildCalendar(entries,curated,start="2026-01-01",end="2035-12-31") {
  const rich=new Set(curated.map(e=>e.lang+":"+normalize(e.word)));
  const all=entries.filter(e=>eligible(e,5,10));
  const pools={fr:all.filter(e=>e.lang==="fr"),en:all.filter(e=>e.lang==="en")};
  const result={},history=[];
  const numDays=dayNumber(end)-dayNumber(start)+1;
  let lastDiscovery=-10,regionalTurn=0;
  for(let i=0;i<numDays;i++) {
    const day=dayOffset(start,i),offset=dayNumber(day)-dayNumber(EPOCH);
    const lang=((offset%2)+2)%2===0?"fr":"en";
    const recent=new Set(history.slice(-365).map(e=>e.word));
    const wantDiscovery=i-lastDiscovery>=3&&i%5===2;
    let candidates=pools[lang].filter(e=>!recent.has(normalize(e.word)));
    if(wantDiscovery&&lang==="fr") {
      const region=regionalTurn%2===0?"quebec":"france";
      const regional=candidates.filter(e=>e.region===region);
      if(regional.length){candidates=regional;regionalTurn++;}
      else candidates=candidates.filter(e=>e.difficulty==="discovery");
    }else candidates=candidates.filter(e=>wantDiscovery?e.difficulty==="discovery":e.difficulty!=="discovery");
    if(!candidates.length)candidates=pools[lang].filter(e=>!recent.has(normalize(e.word))&&e.difficulty!=="discovery");
    if(!candidates.length)throw new Error("Cannot honor daily cooldown for "+day);
    const originals=candidates.filter(e=>rich.has(e.lang+":"+normalize(e.word)));
    if(originals.length)candidates=originals;
    // Prefer longest-unused candidates before seeded tie breaking.
    const previous=new Map(history.map((item,j)=>[item.word,j]));
    candidates.sort((a,b)=>(previous.get(normalize(a.word))??-1)-(previous.get(normalize(b.word))??-1)||normalize(a.word).localeCompare(normalize(b.word),"en"));
    const oldest=previous.get(normalize(candidates[0].word))??-1;
    const tied=candidates.filter(e=>(previous.get(normalize(e.word))??-1)===oldest);
    const chosen=shuffled(tied,hash("motmix-calendar-v1-"+day))[0];
    if(chosen.difficulty==="discovery")lastDiscovery=i;
    const record={lang,word:normalize(chosen.word),difficulty:chosen.difficulty};
    result[day]=record;history.push(record);
  }
  return result;
}
export function puzzleFromCalendar(day,calendar,lookup) {
  const item=calendar.days[day];
  if(!item)return null;
  const entry=lookup.get(item.lang+":"+item.word);
  if(!entry)return null;
  return {id:"daily-v1-"+day,day,entry,answer:item.word,lang:item.lang};
}
