// Run from the repository root. See content/CREATING-RESOURCES.md.
import fs from 'node:fs';
import {browser} from './resource_browser.mjs';

const pages=['/viri/','/viri/en/',...JSON.parse(fs.readFileSync('content/tools.json')).tools.flatMap(t=>[t.url_sl,t.url_en])];
const references=['/viri/','/viri/en/','/viri/pot-delanja-ucencev','/viri/en/disciple-making-pathway',
  '/viri/zemljevid-oikos','/viri/en/oikos-map','/viri/odkrivanje-svetega-pisma','/viri/en/discovery-bible-study'];
const b=await browser(process.env.RESOURCE_PUBLIC || 'public');
const t=await b.tab();
let failures=0, checks=0;

// Runs in the page after the local fonts and layout have settled.
function audit(reference) {
  const issues=[];
  const one=s=>document.querySelector(s);
  const rect=e=>(typeof e==='string'?one(e):e).getBoundingClientRect();
  const css=e=>getComputedStyle(typeof e==='string'?one(e):e);
  function check(name,expected,actual){
    if(expected!==actual && !(Math.abs(expected-actual)<.1)) issues.push(name+' expected '+expected+', actual '+actual);
  }
  function size(selector,n){check(selector+' type',n,parseFloat(css(selector).fontSize))}
  function gap(a,b,n){check(a+' to '+b,n,rect(b).top-rect(a).bottom)}
  function tap(e){
    if(typeof e==='string')e=one(e);
    e.scrollIntoView({block:'center',behavior:'instant'});
    const r=rect(e),x=r.x+r.width/2,y=r.y+r.height/2;
    const label=e.className||e.outerHTML.slice(0,35);
    for(const [dx,dy] of [[0,-21.5],[0,21.5],[-21.5,0],[21.5,0]]){
      const hit=document.elementFromPoint(x+dx,y+dy);
      if(!hit || !e.contains(hit)) issues.push(label+' expected hit at '+[dx,dy]+', actual '+hit?.outerHTML.slice(0,60));
    }
  }
  function pill(s){
    const e=one(s);
    check(s+' height',32,rect(e).height);
    size(s,14);
    tap(e);
  }
  check('document width',innerWidth,document.documentElement.scrollWidth);
  // Rotated disclosure circles, the training arrows and invisible tap
  // extensions intentionally extend past the label. Measure actual text.
  function textOverflows(element,bounds){
    const range=document.createRange();
    const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
      const node=walker.currentNode;
      if(!node.textContent.trim() || node.parentElement.closest('svg,[aria-hidden=true]'))continue;
      range.selectNodeContents(node);
      for(const line of range.getClientRects()){
        if(line.width && (line.left<bounds.left-1 || line.right>bounds.right+1))return true;
      }
    }
    return false;
  }
  for(const e of document.querySelectorAll('h1,h2,h3,p,summary,button,input,textarea,select,.tool-card,.wrap,.btn,.lang,.tool-desc,li,.step,.top img')){
    if(!e.checkVisibility({contentVisibilityAuto:true,visibilityProperty:true}) || !e.clientWidth ||
       e.closest('template,details:not([open]) > :not(summary)')) continue;
    const r=rect(e);
    const wide=e.scrollWidth>e.clientWidth+1 && !e.matches('input,textarea,select');
    if(r.left< -1 || r.right>innerWidth+1 || (wide && textOverflows(e,r)) ||
       (e.scrollHeight>e.clientHeight+1 && ['clip','hidden'].includes(css(e).overflowY))){
      issues.push(e.tagName+'.'+e.className+' expected unclipped within '+innerWidth+', actual '+[r.left,r.right,e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight]+' '+e.textContent.trim().slice(0,32));
      if(issues.length>6)break;
    }
  }
  const share=one('.dbs-share-guide');
  if(share && !share.hidden){
    const mobile=innerWidth<768;
    check('Facilitate Share parent',mobile?'dbs-controls':'dbs-heading',share.parentElement.className);
    if(mobile){
      const icon=rect(share);
      check('meeting title width',rect('.dbs-heading').width,rect('h1').width);
      check('Share right edge',rect('.dbs-controls').right,icon.right);
      check('Share width',44,icon.width);
      check('Share height',44,icon.height);
      check('Share below modes',true,icon.top>=rect('.dbs-modes').bottom+8);
      if(one('.dbs-first-control')){
        const first=rect('.dbs-first-control');
        check('First meeting and Share centers',first.top+first.height/2,icon.top+icon.height/2);
        check('separate help and Share targets',true,rect('.dbs-first-info').right<=icon.left-8);
      }
    }
  }
  if(!reference)return issues;
  if(one('body.finder,body.meeting')){
    check('header',52,rect('header').height);
    check('logo',30,rect('header img:not([style])').height||rect('header .dark').height);
    check('language',location.pathname.includes('/en/')?'en':'sl',document.documentElement.lang);
    check('title face',true,css('h1').fontFamily.includes('Poppins'));
    tap('header button');
    if(one('.hero')){
      check('finder first',true,rect('.hero').bottom<=rect('#browse').top);
      size('#query',16);
      tap('#browse');
    }else{
      size('h1',30);size('.stage h2',19);size('.question',18);
      tap('[data-open=settings]');
      tap('.question summary');
    }
    return issues;
  }
  check('loaded font',true,document.fonts.check('500 30px Newsreader'));
  check('language',location.pathname.includes('/en/')?'en':'sl',document.documentElement.lang);
  check('header',52,rect('.top').height);
  check('scroll padding',52,parseFloat(css('html').scrollPaddingTop));
  check('logo',30,rect('.top img').height);
  check('logo top',11,rect('.top img').top-rect('.top').top);
  size('h1',30);
  check('title line',32.4,parseFloat(css('h1').lineHeight));
  check('title face',true,css('h1').fontFamily.includes('Newsreader'));
  size('body',16);
  check('side gutters',16,rect('.top img').left);
  const home=!!one('.hero-links');
  gap('.top',home?'.hero-links':'.tool-breadcrumb',12);
  for(const a of document.querySelectorAll('.lang a'))tap(a);
  if(home){
    gap('.hero-links','.hero-panel',10);
    pill('.jump-search');
    pill('.toggle-movements');
    tap('#abide-tools summary');
    one('#abide-tools').open=true;
    const card='#abide .movement-feature .tool-card';
    const list='#abide-tools .tool-cards';
    check('card padding','12px 14px',css(card).padding);
    check('card gap','5px',css(card).gap);
    check('card list gap','8px',css(list).gap);
    check('card width',innerWidth-32,rect(card).width);
    gap(card,list,12);
    size(card+' .tool-title',17);
    size(card+' .tool-desc',14);
    size('.start-help h2',25);
    size('.movement-title',19);
    one('#abide').scrollIntoView({behavior:'instant'});
    check('anchor clearance (nearest CSS pixel)',0,Math.round(rect('#abide').top-rect('.top').bottom));
  }else{
    gap('.tool-breadcrumb','h1',16);
    gap('h1',one('.dbs-controls')?'.dbs-controls':'.ctas',12);
    if(one('.dbs-controls')){
      check('Facilitate','true',one('[data-mode=facilitate]').getAttribute('aria-pressed'));
      size('.dbs-card h2',19);
      size('.dbs-prompts>li>p',18);
      tap('.dbs-share-guide');
      one('.dbs-first-info').click();
      check('help below Share',true,rect('#dbs-first-help').top>=rect(share).bottom);
      share.click();
      check('Share dialog',true,one('.tool-share').open);
      one('.tool-share').close();
      one('[data-mode=guide]').click();
      check('no circle in Full guide',true,share.hidden);
      check('DBS order','tool-pdf-download,dbs-bookmark,tool-share-open',[...document.querySelectorAll('.ctas .btn')].map(e=>e.classList[1]).join());
      pill('.dbs-bookmark');
    }
    const actions=[...document.querySelectorAll('.ctas .btn')];
    for(const e of actions)check('same action row',rect(actions[0]).top,rect(e).top);
    pill('.ctas .btn');
    pill('.ctas .tool-share-open');
    if(one('.step')){
      gap('.ctas','.intro p',16);
      size('.step h3',19);
      size('.step .n',22.8);
      size('.step p',16);
      check('step paragraph width',innerWidth-60,rect('.step p').width);
      check('process padding','28px',css('.process-section').paddingTop);
      size('.tool-related h2',22);
    }else if(one('.overview-diagram')){
      check('unconstrained title',innerWidth-32,rect('h1').width);
      const range=document.createRange();
      range.selectNodeContents(one('h1'));
      const lines=new Set([...range.getClientRects()].filter(r=>r.width).map(r=>r.top));
      check('natural title lines',lines.size,rect('h1').height/32.4);
      size('.pathway-movements .head h2',19);
    }
  }
  tap('.theme-choice');
  const inset=parseFloat(getComputedStyle(one('.theme-pill'),'::before').top);
  check('visible theme',32,rect('.theme-choice').height-2*inset);
  size('.theme-choice',14);
  return issues;
}

function enlarge(){
  // Model text-only enlargement, including px-based labels. Read all sizes before writing.
  const nodes=[...document.querySelectorAll('body *')].filter(e=>e instanceof HTMLElement && e.clientWidth);
  const sizes=nodes.map(e=>2*parseFloat(getComputedStyle(e).fontSize));
  nodes.forEach((e,i)=>e.style.fontSize=sizes[i]+'px');
}
async function test(path,width,theme,reference=false,height=844,large=false){
  const label=[path,path.includes('/en/')?'en':'sl',width+'x'+height,theme,large?'200%':'100%'].join(' ');
  try{
    await t.visit(path,width,theme,'screen',height);
    if(large){
      await t.run(`document.querySelectorAll('details').forEach(e=>e.open=true);(${enlarge})()`);
      await t.settle();
    }
    if(await t.run('document.documentElement.dataset.theme')!==theme)throw Error('expected '+theme+' theme, actual '+await t.run('document.documentElement.dataset.theme'));
    const issues=await t.run('('+audit+')('+reference+')');
    for(const issue of issues)console.error(label,issue);
    if(issues.length)failures++;
    checks++;
  }catch(error){console.error(label,error.message); failures++}
}
try{
  if(!process.argv.includes('--sweep')){
    for(const width of [390,320,375,430])for(const theme of ['light','dark']){
      for(const path of references)await test(path,width,theme,true);
    }
  }
  if(!process.argv.includes('--references')){
    for(const path of pages){
      await test(path,320,'light');
      await test(path,390,'dark');
      await test(path,700,'light',false,360);
    }
    for(const path of [...references,'/viri/sejmo-myfriends','/viri/en/root-myfriends','/viri/izzivi',
      '/viri/en/challenges','/viri/svetopisemski-sklopi','/viri/en/scripture-sets','/viri/pesmarica',
      '/viri/en/hymnal','/myfriends','/en/myfriends','/ITGM','/en/ITGM']){
      await test(path,320,'dark',false,640,true);
    }
    for(const path of references){
      for(const width of [360,361,431,440,441,699,701,767,768])await test(path,width,'light');
    }
  }
  console.log(checks,'browser cases,',failures,'failed');
  if(failures)process.exitCode=1;
}finally{await b.close()}
