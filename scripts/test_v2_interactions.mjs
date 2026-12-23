// Direct pointer checks. Move the document only to set up a distant control.
// Never scroll or focus a target as a side effect of pressing it.
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {browser} from './resource_browser.mjs';
import {templates} from './resource_v2_templates.mjs';
const b=await browser('public'),tab=await b.tab();
const run=s=>tab.run(`(()=>{const q=s=>document.querySelector(s),box=s=>q(s).getBoundingClientRect(),
 click=s=>q(s).click(),css=s=>getComputedStyle(q(s)),bg=s=>css(s).backgroundColor;${s}})()`);
const check=async s=>assert.ok(await run('return '+s),s);
async function point(sel,press=true){
 const [x,y,hit]=await run(`let r=box('${sel}'),x=r.right-22,y=r.top+Math.min(26,r.height/2);
  return [x,y,q('${sel}').contains(document.elementFromPoint(x,y))]`);
 assert.ok(hit,JSON.stringify({sel,x,y}));
 for(const type of press?['mouseMoved','mousePressed','mouseReleased']:['mouseMoved'])
   await tab.send('Input.dispatchMouseEvent',{type,button:type==='mouseMoved'?'none':'left',clickCount:1,x,y});
}
const away=()=>tab.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:1,y:2});
const wait=async ms=>{await delay(ms);await tab.settle()};
const last='#b1-stage-3 .question:nth-child(3)',first='#b1-stage-3 .question';
const field='#people fieldset:last-child label:last-of-type input';
const clear=()=>run('sessionStorage.clear();localStorage.clear()');
try{
 for(const [w,h,sl,theme,layout] of [[390,844,0,'dark','pages'],[375,812,1,'dark','scroll'],[320,680,1,'light','pages'],
   [375,812,0,'light','pages'],[390,844,1,'light','scroll'],[768,900,0,'light','pages'],[999,800,1,'dark','scroll'],
   [1440,900,1,'light','pages'],[1280,800,0,'dark','pages']]){
  console.log(w,h,sl?'sl':'en',theme,layout);
  const visit=(i,query='')=>tab.visit(templates[i].paths[sl]+query,w,theme,'screen',h,'no-preference');
  await away();await visit(2);await clear();
  await run("click('[data-open=settings]')");await wait(340);
  for(const id of ['first','awake']){
   const sel='#settings label:has(#'+id+')';
   if(await run(`return q('#${id}').disabled`))continue;
   const idle=await run(`return css('${sel}').color`);
   for(const state of [true,false]){
    await point(sel);await wait(220);
    await check(`q('#${id}').checked===${state}&&css('${sel}').color!=='${idle}'`);
    await away();await wait(220);
    await check(`css('${sel}').color==='${idle}'`);
   }
  }
  await run("q('[data-layout=pages]').focus()");
  for(const type of ['keyDown','keyUp'])await tab.send('Input.dispatchKeyEvent',{type,key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  await check("q('#first').matches(':focus-visible')&&css('#first').outlineStyle!=='none'");
  await run(`click('[data-layout=${layout}]')`);await wait(420);
  if(layout==='pages'){await run("click('nav [data-stage=\"3\"]')");await wait(420)}
  if(layout==='scroll'||await run("return box('#record').bottom>innerHeight-70"))
    await run("scrollBy(0,box('#record').top-innerHeight+180)");
  await wait(80);await point('#record');await wait(440);
  await check("!q('#editor').hidden&&Math.abs(box('#people button').right-box('#people').right)<1&&Math.abs(box('#add').right-box('#people').right)<1");
  if(w<768){
   const gaps=()=>run(`return [box('${first}').top-box('header').bottom,box('#editor').top-box('${last}').bottom]`);
   for(let i=0;i<2;i++){
    await point(last+' summary');await wait(330);
    await check(`q('${last}').open===${!i}`);
   }
   const [head,gap]=await gaps();
   assert.ok(Math.abs(head-6)<1&&Math.abs(gap-8)<1,JSON.stringify({head,gap}));
   const second='#b1-stage-3 .question:nth-child(2) summary';
   await point(second);await wait(320);await point(second);await wait(310);
   const ex=first+' .example summary';
   await point(first+' summary');await wait(330);
   const wheel=async deltaY=>{
    await tab.send('Input.dispatchMouseEvent',{type:'mouseWheel',x:106,y:166,deltaX:0,deltaY});
    await wait(180);
   };
   await wheel(await run(`return Math.max(42,Math.round(box('${ex}').top-box('#editor').top+118))`));
   await point(ex);await wait(330);
   await check(`q('${first} .example').open&&box('${ex}').top>=box('header').bottom`);
   await point(ex);await wait(310);
   const recovered=await gaps();
   console.log('After nested close',recovered);
   await check(`q('${first}').open&&!q('${first} .example').open&&box('footer').top>=box('#editor').top&&box('${ex}').bottom<=box('#editor').top`);
   assert.ok(Math.abs(recovered[1]-8)<1);
   // Reverse a nested fold early. A new gesture releases only that movement.
   await point(ex);await delay(60);
   await run(`click('${ex}')`);await wait(340);
   await check(`!q('${first} .example').open&&!q('.folding')`);
   assert.ok(Math.abs((await gaps())[1]-8)<1);
   await run(`click('${first} summary')`);await wait(310);
   await point('#expand');await wait(430);
   await run("q('#editor').scrollTop+=Math.max(0,box('#add').bottom-innerHeight+8)");
   await point('#add');await wait(90);
   await run(`q('#editor').scrollTop+=Math.max(0,box('${field}').bottom-innerHeight+8)`);
   await point(field);await check(`document.activeElement===q('${field}')`);
   await point('#expand');
   if(w===390){await delay(60);await point('#expand');await delay(60);await point('#expand')}
   await wait(430);
   await check(`!q('#editor').classList.contains('expanded')&&box('${field}').top>=box('#editor .dialog-head').bottom&&box('${field}').bottom<=box('#editor').bottom-6`);
   await point(last+' summary');await delay(75);
   await tab.send('Input.dispatchMouseEvent',{type:'mouseWheel',x:100,y:120,deltaX:0,deltaY:30});
   await wait(330);
   const before=await run('return scrollY');
   await wait(120);
   assert.equal(await run('return scrollY'),before);
   await point(last+' summary');await wait(300);
   const restored=await gaps();
   assert.ok(Math.abs(restored[1]-8)<1,JSON.stringify(restored));
  }else if(w>=1000){
   const gaps=[];
   for(let i=1;i<=4;i++){
    if(i>1)await run("click('#add')");
    gaps.push(await run("return box('#tips').top-box('#b1-stage-3').bottom"));
    await check("Math.abs(box('#editor').top-box('#b1-stage-3').top)<1");
   }
   assert.deepEqual(gaps,[12,12,12,12]);
   await check("css('.question summary').borderTopWidth==='4px'&&css('.question summary').backgroundClip==='padding-box'");
  }else await check("box('#editor').top>box('#b1-stage-3 .question:nth-child(3)').bottom&&box('#expand').width===0");
  await clear();
  if(w===320||w===768||w===999)continue;
  await visit(2,'?mode=guide#b1-picker');await wait(420);
  const s='#when-life-disappoints';
  await run(`q('${s}').closest('.category').open=true;q('${s}').scrollIntoView({block:'start'});q('#picker .dialog-body').scrollTop-=90`);
  await wait(70);await point(s+' summary');await wait(320);await point(s+' summary',false);await wait(240);
  await check(`new Set([bg('${s} summary'),bg('${s} .set-body'),bg('#picker .category[open] .entries')]).size===3&&bg('${s} summary')!==bg('${s} .passage-card')`);
  await away();await wait(240);await check(`bg('${s} summary')===bg('${s} .set-body')`);
  await visit(0);await wait(320);
  for(const sel of ['.invite a','#contact-toggle','.training a','.training a+a']){
   await run(`scrollBy(0,box('${sel}').top-200)`);await wait(60);
   const width=await run(`return box('${sel} svg').width`);
   await point(sel,false);await wait(320);
   const factor=sel.startsWith('.training')?1.2:1.16;
   await check(`Math.abs(box('${sel} svg').width/${width}-${factor})<.01`);
   await away();await wait(290);
   await check(`box('${sel} svg').width===${width}`);
  }
  await run("scrollBy(0,box('#contact-toggle').top-425)");await wait(90);
  await point('#contact-toggle');await delay(60);
  await check("q('#contact-panel').classList.contains('folding')&&box('#contact-toggle').top>box('header').bottom");
  await wait(330);
  await check("Math.abs(box('#contact-toggle').top-box('header').bottom-6)<1");
  await run("window.frame=q('#contact-form iframe');frame.height=950");
  await wait(300);
  await check("Math.abs(box('#contact-toggle').top-box('header').bottom-6)<1");
  await point('#contact-toggle');await wait(270);await point('#contact-toggle');await wait(330);
  await check("frame===q('#contact-form iframe')&&frame.hasAttribute('data-coaching')&&new URL(frame.dataset.tallySrc).searchParams.get('source_page')===location.pathname");
  if(w<768){await run("click('#browse')");await wait(340)}
  for(const id of ['pathway','network']){
   await run(`q('#${id} summary').scrollIntoView({block:'nearest'})`);await wait(80);
   const park=()=>run(`const sc=q('#library'),r=box('#${id} summary');
    if(innerWidth>=1000)sc.scrollTop+=r.bottom-box('#collection>.actions').top;
    else scrollBy(0,r.top-120)`);
   await park();await wait(60);
   await point('#'+id+' summary');await wait(330);
   // At the last group, keep the target in the shared open and closed scroll range.
   await park();await wait(60);
   await point('#'+id+' summary');
   await delay(50);await check(`css('#${id} .mark').borderRadius==='12px'&&q('#${id}').classList.contains('closing')`);
   await point('#'+id+' summary');await wait(330);
   const frame=await run(`return [q('#${id}').open,box('#${id} .mark').width,box('#${id} summary').top,q('#library').scrollTop]`);
   console.log(id,frame);
   assert.deepEqual(frame.slice(0,2),[true,37]);
  }
  await clear();
 }
 console.log('Direct interactions passed');
}finally{await b.close()}
