// Contracts shared by the standalone library and the two DBS reading layouts.
import assert from 'node:assert/strict';
import {browser} from './resource_browser.mjs';
import {templates} from './resource_v2_templates.mjs';

const browserInstance=await browser('public'),tab=await browserInstance.tab();
const run=s=>tab.run(`(()=>{
 const q=s=>document.querySelector(s),box=s=>q(s).getBoundingClientRect(),click=s=>q(s).click();
 const input=value=>{q('#query').value=value;q('#query').dispatchEvent(new Event('input'))};
 ${s}
})()`);
const check=async expression=>assert.ok(await run('return '+expression),expression);
async function checkHint(){
 await tab.settle();
 const [used,available]=await run(`const field=q('#query'),ctx=document.createElement('canvas').getContext('2d');
  ctx.font=getComputedStyle(field).font;return [ctx.measureText(field.placeholder).width,field.clientWidth]`);
 assert.ok(used>0&&used<=available,[used,available].join('/'));
}
try{
 for(const path of templates[1].paths){
  for(const theme of ['dark','light']){
   await tab.visit(path,390,theme,'screen',844);
   await check("box('.category>summary').left===0&&box('.category>summary').right===document.documentElement.clientWidth");
   await check("getComputedStyle(q('.category')).borderTopWidth==='0px'");
   await run("input('Acts 2')");
   await check("getComputedStyle(q('.category:not([hidden])')).borderTopWidth==='0px'");
   await run("click('#clear')");
   const audit=await run(`
    const all=s=>[...document.querySelectorAll(s)];
    const sets=all('.set');
    for(const el of all('.category,.set'))el.open=true;
    const groups=Object.fromEntries(sets.map(el=>[el.id,el.querySelectorAll('.passage-card h4').length]).filter(([,n])=>n));
    const invalid=sets.filter(el=>{
      const p=el.querySelector('.set-body>p'),hint=el.querySelector('.set-body>small');
      return !p||p.offsetWidth!==hint.offsetWidth||getComputedStyle(p).color!==getComputedStyle(document.body).color||
       el.querySelector('summary small').offsetWidth||el.querySelector('summary').offsetWidth!==document.documentElement.clientWidth||
       el.querySelector('.set-body').offsetWidth!==document.documentElement.clientWidth||
       !el.querySelector(':scope>[data-collapse]')||el.querySelectorAll('.passage-card').length!==1
    });
    return [all('.category>.category-end>[data-collapse]').length,sets.length,all('.long.set').length,invalid.map(el=>el.id),groups,
      ...['acts-2-scripture-set','disciple-making-lifestyle'].map(id=>{
        const paired=all('#'+id+' .paired');
        return [paired.length,paired.filter(r=>r.firstElementChild.offsetWidth===r.offsetWidth).length]
      })]`);
   console.log(path,theme,audit);
   assert.deepEqual(audit,[12,78,14,[],{'seven-signs-of-john':2,'beginning-with-jesus':4,'foundations-of-faith':9,
      'the-one-another-life':5,'acts-2-scripture-set':3,'disciple-making-lifestyle':5},[18,5],[19,6]]);
   await check(`[...document.querySelectorAll('.category-end button')].every(b=>
     b.textContent===(document.documentElement.lang==='sl'?'Strni vse':'Collapse all')&&
     b.ariaLabel.includes(b.closest('.category').querySelector('summary b').textContent))`);
   await check("[...document.querySelectorAll('.paired>span a')].every(a=>a.offsetHeight>=44&&a.offsetLeft>=a.parentElement.previousElementSibling.offsetWidth)");
   if(path.includes('/en/'))await check("[...document.querySelectorAll('#acts-2-scripture-set .paired>span a span')].filter(a=>/3 Circles Diagram|Spiritual Breathing/.test(a.textContent)).every(a=>a.getClientRects().length===1)");
   await run("click('#seven-signs-of-john>[data-collapse]')");
   await check("document.activeElement===q('#seven-signs-of-john summary')&&!q('#seven-signs-of-john').open&&box('#seven-signs-of-john').top>=box('.searchbar').bottom");
   await run("q('#seven-signs-of-john').closest('.category').querySelector(':scope>.category-end>[data-collapse]').click()");
   await check("document.activeElement===q('#seven-signs-of-john').closest('.category').querySelector('summary')&&!q('#seven-signs-of-john').closest('.category').querySelector('.set[open]')&&q('#acts-2-scripture-set').open");
  }
 }
 for(const [language,path] of templates[2].paths.entries()){
  for(const [width,height] of [[320,640],[320,680],[375,812],[375,844],[768,900],[390,844],[844,390],[999,800],[1000,800],[1440,900]]){
   const theme=language?'light':'dark';
   await run("sessionStorage.clear()");   await tab.visit(path,width,theme,'screen',height);
   await check('!location.search');
   await run("click('#invitation');click('.intro summary');click('.facilitator summary')");
   await tab.settle();
   await check("location.search==='?mode=guide'&&document.body.classList.contains('full')");
   await check("box('.intro-body>div').width<=640&&box('.facilitator .note').width<=640");
   await check("document.documentElement.scrollWidth<=document.documentElement.clientWidth");
   await check("getComputedStyle(q('#related-heading')).fontSize===(innerWidth>=768?'30px':'22px')");
   await check("q('#related-heading .trio').children.length===3&&box('.related-more').height>=44&&box('.related-connect').height>=44");
   await check("Math.abs(box('.related-more').right-box('.related-actions').right)<1");
   const rules=await run(`return [...document.querySelectorAll('.guide-subtitle,.ruled,#related-heading')].map(el=>{
     const range=document.createRange(),style=getComputedStyle(el,':after');
     const line=el.getBoundingClientRect().left+parseFloat(style.left);
     range.selectNodeContents(el);
     if(el.querySelector('.trio'))range.setEndBefore(el.querySelector('.trio'));
     const rects=[...range.getClientRects()].filter(r=>r.width);
     return [parseFloat(style.width),Math.min(...rects.filter(r=>r.top<el.getBoundingClientRect().top+parseFloat(style.top)).map(r=>line-r.right))];
   })`);
   assert.equal(rules.length,5);
   assert.ok(rules.every(([length,gap])=>length>0&&gap>5),JSON.stringify(rules));
   if(width>=1000)await check("Math.abs(box('.facilitator').x-box('.questions').x)<1&&box('.intro-body>b').width>0");
   await run("click('.passage-set summary');click('.passage-set [data-collapse]')");
   await check("!q('.passage-set').open");
   await run("click('[data-open=settings]');click('[data-mode=facilitate]');click('#record')");
   await tab.settle();
   if(width<768){
    const geometry=await run(`return [box('header').bottom,...[1,2,3].map(i=>{
      const r=box('#b1-stage-3 .question:nth-child('+i+')');return [r.top,r.bottom]
    }),box('#editor').top,box('#editor summary').height]`);
    console.log(path,width,height,'header, prompts, sheet, reminder',geometry);
    const [bar,first,,last,sheet,reminder]=geometry;
    assert.ok(Math.abs(first[0]-bar-6)<1&&reminder===48);
    if(height-last[1]>=224)assert.ok(Math.abs(sheet-last[1]-8)<1);
    const glyphs=await run(`return [...document.querySelectorAll('#expand svg,#people button svg,#add svg')].map(svg=>{
      const drawing=q(svg.querySelector('use').getAttribute('href'));
      return drawing.querySelector('path')&&svg.getBoundingClientRect().width?drawing.innerHTML.split(' / ')[1].split(' ')[0]:null;
    })`);
    assert.deepEqual(glyphs,['arrows-maximize',null,'user-minus','user-plus']);
    await run("click('#expand');click('#add')");
    await check("!box('#expand svg').width&&box('#expand svg+svg').width>0&&q('#expand').ariaExpanded==='true'");
    await check("q(q('#expand svg+svg use').getAttribute('href')).innerHTML.includes(' / arrows-minimize ')");
    await run("const name=q('#people fieldset:last-child input');name.focus();name.scrollIntoView({block:'center'});click('#expand')");
    await check("q('#expand').ariaExpanded==='false'&&box('#people fieldset:last-child input').top>=box('#editor .dialog-head').bottom&&box('#people fieldset:last-child input').bottom<=box('#editor').bottom");
    await check("Math.abs(box('#editor').top-"+sheet+")<1");
   }else{
    await check("box('#editor').top-box('#b1-stage-3 .question:nth-child(3)').bottom>=16&&getComputedStyle(q('.response-boundary')).borderTopWidth==='1px'");
   }
   await run("click('#done');click('#b1-picker');click('#life-principles summary')");
   await tab.settle();
   await checkHint();
   await check("box('#life-principles').left===box('#picker').left&&box('#life-principles').right===box('#picker').right");
   await check("box('#life-principles .choose>span').x-box('#life-principles .choose').x===15");
   await run("click('#life-principles .choose');click('#invitation');click('header button')");
   await check("box('#guide-selection').height>0&&q('#guide-selection').textContent===q('#selection p').textContent");
   await check("q('#share input[type=url]').value===location.href&&location.search.includes('mode=guide&set=life-principles&ref=')");
   await check("!q('#share input[type=checkbox]')&&q('#selection p').textContent.includes(new URL(location.href).searchParams.get('ref'))");
   await tab.visit(templates[1].paths[language],width,theme,'screen',height);
   await checkHint();
   await run("click('#category');click('[data-category=sets-men]');input('moskost');q('#masculinity').open=true");
   await check("q('#category').ariaLabel===q('#category span').textContent");
   if(language){
    await run("q('#masculinity .reading:nth-child(6) a').scrollIntoView()");
    const [x,y]=await run("return [box('#query').x+32,box('#query').y]");
    for(const type of ['mousePressed','mouseReleased']){
     await tab.send('Input.dispatchMouseEvent',{type,x,y:y+22,button:'left',clickCount:1});
    }
    await run("q('#query').setSelectionRange(7,7)");
    // Native edits reveal the caret after the input handler. Synthetic input skips that scroll.
    for(const text of ['moskos','moskost','']){
     if(text==='moskos'){
      for(const type of ['keyDown','keyUp'])await tab.send('Input.dispatchKeyEvent',{type,key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8});
     }else if(text)await tab.send('Input.insertText',{text:'t'});
     else await run("click('#clear')");
     await tab.settle();
     await check("q('#query').value==='"+text+"'");
     await check("document.activeElement===q('#query')&&Math.abs(box('#query').y-"+y+")<1");
     await check("Math.abs(box('#sets').top-box('.searchbar').bottom)<1");
    }
   }
   await run("click('#category');click('[data-category=\"\"]')");
   await check("q('#category').ariaLabel===q('[data-category] span').textContent");
   console.log(path,width,height,'reading, picker, public mode, filter and rule geometry passed');
  }
 }
}finally{await browserInstance.close()}
