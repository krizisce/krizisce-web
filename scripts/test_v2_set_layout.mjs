import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {browser} from './resource_browser.mjs';
import {templates} from './resource_v2_templates.mjs';

const b=await browser('public'),tab=await b.tab();
const run=s=>tab.run(`(()=>{const q=s=>document.querySelector(s),box=s=>q(s).getBoundingClientRect(),
 all=s=>[...document.querySelectorAll(s)],css=s=>getComputedStyle(q(s)),
 input=v=>{q('#query').value=v;q('#query').dispatchEvent(new Event('input'))};${s}})()`);
const check=async s=>assert.ok(await run('return '+s),s);
async function pointer(s,click=false){
 const [x,y,hit]=await run(`let r=box('${s}'),x=r.left+10,y=r.top+26;
  return [x,y,q('${s}').contains(document.elementFromPoint(x,y))]`);
 assert.ok(hit,JSON.stringify({s,x,y}));
 for(const type of click?['mouseMoved','mousePressed','mouseReleased']:['mouseMoved'])
  await tab.send('Input.dispatchMouseEvent',{type,button:type==='mouseMoved'?'none':'left',x,y,clickCount:1});
}
const ids=['book-of-acts','self-worth','foundations-of-faith','seven-signs-of-john','acts-2-scripture-set','disciple-making-lifestyle'];
try{
 await tab.send('Page.addScriptToEvaluateOnNewDocument',{source:'window.errors=[];addEventListener("error",e=>errors.push(e.message))'});
 for(const [lang,path] of templates[1].paths.entries()){
  for(const [w,theme] of [[320,'dark'],[375,'light'],[390,'dark'],[768,'light'],[999,'dark']]){
   await tab.visit(path,w,theme,'screen',w===320?680:844,'no-preference');
   for(const [id,filtered] of [['being-a-disciple-of-jesus',false],['foundations-of-faith',false],['foundations-of-faith',true]]){
    const sel='#'+id+' summary';
    await run(`const set=q('#${id}');if(${filtered})input(set.querySelector('summary b').textContent);
      set.closest('.category').open=true;scrollBy(0,box('${sel}').top-290)`);
    await tab.settle();await pointer(sel);await delay(220);
    await check(`q('${sel}').matches(':hover')&&css('${sel}').backgroundColor!=='rgba(0, 0, 0, 0)'&&css('${sel}').borderRadius==='0px'`);
    await run(`window.samples=[];window.sampling=true;
      function frame(){
       const r=box('${sel}'),t=box('${sel} b'),m=getComputedStyle(q('${sel}'),':after');
       samples.push([t.left,t.top-r.top,r.left,r.right,parseFloat(m.top),parseFloat(m.right)]);
       if(sampling)requestAnimationFrame(frame);
      }frame()`);
    await pointer(sel,true);await delay(320);
    await check(`q('#${id}').open&&box('#${id} [data-share]').right<=box('${sel}').right-44`);
    await pointer(sel,true);await delay(60);await pointer(sel,true);await delay(320);
    await pointer(sel,true);await delay(260);
    const samples=await run('sampling=false;return samples');
    assert.ok(samples.length>8);
    assert.ok(samples.every(([x,y,a,z,top,right])=>x===16&&Math.abs(y-samples[0][1])<=1&&a===0&&z===w&&top===20&&right===16),JSON.stringify([w,id,samples[0],samples.at(-1)]));
    await check(`!q('#${id}').open&&document.documentElement.scrollWidth===document.documentElement.clientWidth`);
   }
   await run("input('');for(const id of ['acts-2-scripture-set','disciple-making-lifestyle']){const d=q('#'+id);d.open=d.closest('.category').open=true}");
   await tab.settle();
   await check("all('.paired>span a').filter(a=>a.offsetWidth).every(a=>a.offsetWidth>=44&&a.offsetHeight>=44&&a.getBoundingClientRect().left>=a.parentElement.previousElementSibling.getBoundingClientRect().right)");
   console.log(path,w,'stationary headers, reversal, edge hover and tool targets passed');
  }
  await tab.visit(path,1440,lang?'dark':'light','screen',900);
  await run(`for(const id of ${JSON.stringify(ids)}){const d=q('#'+id);d.open=d.closest('.category').open=true}`);
  for(const width of [1440,1000,999,768,1440]){
   await tab.resize(width,900);await tab.settle();await delay(100);
   for(const id of ids){
    const [count,tracks,wrapped,arrows,tools]=await run(`const a=all('#${id} .reading>a');
     const wraps=e=>{const r=document.createRange();r.selectNodeContents(e);return r.getClientRects().length>1};
     return [a.length,new Set(a.map(e=>e.querySelector('u').getBoundingClientRect().left)).size,
       a.filter(e=>wraps(e.firstChild)||wraps(e.querySelector('u span'))).length,
       all('#${id} .reading .arrow').length,all('#${id} .practice-label').length]`);
    assert.equal(tracks,1,id);
    if(id==='book-of-acts'&&width>=1000){
     assert.equal(count,52);
     assert.ok(wrapped<=(lang?1:0),lang+' Acts rows wrapping '+wrapped);
    }
    const paired=ids.slice(-2).includes(id);
    assert.deepEqual([arrows,tools],paired?[0,1]:[count,0]);
   }
   await check("document.documentElement.scrollWidth<=document.documentElement.clientWidth");
  }
  await run("q('#book-of-acts').open=false;input('Acts 2')");
  await tab.settle();
  const x=await run("return box('.highlights[data-id=book-of-acts] u').left");
  await run("q('#book-of-acts summary').click()");await tab.settle();
  assert.ok(Math.abs(x-await run("return box('#book-of-acts u').left"))<1);
  await run("document.documentElement.style.fontSize='150%'");await tab.settle();
  await check("document.documentElement.scrollWidth<=document.documentElement.clientWidth");
  console.log(path,'tracks and filter passed',await run('return errors'));
  assert.deepEqual(await run('return errors'),[]);
  await tab.visit(templates[0].paths[lang],1440,lang?'light':'dark');
  await run("q('#grow summary').click()");
  for(const name of ['kako-postati-mikrocerkev','ritem-222','self-worth']){
   if(name==='self-worth')await run(`input("${lang?'Bog':'I want to hear God’s voice'}");q('.show-all').click()`);
   const s=name==='self-worth'?'.result[href$=self-worth]':'#grow [data-tool='+name+']';
   await run(`q('#library').scrollTop+=box('${s}').top-350`);await tab.settle();
   const geometry=()=>run(`const r=box('${s}');return [r.left,r.top,r.width,r.height]`);
   const before=await geometry();
   if(name==='self-worth')assert.equal(before[3],50);
   await pointer(s);
   await check(`q('${s}').matches(':hover')&&css('${s}').backgroundClip==='padding-box'&&
    parseFloat(css('${s}').borderTopWidth)-parseFloat(getComputedStyle(q('${s}'),':before').height)===4&&
    css('${s}').borderBottomWidth==='4px'`);
   assert.deepEqual(await geometry(),before);
  }
 }
}finally{await b.close()}
