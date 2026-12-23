// Run with the normal browser and again with BackForwardCache disabled.
import {browser} from './resource_browser.mjs';
import {setTimeout as delay} from 'node:timers/promises';
import assert from 'node:assert/strict';
const b=await browser('public'),tab=await b.tab();
const run=s=>tab.run(`(()=>{const q=s=>document.querySelector(s),box=s=>q(s).getBoundingClientRect();${s}})()`);
const check=async expression=>assert.ok(await run('return '+expression),expression);
async function ready(selector){
 for(let i=0;i<160;i++){
  await delay(55);
  try{
   if(await run(`return document.readyState==='complete'&&!!q('${selector}')`)){
    await tab.settle();await delay(140);return;
   }
  }catch{}
 }
 throw Error('Navigation to '+selector+' failed');
}
async function press(selector){
 const [x,y,hit]=await run(`const r=box('${selector}'),x=r.x+r.width/2,y=r.y+r.height/2;
  return [x,y,q('${selector}').contains(document.elementFromPoint(x,y))]`);
 assert.ok(hit,JSON.stringify({selector,x,y}));
 for(const type of ['mouseMoved','mousePressed','mouseReleased'])
  await tab.send('Input.dispatchMouseEvent',{type,button:type==='mouseMoved'?'none':'left',x,y,clickCount:1});
}
try{
 await tab.send('Page.addScriptToEvaluateOnNewDocument',{source:"addEventListener('pageshow',e=>window.cached=e.persisted)"});
 for(const [name,path,width,theme,text,row,target] of [
  ['acts','/viri/en/',390,'dark','Acts 2','.result[href*="#acts-2-scripture-set"]','.sets'],
  ['picker','/viri/en/',375,'light','I want to start a Bible study','.result[href$="#b1-picker"]','.meeting'],
  ['novo','/viri/svetopisemski-sklopi',390,'light','Jn 3,16','.highlights[data-id=foundations-of-faith] a[href*="3%2C1"]','.meeting'],
  ['all','/viri/en/',1440,'dark','I want to hear God’s voice','.result[href$="#self-worth"]','.sets']
 ]){
  await tab.visit(path,width,theme);
  if(name==='novo')await run("const d=q('#seven-signs-of-john');d.closest('.category').open=d.open=true");
  await run("q('#query').focus()");
  await tab.send('Input.insertText',{text});
  await tab.settle();
  if(name==='all')await press('.show-all');
  await tab.settle();
  if(name==='novo')await check(`q('${row}').textContent.includes('Novo rojstvo')`);
  if(name==='acts'||name==='novo')await run(`scrollBy(0,box('${row}').top-300)`);
  await tab.settle();
  const top=()=>run(`return box('${row}').top`);
  const pos=await top();
  await press(row);await ready(target);
  if(name==='picker'){await ready('#picker[open]');await press('#picker .dialog-head button')}
  for(let turn=0;turn<2;turn++){
   if(turn){await tab.run('history.forward()');await ready(target)}
   await tab.run('history.back()');await ready(row);
   const state=await run("return [window.cached,q('#query').value,q('#clear').offsetWidth,q('#clear').offsetHeight,document.documentElement.lang,document.documentElement.dataset.theme]");
   console.log(name,turn,state,pos,await top());
   assert.equal(state[1],text);
   assert.ok(Math.abs((await top())-pos)<2);
   assert.ok(state[2]>=44&&state[3]>=44);
   assert.equal(state[4],name==='novo'?'sl':'en');
   assert.equal(state[5],theme);
   if(name==='all')await check("q('.show-all').ariaExpanded==='true'");
  }
  await press('#clear');await tab.settle();
  await check("!q('#query').value&&q('#clear').hidden");
  if(name==='novo')await check("q('#seven-signs-of-john').open&&q('#seven-signs-of-john').closest('.category').open");
 }
}finally{await b.close()}
