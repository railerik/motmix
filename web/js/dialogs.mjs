import {easternDay,calculateStats,achievementList,roundPatterns,shareText} from "./engine.mjs";
const escape=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeLink=value=>{try{const u=new URL(value);return u.protocol==="https:"?escape(u.href):"";}catch{return "";}};
export function resultDetails(game,mode,records={},theme="classic"){
 if(!game||game.status==="playing")return null;
 const won=game.status==="won",daily=mode==="daily",n=game.guesses.length;
 const details={titleKey:won?"won":"lost",messageKey:won?"wonLine":"lostLine",flavorKey:null,badges:[]};
 if(!daily)return details;
 details.titleKey=won?"dailyWin"+n:"dailyLoss";
 details.messageKey=won?"dailyWin"+n+"Line":"dailyLossLine";
 if(!won)return details;
 const patterns=roundPatterns(game);
 details.flavorKey=patterns.mirror?"dailyMirror":patterns.shuffle?"dailyShuffle":patterns.comeback?"dailyComeback":patterns.perfect?(theme==="classic"?"dailyPerfectRed":theme==="green"?"dailyPerfectGreen":"dailyPerfectNeutral"):null;
 if(/^\d{4}-\d{2}-\d{2}$/.test(game.day||""))details.badges=achievementList({...records,[game.day]:game},game.day).filter(b=>b.unlockedOn===game.day);
 return details;
}
export function createDialogs(ctx){
 const modal=document.getElementById("modal"),content=document.getElementById("modal-content");
 const t=ctx.t;
 const close=()=>modal.close();
 const show=(html,kicker="MOTMIX")=>{document.getElementById("modal-kicker").textContent=kicker;content.innerHTML=html;if(!modal.open)modal.showModal();content.scrollTop=0;};
 const on=(id,fn)=>content.querySelector("#"+id)?.addEventListener("click",fn);
 const button=(id,label,kind="primary")=>'<button id="'+id+'" class="button '+kind+'">'+escape(label)+'</button>';
 const badgeTitle=b=>t(b.id==="perfect"?(ctx.getState().settings.theme==="classic"?"perfectRedBadge":ctx.getState().settings.theme==="green"?"perfectGreenBadge":"perfectBadge"):b.id+"Badge");
 const title=(heading,intro)=>'<h2 class="modal-title">'+escape(heading)+'</h2>'+(intro?'<p class="modal-intro">'+escape(intro)+'</p>':"");
 function definition(entry){
  if(!entry)return "";
  const lang=entry.definitionLang||entry.lang;
  const source=safeLink(entry.source);
  const note=lang!==entry.lang?'<p class="translation">'+escape(t(lang==="en"?"meaningEnglish":"meaningFrench"))+'</p>':"";
  return '<div class="definition-card"><div class="definition-word">'+escape(entry.word)+'</div><span class="word-origin">'+escape((entry.lang==="fr"?"FRANÇAIS":"ENGLISH")+" · "+t(entry.inherentPlural?"inherent":entry.pos)+" · "+t(entry.region||"common"))+'</span>'+note+
    '<p>'+escape(entry.definition||t("definitionFallback"))+'</p>'+
    (entry.example?'<p class="example">'+escape(entry.example)+'</p>':"")+
    (entry.translation&&entry.translation!==entry.definition?'<p class="translation">'+escape((entry.lang==="fr"?"EN":"FR")+" · "+entry.translation)+'</p>':"")+
    (source?'<a href="'+source+'" target="_blank" rel="noopener noreferrer">'+escape(t("dictionarySource"))+'</a>':"")+'</div>';
 }
 function result(game,mode){
  const state=ctx.getState(),details=resultDetails(game,mode,state.daily,state.settings.theme);
  if(!details)return;
  const entry=ctx.entryFor(game),won=game.status==="won",daily=mode==="daily";
  const text=shareText(game,{theme:state.settings.theme,mode:t(mode),date:game.day||""});
  const grid=text.split("\n").slice(2).join("\n");
  const badges=details.badges.length?'<section class="result-achievements" aria-labelledby="result-earned-title"><h3 id="result-earned-title">'+escape(t("earnedThisDaily",{n:details.badges.length}))+'</h3><div class="result-badge-list">'+details.badges.map(b=>'<article class="achievement earned result-badge" data-tier="'+b.tier+'" data-achievement="'+b.id+'"><span class="achievement-icon" aria-hidden="true">'+escape(b.icon)+'</span><div><h4>'+escape(badgeTitle(b))+' <span class="achievement-tier">'+escape(t(b.tier))+'</span></h4><p>'+escape(t(b.id+"Detail"))+'</p></div></article>').join("")+'</div></section>':"";
  const actions='<div class="modal-buttons result-actions">'+button("result-next",t(daily?"playUnlimited":"nextWord"))+(daily?button("result-stats",t("viewStats"),"secondary")+button("result-achievements",t("achievements"),"secondary"):"")+'</div>';
  show('<div class="result-icon" aria-hidden="true">'+(won?"✦":"◇")+'</div>'+title(t(details.titleKey),t(details.messageKey,{n:game.guesses.length}))+
    (details.flavorKey?'<p class="result-flavor">'+escape(t(details.flavorKey))+'</p>':"")+
    '<div class="result-grid" aria-label="'+escape(game.guesses.length+" "+t("attempts"))+'">'+escape(grid)+'</div>'+actions+badges+definition(entry),t(daily?"dailyComplete":"definition"));
  on("result-next",()=>{close();ctx.nextPractice();});
  on("result-stats",()=>{statistics();content.querySelector('#stats-tab').focus();});
  on("result-achievements",()=>{achievements();content.querySelector('#achievements-tab').focus();});
 }
 function progressNav(active){
  return '<nav class="progress-tabs" aria-label="'+escape(t("progressNav"))+'">'+['stats','achievements'].map(view=>'<button id="'+view+'-tab" class="progress-tab" aria-pressed="'+(view===active)+'">'+escape(t(view==='stats'?'statsTab':'achievements'))+'</button>').join('')+'</nav>';
 }
 function bindProgressNav(){
  on('stats-tab',()=>{statistics();content.querySelector('#stats-tab').focus();});
  on('achievements-tab',()=>{achievements();content.querySelector('#achievements-tab').focus();});
 }
 function statistics(){
  const stats=calculateStats(ctx.getState().daily,easternDay()),max=Math.max(...stats.distribution,1);
  const blocks=[[stats.played,t("played")],[stats.rate+"%",t("winRate")],[stats.average===null?"—":stats.average.toFixed(2),t("averageWins")],[stats.current,t("currentStreak")],[stats.best,t("bestStreak")],[stats.fr+" / "+stats.en,"FR / EN · "+t("wonStat")]];
  show(progressNav('stats')+title(t("statistics"),t("statsIntro"))+
   '<div class="stats-grid">'+blocks.map(([value,label])=>'<div class="stat-box"><strong>'+escape(value)+'</strong><span>'+escape(label)+'</span></div>').join("")+'</div>'+
   '<div class="modal-section"><h3>'+escape(t("distribution"))+'</h3><div class="distribution">'+stats.distribution.map((n,i)=>'<div class="dist-row"><span class="dist-label">'+(i+1)+'</span><span class="dist-bar '+(n?"has-wins":"")+'" style="width:'+Math.max(9,n/max*90)+'%" aria-label="'+(i+1)+': '+n+'">'+n+'</span></div>').join("")+'</div></div>'+
   '<p class="modal-note">'+escape(t("statsFootnote"))+'</p>');
  bindProgressNav();
 }
 function achievements(){
  const badges=achievementList(ctx.getState().daily,easternDay()),earned=badges.filter(b=>b.unlocked).length;
  const dateFormat=new Intl.DateTimeFormat(ctx.getState().settings.ui==='fr'?'fr-CA':'en-CA',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'});
  show(progressNav('achievements')+title(t('achievements'),t('achievementsIntro'))+
   '<div class="achievement-summary"><strong>'+escape(t('unlockedCount',{n:earned,total:badges.length}))+'</strong><progress value="'+earned+'" max="'+badges.length+'" aria-label="'+escape(t('achievements'))+'"></progress></div>'+
   '<div class="achievement-grid">'+badges.map(b=>'<article class="achievement '+(b.unlocked?'earned':'locked')+'" data-tier="'+b.tier+'" data-achievement="'+b.id+'">'+
    '<div class="achievement-top"><span class="achievement-icon" aria-hidden="true">'+escape(b.icon)+'</span><span class="achievement-tier">'+escape(t(b.tier))+'</span></div>'+
    '<h3>'+escape(badgeTitle(b))+'</h3><p class="achievement-description">'+escape(t(b.id+'Detail'))+'</p>'+
    (b.unlocked?'<p class="achievement-status"><span aria-hidden="true">✓ </span>'+escape(t('unlockedDate',{date:dateFormat.format(new Date(b.unlockedOn+'T12:00:00Z'))}))+'</p>':'<p class="achievement-status">'+escape(t('locked'))+'</p>'+(b.target>1?'<p class="achievement-progress">'+escape(t('badgeProgress',{n:b.progress,total:b.target}))+'</p>':''))+
    '</article>').join('')+'</div><p class="modal-note">'+escape(t('achievementDateNote'))+'</p>');
  bindProgressNav();
 }
 function settings(){
  const s=ctx.getState().settings;
  show(title(t("settings"),t("settingsIntro"))+
   '<div class="setting-row"><label for="setting-theme">'+escape(t("palette"))+'<small>'+escape(t("themeHelp"))+'</small></label><select id="setting-theme">'+["classic","green","accessible"].map(v=>'<option value="'+v+'" '+(s.theme===v?"selected":"")+'>'+escape(t(v))+'</option>').join("")+'</select></div>'+
   '<div class="setting-row"><label for="setting-keyboard">'+escape(t("keyboard"))+'</label><select id="setting-keyboard"><option value="qwerty" '+(s.keyboard==="qwerty"?"selected":"")+'>QWERTY</option><option value="azerty" '+(s.keyboard==="azerty"?"selected":"")+'>AZERTY</option></select></div>'+
   '<div class="setting-row"><label for="setting-sound">'+escape(t("sound"))+'<small>'+escape(t("soundNote"))+'</small></label><input type="checkbox" id="setting-sound" '+(s.sound?"checked":"")+'></div>'+
   '<div class="setting-row"><label for="setting-motion">'+escape(t("motion"))+'<small>'+escape(t("motionNote"))+'</small></label><input type="checkbox" id="setting-motion" '+(s.motion?"checked":"")+'></div>'+
   '<div class="modal-section"><h3>'+escape(t("backup"))+'</h3><p class="modal-note">'+escape(t("backupNote"))+'</p><div class="modal-buttons">'+button("export-backup",t("backup"),"secondary")+button("restore-backup",t("restore"),"secondary")+'</div></div>');
  content.querySelector("#setting-theme").addEventListener("change",event=>{s.theme=event.target.value;ctx.settingsChanged();});
  content.querySelector("#setting-keyboard").addEventListener("change",event=>{s.keyboard=event.target.value;ctx.settingsChanged();});
  content.querySelector("#setting-sound").addEventListener("change",event=>{s.sound=event.target.checked;ctx.settingsChanged();});
  content.querySelector("#setting-motion").addEventListener("change",event=>{s.motion=event.target.checked;ctx.settingsChanged();});
  on("export-backup",ctx.backup);
  on("restore-backup",()=>{
   show(title(t("restore"),t("backupConflict"))+'<label class="button secondary" for="backup-file">'+escape(t("chooseFile"))+'</label><input type="file" id="backup-file" accept=".json,application/json" style="display:block;margin-top:20px;max-width:100%">');
   content.querySelector("#backup-file").addEventListener("change",async event=>{const file=event.target.files[0];if(file&&await ctx.restore(file))close();});
  });
 }
 function help(){
  show(title(t("help"),t("helpIntro"))+
   '<ol class="help-list">'+["help1","help2","help3","help4"].map(k=>'<li>'+escape(t(k))+'</li>').join("")+'</ol>'+
   ["correct","present","absent"].map((mark,i)=>'<div class="color-key"><span class="tile '+mark+'"><span>'+["M","O","T"][i]+'</span></span>'+escape(t(mark))+'</div>').join("")+
   '<p class="modal-note">'+escape(t("duplicateHelp"))+'</p><p class="modal-note">'+escape(t("helpBottom"))+'</p>');
 }
 function about(){
  const entries=ctx.getEntries(),fr=entries.filter(e=>e.lang==="fr").length,en=entries.length-fr;
  show(title(t("wordsTitle"),t("wordsIntro"))+'<div class="word-counts"><div><strong>'+fr.toLocaleString()+'</strong><span>FR · '+escape(t("poolAnswers"))+'</span></div><div><strong>'+en.toLocaleString()+'</strong><span>EN · '+escape(t("poolAnswers"))+'</span></div></div>'+
   '<p class="modal-intro">'+escape(t("wordPolicy"))+'</p><p class="modal-intro">'+escape(t("repeatPolicy"))+'</p><p class="modal-intro">'+escape(t("difficultyPolicy"))+'</p><p class="modal-note">'+escape(t("offlineNote"))+'</p>'+
   '<div class="modal-section credits"><h3>'+escape(t("creditsTitle"))+'</h3><p>Lexique 4.15 · New, Pallier et al. · CC BY-SA 4.0.<br>FreeDict French–English 0.4.1 · GPL-2.0-or-later.<br>Adapted French answer data · GPL-3.0-only.<br>Princeton WordNet 3.0 · © 2006 Princeton University.<br>Grammalecte 7.7 · Olivier R. &amp; Dicollecte · MPL-2.0.<br>SCOWL 2026.02.25 · Kevin Atkinson &amp; contributors.<br>Regional references · Usito, Université de Sherbrooke.</p><p><a href="./data/licenses/fr-SOURCES.md" target="_blank" rel="noopener">French sources & credits</a> · <a href="./data/licenses/english-sources.md" target="_blank" rel="noopener">English sources & credits</a> · <a href="./data/licenses/guess-dictionaries.md" target="_blank" rel="noopener">Guess dictionaries &amp; licenses</a></p><p><a href="./data/licenses/fr-pool-GPL-3.0.txt" target="_blank" rel="noopener">GPL-3.0</a> · <a href="./data/licenses/fr-lexique-CC-BY-SA-4.0.txt" target="_blank" rel="noopener">CC BY-SA 4.0</a> · <a href="./data/licenses/wordnet-LICENSE.txt" target="_blank" rel="noopener">WordNet license</a></p></div>');
 }
 function confirm(heading,note,label,callback){
  show(title(heading,note)+'<div class="modal-buttons">'+button("confirm-yes",label)+button("confirm-no",t("cancel"),"secondary")+'</div>');
  on("confirm-yes",()=>{close();callback();});on("confirm-no",close);
 }
 function quickResult(round){
  show('<div class="result-icon" aria-hidden="true">ϟ</div>'+title(t(round.reason==="lives"?"quickOut":"quickEnd"),t("quickEndNote"))+
   '<div class="stats-grid"><div class="stat-box"><strong>'+round.score+'</strong><span>'+escape(t("quickWords"))+'</span></div><div class="stat-box"><strong>'+round.best+'</strong><span>'+escape(t("quickBest"))+'</span></div><div class="stat-box"><strong>'+Math.round(round.duration/60)+'</strong><span>min · '+escape(round.language.toUpperCase())+'</span></div></div>'+
   '<div class="modal-buttons">'+button("quick-again",t("playAgain"))+'</div>'+
   '<div class="modal-section"><h3>'+escape(t("wordsThisRound"))+'</h3><div class="quick-word-list">'+round.words.filter(w=>w.entry).map(w=>'<details><summary>'+escape(w.entry.word)+'<span>'+escape(t(w.outcome))+'</span></summary>'+definition(w.entry)+'</details>').join("")+'</div></div>');
  on("quick-again",()=>{close();ctx.startQuick();});
 }
 return {close,result,statistics,settings,help,about,confirm,quickResult};
}
