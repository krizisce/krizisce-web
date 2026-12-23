// Local, isolated browser only. Never submit forms or share any data.
import fs from 'node:fs';
import {browser} from './resource_browser.mjs';
import {setTimeout as delay} from 'node:timers/promises';

const b=await browser('public');
const t=await b.tab();
const run=s=>t.run(`(()=>{
  const q=s=>document.querySelector(s), box=s=>q(s).getBoundingClientRect();
  const input=(s,v)=>{q(s).value=v;q(s).dispatchEvent(new Event('input',{bubbles:true}))};
  ${s}
})()`);
async function expect(name,expression,expected=true){
  const actual=await run('return '+expression);
  if(JSON.stringify(expected)!==JSON.stringify(actual)){
    const page=await run("return [location.href,document.documentElement.lang,innerWidth,innerHeight].join(' ')");
    throw Error(page+' '+name+' expected '+JSON.stringify(expected)+', actual '+JSON.stringify(actual));
  }
}
async function navigate(action){
  const old=await run('return location.href');
  await run(action);
  for(let i=0;i<100;i++){
    await delay(50);
    try{
      if(await run('return location.href!=='+JSON.stringify(old)+' && document.readyState==="complete"')){
        await t.settle();
        return;
      }
    }catch{ /* The document may have just been replaced. */ }
  }
  throw Error(old+' expected navigation after '+action+', actual timeout');
}

const language="q('#language,.lang a:not([aria-current])').click()";
const cases=[
  ['/viri/en/',"q('#browse').click();q('#abide').open=true","#abide a","q('#abide a').click()"],
  ['/viri/en/',"input('#query','Oikos')","#matches a","q('#matches a').click()"],
  ['/viri/en/sow-myfriends#share',"","#share-section .practice-application",language],
  ['/viri/en/challenges',"input('#challenge-search','Jesus');q('.challenge:not([hidden])').open=true",".challenge[open]",language],
  ['/viri/en/scripture-sets',"input('#query','Jesus');q('.set:not([hidden])').open=true",".set[open]",language],
  ['/viri/en/discovery-bible-study?mode=facilitate&first=1',`
    q('.question summary').click();
    q('#b1-picker').click();
    input('#query','John 3:17');
    q('#life-principles + .highlights .choose').click();
    q('#record').click();
    q('#add').click();
    input('#people input','DisposableDraft');
    q('[data-mode=guide]').click();
  `,".question[open]","q('a[href*=scripture-sets]').click()"]
];
async function journeys(){
  for(const [path,action,target,link] of cases){
    await t.visit(path,390);
    await run(action);
    await t.settle();
    await run("q("+JSON.stringify(target)+").scrollIntoView({block:'center',behavior:'instant'})");
    await t.settle();
    if(path.includes('discovery-bible-study')){
      await expect('passage title and reference',"[q('#b1-picker .primary').textContent,q('#b1-picker .reference').textContent]",['Eternal Life','John 3:16–21']);
      await expect('Share retains parent set',"new URL(q('#language').href).searchParams.get('set')",'life-principles');
      await expect('response stays private',`![location.href,q('#language').href,JSON.stringify(history.state),
        JSON.stringify(localStorage)].some(value=>value.includes('DisposableDraft'))`);
    }
    const state=`[location.href,scrollY,[...document.querySelectorAll('details')].map(e=>e.open),
      q('input[type=search]')?.value,q('#b1-picker span')?.textContent,q('#people input')?.value,
      q('#first')?.checked,q('[data-mode=guide]')?.getAttribute('aria-pressed')]`;
    const before=await run('return '+state);
    await navigate(link);
    const destination=await run('return location.href');
    if(link===language){
      await expect('translated anchor',`!!location.hash && document.documentElement.lang==='sl' &&
        document.getElementById(location.hash.slice(1)).getBoundingClientRect().top>=box('.top,header').bottom-1`);
    }
    await navigate('history.back()');
    await expect('Back restores position, filters, panels and supported draft',state,before);
    await navigate('history.forward()');
    await expect('Forward','location.href',destination);
  }
}
async function sticky(){
  await t.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:28,left:24,right:26,bottom:34}});
  for(const path of ['/viri/','/viri/en/hymnal','/viri/zemljevid-oikos']){
    await t.visit(path,390);
    if(path==='/viri/')await expect('safe area counted once',"[box('header').height,box('header img').left]",[80,26]);
    else await expect('safe area counted once',`[box('.top,header').top,box('.top img').left,
      box('.hero-label.tool-breadcrumb,.hero-links').top-box('.top,header').bottom]`,[28,24,12]);
    if(path.endsWith('hymnal')){
      await run("input('.hymnal-search input','Jesus');q('.hymnal-library').scrollIntoView()");
      await expect('sticky search',"Math.round(box('.hymnal-navigation').top-box('.top,header').bottom)",0);
      await run("q('.hymnal-search input').focus()");
      await t.resize(390,370);
      await t.settle();
      await expect('focused search reachable',"box('.hymnal-search input').bottom<innerHeight");
      await run("q('.hymnal-search-clear').click()");
    }
    await t.resize(700,360);
    await t.settle();
    await run("q('.theme-choice').focus({preventScroll:true});scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})");
    await t.settle();
    await expect('footer reachable',"box('.theme-choice').bottom<=innerHeight-34 && box('.theme-choice').top>box('.top,header').bottom");
  }
  await t.send('Emulation.setSafeAreaInsetsOverride',{insets:{}});
}
async function controls(){
  await t.visit('/viri/en/',390);
  await t.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  await expect('keyboard focus',"document.activeElement.matches(':focus-visible') && getComputedStyle(document.activeElement).outlineStyle!=='none'");
  await run("q('#query').focus()");
  await expect('jump to search',"q('#query')===document.activeElement && box('#query').top>=box('.top,header').bottom-1");
  await run("q('#browse').click();q('#bulk').click();q('#bulk').click()");
  await expect('collapsed button visible',"box('#browse').top>=box('.top,header').bottom-1 && box('#browse').bottom<=innerHeight+1");
  await run("input('.theme-choice','dark');q('.theme-choice').dispatchEvent(new Event('change'))");
  await expect('dark override',"document.documentElement.dataset.theme",'dark');
  await run("input('.theme-choice','system');q('.theme-choice').dispatchEvent(new Event('change'))");
  await expect('system theme',"localStorage.getItem('kz-resource-theme')",null);
  await t.visit('/viri/en/sow-myfriends#share',320,'dark');
  await run(`Object.defineProperty(navigator,'share',{value:undefined});
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{}}});
    q('#share-section .section-share').click()`);
  await t.settle();
  await expect('copy confirmation',"!!q('.section-feedback').textContent && box('.section-feedback').bottom<innerHeight");
  await delay(2100);
  await expect('temporary feedback',"q('.section-feedback').textContent",'');
}
async function playback(){
  for(const path of ['/viri/pot-delanja-ucencev','/viri/en/disciple-making-pathway']){
    await t.visit(path,390,'light','screen',844,'no-preference');
    const bounds="['x','y','width','height'].map(k=>box('.overview-diagram')[k])";
    const initial=await run('return '+bounds);
    for(let i=0;i<2;i++){
      if(i)await run("q('.journey-replay').click()");
      await expect('playing',"q('[data-journey]').dataset.journey",'playing');
      for(let j=0;j<90;j++){
        await delay(100);
        await expect('stable artwork',bounds,initial);
        if(await run("return q('[data-journey]').dataset.journey==='complete'"))break;
      }
      await expect('replay ready',"q('[data-journey]').dataset.journey==='complete' && box('.journey-replay').width===44");
    }
  }
}
try{
  await t.visit('/viri/en/',390);
  console.log(await t.run(fs.readFileSync('scripts/test_resource_interactions.js','utf8')));
  for(const scenario of [journeys,sticky,controls,playback]){
    await scenario();
    console.log(scenario.name,'passed');
  }
}finally{await b.close()}
