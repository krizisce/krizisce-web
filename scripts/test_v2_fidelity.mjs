// Local generated pages only. The browser fixture blocks all HTTPS, including form widgets.
import {browser} from './resource_browser.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
const b=await browser('public'),t=await b.tab();
const run=s=>t.run(`(()=>{const q=s=>document.querySelector(s),box=s=>q(s).getBoundingClientRect(),
 click=s=>q(s).click(),input=v=>{q('#query').value=v;q('#query').dispatchEvent(new Event('input'))};${s}})()`);
const check=async expression=>assert.ok(await run('return '+expression),expression);
const snapshot=async name=>{if(process.env.FIDELITY)await t.screenshot(process.env.FIDELITY+'/'+name+'.png')};
const move=async selector=>{
 const pos=selector?await run(`let r=box('${selector}');return {x:r.x+r.width/2,y:r.y+r.height/2}`):{x:1,y:1};
 await t.send('Input.dispatchMouseEvent',{type:'mouseMoved',...pos});
 await delay(390);
 if(selector)await check(`q('${selector}').matches(':hover')`);
};
async function paint(sel,fill,size){
 await move(sel);
 const stats=await run(`const a=q('${sel}'),svg=a.querySelector('svg'),s=getComputedStyle(svg),arrow=a.querySelector('.arrow');
 return [getComputedStyle(a).backgroundColor,svg.getBoundingClientRect().width-2*parseFloat(s.paddingLeft),s.backgroundColor,
 arrow?new DOMMatrix(getComputedStyle(arrow).transform).m41:0]`);
 console.log(sel,...stats);
 assert.equal(stats[0],fill);
 assert.equal(stats[1],size);
 assert.equal(stats[2],'rgba(0, 0, 0, 0)');
 assert.equal(stats[3],sel.startsWith('#grid')?0:6);
}
const tracks=async()=>await check(`(()=>{
 const values=a=>{
  const box=a.getBoundingClientRect(),center=s=>{const r=a.querySelector(s).getBoundingClientRect();return r.left+r.width/2};
  return [box.left,box.right,center('svg'),a.querySelector('b').getBoundingClientRect().left,center('.arrow')];
 };
 const lead=values(q('#abide .lead'));
 return $$('#groups .row').filter(a=>a.offsetWidth).every(a=>values(a).every((v,i)=>Math.abs(v-lead[i])<.6));
})()`);
try{
 for(const [lang,theme,width,height] of [['en','dark',1440,900],['sl','light',1280,720],['en','light',1280,720],['sl','dark',1440,900]]){
  const en=lang==='en',dark=theme==='dark',home=en?'/viri/en/':'/viri/';
  const band=dark?'rgb(23, 50, 82)':'rgb(255, 253, 249)',flat=dark?band:'rgb(230, 234, 236)';
  await move();
  await t.visit(home,width,theme,'screen',height,'no-preference');
  await delay(320);
  const closed=await run("return [box('#abide>summary').height,box('#collection').width,box('#bulk').bottom,box('#library').width-q('#library').clientWidth]");
  console.log(lang,theme,width,'closed height, content, controls, scrollbar',...closed);
  assert.ok(closed[0]>=72&&closed[0]<=106);
  assert.equal(closed[1],416);
  await check("box('#network').bottom<=box('#collection>.actions').top+1&&box('#bulk').bottom<=innerHeight+1");
  await check("box('.hero').width===496&&box('#groups').left-box('.hero').right===48");
  await check("box('.invite .arrow').right===box('.invite .plus').right&&box('.training strong').bottom===box('.training a+a strong').bottom");
  await check("box('.invite svg').width==="+(height===900?72:64));
  await move('.hero');
  await check("$$('.art path').every(p=>getComputedStyle(p).transform!=='none')");
  await move('#contact-toggle');
  await check("Math.abs(box('#contact-toggle svg').width/q('#contact-toggle svg').clientWidth-1.16)<.01");
  await move();
  await run("click('#abide>summary')");
  await delay(780);
  console.log('open, lead, tile',await run("return [box('#abide>summary').height,box('#abide .lead').height,box('#abide .lead svg').width]"));
  await check("box('#abide>summary').height===70&&box('#abide .lead').width===416&&box('#abide .lead svg').width===44");
  await check("getComputedStyle(q('#abide .lead svg')).paddingLeft==='8.5px'&&getComputedStyle(q('#abide .lead b')).fontSize==='20px'");
  if(en)await check("Math.abs(box('#abide .lead').height-161)<1");
  await tracks();
  await paint('#abide .lead',band,44);
  await paint('#abide .row:nth-child(2)',flat,38);
  await run("click('#bulk')");
  await delay(300);
  await move();await tracks();
  await check("$$('.group[open]').length===7&&$$('#groups .lead').length===6&&$$('#groups [data-tool$=myfriends]').length===3");
  await check("$$('#groups .row').every((a,i)=>a.href===$$('#grid a')[i].href)");
  await check("box('#bulk').bottom<=innerHeight+1&&box('#bulk').top>innerHeight-60");
  await run("click('#view')");
  await delay(300);
  await check("q('#bulk').hidden&&box('#view').bottom<=innerHeight+1&&box('#grid').width===416");
  await check("box('#grid a svg').width===35&&box('#grid a.abide svg').top===box('#grid a.abide+a svg').top");
  await paint('#grid a.abide',flat,49);
  await move();
  await run("input('"+(en?'God':'Bog')+"')");
  await check("!box('#view').width&&!box('#bulk').width&&!q('.result.lead')&&box('#results').width===416");
  await check("q(q('.filter-tools use').getAttribute('href')).querySelector('path').getAttribute('d').startsWith('M3 21h4')");
  await check("q('#challenge-heading .total')&&q('.show-all .plus')");
  await run("input('"+(en?'DBS':'OSP')+"')");
  await check("q('.result.lead')&&q('.result:not(.lead) b')&&!q('#challenge-heading')");
  await paint('.result.lead',band,44);
  await run("click('#contact-toggle')");
  await delay(650);
  await check(`!q('#contact-panel').hidden&&q('#contact-form iframe').dataset.coaching==='true'&&q('#contact-email').href.startsWith('mailto:')`);
  await check(`['jezik','source_page','interes'].every((key,i)=>new URL(q('#contact-form iframe').dataset.tallySrc).searchParams.get(key)===
    ['${lang}',location.pathname,KZ_SITE.interests['${lang}'==='en'&&KZ_SITE.formUrlEn?'en':'sl'].coaching][i])`);
  await t.visit(en?'/viri/#abide':'/viri/en/#abide',width,theme);
  await run("click('#language')");
  for(let i=0;i<60;i++){
   await delay(50);
   try{if(await run("return location.pathname==='"+home+"'&&document.readyState==='complete'"))break}catch{}
  }
  await t.settle();
  await check("location.pathname==='"+home+"'&&location.hash==='#abide'");
  await check("document.activeElement===q('#abide>summary')");
  await t.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  await t.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  await check("document.activeElement===q('#abide .lead')&&getComputedStyle(document.activeElement).outlineStyle==='solid'");
  await move('.hero');
  await check("getComputedStyle(q('.art path')).transform==='none'&&getComputedStyle(q('#abide .lead .arrow')).transform==='none'");
  await t.visit(home,390,theme);
  await run("click('#browse')");
  await t.settle();
  await check("box('#abide>summary').height===74&&box('.invite svg').width===40");
  await run("click('#abide>summary')");
  await t.settle();
  await check("box('#abide>summary').height===74&&box('#abide>summary').width===document.documentElement.clientWidth");
  await tracks();
  if(en&&await run('return document.documentElement.clientWidth===390'))await check("Math.abs(box('#abide .lead').height-147)<1");
  await run("click('#browse');q('.training').scrollIntoView({block:'center'})");
  await move('.training a');
  await check("box('.training a').width===document.documentElement.clientWidth&&box('.training .arrow').right<=box('.training a').right");
  await snapshot(lang+'-'+theme+'-training');
  await t.visit(home+(en?'scripture-sets':'svetopisemski-sklopi')+'#life-principles',width,theme);
  await t.settle();
  await check("box('#life-principles').width===640&&box('#life-principles .readings').left===box('#life-principles').left+16&&box('#life-principles .readings').width===608&&box('#life-principles .reading>a').width===608");
  await check("box('#life-principles [data-share]').width===44&&box('#life-principles [data-share]').height===44&&box('#life-principles [data-share]').left-box('#life-principles summary>span').right===12");
  await move('#life-principles .reading>a');
  await snapshot(lang+'-'+theme+'-sets');
  await run("click('#life-principles [data-share]')");
  await check("q('#share').open&&q('#life-principles').open&&q('#share input[type=url]').value.endsWith('#life-principles')");
  await t.visit(home+(en?'discovery-bible-study':'odkrivanje-svetega-pisma'),390,theme);
  await check("box('.question>summary').width===document.documentElement.clientWidth&&box('.question>summary').height>=44&&getComputedStyle(q('.question>summary')).fontSize==='18px'");
  await move('.question>summary');
  console.log('DBS first target, Looking Up',await run("return [box('.question>summary').width,box('#b1-stage-2').top]"));
  await snapshot(lang+'-'+theme+'-meeting');
 }
 for(const [index,home] of ['/viri/en/','/viri/'].entries()){
  await t.visit(home,390);
  const links=await run(`return catalogue.records.filter(a=>a.practice).map(a=>{
    input(a.n[${index}]); if(q('.show-all'))click('.show-all');
    return $$('.result').find(r=>r.dataset.key===a.key)?.getAttribute('href');
  })`);
  assert.equal(links.length,11);
  for(const path of links){
   assert.ok(path?.includes('#'),JSON.stringify(links));
   if(await run('return location.pathname==='+JSON.stringify(path.split('#')[0]))){
    await run('location.hash='+JSON.stringify(path.split('#')[1]));
    await delay(250);
   }else await t.visit(path,390);
   await check("document.getElementById(location.hash.slice(1)).closest('details').open");
  }
  console.log(home,links.length,'practice searches and open destinations');
 }
}finally{await b.close()}
