import fs from 'node:fs';
import readline from 'node:readline';
import path from 'node:path';
import {normalize} from '../web/js/engine.mjs';

// Guess vocabulary only: never edits answer pools or the released Daily calendar.
// French output is MPL-2.0 data, kept separate from Lexique-derived CC BY-SA data.
const [frenchSource,englishSource] = process.argv.slice(2);
if(!frenchSource || !englishSource) throw new Error('Usage: node scripts/build-guess-dictionaries.mjs <Grammalecte lexicon.txt> <SCOWL word-list.txt>');
const root = new URL('../web/data/',import.meta.url);
const add = (set,word) => {
  // Preserve the single-word board format. Do not invent words by deleting punctuation.
  if(!/^[a-zà-öø-ÿœæ]+$/u.test(word)) return;
  const folded=word.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/æ/g,'ae');
  if(!/^[a-z]+$/.test(folded)) return;
  const key=normalize(word);
  if(key.length>=5 && key.length<=12) set.add(key);
};
for(const [lang,file] of [['fr',frenchSource],['en',englishSource]]) {
  const words=new Set();
  const lines=readline.createInterface({input:fs.createReadStream(path.resolve(file),{encoding:'utf8'}),crlfDelay:Infinity});
  for await(const line of lines) {
    if(lang==='fr') {
      const fields=line.split('\t');
      if(fields.length>=5 && /^\d+$/.test(fields[0])) add(words,fields[2]);
    } else add(words,line.replace(/^\uFEFF/,'').trim());
  }
  const sorted=[...words].sort();
  if(sorted.length<100000) throw new Error(`${lang} export is unexpectedly small: ${sorted.length}`);
  fs.writeFileSync(new URL(`${lang}-inflected.json`,root),JSON.stringify(sorted)+'\n');
  console.log(`${lang}: ${sorted.length.toLocaleString('en')} accepted spellings`);
}
