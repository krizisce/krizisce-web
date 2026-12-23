import {meetingMotion} from './v2_motion_checks.mjs';
import {templates} from './resource_v2_templates.mjs';
import assert from 'node:assert/strict';
import {browser} from './resource_browser.mjs';
import {setTimeout as delay} from 'node:timers/promises';
const b=await browser('public'),tab=await b.tab();
const url='/viri/en/discovery-bible-study?mode=facilitate';
const run=s=>tab.run('(()=>{const q=s=>document.querySelector(s),click=s=>q(s).click();'+s+'})()');
try{
  await meetingMotion(tab,(path,width,theme,motion)=>tab.visit(path,width,theme,'screen',width===1440?900:844,motion),url);
  // Check again after queued animation callbacks, including a completed outgoing slide.
  for(const guide of templates.filter(t=>t.components.includes('stages')))
  for(const [width,to,wait,view,sl] of [[1440,2,450,'scroll'],[999,1,95,'guide'],[390,2,450,'scroll'],[390,3,450,'scroll',true],[1000,1,450,'guide']]){
    const path=guide.paths[sl?1:0]+'?mode=facilitate';
    await tab.visit(path,width,'dark','screen',844,'no-preference');
    await run(`window.trace=[];
      const animate=Element.prototype.animate;
      Element.prototype.animate=function(...args){
        const a=animate.apply(this,args);
        if(this.matches('.stage'))for(const event of ['finish','cancel'])a.addEventListener(event,()=>{
          trace.push([this.id,event,this.hidden,document.body.className]);
        });
        return a;
      };
      click('[data-open=settings]');click('[data-layout=pages]');`);
    await delay(325);
    const from=to===2&&width>1000?3:to===1||to===3?2:1;
    await run('click(\'nav [data-stage="'+from+'"]\')');
    await delay(430);
    await run('click(\'nav [data-stage="'+to+'"]\')');
    await delay(wait);
    await run("click('[data-open=settings]');click('[data-"+(view==='guide'?'mode':'layout')+"="+view+"]')");
    await delay(620);await tab.settle();
    const result=await run(`return [...document.querySelectorAll('#stages>.stage')].map(e=>[e.id,
      e.offsetHeight>0&&!e.hidden&&!e.inert&&!e.matches('.outgoing,.adjacent'),[...e.querySelectorAll('details.question>summary')].filter(s=>s.offsetHeight).length])`);
    console.log(width,view,wait,JSON.stringify(await run('return trace')),JSON.stringify(result));
    assert.deepEqual(result.map(r=>r.slice(0,2)),guide.notes.map((_,i)=>['b1-stage-'+(i+1),true]));
    if(view==='scroll')assert.deepEqual(result.map(r=>r[2]),guide.notes);
    await run('sessionStorage.clear()');
  }
  // The chosen passage and open notes survive navigation, a breakpoint crossing,
  // the response side panel and a return to the continuous guide.
  for(const reduced of [true,false]){
    await tab.visit(url+'&set=life-principles&ref=Matthew%205%3A21%E2%80%9326',1000,'light','screen',900,reduced?'reduce':'no-preference');
    await run("click('#b1-stage-2 summary');click('[data-open=settings]');click('[data-layout=pages]')");
    await delay(350);
    await tab.send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowDown',code:'ArrowDown',windowsVirtualKeyCode:40});
    assert.ok(await run("return document.activeElement===q('nav button:nth-child(3)')&&document.querySelectorAll('[aria-current=step]').length===1"));
    await delay(70);
    await tab.resize(999);await delay(400);
    assert.ok(await run(`return q('#b1-stage-3:not([hidden]):not([inert])')&&q('nav [aria-current=step]').dataset.stage==='3'&&
      document.querySelectorAll('.stage:not([hidden])').length===1&&!q('.outgoing,.adjacent')`));
    await tab.resize(1280);await tab.settle();
    await run("click('#record')");await delay(390);
    assert.ok(await run("return q('#editor').offsetWidth>0&&q('#add').offsetHeight>=44"));
    await run("click('#done');click('[data-open=settings]');click('[data-layout=scroll]')");
    await delay(550);
    assert.ok(await run("return q('#b1-stage-2 details').open&&q('#b1-picker .primary').textContent==='Conflict'&&q('#b1-picker').offsetHeight>0&&!q('.stage[hidden],.stage[inert],.outgoing,.adjacent')"));
    await run("sessionStorage.clear()");
  }
  await tab.visit(url,390,'dark','screen',844,'no-preference');
  await run("click('[data-open=settings]');click('[data-layout=pages]')");
  await delay(300);
  await run("click('[data-stage=\"2\"]');click('[data-stage=\"3\"]');click('[data-stage=\"1\"]')");
  await delay(450);
  assert.deepEqual(await run("return [...document.querySelectorAll('.stage:not([hidden])')].map(e=>[e.id,e.inert])"),[['b1-stage-1',false]]);
  await tab.send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
  await delay(440);
  assert.equal(await run('return document.body.dataset.stage'),'2');
  await tab.send('Emulation.setTouchEmulationEnabled',{enabled:true});
  const swipe=(type,x)=>tab.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:410}]:[]});
  await swipe('touchStart',270);
  await swipe('touchMove',230);
  await tab.settle();
  assert.ok(await run(`const outgoing=q('#b1-stage-2').getBoundingClientRect(),incoming=q('#b1-stage-3').getBoundingClientRect();
    const marker=new DOMMatrix(getComputedStyle(q('nav'),':before').transform).m41;
    return outgoing.x<0&&Math.abs(outgoing.right-incoming.left)<1&&Math.abs(marker-130+outgoing.x/3)<1`));
  await swipe('touchCancel');
  await delay(410);
  assert.ok(await run("return document.body.dataset.stage==='2'&&q('#b1-stage-3').hidden&&!q('.adjacent,.outgoing')"));
  for(const [type,x] of [['touchStart',320],['touchMove',210],['touchMove',86],['touchEnd',null]]){
    await tab.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:410}]:[]});
  }
  await delay(450);
  assert.equal(await run('return document.body.dataset.stage'),'3');
  await run("click('#record');let f=q('#people input');f.value='Private entry';f.dispatchEvent(new Event('input'));click('#people button');click('#undo')");
  assert.equal(await run('return q("#people input").value'),'Private entry');
  await delay(350);
  const height=await run("return q('#editor').offsetHeight");
  await run("click('#expand')");
  await delay(370);
  assert.ok(await run("return q('#editor').offsetHeight>"+height+"&&q('#editor').getBoundingClientRect().top>=q('header').getBoundingClientRect().bottom"));
  await run("click('#expand')");
  await delay(370);
  assert.equal(await run("return q('#editor').offsetHeight"),height);
  await run("click('#done');click('[data-stage=\"2\"]');click('#b1-picker');click('#suggested summary');click('#suggested .choose')");
  assert.equal(await run("return q('#confirm').open"),true);
  await run("click('#confirm form:last-child button:last-child')");
  await delay(300);await tab.settle();
  assert.ok(await run("return q('#picker').open&&q('#b1-picker span').textContent==='Choose a passage'"));
  await run("click('#suggested .choose');click('#confirm [value=keep]')");
  await delay(580);await tab.settle();
  assert.ok(await run("return !q('#picker').open&&sessionStorage.getItem('dbs-v2-draft').includes('Private entry')"));
  await run("click('#b1-picker');click('#remove-ref');click('#confirm [value=clear]')");
  await delay(580);await tab.settle();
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
