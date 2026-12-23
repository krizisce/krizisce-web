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
 for(const [language,path] of templates[2].paths.entries()){
  for(const [width,height] of [[320,640],[320,680],[375,812],[390,844],[844,390],[999,800],[1000,800],[1440,900]]){
   const theme=language?'light':'dark';
   await tab.visit(path,width,theme,'screen',height);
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
   if(width===320){
    await check("box('#b1-stage-3 .question:nth-child(2)').bottom<=box('#editor').top");
    await run("click('#expand')");
    await check("!box('#expand svg').width&&box('#expand svg+svg').width>0");
   }
   await run("click('#done');click('#b1-picker');click('#life-principles summary')");
   await tab.settle();
   await checkHint();
   await check("box('#life-principles').left===box('#picker').left&&box('#life-principles').right===box('#picker').right");
   await check("box('#life-principles .choose>span').x-box('#life-principles .choose').x===15");
   await run("click('#life-principles .choose');click('#invitation');click('header button')");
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
