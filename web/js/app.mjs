import {normalize,createGuessDictionaries,easternDay,nextReset,scoreGuess,createGame,prefixFor,normalizeDraft,draftFromPaste,applyGuess,keyboardMarks,calculateStats,expireRecords} from "./engine.mjs";
import {playablePool,choosePractice,puzzleFromCalendar} from "./selection.mjs";
import {createQuickRound,quickfirePool,quickSecondsLeft} from "./quickfire.mjs";
import {copy} from "./i18n.mjs";
import {createDialogs} from "./dialogs.mjs";
const $=id=>document.getElementById(id);
const STORAGE="motmix.v1";
const defaults=()=>({version:1,settings:{ui:"en",theme:"classic",keyboard:"qwerty",sound:false,motion:false},daily:{},practice:null,history:[],practiceCount:0,quickBest:{}});
function readState(){try{const raw=JSON.parse(localStorage.getItem(STORAGE)||"null");if(raw?.version===1)return {...defaults(),...raw,settings:{...defaults().settings,...raw.settings}};}catch{}return defaults();}
let state=readState(),entries=[],lookup=new Map(),accepted={fr:new Set(),en:new Set()},calendar,day=easternDay(),daily=null,mode="daily",draft="",prefixSkipped=false,busy=false,ready=false,revealRow=-1,resetAt=nextReset(),timerId,toastTimer,installEvent;
let quick={...createQuickRound(),active:false};
const t=(key,params={})=>{let text=copy[state.settings.ui]?.[key]??copy.en[key]??key;for(const[k,v]of Object.entries(params))text=text.replaceAll("{"+k+"}",v);return text;};
const game=()=>mode==="daily"?daily:mode==="unlimited"?state.practice:quick.game;
const entryFor=g=>g?lookup.get(g.lang+":"+g.answer):null;
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(state));$("save-indicator").textContent=t("savedDevice");}catch{$("save-indicator").textContent=t("storageError");}}
function toast(text){$("toast").textContent=text;$("toast").hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").hidden=true,3300);}
function setDraft(){draft=game()?prefixFor(game()):"";prefixSkipped=false;}
function message(key,params={},error=false){$("game-message").textContent=key?t(key,params):"";$("game-message").classList.toggle("error",error);}
function persistGame(g){if(mode==="daily"){daily=g;state.daily[day]=g;}else if(mode==="unlimited")state.practice=g;else quick.game=g;if(mode!=="quickfire")save();}
function syncDaily(){
 state.daily=expireRecords(state.daily,day);
 const puzzle=puzzleFromCalendar(day,calendar,lookup);
 if(!puzzle){daily=null;return;}
 const stored=state.daily[day];
 daily=stored&&stored.answer===puzzle.answer&&stored.lang===puzzle.lang?stored:createGame(puzzle.entry,{day,id:puzzle.id});
}
function applySettings(){
 document.documentElement.lang=state.settings.ui;
 document.body.dataset.theme=state.settings.theme;document.body.dataset.mode=mode;
 document.body.classList.toggle("reduce-motion",state.settings.motion);
 document.querySelectorAll("[data-i18n]").forEach(el=>el.textContent=t(el.dataset.i18n));
 $("ui-language").innerHTML=state.settings.ui.toUpperCase()+' <span>/ '+(state.settings.ui==="en"?"FR":"EN")+"</span>";
 $("stats-button").setAttribute("aria-label",t("statistics"));$("settings-button").setAttribute("aria-label",t("settings"));$("help-button").setAttribute("aria-label",t("help"));$("close-modal").setAttribute("aria-label",t("close"));
}
function renderSidebar(){
 const stats=calculateStats(state.daily,day);
 $("side-streak").textContent=stats.current;$("side-average").textContent=stats.average===null?"—":stats.average.toFixed(1);$("side-winrate").textContent=stats.played?stats.rate+"%":"—";
}
function renderBoard(){
 const g=game(),answer=g?.answer||"MOTMIX",len=answer.length;
 const board=$("board");board.style.setProperty("--cols",len);board.classList.toggle("long",len>=9);board.innerHTML="";
 board.setAttribute("aria-label",t(mode)+" · "+len+" "+t("letters"));
 const past=g?.guesses||[],rowNow=past.length,prefix=g?prefixFor(g):"";
 for(let row=0;row<6;row++){
  const letters=past[row]||(row===rowNow&&g?.status==="playing"?draft:prefix);
  const marks=past[row]?scoreGuess(answer,past[row]):null;
  for(let col=0;col<len;col++){
   const tile=document.createElement("div");tile.className="tile";tile.setAttribute("role","gridcell");
   const given=col===0?prefix:"";
   const letter=marks?letters[col]:given||letters[col]||"";const span=document.createElement("span");span.textContent=letter;tile.append(span);
   if(marks){tile.classList.add(marks[col]);tile.setAttribute("aria-label",letter+" · "+t(marks[col]));}
   else {if(row>rowNow||g?.status!=="playing")tile.classList.add("future");if(letter)tile.classList.add("filled");if(letter===".")tile.classList.add("placeholder");if(given)tile.classList.add("given");if(row===rowNow&&col===Math.min(draft.length,len-1)&&g?.status==="playing")tile.classList.add("current");tile.setAttribute("aria-label",(row+1)+", "+(col+1)+(letter?": "+(letter==="."?t("blankPlaceholder"):letter):""));}
   if(row===revealRow&&!state.settings.motion&&mode!=="quickfire"){tile.classList.add("reveal");tile.style.setProperty("--i",col);}
   board.append(tile);
  }
 }
}
function renderKeyboard(){
 const g=game(),marks=g?keyboardMarks(g):{};
 const layout=state.settings.keyboard==="azerty"?["AZERTYUIOP","QSDFGHJKLM","WXCVBN"]:["QWERTYUIOP","ASDFGHJKL","ZXCVBNM"];
 $("keyboard").innerHTML="";
 layout.forEach((letters,row)=>{
  const line=document.createElement("div");line.className="key-row";
  const keys=[...letters];if(row===2){keys.unshift("Enter");keys.push(".","Backspace");}
  keys.forEach(key=>{
   const button=document.createElement("button");button.type="button";button.className="key"+(key.length>1?" wide":"")+(key==="Backspace"?" backspace":"")+(key==="."?" placeholder-key":"");
   button.dataset.key=key;button.textContent=key==="Enter"?(state.settings.ui==="fr"?"VALIDER":"ENTER"):key==="Backspace"?"⌫":key;
   button.setAttribute("aria-label",key==="Enter"?(state.settings.ui==="fr"?"Valider le mot":"Submit guess"):key==="Backspace"?(state.settings.ui==="fr"?"Effacer":"Delete letter"):key==="."?t("placeholderKey"):key);
   if(marks[key])button.classList.add(marks[key]);
   button.disabled=!ready||!g||g.status!=="playing"||(mode==="quickfire"&&!quick.active);
   line.append(button);
  });$("keyboard").append(line);
 });
}
function render(){
 applySettings();
 document.querySelectorAll("[data-mode]").forEach(button=>{const active=button.dataset.mode===mode;button.classList.toggle("active",active);button.setAttribute("aria-pressed",String(active));});
 $("game-title").textContent=t(mode+"Title");$("game-description").textContent=t(mode+"Description");
 $("puzzle-date").textContent=mode==="daily"?new Intl.DateTimeFormat(state.settings.ui==="fr"?"fr-CA":"en-CA",{weekday:"long",month:"long",day:"numeric",timeZone:"America/New_York"}).format(new Date(day+"T17:00:00Z")):t(mode==="unlimited"?"practiceEyebrow":"quickEyebrow");
 $("practice-options").hidden=mode!=="unlimited";$("quick-options").hidden=mode!=="quickfire";$("quick-hud").hidden=mode!=="quickfire";
 $("quick-cover").hidden=mode!=="quickfire"||quick.active;$("quick-start").disabled=quick.active;$("quick-lang").disabled=quick.active;
 $("quick-skip").hidden=mode!=="quickfire"||!quick.active;
 const g=game();$("word-language").textContent=g?(g.lang==="fr"?"FRANÇAIS":"ENGLISH"):"FR / EN";$("word-length").textContent=g?g.answer.length+" "+t("letters"):"";
 $("attempt-meta").textContent=g?g.guesses.length+" / 6 "+t("attempts"):"";$("hint-rule").textContent=g?t(mode==="quickfire"?"quickFirstHint":g.answer.length>=7?"firstHint":"shortHint"):"";
 renderBoard();renderKeyboard();renderSidebar();tick();
 if(!daily&&mode==="daily")message("calendarEnd");
}
function pickPractice(){
 const entry=choosePractice(entries,{language:$("practice-lang").value,length:$("practice-length").value,history:state.history,count:state.practiceCount,exclude:daily?[daily.answer]:[]});
 if(!entry){message("exhausted",{},true);return false;}
 state.practice=createGame(entry);
 state.history.push({word:normalize(entry.word),difficulty:entry.difficulty,lang:entry.lang});state.history=state.history.slice(-1000);state.practiceCount++;
 save();setDraft();message("");render();return true;
}
function switchMode(next){
 if(!ready||busy||next===mode)return;
 if(quick.active){dialogs.confirm(t("quickQuit"),t("quickQuitNote"),t("endRound"),()=>{endQuick("ended",false);switchMode(next);});return;}
 mode=next;revealRow=-1;
 if(mode==="unlimited"&&!state.practice)pickPractice();
 setDraft();message("");render();
}
function keyInput(key){
 if(!ready||busy||$("modal").open)return;
 const g=game();if(!g||g.status!=="playing"||(mode==="quickfire"&&!quick.active))return;
 if(mode==="quickfire"&&Date.now()>=quick.deadline){endQuick("time");return;}
 if(key==="Enter"){submit();return;}
 if(key==="Backspace"){if(draft.length>prefixFor(g).length)draft=draft.slice(0,-1);renderBoard();message("");return;}
 const letter=key==="."?".":normalize(key);if(letter.length!==1||draft.length>=g.answer.length)return;
 const prefix=prefixFor(g);
 if(prefix&&draft===prefix&&!prefixSkipped&&letter===prefix){prefixSkipped=true;return;}
 prefixSkipped=true;draft+=letter;message("");renderBoard();
}
function beep(won=false){
 if(!state.settings.sound)return;
 try{const AudioContext=window.AudioContext||window.webkitAudioContext;const ctx=new AudioContext();const oscillator=ctx.createOscillator(),gain=ctx.createGain();oscillator.connect(gain);gain.connect(ctx.destination);oscillator.frequency.value=won?660:430;gain.gain.setValueAtTime(.035,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.12);oscillator.start();oscillator.stop(ctx.currentTime+.13);oscillator.onended=()=>ctx.close();}catch{}
}
async function submit(){
 const g=game(),result=applyGuess(g,draft,accepted[g.lang]);
 if(result.error){message(result.error+"Error",{n:g.answer.length,letter:prefixFor(g)},true);$("board").classList.remove("shake");void $("board").offsetWidth;$("board").classList.add("shake");return;}
 busy=true;persistGame(result.game);revealRow=result.game.guesses.length-1;message("");beep(result.game.status==="won");render();
 const reduced=state.settings.motion||matchMedia("(prefers-reduced-motion: reduce)").matches;
 const delay=mode==="quickfire"?0:reduced?0:g.answer.length*95+300;
 if(delay)await new Promise(resolve=>setTimeout(resolve,delay));
 revealRow=-1;busy=false;setDraft();
 if(mode==="quickfire"){
  if(!quick.active)return;
  if(result.game.status==="won"){quick.score++;recordQuick("found");nextQuick();}
  else if(result.game.status==="lost"){quick.lives--;recordQuick("missed");if(!quick.lives)endQuick("lives");else nextQuick();}
  else render();
 }else{render();if(result.game.status!=="playing")dialogs.result(result.game,mode);}
}
function nextQuick(){
 const pool=quickfirePool(entries);
 const chosen=choosePractice(pool,{language:quick.language,history:quick.history,count:0,exclude:daily?[daily.answer]:[]});
 if(!chosen){endQuick("pool");return;}
 quick.game=createGame(chosen,{hintMode:"first"});quick.history.push({word:normalize(chosen.word),difficulty:chosen.difficulty});setDraft();message("");render();
}
function startQuick(){
 if(!ready||quick.active)return;
 quick=createQuickRound($("quick-lang").value);
 nextQuick();
}
function recordQuick(outcome){if(quick.game)quick.words.push({entry:entryFor(quick.game),outcome,guesses:quick.game.guesses.length});}
function skipQuick(){if(!quick.active||busy)return;quick.lives--;recordQuick("skip");if(!quick.lives)endQuick("lives");else nextQuick();}
function endQuick(reason="time",show=true){
 if(!quick.active)return;quick.active=false;quick.reason=reason;busy=false;
 if(quick.game&&quick.game.status==="playing"&&!quick.words.some(w=>w.entry===entryFor(quick.game)))recordQuick("missed");
 const key=quick.language+":"+quick.duration;state.quickBest[key]=Math.max(state.quickBest[key]||0,quick.score);quick.best=state.quickBest[key];save();render();if(show)dialogs.quickResult(quick);
}
function formatTime(seconds,full=false){seconds=Math.max(0,Math.ceil(seconds));const h=Math.floor(seconds/3600),m=Math.floor(seconds%3600/60),s=seconds%60;return (full?String(h).padStart(2,"0")+":":"")+String(full?m:Math.floor(seconds/60)).padStart(2,"0")+":"+String(s).padStart(2,"0");}
function tick(){
 const now=Date.now();$("reset-countdown").textContent=formatTime((resetAt-now)/1000,true);
 if(ready&&easternDay(new Date(now))!==day){day=easternDay(new Date(now));resetAt=nextReset(new Date(now));syncDaily();save();if(mode==="daily"){setDraft();$("modal").close();renderBoard();renderKeyboard();}toast(t("newDay"));render();}
 if(mode==="quickfire"){
  const remaining=quickSecondsLeft(quick,now);
  $("quick-time").textContent=formatTime(remaining);$("quick-time").classList.toggle("urgent",quick.active&&remaining<=15);$("quick-lives").textContent=Array.from({length:3},(_,i)=>i<quick.lives?"♥":"♡").join(" ");$("quick-lives").setAttribute("aria-label",quick.lives+" "+t("lives"));$("quick-score").textContent=quick.score+" "+t("words");
  if(quick.active&&remaining<=0)endQuick("time");
 }
}

const dialogs=createDialogs({
 t,getState:()=>state,getEntries:()=>entries,getGame:game,entryFor,toast,
 settingsChanged:()=>{save();render();},
 nextPractice:()=>{mode="unlimited";pickPractice();},
 startQuick:()=>{mode="quickfire";startQuick();},
 backup:()=>{
  const blob=new Blob([JSON.stringify({app:"MotMix",exportedAt:new Date().toISOString(),state},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="motmix-backup-"+day+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 },
 restore:async file=>{
  try{
   if(file.size>3000000)throw new Error("Too large");
   const input=JSON.parse(await file.text());if(input.app!=="MotMix"||input.state?.version!==1)throw new Error("Wrong file");
   const raw=input.state,clean=defaults();
   for(const[key,allowed]of Object.entries({ui:["en","fr"],theme:["classic","green","accessible"],keyboard:["qwerty","azerty"]}))if(allowed.includes(raw.settings?.[key]))clean.settings[key]=raw.settings[key];
   clean.settings.sound=raw.settings?.sound===true;clean.settings.motion=raw.settings?.motion===true;
   const validGame=g=>g&&lookup.has(g.lang+":"+g.answer)&&Array.isArray(g.guesses)&&g.guesses.length<=6&&g.guesses.every(w=>typeof w==="string"&&/^[A-Z]+$/.test(w)&&w.length===g.answer.length)&&["playing","won","lost"].includes(g.status);
   for(const[d,g]of Object.entries(raw.daily||{}))if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&validGame(g))clean.daily[d]=g;
   if(validGame(raw.practice))clean.practice=raw.practice;
   if(Array.isArray(raw.history))clean.history=raw.history.filter(h=>h&&typeof h.word==="string"&&/^[A-Z]{5,12}$/.test(h.word)).slice(-1000).map(h=>({word:h.word,difficulty:h.difficulty==="discovery"?"discovery":"familiar",lang:h.lang==="fr"?"fr":"en"}));
   clean.practiceCount=Math.max(clean.history.length,Number.isSafeInteger(raw.practiceCount)&&raw.practiceCount>=0?raw.practiceCount:0);
   for(const[k,v]of Object.entries(raw.quickBest||{}))if(/^(mixed|en|fr):(60|120|180|300)$/.test(k)&&Number.isSafeInteger(v)&&v>=0)clean.quickBest[k]=v;
   state=clean;syncDaily();save();setDraft();render();toast(t("restored"));return true;
  }catch{toast(t("badBackup"));return false;}
 }
});
$("keyboard").addEventListener("click",event=>{const button=event.target.closest("[data-key]");if(button)keyInput(button.dataset.key);});
document.addEventListener("keydown",event=>{
 if(event.ctrlKey||event.metaKey||event.altKey||$("modal").open||["INPUT","SELECT","TEXTAREA"].includes(event.target.tagName))return;
 if(event.key==="Enter"&&event.target.tagName==="BUTTON"&&!event.target.matches(".key"))return;
 if(event.key==="Enter"||event.key==="Backspace"||event.key==="."||(/^[a-zA-ZÀ-ÖØ-öø-ÿ]$/.test(event.key))){event.preventDefault();keyInput(event.key);}
});
document.addEventListener("paste",event=>{
 if($("modal").open||busy||!ready)return;
 const g=game();if(!g||g.status!=="playing"||(mode==="quickfire"&&!quick.active))return;
 const word=normalizeDraft(event.clipboardData.getData("text"));if(!word)return;
 event.preventDefault();
 if(mode==="quickfire"&&Date.now()>=quick.deadline){endQuick("time");return;}
 const pasted=draftFromPaste(g,word);
 if(pasted.error){message(pasted.error+"Error",{n:g.answer.length,letter:prefixFor(g)},true);return;}
 draft=pasted.draft;prefixSkipped=true;message("");renderBoard();
});
document.querySelectorAll("[data-mode]").forEach(button=>button.addEventListener("click",()=>switchMode(button.dataset.mode)));
$("ui-language").addEventListener("click",()=>{state.settings.ui=state.settings.ui==="en"?"fr":"en";save();render();});
$("stats-button").addEventListener("click",()=>ready&&dialogs.statistics());
$("all-stats").addEventListener("click",()=>ready&&dialogs.statistics());
$("settings-button").addEventListener("click",()=>ready&&dialogs.settings());
$("help-button").addEventListener("click",()=>dialogs.help());
$("word-info").addEventListener("click",()=>ready&&dialogs.about());
$("new-practice").addEventListener("click",()=>{
 if(!ready||busy)return;
 if(state.practice?.status==="playing"&&state.practice.guesses.length)dialogs.confirm(t("confirmNew"),t("confirmNewNote"),t("startNew"),pickPractice);else pickPractice();
});
$("quick-start").addEventListener("click",startQuick);
$("quick-skip").addEventListener("click",skipQuick);
$("close-modal").addEventListener("click",()=>dialogs.close());
$("modal").addEventListener("click",event=>{if(event.target===$("modal")){const r=$("modal").getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialogs.close();}});
window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();installEvent=event;$("install-button").hidden=false;});
$("install-button").addEventListener("click",async()=>{if(installEvent){await installEvent.prompt();installEvent=null;$("install-button").hidden=true;}});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&ready)tick();});
window.addEventListener("pagehide",()=>save());
applySettings();message("loading");renderBoard();renderKeyboard();
async function boot(){
 try{
  const names=["fr.json","en.json","fr-pool.json","en-pool.json","fr-guesses.json","en-guesses.json","daily-calendar.json","fr-inflected.json","en-inflected.json"];
  const data=window.MOTMIX_DATA||await Promise.all(names.map(async name=>{const response=await fetch(new URL("../data/"+name,import.meta.url));if(!response.ok)throw new Error("Word asset unavailable");return response.json();}));
  entries=playablePool([...data[2],...data[3]],[...data[0],...data[1]]);
  lookup=new Map(entries.map(e=>[e.lang+":"+normalize(e.word),e]));
  accepted=createGuessDictionaries({fr:data[4].concat(data[7]),en:data[5].concat(data[8])},entries);
  calendar=data[6];
  if(state.practice&&!entryFor(state.practice))state.practice=null;
  syncDaily();ready=true;setDraft();save();message("");render();timerId=setInterval(tick,250);
  if(!window.MOTMIX_DATA&&"serviceWorker" in navigator){navigator.serviceWorker.register(new URL("../sw.js",import.meta.url),{scope:new URL("../",import.meta.url).pathname}).catch(error=>console.warn("Offline setup unavailable",error.message));}
 }catch(error){message("loadError",{},true);console.error("MotMix load:",error);}
}
boot();
