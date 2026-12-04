import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').replace(/œ/g,'oe').replace(/æ/g,'ae').toUpperCase();
const rows=fs.readFileSync(root+'/work/fr-lexique415/Lexique 415/Lexique4.15.txt','utf8').trim().split(/\r?\n/).slice(1).map(s=>s.split('\t'));
const rich=JSON.parse(fs.readFileSync(root+'/web/data/fr.json','utf8'));
const plurals=new Set(['obsèques','funérailles','fiançailles','honoraires','ciseaux','alentours','arrhes','vivres','condoléances','pourparlers','ténèbres','victuailles']);
const participles=new Set(rows.filter(r=>['VER','AUX'].includes(r[4])&&/par:/.test(r[8])).map(r=>r[0]));
const lower=/^\p{Ll}+$/u;
const blacklist=new Set('nègre bâtard bordel pisser jouir sucer violer fesse gueule flirter interview badge football sandwich shérif vodka clown studio sympa bitch fuck fucking bitchy business bowling jogging shopping parking meeting briefing casting marketing leasing lobby lobbyiste stress stressant whisky whiskey rugby story stories show shooting showroom thriller toaster weekend dealer gangster striptease drugstore western pretty crazy sorry thank you youpi wow okay ouais bitcher connard connasse salopard putain salope enculer branler branleur foutre foutu merde merdeux putasserie foutaise baiser sodomie pornographie porno vulve pénis clitoris orgasme fellation masturbation cunnilingus sperme éjaculer éjaculation coït croitre connaisse connaitre roumanie bulgarie serbie paris louis marie martin henri robert michel antoine david james peter johnny christ jésus monsieur madame mademoiselle'.split(' '));
const all=new Map();
for(const r of rows){
 const [word,,,lemma,pos,,gender,number,inf]=r; const key=norm(word);
 if(!['NOM','ADJ','VER','AUX'].includes(pos)||r[13]!=='1'||word!==lemma||!lower.test(word)||!/^[A-Z]{5,12}$/.test(key)||/é$/iu.test(word)) continue;
 if(number==='p'&&!plurals.has(word))continue;
 if(['VER','AUX'].includes(pos)&&!inf.split(',').includes('inf'))continue;
 if(participles.has(word)&&!rich.some(x=>x.word===word))continue;
 const entry={word,lang:'fr',pos:pos==='NOM'?'noun':pos==='ADJ'?'adjective':'verb',region:'common',frequency:Number(r[11]),prevalence:Number(r[32]),source:'https://www.lexique.org/',...(plurals.has(word)?{inherentPlural:true}:{})};
 if(!all.has(key)||all.get(key).frequency<entry.frequency)all.set(key,entry);
}
for(const e of rich)if(!all.has(norm(e.word)))all.set(norm(e.word),{...e,frequency:0,prevalence:0});
const xml=fs.readFileSync(root+'/work/fr-freedict/fra-eng.tei','utf8');
const decode=s=>s.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/\s+/g,' ').trim();
const dict=new Map();
for(const m of xml.matchAll(/<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/g)){
 const orths=[...m[1].matchAll(/<orth(?:\s[^>]*)?>([\s\S]*?)<\/orth>/g)].map(x=>decode(x[1]));
 const quotes=[...m[1].matchAll(/<quote(?:\s[^>]*)?>([\s\S]*?)<\/quote>/g)].map(x=>decode(x[1])).filter(Boolean);
 for(const word of orths){ if(!lower.test(word))continue; const key=norm(word); if(!dict.has(key))dict.set(key,[]);for(const q of quotes)if(!dict.get(key).includes(q))dict.get(key).push(q);}
}
const counts={};
for(const freq of [3,5,8,10,12,15,20]){
 counts[freq]=[...all.values()].filter(x=>x.frequency>=freq&&x.prevalence>=85&&dict.has(norm(x.word))&&!blacklist.has(x.word)).length;
}
console.log('intersection counts',counts);
const richMap=new Map(rich.map(x=>[norm(x.word),x]));
const pool=new Map();
for(const x of [...all.values()].sort((a,b)=>b.frequency-a.frequency)){
 if(x.frequency<10||x.prevalence<85||blacklist.has(x.word)||!dict.has(norm(x.word)))continue;
 const translations=dict.get(norm(x.word)).slice(0,5);
 if(translations.some(x=>/archaic|obsolete|vulgar|racial slur|derogatory/i.test(x)))continue;
 const gloss=translations.join('; ');
 pool.set(norm(x.word),{...x,difficulty:x.frequency>=20?'familiar':'discovery',definition:gloss,definitionLang:'en',translation:gloss,source:'https://github.com/freedict/fd-dictionaries/tree/master/fra-eng',frequencySource:'https://www.lexique.org/',license:'GPL-3.0-only'});
}
for(const x of rich){
 const freq=all.get(norm(x.word))?.frequency??0;
 const difficulty=x.region==='common'?'familiar':'discovery';
 pool.set(norm(x.word),{...x,definitionLang:'fr',frequency:freq,difficulty});
}
const output=[...pool.values()].sort((a,b)=>norm(a.word).localeCompare(norm(b.word)));
const guesses=[...all.keys()].sort();
const lic=path.join(root,'web/data/licenses');fs.mkdirSync(lic,{recursive:true});
fs.writeFileSync(root+'/web/data/fr-guesses.json',JSON.stringify(guesses)+'\n');
fs.writeFileSync(root+'/web/data/fr-pool.json',JSON.stringify(output,null,2)+'\n');
fs.copyFileSync(root+'/work/fr-lexique415/Lexique 415/CC.BY.SA.txt',lic+'/fr-lexique-CC-BY-SA-4.0.txt');
fs.copyFileSync(root+'/work/fr-freedict/COPYING',lic+'/fr-freedict-GPL-2.0.txt');
fs.copyFileSync(root+'/work/fr-freedict/AUTHORS',lic+'/fr-freedict-AUTHORS.txt');
fs.copyFileSync(root+'/work/fr-freedict/fra-eng.tei',lic+'/fr-freedict-source.tei');
fs.writeFileSync(root+'/work/fr-pool-audit.txt',output.map(x=>[x.word,x.pos,x.frequency,x.difficulty,x.definition].join(' | ')).join('\n'));
console.log(JSON.stringify({curated:rich.length,guesses:guesses.length,pool:output.length,offlineFrenchDefinitions:output.filter(x=>x.definitionLang==='fr').length,offlineEnglishGlosses:output.filter(x=>x.definitionLang==='en').length,byDifficulty:Object.fromEntries(['familiar','discovery'].map(r=>[r,output.filter(x=>x.difficulty===r).length])),byLength:Object.fromEntries(Array.from({length:8},(_,i)=>[i+5,output.filter(x=>norm(x.word).length===i+5).length]))}));




