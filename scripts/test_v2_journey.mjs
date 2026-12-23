import assert from 'node:assert/strict';
import {browser} from './resource_browser.mjs';
import {setTimeout as delay} from 'node:timers/promises';
const b=await browser('public'), t=await b.tab();
const run=s=>t.run('(()=>{const q=s=>document.querySelector(s),box=s=>q(s).getBoundingClientRect();'+s+'})()');
const check=async(expr,label)=>assert.ok(await run('return '+expr),label||expr);
const click=s=>run('q('+JSON.stringify(s)+').click()');
const type=(text,s='#query')=>run('const input=q('+JSON.stringify(s)+');input.value='+JSON.stringify(text)+';input.dispatchEvent(new Event("input",{bubbles:true}))');
async function navigation(action){
  const before=await t.run('location.href');
  await action();
  for(let i=0;i<100;i++){
    await delay(50);
    try{
      if(await t.run('location.href!=='+JSON.stringify(before)+'&&document.readyState==="complete"')){
        await t.settle();await delay(60);return;
      }
    }catch{}
  }
  throw Error('Navigation stalled at '+before);
}
async function follow(selector){
  await run('q('+JSON.stringify(selector)+').scrollIntoView({block:"center"})');
  await t.settle();
  const top=await run('return box('+JSON.stringify(selector)+').top');
  await navigation(()=>click(selector));
  return async()=>{
    await navigation(()=>t.run('history.back()'));
    const after=await run('return box('+JSON.stringify(selector)+').top');
    assert.ok(Math.abs(after-top)<4,selector+' offset '+top+' -> '+after);
  };
}
const evidence=async(name)=>{if(process.env.E)await t.screenshot(process.env.E+'/'+name+'.png')};
try{
 await t.send('Page.addScriptToEvaluateOnNewDocument',{source:'window.errors=[];addEventListener("error",e=>errors.push(e.message+" "+e.lineno))'});
 for(const sl of [false,true]){
   const home=sl?'/viri/':'/viri/en/',language=sl?'sl':'en';
   const library=home+(sl?'svetopisemski-sklopi':'scripture-sets');
   const meeting=home+(sl?'odkrivanje-svetega-pisma':'discovery-bible-study');
   for(const layout of ['pages','scroll']){
     await t.visit(home,390);
     await run(`sessionStorage.clear();sessionStorage['dbs-v2-layout']=JSON.stringify('${layout}')`);
     await type('I want to start a Bible study');
     await check("q('.result').href.endsWith('?mode=facilitate')");
     const back=await follow('a[href$="#b1-picker"]');
     await check(`q('#picker').open&&box('#b1-picker').height>=44&&box('#suggested summary').height>0&&q('body').matches('.pages')===${layout==='pages'}`);
     await click('#suggested summary');
     await check("box('#suggested .choose').height>=44");
     await back();
     await check("q('#query').value==='I want to start a Bible study'");
   }
   await t.visit(meeting+'?mode=guide#b1-picker',375);
   await delay(120);
   await check("location.search==='?mode=facilitate'&&q('#picker').open&&box('#b1-stage-2').height>0");
   await run('sessionStorage.clear()');
   for(const stage of [1,2,3]){
     await t.visit(home,375);
     await t.visit(meeting+'?mode=guide#b1-stage-'+stage,375);
     await check(`q('body').matches('.full')&&box('#b1-stage-${stage} .question summary').height>0`);
   }
   await t.visit(library,390);
   const destinations=await run(`return (async()=>{
    const targets=catalogue.records.filter(r=>r.k==='set');
    for(const entry of targets){
     const u=new URL(entry.href[${Number(sl)}],location.origin);
     if(u.pathname!==location.pathname)return entry.key;
     history.replaceState(null,'',u);direct();
     await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
     const set=document.getElementById(entry.id),title=set?.querySelector('summary');
     if(!set?.open||!title.offsetHeight||title.getBoundingClientRect().top>=innerHeight||
        title.getBoundingClientRect().bottom<=box('.searchbar').bottom||!set.querySelector('.reading>a[href]')?.offsetHeight)return entry.key;
    }
    return targets.length;
   })()`);
   assert.equal(destinations,78);
   await t.visit(home,390);
   await t.run('sessionStorage.clear()');
   await evidence(language+'-finder');
   await click('#browse');await click('#grow summary');await click('#view');
   await type("I want to hear God's");
   await check("!box('.invitations').height&&!q('.invitations').checkVisibility()");
   if(!sl)await check("box('.result.compact').height===44&&q('.result.compact').href.includes('hearing-god')");
   await t.resize(1280);await t.settle();await check("box('.invitations').height>0");
   await type('zzzzzzzz');await t.resize(375);await t.settle();
   await check("!box('.invitations').height&&q('body').classList.contains('searching')");
   await click('.no-results button');
   await check("!q('#query').value&&q('#browse').ariaExpanded==='true'&&document.activeElement===q('#browse')");
   await check("box('.invitations').height&&!q('#grid').hidden&&q('#grow').open");
   await navigation(()=>click('#language'));
   await check("!q('#grid').hidden&&q('#grow').open");
   await t.visit(library,390);
   for(const id of ['seven-signs-of-john','acts-2-scripture-set','pressures-of-living-alone']){
     await run(`q('#${id}').closest('.category').open=true;q('#${id} summary').click()`);
   }
   await run("scrollTo(0,document.documentElement.scrollHeight)");
   await navigation(()=>click('#language'));
   await check("location.hash==='#pressures-of-living-alone'&&q('#seven-signs-of-john').open&&q('#acts-2-scripture-set').open&&q('#pressures-of-living-alone').open");
   await check("Math.abs(box('#pressures-of-living-alone').top-box('.searchbar').bottom-8)<2");
   await t.visit(home,390);

   await type(sl?'Jn 3,16':'John 3:16');
   await check('q(".result").href.includes("ref=")');
   const backHome=await follow('.result');
   await check('q(".set[open] .hit") && box(".set[open] .hit").top>=box(".searchbar").bottom-2');
   await evidence(language+'-reading');
   const backSet=await follow('.set[open] .hit>a');
   await check('q("#b1-picker span").textContent.includes(new URLSearchParams(location.search).get("ref"))');
   await click('[data-open=settings]');await click('[data-layout=pages]');
   await check('document.body.dataset.stage==="2"&&box("#b1-stage-2 h2").height>0&&q("#b1-stage-2 h2 .tile svg")');
   await click('[data-stage="3"]');await click('#record');await type('DisposableDraft','#people input');
   await check('getComputedStyle(q("#editor")).position==="fixed"');
   await click('#expand');await check('box("#editor").top>=box("header").bottom');await click('#done');
   await click('[data-open=settings]');await click('[data-mode=guide]');
   await check('q("#tips").compareDocumentPosition(q("#b1-passages"))&4');
   await click('[data-open=settings]');await click('[data-mode=facilitate]');
   await click('header button');
   await check('q("#qr svg")&&q("#share input[type=url]").value.includes("set=")&&!JSON.stringify([history.state,location.href,q("#language").href,q("#share input[type=url]").value,localStorage]).includes("DisposableDraft")');
   await check('!q("#include")&&q("#selection p").textContent.includes(new URL(q("#share input[type=url]").value).searchParams.get("ref"))');
   await run('q("#share").close()');
   await check('!errors.length');
   await backSet();await backHome();
   console.log(language,'DBS → Back twice');
   await t.run('sessionStorage.clear()');
   await type(sl?'Bog':'God');
   await click('.more');await check('q(".more").getAttribute("aria-expanded")==="true"');
   await (await follow('.result.child'))();
   await check('q(".more").getAttribute("aria-expanded")==="true"');
   await click('.filter-set');await (await follow('.result'))();
   await check('q(".filter-set").getAttribute("aria-pressed")==="true"');
   await click('.show-all');await click('.show-all');await (await follow('.result:last-child'))();
   await click('#clear');await click('#browse');await click('#view');
   await (await follow('#grid a:nth-child(33)'))();
   await check('!q("#grid").hidden');
   await click('#contact-toggle');
   await check('q("#contact-form iframe").dataset.tallySrc.includes("interes=")&&!q("#contact-panel").hidden');
   console.log(language,'filtered, expanded, all, grid and coaching passed');
   await t.visit(meeting+'?mode=facilitate&first=1&ref=John%203%3A16',390);
   await click('[data-layout=pages]');
   await check('q("#first").checked&&document.body.dataset.stage==="1"&&!q(".returning").getClientRects().length');
   await check('!q("#language").href.includes("set=")');
   await t.visit(meeting+'?mode=guide#dbs-last-step-example',390);
   await check('q("#dbs-last-step-example").open&&q("#dbs-last-step").open');
   await t.visit(library+'#life-principles',390);
   await navigation(()=>click('#life-principles .reading>a'));
   await check('document.body.dataset.stage==="2"&&box("#b1-stage-2 h2").height>0&&q("#b1-stage-2 h2 .tile svg")');
   const ref=await t.run('new URLSearchParams(location.search).get("ref")');
   await click('#save-choice');
   await check('q("#save-choice").getAttribute("aria-pressed")==="true"');
   await navigation(()=>click('#language'));
   await check('q("#b1-picker span").textContent.includes(new URLSearchParams(location.search).get("ref"))');
   assert.notEqual(await t.run('new URLSearchParams(location.search).get("ref")'),ref);
   await check('q("#save-choice").getAttribute("aria-pressed")==="true"');
   await click('#clear-choice');
   await check('!q("#b1-picker .primary")&&JSON.parse(localStorage.getItem("dbs-passages")).length===1');
   await click('#b1-picker');await click('#saved button:last-child');
   await check('!q("#saved button")&&JSON.parse(localStorage.getItem("dbs-passages")).length===0');
   await click('#suggested summary');await click('#suggested .save');
   await check('JSON.parse(localStorage.getItem("dbs-passages")).length===1');
   await click('#saved button:last-child');await check('JSON.parse(localStorage.getItem("dbs-passages")).length===0');await click('#suggested .choose');
   await check('!q("#picker").open');
   for(const theme of ['light','dark']){
     for(const route of [home,library,meeting]){
       await t.visit(route,390,theme);
       if(route===home){await click('#browse');await click('#view')}
       if(route===library){
         await type('Acts 2');
         await check('q(".set:not([hidden])").id==="acts-2-scripture-set"');
         await type('Acts 2:42');
         await check('q(".highlights a").getClientRects().length&&q("#acts-2-scripture-set").hidden');
       }
       if(route===meeting){await click('[data-layout=pages]');await click('[data-stage="3"]');await click('#record')}
       for(const width of [320,330,344,360,375,390,430,700,767,768,999,1000,1024,1280]){
         await t.resize(width,width===1280?720:844);await t.settle();
         const state=await run(`return [errors,document.documentElement.scrollWidth,
          q('#grid')?[getComputedStyle(q('#grid')).gridTemplateColumns.split(' ').length,parseFloat(getComputedStyle(q('#grid span')).fontSize),
          [...document.querySelectorAll('#grid span')].filter(s=>s.scrollWidth>s.clientWidth+1||s.offsetHeight>parseFloat(getComputedStyle(s).lineHeight)*2+1).map(s=>s.textContent)]:null]`);
         assert.deepEqual(state[0],[]);assert.ok(state[1]<=width);
         if(route===home){
           console.log('grid',language,theme,width,...state[2]);
           if([375,390].includes(width))assert.equal(state[2][0],3);
           assert.equal(state[2][1],width>=1000?14:13);assert.deepEqual(state[2][2],[]);
         }
         if(route===meeting){
           await check('(getComputedStyle(q("#editor")).position==="fixed")===(innerWidth<768)');
           if(width<1000)await check('box("#b1-stage-3 h2").height>0&&q("#b1-stage-3 h2 .tile svg")');
           if(width>=1000)await check('Math.abs(box("#editor").width-box("#b1-stage-3").width)<1&&Math.abs(box("#editor").top-box("#b1-stage-3").top)<1');
         }
         if(width===1280)await evidence(language+theme+route.split('/').pop()+'-desktop');
       }
     }
   }
 }
 console.log('Checkpoint browser matrix passed');
}finally{await b.close()}
