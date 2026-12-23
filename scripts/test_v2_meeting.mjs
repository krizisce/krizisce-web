import assert from 'node:assert/strict';
import {browser} from './resource_browser.mjs';
import {setTimeout as delay} from 'node:timers/promises';
const b=await browser('public'),tab=await b.tab();
const url='/viri/en/discovery-bible-study?mode=facilitate';
const run=s=>tab.run('(()=>{const q=s=>document.querySelector(s),click=s=>q(s).click();'+s+'})()');
try{
  await tab.visit(url,390,'dark','screen',844,'no-preference');
  await run("click('[data-open=settings]');click('[data-layout=pages]');click('[data-stage=\"2\"]');click('[data-stage=\"3\"]');click('[data-stage=\"1\"]')");
  await delay(450);
  assert.deepEqual(await run("return [...document.querySelectorAll('.stage:not([hidden])')].map(e=>[e.id,e.inert])"),[['b1-stage-1',false]]);
  await tab.send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
  await delay(440);
  assert.equal(await run('return document.body.dataset.stage'),'2');
  await tab.send('Emulation.setTouchEmulationEnabled',{enabled:true});
  for(const [type,x] of [['touchStart',320],['touchMove',210],['touchMove',86],['touchEnd',null]]){
    await tab.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:410}]:[]});
  }
  await delay(450);
  assert.equal(await run('return document.body.dataset.stage'),'3');
  await run("click('#record');let f=q('#people input');f.value='Private entry';f.dispatchEvent(new Event('input'));click('#people button');click('#undo')");
  assert.equal(await run('return q("#people input").value'),'Private entry');
  await run("click('#done');click('[data-stage=\"2\"]');click('#b1-picker');click('#suggested summary');click('#suggested .choose')");
  assert.equal(await run("return q('#confirm').open"),true);
  await run("click('#confirm form:last-child button:last-child')");
  await tab.settle();
  assert.ok(await run("return q('#picker').open&&q('#b1-picker span').textContent==='Choose a passage'"));
  await run("click('#suggested .choose');click('#confirm [value=keep]')");
  await tab.settle();
  assert.ok(await run("return !q('#picker').open&&sessionStorage.getItem('dbs-v2-draft').includes('Private entry')"));
  await run("click('#b1-picker');click('#remove-ref');click('#confirm [value=clear]')");
  await tab.settle();
  assert.ok(await run("return !sessionStorage.getItem('dbs-v2-draft').includes('Private entry')&&q('#undo').hidden"));
  console.log('Rapid transitions, keys, touch, undo, cancel, keep and clear passed');
  await tab.send('Page.addScriptToEvaluateOnNewDocument',{source:`
    for(const key of ['localStorage','sessionStorage'])Object.defineProperty(window,key,{get(){throw Error('Storage disabled')}});
    Object.defineProperty(navigator,'wakeLock',{value:{request:async()=>{throw Error('Unavailable')}}});
    Object.defineProperty(navigator,'clipboard',{value:undefined});
  `});
  await tab.visit(url+'&ref=Luke%2015%3A11%E2%80%9332',768);
  assert.equal(await run("return q('#b1-picker span').textContent"),'Luke 15:11–32');
  await run("click('[data-open=settings]');click('#awake')");
  await tab.settle();
  assert.equal(await run("return q('#awake').checked"),false);
  await run("q('#settings').close();click('#b1-picker');click('#suggested summary');click('#suggested .save')");
  assert.ok(await run("return q('#saved').textContent.includes('unavailable')"));
  await run("click('#suggested .choose');click('header button');click('#copy')");
  assert.ok(await run("return q('#share [role=status]').textContent&&q('#qr svg')!==null"));
  await run("q('#share').close();click('#record');click('#add')");
  assert.ok(await run("return q('#editor output').textContent.includes('unavailable')"));
  console.log('Storage, clipboard and wake failure paths passed');
}finally{await b.close()}
