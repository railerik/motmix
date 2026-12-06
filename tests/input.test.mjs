import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as engine from '../web/js/engine.mjs';
import * as selection from '../web/js/selection.mjs';
import * as quickfire from '../web/js/quickfire.mjs';
import {copy} from '../web/js/i18n.mjs';
// Minimal DOM adapter: exercise the app's real rendering and event handlers offline.
class Element {
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.attributes={};this.events={};this.classes=new Set();this.style={setProperty(){}};this.value='';this.open=false;this.classList={add:(...names)=>names.forEach(n=>this.classes.add(n)),remove:n=>this.classes.delete(n),toggle:(n,on)=>on?this.classes.add(n):this.classes.delete(n)};}
 set className(value){this.classes=new Set(value.split(' ').filter(Boolean));}get className(){return [...this.classes].join(' ');}
 set innerHTML(value){this.children=[];this.html=value;}get innerHTML(){return this.html||'';}
 set textContent(value){this.text=String(value);}get textContent(){return this.text??this.children.map(c=>c.textContent).join('');}
 append(child){this.children.push(child);}setAttribute(key,value){this.attributes[key]=String(value);}
 addEventListener(name,fn){this.events[name]=fn;}closest(){return this;}matches(selector){return selector==='.key'&&this.classes.has('key');}
 querySelector(){return null;}close(){this.open=false;}showModal(){this.open=true;}
}
function app({mode='quickfire',answer='BANANA',keyboard='qwerty',ui='en'}={}){
 const nodes=new Map(),events={};
 const document={getElementById:id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id);},createElement:tag=>new Element(tag),querySelectorAll:()=>[],documentElement:{},body:new Element('body'),addEventListener:(name,fn)=>events[name]=fn};
 let controls;
 const context={...engine,...selection,...quickfire,copy,document,console,structuredClone,Date,Intl,URL,
  localStorage:{getItem:()=>null,setItem(){}},window:{addEventListener(){}},navigator:{},
  createDialogs:()=>({result(){},statistics(){},settings(){},help(){},about(){},quickResult(){}}),
  matchMedia:()=>({matches:true}),setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,
  capture:value=>controls=value};
 const source=fs.readFileSync(new URL('../web/js/app.mjs',import.meta.url),'utf8').replace(/^import .*;\r?\n/gm,'').split('async function boot(){')[0];
 vm.runInNewContext(source+`\ncapture({setup(options){mode=options.mode;state.settings.keyboard=options.keyboard;state.settings.ui=options.ui;const entry={word:options.answer,lang:'en'};if(mode==='quickfire')quick={...createQuickRound('en'),game:createGame(entry,{hintMode:'first'})};else if(mode==='daily')daily=createGame(entry);else state.practice=createGame(entry);accepted.en=new Set([options.answer,'BANDIT','BANGED']);ready=true;setDraft();render();},inspect(){return {draft,game:game(),lives:quick.lives,score:quick.score};}});`,context);
 controls.setup({mode,answer,keyboard,ui});
 const keys=()=>nodes.get('keyboard').children.flatMap(row=>row.children);
 const click=key=>{const button=keys().find(b=>b.dataset.key===key);assert.ok(button,'Missing key '+key);nodes.get('keyboard').events.click({target:button});};
 const press=key=>events.keydown({key,target:document.body,preventDefault(){}});
 const paste=text=>events.paste({clipboardData:{getData:()=>text},preventDefault(){}});
 const row=()=>nodes.get('board').children.slice(0,answer.length).map(tile=>tile.textContent);
 return {nodes,keys,click,press,paste,row,inspect:controls.inspect};
}
test('both keyboard layouts render a translated dot button and Quickfire leaves the ending blank',()=>{
 for(const [keyboard,ui,label] of [['qwerty','en',copy.en.placeholderKey],['azerty','fr',copy.fr.placeholderKey]]){
  const a=app({keyboard,ui});
  assert.deepEqual(a.row(),['B','','','','','']);
  assert.equal(a.keys().find(b=>b.dataset.key==='.').attributes['aria-label'],label);
  assert.equal(a.keys().find(b=>b.dataset.key==='A').classes.has('correct'),false);
  a.click('.');assert.equal(a.inspect().draft,'B.');
  assert.ok(a.nodes.get('board').children[1].classes.has('placeholder'));
 }
});
test('physical and on-screen dots occupy tiles, reject submission and can be erased before a valid guess',()=>{
 const a=app();a.press('.');a.click('.');a.press('N');a.press('A');a.click('.');
 assert.deepEqual(a.row(),['B','.','.','N','A','.']);
 a.press('Enter');assert.equal(a.inspect().game.guesses.length,0);assert.equal(a.inspect().lives,3);assert.equal(a.inspect().score,0);
 assert.equal(a.nodes.get('game-message').textContent,copy.en.placeholderError);
 for(let i=0;i<7;i++)a.click('Backspace');
 assert.equal(a.inspect().draft,'B');
 for(const letter of 'ANDIT')a.press(letter);
 a.click('Enter');assert.deepEqual([...a.inspect().game.guesses],['BANDIT']);
 assert.equal(a.inspect().draft,'B');
});
test('paste events retain dots and ordinary Daily and Unlimited drafts do not receive a hint at five letters',()=>{
 for(const mode of ['daily','unlimited']){
  const a=app({mode,answer:'APPLE'});assert.deepEqual(a.row(),['','','','','']);
  a.press('.');a.press('P');assert.equal(a.inspect().draft,'.P');
  a.paste('..ple');assert.deepEqual(a.row(),['.','.','P','L','E']);
  a.click('Enter');assert.equal(a.inspect().game.guesses.length,0);
 }
 const quick=app();quick.paste('b....t');assert.deepEqual(quick.row(),['B','.','.','.','.','T']);
 quick.paste('bandit');quick.click('Enter');assert.deepEqual([...quick.inspect().game.guesses],['BANDIT']);
});
