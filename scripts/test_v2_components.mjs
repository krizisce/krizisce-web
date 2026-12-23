// Register template variants here. Each component owns its checks, including interaction setup.
import {sharedMotion} from './v2_motion_checks.mjs';
import assert from 'node:assert/strict';
import {browser} from './resource_browser.mjs';
import {setTimeout as delay} from 'node:timers/promises';
import {templates} from './resource_v2_templates.mjs';
const b=await browser('public'),t=await b.tab();
const run=s=>t.run(`(()=>{const q=s=>document.querySelector(s),box=s=>q(s).getBoundingClientRect(),click=s=>q(s).click();${s}})()`);
const check=async expr=>assert.ok(await run('return '+expr),expr);
async function pointer(s,action='click'){
 const pos=await run(`let r=box('${s}');return {x:r.x+r.width/2,y:r.y+r.height/2}`);
 const types=action==='click'?['mouseMoved','mousePressed','mouseReleased']:[action];
 for(const type of types)await t.send('Input.dispatchMouseEvent',{type,...pos,button:type==='mouseMoved'?'none':'left',clickCount:1});
}
const key=async(key,code)=>{for(const type of ['keyDown','keyUp'])await t.send('Input.dispatchKeyEvent',{type,key,code:key,windowsVirtualKeyCode:code})};
const visit=(path,w,theme='dark',motion='reduce',h=w>=1000?900:844)=>t.visit(path,w,theme,'screen',h,motion);
const geometry=()=>run(`const r=box('header .wrap'),c=box('main>.wrap');
 return [r.left,r.right,r.width,c.left,c.right,c.top,scrollY,q('#library')?.scrollTop||0]`);
async function stationary(id,button,animate=false){
 const before=await geometry();
 await pointer(button);
 if(animate){await delay(80);await check(`q('#${id}').open&&getComputedStyle(q('#${id}')).transform!=='none'`);await delay(240)}
 await t.settle();
 await check(`q('#${id}').open&&getComputedStyle(q('#${id}')).borderTopRightRadius==='22px'&&getComputedStyle(q('#${id}')).borderBottomRightRadius===(innerWidth>=768?'22px':'0px')`);
 const opened=await geometry();
 await key('Escape',27);
 if(animate){await delay(70);await check(`q('#${id}').open&&getComputedStyle(q('#${id}')).transform!=='none'`);await delay(250)}
 await t.settle();
 const after=await geometry();
 await check(`!q('#${id}').open&&document.activeElement===q('${button}')`);
 assert.deepEqual(opened,before,id+' opening');
 assert.deepEqual(after,before,id+' closing');
 console.log(id,'open and close Δx=0 Δy=0',before);
}
const checks={
 async shell(){
  await check("box('header').height===52&&box('header a').height>=44");
  await check("$$('header img').some(e=>e.offsetHeight===30)&&box('header button').width===44&&getComputedStyle(q('header em')).fontSize==='29px'");
  await check("box('#language').height>=44&&box('.theme-choice').height>=44&&box('footer small').top>=box('#language').bottom");
  await check("q('footer small').textContent.length>40&&q('footer .privacy').pathname==='/zasebnost'&&q('.footer-brand').pathname==='/'");
  await check("$$('.footer-brand img').some(i=>i.offsetHeight===27&&Math.abs(i.offsetWidth/i.offsetHeight-1681/356)<.12)");
  await check("!q('#language').textContent.trim()&&q('#language').ariaLabel&&box('#language').width===44&&getComputedStyle(q('footer small')).fontSize==='13px'&&box('footer .privacy').y>box('footer small').bottom");
  await check("document.documentElement.scrollWidth<=innerWidth&&!window.componentErrors.length");
 },
 async finder({width}){
  const y=await run("return box('.hero').y");
  assert.ok(Math.abs(y-(width===1440?94.3:64))<1);
  await pointer('.hero h1');
  await check("document.activeElement===q('#query')");
  await t.send('Input.insertText',{text:'DBS'});
  await check("q('#query').value==='DBS'");
  await pointer('#clear');
  await check("!q('#query').value");
  if(width<1000)await run("click('#browse')");
  for(const id of ['pathway','network']){
   const p=await run(`const el=q('#${id} summary b'),x=el.getBoundingClientRect().x;click('#${id} summary');return [x,el.getBoundingClientRect().x]`);
   assert.equal(p[0],p[1]);console.log(id,'title x',p);
   await run(`click('#${id} summary')`);
  }
  await run("click('#abide summary')");
  await t.settle();
  console.log('finder y',y,'row tracks',await run(`return $$('#abide a').slice(0,2).map(row=>{
   const r=row.getBoundingClientRect();return [r.left,r.right,row.querySelector('b').getBoundingClientRect().left]})`));
  if(width>=1000)await run("q('#library').scrollTop=160");
 },
 async library(){
  await run("click('#sets-exploring-jesus>summary');click('#life-principles summary')");
  await check("box('#life-principles .reading').width>0&&box('#life-principles [data-share]').height===44");
 },
 async stages({notes,width,variants}){
  const stats=await run(`const r=box('.question summary');return [r.width,r.height,getComputedStyle(q('#b1-stage-3 h2>span+span'),':after').width,
    $$('#stages>.stage').map(el=>$$('details.question',el).filter(e=>e.offsetHeight).length)]`);
  console.log('prompt and Forward accent',stats);
  assert.deepEqual(stats[3],notes);
  if(width===1440){assert.equal(stats[0],668);assert.ok(Math.abs(stats[1]-62.625)<1);assert.ok(parseFloat(stats[2])>=(await run("return document.documentElement.lang==='en'")?105:24))}
  else await check("box('.question summary').width===document.documentElement.clientWidth");
  for(const id of variants)await check("q('#"+id+" .dialog-body')&&q('[data-open="+id+"]')");
  await check("box('[data-open=settings] svg').width===24&&box('#b1-picker').height>=55");
 },
 async share(){
  await run('scrollTo(0,95)');await t.settle();
  await stationary('share','header button');
  await check("q('#share-heading').textContent===(q('.title h1')||q('header em')).textContent");
 }
};
async function motion(selector,trigger){
 const values=await run(`return new Promise(resolve=>{
   const el=q('${selector}'),btn=q('${trigger}'),height=()=>Math.round(el.getBoundingClientRect().height);
   const sequence=[height()];btn.click();
   let closing=false;
   function sample(){
    sequence.push(height());
    if(!el.classList.contains('folding')){
      if(closing){resolve(sequence);return}
      closing=true;btn.click();
    }
    requestAnimationFrame(sample);
   }
   requestAnimationFrame(sample);
 })`);
 const max=Math.max(...values),i=values.indexOf(max);
 console.log(selector,values.join(' '));
 assert.ok(max>values[0]&&new Set(values.slice(0,i+1)).size>=3&&new Set(values.slice(i)).size>=3);
 assert.equal(values[0],values.at(-1));
 assert.ok(Math.min(...values)>=values[0]-1,'No undershoot on close');
}
async function feedback(selector){
 const sample=()=>run(`let el=q('${selector}'),c=el.querySelector('svg')||el;const s=getComputedStyle(el),f=getComputedStyle(c);
 return [s.backgroundColor,s.color,f.color,f.transform,f.scale,getComputedStyle(el,':before').backgroundColor,el.offsetHeight]`);
 await run(`q('${selector}').scrollIntoView({block:'center'})`);
 await t.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:1,y:1});await delay(260);
 const idle=await sample();assert.ok(idle.at(-1)>=44,selector);
 await pointer(selector,'mouseMoved');await delay(290);
 const hover=await sample();
 await pointer(selector,'mousePressed');
 const pressed=await sample();
 await t.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:1,y:1,button:'left'});
 await t.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:1,y:1,button:'left'});
 await key('Tab',9);await run(`q('${selector}').focus({preventScroll:true})`);await delay(280);
 const focus=await sample();
 console.log('paint',selector,JSON.stringify({idle,hover,pressed,focus}));
 assert.notDeepEqual(hover,idle,selector);assert.notDeepEqual(pressed,idle,selector);assert.notDeepEqual(focus,idle,selector);
}
try{
 await t.send('Page.addScriptToEvaluateOnNewDocument',{source:'window.componentErrors=[];addEventListener("error",e=>componentErrors.push(e.message))'});
 for(const route of templates)for(const path of route.paths)for(const theme of ['dark','light'])for(const width of [1440,390]){
  await visit(path,width,theme);
  console.log(path,width,theme);
  for(const name of route.components)await checks[name]({...route,width});
 }
 // The short-page fixture must not introduce a gutter on overlay or classic systems.
 await visit(templates[0].paths[0],1280);
 await run("q('main').style.minHeight='0';q('#library').style.height='300px';q('.invitations').hidden=true");
 await check("document.documentElement.scrollHeight===innerHeight");
 await stationary('share','header button');
 for(const width of [1280,390]){
  await visit(templates[0].paths[0],width,'dark','no-preference');
  await stationary('share','header button',true);
  if(width===390)await motion('#collection','#browse');
  else await motion('#pathway','#pathway summary');
  await visit(templates[2].paths[0],width,'dark','no-preference');
  await stationary('settings','[data-open=settings]',true);
  await motion('.question','.question summary');
  await run("click('.question summary')");await delay(80);await run("click('.question summary')");await delay(360);
  await check("!q('.question').open&&!q('.folding')");
  await run("q('#b1-picker').scrollIntoView({block:'center'})");
  await stationary('picker','#b1-picker',true);
  await pointer('#b1-picker');await delay(320);
  await stationary('categories','#category',true);
  await motion('.recommendation','.recommendation summary');
  await run("click('.recommendation summary')");await delay(360);
  await check("q('#picker .dialog-body').scrollHeight>q('#picker .dialog-body').clientHeight");
  await run("let sc=q('#picker .dialog-body');sc.scrollTop=370");
  const y=await run("return box('#picker .searchbar').bottom");
  await run("q('#picker .dialog-body').scrollTop=0");
  assert.equal(await run("return box('#picker .searchbar').bottom"),y);
  const top=await run('return scrollY');
  await pointer('#suggested .choose');await delay(390);
  await check("q('#b1-picker .primary').textContent==='Conflict'&&document.activeElement===q('#b1-picker')");
  assert.equal(await run('return scrollY'),top);
  await run("click('#save-choice');click('#clear-choice')");
  await check("JSON.parse(localStorage['dbs-passages']).length===1&&!q('#b1-picker .primary')");
  await run("click('#b1-picker');click('#saved button:last-child');localStorage.clear()");
  await key('Escape',27);await delay(300);
  await run("q('#record-help').scrollIntoView({block:'end'})");
  const divider=await run("return box('.record-actions').top+scrollY");
  await pointer('#record-help');await delay(320);
  await check("q('#record-help').ariaExpanded==='true'&&box('#record-guidance').height>0&&!q('dialog[open]')&&q('#editor').hidden");
  await check("q('#record-guidance .note').textContent===q('#editor details p').textContent");
  assert.equal(await run("return box('.record-actions').top+scrollY"),divider);
  await pointer('#record');await delay(420);
  await check("q('#record-guidance').hidden&&q('#record-help').ariaExpanded==='false'&&!q('#editor').hidden");
  await run("click('#done')");await delay(420);
 }
 for(const theme of ['dark','light']){
  await visit(templates[2].paths[0],1440,theme);
  for(const sel of ['[data-open=settings]','#record','header button','#language','.theme-choice','footer .privacy'])await feedback(sel);
  await run("click('#record');click('#add')");
  for(const sel of ['#people button','#add']){
   await feedback(sel);
   await check(`Math.abs(box('${sel}').right-box('#people').right)<2`);
  }
 }
 for(const width of [320,767,768,999,1000])for(const route of templates){
  await visit(route.paths[1],width,'light');
  await run("document.documentElement.style.fontSize='200%'");
  await t.settle();
  await check("document.documentElement.scrollWidth<=innerWidth");
  if(route.page==='meeting'){
   await run("click('[data-open=settings]')");
   await check("q('#settings .dialog-body').scrollWidth<=q('#settings .dialog-body').clientWidth+1");
  }
 }
 // Exercise every assigned drawing on both page surfaces, including the movement exceptions.
 for(const dark of [true,false]){
  await visit(templates[0].paths[0],1440,dark?'dark':'light','no-preference');
  await run("click('#bulk')");
  await delay(360);
  for(const scope of ['#groups .row','#grid a']){
   if(scope.includes('grid'))await run("click('#view')");
   const count=await run(`return $$('${scope}').length`);
   assert.equal(count,39);
   for(let i=0;i<count;i++){
    await t.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:0,y:0});
    const pos=await run(`const a=$$('${scope}')[${i}],lib=q('#library');lib.scrollTop+=a.getBoundingClientRect().top-lib.getBoundingClientRect().top-190;
     const r=a.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}`);
    await t.send('Input.dispatchMouseEvent',{type:'mouseMoved',...pos});
    await delay(215);
    const [bg,ink,revealed,lead,harvest]=await run(`const a=$$('${scope}')[${i}],s=getComputedStyle(q('svg',a));
      return [getComputedStyle(a).backgroundColor,s.color,s.backgroundColor==='rgba(0, 0, 0, 0)'&&(parseFloat(s.scale)>1||s.paddingLeft==='0px'||s.paddingLeft==='3.5px'),a.matches('.lead'),!!a.closest('.harvest')]`);
    assert.equal(bg,dark?'rgb(23, 50, 82)':lead?'rgb(255, 253, 249)':'rgb(230, 234, 236)',scope+' '+i);
    assert.ok(revealed,scope+' '+i);
    if(!dark&&harvest)assert.equal(ink,'rgb(15, 36, 63)');
    const lum=color=>color.match(/\d+/g).map(v=>+v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
      .reduce((n,v,j)=>n+v*[.2126,.7152,.0722][j],0);
    const a=lum(ink),b=lum(bg);
    assert.ok((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=3,[scope,i,ink,bg].join(' '));
   }
   console.log(scope,dark?'dark':'light',count,'hover fills and drawing contrast passed');
  }
 }
 await sharedMotion(t,visit,templates);
 console.log('Component matrix passed');
}finally{await b.close()}
