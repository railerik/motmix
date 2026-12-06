export const VERSION = 1;
export const MAX_GUESSES = 6;
export const EPOCH = "2026-12-03";
export const normalize = value => String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/gi,"oe").replace(/æ/gi,"ae").toUpperCase().replace(/[^A-Z]/g,"");
export function easternDay(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);
  const get = type => parts.find(p=>p.type===type).value;
  return get("year")+"-"+get("month")+"-"+get("day");
}
export const dayNumber = day => Math.floor(Date.parse(day+"T00:00:00Z")/86400000);
export const dayOffset = (day, delta) => new Date((dayNumber(day)+delta)*86400000).toISOString().slice(0,10);
export function nextReset(now = new Date()) {
  const day = easternDay(now);
  let low=now.getTime(), high=low+27*3600000;
  while(high-low>500) { const mid=Math.floor((low+high)/2); if(easternDay(new Date(mid))===day)low=mid; else high=mid; }
  return high;
}
export function hash(text) {
  let value=2166136261;
  for(const ch of text) { value ^= ch.charCodeAt(0); value=Math.imul(value,16777619); }
  return value>>>0;
}
export function shuffled(items,seed) {
  const out=[...items]; let state=seed>>>0;
  for(let i=out.length-1;i>0;i--) {
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    const j=state%(i+1); [out[i],out[j]]=[out[j],out[i]];
  }
  return out;
}
export function scoreGuess(answer,guess) {
  answer=normalize(answer); guess=normalize(guess);
  if(answer.length!==guess.length)throw new Error("Answer and guess lengths differ");
  const marks=Array(answer.length).fill("absent"), remaining={};
  for(let i=0;i<answer.length;i++) {
    if(answer[i]===guess[i])marks[i]="correct";
    else remaining[answer[i]]=(remaining[answer[i]]||0)+1;
  }
  for(let i=0;i<guess.length;i++) {
    if(marks[i]==="correct")continue;
    if(remaining[guess[i]]>0){marks[i]="present";remaining[guess[i]]--;}
  }
  return marks;
}
export function eligible(entry,min=5,max=12) {
  const word=entry.word.trim(), key=normalize(word);
  return key.length>=min && key.length<=max && /^[a-zA-ZÀ-ÖØ-öø-ÿŒœ]+$/.test(word)
    && !(entry.lang==="fr" && /é$/i.test(word))
    && ["noun","verb","adjective"].includes(entry.pos);
}
export function dailyPuzzle(day,entries) {
  const offset=dayNumber(day)-dayNumber(EPOCH);
  const lang=((offset%2)+2)%2===0?"fr":"en";
  let pool=entries.filter(e=>e.lang===lang&&eligible(e,5,10));
  const turn=Math.floor(offset/2), cycle=["common","common","quebec","common","france"];
  if(lang==="fr") {
    const region=cycle[((turn%5)+5)%5];
    const selected=pool.filter(e=>e.region===region);
    if(selected.length)pool=selected;
  }
  pool.sort((a,b)=>normalize(a.word).localeCompare(normalize(b.word),"en"));
  pool=shuffled(pool,hash("motmix-v1-"+lang+"-"+(lang==="fr"?cycle[((turn%5)+5)%5]:"common")));
  if(!pool.length)throw new Error("No daily words available");
  // Each region has its own progress through a stable, shuffled word pool.
  let index=turn;
  if(lang==="fr") {
    const region=cycle[((turn%5)+5)%5], whole=Math.floor(turn/5);
    const preceding=cycle.slice(0,((turn%5)+5)%5).filter(r=>r===region).length;
    index=whole*cycle.filter(r=>r===region).length+preceding;
  }
  const entry=pool[((index%pool.length)+pool.length)%pool.length];
  return {id:"daily-v1-"+day,day,entry,answer:normalize(entry.word),lang};
}
export function createGame(entry,extra={}) {
  return {answer:normalize(entry.word),lang:entry.lang,guesses:[],status:"playing",...extra};
}
export const prefixFor = game => game.hintMode==="ends"||game.answer.length>=7?game.answer[0]:"";
export const suffixFor = game => game.hintMode==="ends"?game.answer.at(-1):"";
// Drafts include the given prefix; the fixed suffix stays in its own final tile.
export const draftLimitFor = game => game.answer.length-suffixFor(game).length;
export const guessFromDraft = (game,draft) => draft+suffixFor(game);
export function draftFromPaste(game,raw){
 const word=normalize(raw),prefix=prefixFor(game),suffix=suffixFor(game);
 if(suffix&&word.length===game.answer.length){
  if(!word.startsWith(prefix))return {error:"first"};
  if(!word.endsWith(suffix))return {error:"last"};
  return {draft:word.slice(0,-1)};
 }
 const draft=prefix&&!word.startsWith(prefix)?prefix+word:word;
 if(suffix&&draft.length>draftLimitFor(game))return {error:"length"};
 return {draft:draft.slice(0,draftLimitFor(game))};
}
// The guess dictionary includes inflections and is independent of answer eligibility.
export function createGuessDictionaries(wordLists,answers=[]) {
  const dictionaries={fr:new Set(wordLists.fr),en:new Set(wordLists.en)};
  for(const entry of answers)dictionaries[entry.lang].add(normalize(entry.word));
  return dictionaries;
}
export function validateGuess(game,raw,accepted) {
  if(game.status!=="playing")return "finished";
  const guess=normalize(raw);
  if(guess.length!==game.answer.length)return "length";
  if(prefixFor(game)&&guess[0]!==prefixFor(game))return "first";
  if(suffixFor(game)&&guess.at(-1)!==suffixFor(game))return "last";
  if(!accepted.has(guess))return "dictionary";
  if(game.guesses.includes(guess))return "repeat";
  return null;
}
export function applyGuess(game,raw,accepted) {
  const error=validateGuess(game,raw,accepted);
  if(error)return {error,game};
  const guess=normalize(raw),guesses=[...game.guesses,guess];
  const status=guess===game.answer?"won":guesses.length>=MAX_GUESSES?"lost":"playing";
  return {error:null,game:{...game,guesses,status}};
}
export function keyboardMarks(game) {
  const result={}, ranks={absent:1,present:2,correct:3};
  for(const guess of game.guesses)scoreGuess(game.answer,guess).forEach((mark,i)=>{
    const key=guess[i];if(!result[key]||ranks[mark]>ranks[result[key]])result[key]=mark;
  });
  if(prefixFor(game))result[prefixFor(game)]="correct";
  if(suffixFor(game))result[suffixFor(game)]="correct";
  return result;
}
export function expireRecords(records,today) {
  const result=structuredClone(records);
  for(const [day,game]of Object.entries(result))if(day<today&&game.status==="playing"&&game.guesses?.length)result[day]={...game,status:"lost",expired:true};
  return result;
}
export function calculateStats(records,today) {
  const finished=Object.entries(records).filter(([d,g])=>d<=today&&["won","lost"].includes(g.status));
  const wins=finished.filter(([,g])=>g.status==="won");
  const distribution=[0,0,0,0,0,0];
  for(const [,g]of wins)if(g.guesses.length>=1&&g.guesses.length<=6)distribution[g.guesses.length-1]++;
  let best=0,run=0,previous=null;
  for(const [day,g]of finished.sort((a,b)=>a[0].localeCompare(b[0]))) {
    if(g.status==="won"){run=previous&&dayNumber(day)-dayNumber(previous)===1?run+1:1;best=Math.max(best,run);previous=day;}
    else{run=0;previous=null;}
  }
  let cursor=today,current=0;
  if(records[today]?.status==="lost")cursor=null;
  else if(records[today]?.status!=="won")cursor=dayOffset(today,-1);
  while(cursor&&records[cursor]?.status==="won"){current++;cursor=dayOffset(cursor,-1);}
  const perfect=wins.filter(([,g])=>g.guesses.every(guess=>!scoreGuess(g.answer,guess).includes("present"))).length;
  const fr=wins.filter(([,g])=>g.lang==="fr").length,en=wins.length-fr;
  return {played:finished.length,wins:wins.length,rate:finished.length?Math.round(wins.length/finished.length*100):0,
    average:wins.length?wins.reduce((sum,[,g])=>sum+g.guesses.length,0)/wins.length:null,
    distribution,current,best,perfect,lastChance:wins.filter(([,g])=>g.guesses.length===6).length,fr,en};
}
// Pattern awards use scored occurrences, so duplicate letters cannot fake an anagram.
export function roundPatterns(game){
 const none={perfect:false,shuffle:false,comeback:false,mirror:false};
 if(game?.status!=="won"||!game.guesses?.length)return none;
 const rows=game.guesses.map(guess=>scoreGuess(game.answer,guess));
 const first=game.guesses[0];
 return {
  perfect:rows.every(row=>!row.includes("present")),
  shuffle:rows[0].every(mark=>mark==="present"),
  comeback:rows.length===2&&rows[0].every(mark=>mark==="absent"),
  mirror:rows.length>1&&first!==game.answer&&first===[...game.answer].reverse().join("")
 };
}
export const ACHIEVEMENTS = [
  {id:"shuffle",icon:"⇄",tier:"gold",metric:"shuffle",target:1},
  {id:"comeback",icon:"↗",tier:"gold",metric:"comeback",target:1},
  {id:"mirror",icon:"↔",tier:"platinum",metric:"mirror",target:1},
  {
    "id": "first",
    "icon": "✧",
    "tier": "bronze",
    "metric": "wins",
    "target": 1
  },
  {
    "id": "one",
    "icon": "◎",
    "tier": "gold",
    "metric": "one",
    "target": 1
  },
  {
    "id": "two",
    "icon": "Ⅱ",
    "tier": "silver",
    "metric": "two",
    "target": 1
  },
  {
    "id": "last",
    "icon": "Ⅵ",
    "tier": "bronze",
    "metric": "last",
    "target": 1
  },
  {
    "id": "perfect",
    "icon": "✦",
    "tier": "silver",
    "metric": "perfect",
    "target": 1
  },
  {
    "id": "short",
    "icon": "5·6",
    "tier": "silver",
    "metric": "short",
    "target": 1
  },
  {
    "id": "long",
    "icon": "9·10",
    "tier": "gold",
    "metric": "long",
    "target": 1
  },
  {
    "id": "french",
    "icon": "FR",
    "tier": "bronze",
    "metric": "fr",
    "target": 5
  },
  {
    "id": "english",
    "icon": "EN",
    "tier": "bronze",
    "metric": "en",
    "target": 5
  },
  {
    "id": "bilingual",
    "icon": "FR/EN",
    "tier": "silver",
    "metric": "bilingual",
    "target": 5
  },
  {
    "id": "ten",
    "icon": "10",
    "tier": "bronze",
    "metric": "wins",
    "target": 10
  },
  {
    "id": "quarter",
    "icon": "25",
    "tier": "silver",
    "metric": "wins",
    "target": 25
  },
  {
    "id": "fifty",
    "icon": "50",
    "tier": "silver",
    "metric": "wins",
    "target": 50
  },
  {
    "id": "hundred",
    "icon": "100",
    "tier": "gold",
    "metric": "wins",
    "target": 100
  },
  {
    "id": "yearWins",
    "icon": "365",
    "tier": "platinum",
    "metric": "wins",
    "target": 365
  },
  {
    "id": "three",
    "icon": "3",
    "tier": "bronze",
    "metric": "streak",
    "target": 3
  },
  {
    "id": "week",
    "icon": "7",
    "tier": "silver",
    "metric": "streak",
    "target": 7
  },
  {
    "id": "month",
    "icon": "30",
    "tier": "gold",
    "metric": "streak",
    "target": 30
  },
  {
    "id": "century",
    "icon": "100",
    "tier": "platinum",
    "metric": "streak",
    "target": 100
  },
  {
    "id": "yearStreak",
    "icon": "★",
    "tier": "platinum",
    "metric": "streak",
    "target": 365
  }
];
export function achievementList(records,today=easternDay()) {
  const metrics={wins:0,one:0,two:0,last:0,perfect:0,short:0,long:0,fr:0,en:0,bilingual:0,streak:0,shuffle:0,comeback:0,mirror:0};
  const unlockedOn={};let run=0,previous=null;
  const history=Object.entries(records).filter(([day])=>/^\d{4}-\d{2}-\d{2}$/.test(day)&&day<=today).sort(([a],[b])=>a.localeCompare(b));
  for(const [day,g]of history) {
    if(g?.status!=="won"){run=0;previous=null;continue;}
    if(!Array.isArray(g.guesses)||!g.guesses.length||g.guesses.length>MAX_GUESSES||g.guesses.at(-1)!==g.answer||!g.guesses.every(w=>typeof w==="string"&&w.length===g.answer.length))continue;
    const n=g.guesses.length,len=g.answer.length;
    run=previous&&dayNumber(day)-dayNumber(previous)===1?run+1:1;previous=day;
    metrics.wins++;metrics.streak=Math.max(metrics.streak,run);
    if(g.lang==="fr")metrics.fr++;if(g.lang==="en")metrics.en++;
    metrics.bilingual=Math.min(metrics.fr,metrics.en);
    if(n===1)metrics.one++;if(n===2)metrics.two++;if(n===6)metrics.last++;
    for(const [pattern,matched] of Object.entries(roundPatterns(g)))if(matched)metrics[pattern]++;
    if(len>=5&&len<=6&&n<=3)metrics.short++;
    if(len>=9&&len<=10&&n<=3)metrics.long++;
    for(const badge of ACHIEVEMENTS)if(metrics[badge.metric]>=badge.target&&!unlockedOn[badge.id])unlockedOn[badge.id]=day;
  }
  return ACHIEVEMENTS.map(badge=>({...badge,unlocked:!!unlockedOn[badge.id],unlockedOn:unlockedOn[badge.id]||null,progress:Math.min(metrics[badge.metric],badge.target)}));
}
export function shareText(game,{theme="classic",mode="Daily",date=""}={}) {
  const marks=theme==="classic"?{correct:"🟥",present:"🟡",absent:"🟦"}:{correct:"🟩",present:"🟨",absent:"⬛"};
  return ["MotMix · "+mode+" · "+date,game.lang.toUpperCase()+" · "+game.answer.length+" · "+(game.status==="won"?game.guesses.length:"X")+"/6",
    ...game.guesses.map(g=>scoreGuess(game.answer,g).map(m=>marks[m]).join(""))].join("\n");
}
