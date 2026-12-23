// Isolated local review. No network forms, real responses, clipboard or share actions.
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {browser} from './resource_browser.mjs';
const b=await browser('public'),tab=await b.tab();
const run=s=>tab.run(`(()=>{const q=s=>document.querySelector(s),box=s=>q(s).getBoundingClientRect(),
 click=s=>q(s).click(),input=v=>{q('#query').value=v;q('#query').dispatchEvent(new Event('input'))};${s}})()`);
const check=async expression=>assert.ok(await run('return '+expression),expression);
const key=async key=>{
  for(const type of ['keyDown','keyUp'])await tab.send('Input.dispatchKeyEvent',{type,key,code:key,windowsVirtualKeyCode:key==='Tab'?9:27});
  await tab.settle();
};
async function navigate(action,target){
  const before=await tab.run('location.href');
  await run(action);
  for(let n=0;n<140;n++){
    await delay(50);
    try{
      if(await run('return location.href!=='+JSON.stringify(before)+'&&document.readyState==="complete"&&!!q('+JSON.stringify(target)+')')){
        await tab.settle();await tab.settle();return;
      }
    }catch{}
  }
  throw Error('Navigation failed from '+before);
}
function ratio(a,b){
  const lum=c=>c.match(/\d+/g).slice(0,3).map(n=>n/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
    .reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
  const x=lum(a),y=lum(b);
  return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}
const choice='#life-principles+.highlights .choose';
async function contrast(state){
  const [ink,ref,surface]=await run(`let el=q('${choice}'),p=el;
    while(getComputedStyle(p).backgroundColor==='rgba(0, 0, 0, 0)')p=p.parentElement;
    return [getComputedStyle(el.firstElementChild).color,getComputedStyle(el.lastElementChild).color,getComputedStyle(p).backgroundColor]`);
  const scores=[ratio(ink,surface),ratio(ref,surface)];
  console.log(state,...scores.map(x=>x.toFixed(2)));
  assert.ok(Math.min(...scores)>=4.5);
}
async function point(sel,type){
  const pos=await run(`const r=box('${sel}');return {x:r.x+r.width/2,y:r.y+r.height/2}`);
  await tab.send('Input.dispatchMouseEvent',{type,...pos,button:'left',clickCount:1});
}
const currentOffset=()=>run("return box('#life-principles .hit').top-box('.searchbar').bottom");
try{
 await tab.send('Page.addScriptToEvaluateOnNewDocument',{source:'window.errors=[];addEventListener("error",e=>errors.push(e.message))'});
 for(const sl of [false,true])for(const theme of ['light','dark'])for(const width of [390,1280]){
  const home=sl?'/viri/':'/viri/en/',ref=sl?'Jn 3,16':'John 3:16',broad=sl?'Bog':'God';
  const sets=home+(sl?'svetopisemski-sklopi':'scripture-sets');
  console.log(home,width,theme);
  await tab.visit(home,width,theme);
  await run('sessionStorage.clear();localStorage.clear()');
  if(width===390)await check('box(".training").bottom<=innerHeight');
  await run('input("'+broad+'")');
  await check("q('#challenge-heading svg')&&q('#challenge-heading .total').textContent.includes('2')");
  await check("q('#filters').scrollWidth<=q('#filters').clientWidth+1");
  await run('input("'+ref+'")');
  await check('!JSON.stringify([history.state,localStorage,sessionStorage,location.href]).includes("'+ref+'")');
  await navigate(`click('[data-key$="|life-principles"]')`,'#life-principles .hit');
  await check("getComputedStyle(q('#life-principles .hit')).outlineStyle==='none'");
  const offset=await currentOffset();
  assert.ok(offset>=0&&offset<=10);
  await navigate("click('#life-principles .hit a')",'#b1-picker');
  await check("document.body.dataset.stage==='2'&&q('#b1-picker span').textContent.includes('16–21')");
  await run("click('[data-open=settings]');click('[data-layout=pages]');click('[data-stage=\"3\"]');click('#b1-stage-3 summary');click('[data-open=settings]');click('[data-layout=scroll]')");
  await tab.settle();
  await check("Math.abs(box('#b1-stage-3').top-box('header').bottom-8)<2");
  await run("click('[data-open=settings]');click('[data-layout=pages]')");
  await check("document.body.dataset.stage==='3'&&q('#b1-stage-3 details').open");
  await run("click('[data-stage=\"2\"]');click('#b1-picker')");
  await tab.settle();
  await check("q('.choose[aria-current]')&&box('.choose[aria-current]').bottom<box('#picker').bottom");
  await check("box('#picker .searchbar').bottom<box('.choose[aria-current]').top");
  await run('input("'+ref+'");q("'+choice+'").scrollIntoView({block:"center"})');
  await tab.settle();
  await check("q('.highlights .hit .choose[aria-current]')&&box('.highlights .save').width>=44");
  await contrast('rest');
  await point(choice,'mouseMoved');
  await check(`q('${choice}').matches(':hover')`);
  await contrast('hover');
  await point(choice,'mousePressed');
  await check(`q('${choice}').matches(':active')`);
  await contrast('press');
  await tab.send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',x:2,y:2});
  await run("q('#life-principles summary').focus()");
  await key('Tab');
  await check(`q('${choice}').matches(':focus-visible')`);
  await contrast('focus');
  await run("click('#life-principles+.highlights .save')");
  await check(`q('${choice}').getAttribute('aria-current')==='true'&&q('#life-principles+.highlights .save').getAttribute('aria-pressed')==='true'`);
  await run("click('#category')");
  await check("q('#categories').open&&+q('[data-category] small').textContent===6");
  await key('Escape');
  await check("!q('#categories').open&&q('#picker').open&&document.activeElement.id==='category'");
  await key('Escape');
  await check("!q('#picker').open&&document.activeElement.id==='b1-picker'");
  await run("click('[data-open=settings]');click('#first');q('#settings').close();click('header button')");
  await check("q('#share input[type=url]').value.includes('first=1')&&q('#share input[type=url]').value.includes('set=life-principles')");
  await check("!q('#selection input')&&q('#selection p').textContent.includes(new URL(q('#share input[type=url]').value).searchParams.get('ref'))");
  await run("q('#share').close()");
  await check("errors.length===0");
  if(theme==='dark')await tab.resize(width===390?1280:390);
  await navigate('history.back()','#life-principles .hit');
  assert.ok(Math.abs(await currentOffset()-offset)<2);
  await navigate('history.back()','.result');
  await check('q("#query").value==="'+ref+'"');
  await navigate('history.forward()','#life-principles .hit');
  assert.ok(Math.abs(await currentOffset()-offset)<2);
  await navigate('history.forward()','#b1-picker');
  await check("q('#b1-picker span').textContent.includes('16–21')");
  // The gold mark and the chosen navigation anchor may be different readings.
  if(theme==='light'){
    await navigate('history.back()','#life-principles .hit');
    const later='#life-principles .hit+.reading+.reading';
    await run(`q('${later} a').focus({preventScroll:true});q('${later}').scrollIntoView({block:'start'})`);
    const position=()=>run(`return box('${later}').top-box('.searchbar').bottom`);
    const second=await position();
    await navigate(`click('${later} a')`,'#b1-picker');
    await tab.resize(width===390?1280:390);
    await navigate('history.back()','#life-principles .hit');
    assert.ok(Math.abs(await position()-second)<2);
    assert.ok(await currentOffset()<0);
  }
  await tab.visit(sets+'#acts-2-scripture-set',width,theme);
  await check("q('#acts-2-scripture-set .paired>span a')&&document.querySelectorAll('#acts-2-scripture-set .practice-label').length===1");
  await run("input('Acts 2');click('#category')");
  await check("Number(q('[data-category] small').textContent)===7");
  await run("const opt=Array.from(document.querySelectorAll('[data-category]')).find(e=>e.dataset.category&&+e.lastChild.textContent>0);opt.click()");
  await check("!q('#categories').open&&document.querySelectorAll('.category:not([hidden])').length===1");
  await run("click('#empty');location.hash='disciple-making-lifestyle'");await tab.settle();
  await check("q('#disciple-making-lifestyle .paired>span a[href*=myfriends]')&&document.querySelectorAll('#disciple-making-lifestyle .practice-label').length===1");
  if(width===390){
    for(const boundary of [320,767,768,999,1000]){
      await tab.resize(boundary);
      await run("click('#category')");
      await tab.settle();
      const bounds=await run("const r=box('#categories');return [r.width,r.top,r.bottom]");
      assert.equal(bounds[0],boundary<768?boundary:540);
      if(boundary<768)assert.equal(bounds[2],844);
      else assert.ok(Math.abs((bounds[1]+bounds[2])/2-422)<1);
      await key('Escape');
    }
  }
  console.log('stages, contrast, bookmarks, dialogs, Back/Forward, categories and practice links passed');
 }
} finally{await b.close()}
