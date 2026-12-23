'use strict';
const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
const lang=Number(document.documentElement.lang==='sl');
const labels=JSON.parse($('#labels').textContent);
const engine=resourceSearch(catalogue,lang);
const records=new Map(catalogue.records.map(r=>[r.key,r]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const wide=matchMedia('(min-width: 1000px)');
const field=$('#query'), clearButton=$('#clear');
const root=document.documentElement;
const returning=performance.getEntriesByType('navigation')[0]?.type==='back_forward';
const visit=returning?history.state?.view:null;
function store(type,key,value){
  try{
    if(value===undefined)return JSON.parse(window[type].getItem(key));
    window[type].setItem(key,JSON.stringify(value));
    return true;
  }catch{return null}
}
function node(tag,text,cls){
  const el=document.createElement(tag);
  if(text!=null)el.textContent=text;
  if(cls)el.className=cls;
  return el;
}
const sticky=()=> $('header').offsetHeight+($('.sets .searchbar')?.offsetHeight||0);
function measure(){
  root.style.setProperty('--top', $('header').offsetHeight+'px');
  root.style.setProperty('--inset',sticky()+'px');
}
new ResizeObserver(measure).observe($('header'));
if($('.searchbar'))new ResizeObserver(measure).observe($('.searchbar'));
measure();

let pending;
for(const type of ['touchstart','wheel','pointerdown','keydown']){
  document.addEventListener(type,()=>pending=null,{capture:true,passive:true});
}
function reveal(trigger,body,settled){
  const host=trigger.closest('.dialog-body')||(wide.matches&&trigger.closest('#library'))||window;
  const scroll=()=>host===window?scrollY:host.scrollTop;
  const y=scroll(),token=pending={};
  requestAnimationFrame(async()=>{
    await (settled||Promise.allSettled(body.getAnimations().map(a=>a.finished)));
    if(pending!==token||Math.abs(y-scroll())>1||!body.getClientRects().length)return;
    const rect=trigger.getBoundingClientRect();
    const box=host===window?{top:sticky(),bottom:visualViewport?.height||innerHeight}:host.getBoundingClientRect();
    const bar=host.id==='library'?$('#collection>.actions'):host===window&&!wide.matches?$('.pages nav'):null;
    const top=box.top,bottom=box.bottom-(bar?.offsetHeight||0);
    if(rect.top>=bottom||rect.bottom<=top||rect.top>=top-1&&body.getBoundingClientRect().bottom<=bottom+1)return;
    host.scrollBy({top:rect.top-top-6,behavior:reduce.matches?'instant':'smooth'});
  });
}

// Keep native summaries and keyboard activation. During a reversal start at the painted
// height. The natural end height follows nested notes, font loading and text reflow.
const folds=new Map();
function disclose(el,opening,display){
  const details=el.matches('details');
  const from=el.getBoundingClientRect().height;
  folds.get(el)?.finish();
  const content=details?[...el.children].filter(c=>!c.matches('summary')):[el];
  const setOpen=value=>{if(details)el.open=value;else display(value)};
  const duration=opening?240:190;
  if(reduce.matches){setOpen(opening);return Promise.resolve()}
  setOpen(true);
  el.classList.toggle('closing',!opening);
  el.classList.add('folding');
  for(const part of content)part.inert=!opening;
  const easing=el.animate([{},{}],{duration,easing:'cubic-bezier(.22,.7,.25,1)'});
  return new Promise(resolve=>{
    const fold={finish(){
      if(folds.get(el)!==fold)return;
      folds.delete(el);
      easing.cancel();
      el.style.removeProperty('height');
      el.classList.remove('closing','folding');
      for(const part of content)part.inert=false;
      setOpen(opening);
      resolve();
    }};
    folds.set(el,fold);
    function frame(){
      if(folds.get(el)!==fold)return;
      const progress=easing.effect.getComputedTiming().progress;
      if(progress===null||progress===1||!el.isConnected||reduce.matches){fold.finish();return}
      el.style.height='auto';
      const target=opening?el.getBoundingClientRect().height:details?$('summary',el).getBoundingClientRect().height+el.clientTop:0;
      el.style.height=from+(target-from)*progress+'px';
      requestAnimationFrame(frame);
    }
    frame();
  });
}
function toggleSection(el,opening,autoReveal=true){
  const summary=$('summary',el);
  const settled=disclose(el,opening);
  if(opening&&autoReveal)reveal(summary,el,settled);
  return settled;
}

// Reserve only a scrollbar that was already present. Keep the native modal in the
// top layer through the reverse animation, including on browsers without allow-discrete.
function showDialog(dialog,trigger=document.activeElement){
  if(!$('dialog[open]')){
    root.classList.toggle('reserve-scroll',innerWidth>root.clientWidth);
    root.classList.add('locked');
  }
  dialog._exit?.cancel();
  dialog._exit=null;
  dialog._return=trigger;
  dialog._scroll=scrollY;
  if(!dialog.open)dialog.showModal();
  if(scrollY!==dialog._scroll)scrollTo({top:dialog._scroll,behavior:'instant'});
  $('.dialog-body',dialog).scrollTop=0;
  if(!reduce.matches){
    dialog._entry?.cancel();
    dialog._entry=dialog.animate(dialogFrames(),{duration:dialogTime(),easing:'ease-out'});
  }
}
const sheet=matchMedia('(max-width:767px)');
const dialogTime=()=>sheet.matches?240:210;
const dialogFrames=()=>[sheet.matches?{transform:'translateY(100%)'}:{transform:'translateY(16px)',opacity:0},{transform:'translateY(0)',opacity:1}];
function dismiss(dialog,value='',after){
  if(!dialog.open){after?.();return}
  if(dialog._exit)return;
  const finish=()=>{
    dialog._exit=null;
    dialog.close(value);
    if(!$('dialog[open]'))root.classList.remove('locked','reserve-scroll');
    if(!after&&dialog._return?.isConnected){
      dialog._return.focus({preventScroll:true});
      if(scrollY!==dialog._scroll)scrollTo({top:dialog._scroll,behavior:'instant'});
    }
    after?.();
  };
  if(reduce.matches){finish();return}
  const frames=dialogFrames().reverse();
  if(dialog._entry?.playState==='running'){
    const style=getComputedStyle(dialog);
    frames[0]={transform:style.transform,opacity:style.opacity};
    dialog._entry.cancel();
  }
  const exit=dialog._exit=dialog.animate(frames,{duration:dialogTime(),easing:'ease-in'});
  exit.finished.then(()=>{if(dialog._exit===exit)finish()},()=>{});
}
for(const dialog of $$('dialog')){
  const outside=e=>{
    const r=dialog.getBoundingClientRect();
    return e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);
  };
  let backdrop=false;
  dialog.addEventListener('pointerdown',e=>backdrop=outside(e));
  dialog.addEventListener('click',e=>{if(backdrop&&outside(e))dismiss(dialog);backdrop=false});
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss(dialog)});
  dialog.addEventListener('submit',e=>{
    if(e.target.method==='dialog'){e.preventDefault();dismiss(dialog,e.submitter?.value)}
  });
  dialog.addEventListener('close',()=>{
    if(!$('dialog[open]'))root.classList.remove('locked','reserve-scroll');
  });
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('dialog[open]')&&e.target===field&&field.value){
    e.preventDefault();clearButton.click();
  }
});
document.addEventListener('click',e=>{
  const summary=e.target.closest('summary');
  if(summary&&!e.defaultPrevented&&!e.target.closest('a,button,input')){
    e.preventDefault();
    const section=summary.parentNode;
    toggleSection(section,!section.open||section.classList.contains('closing'));
  }
  if(e.target.closest('[data-collapse]')){
    const details=e.target.closest('details');
    toggleSection(details,false);
    $('summary',details).focus({preventScroll:true});
    details.scrollIntoView({block:'start'});
  }
  const button=e.target.closest('[data-open]');
  if(button)showDialog(document.getElementById(button.dataset.open),button);
  const share=e.target.closest('[data-share]');
  if(share)openShare(share);
});
document.addEventListener('toggle',e=>{
  if(e.target.matches('details:not([open])'))for(const child of $$('.example',e.target))child.open=false;
},true);
$('#contact-toggle')?.addEventListener('click',e=>reveal(e.currentTarget,document.getElementById(e.currentTarget.getAttribute('aria-controls'))));
const shareDialog=$('#share');
let shareURL=()=>new URL(location.pathname,location.origin);
function updateShare(fragment){
  const url=shareURL();
  url.hash=fragment;
  $('input[type=url]',shareDialog).value=url.href;
  $('#qr').replaceChildren();
  if(typeof qrcode==='function'){
    const qr=qrcode(0,'M');
    qr.addData(url.href);qr.make();
    $('#qr').innerHTML=qr.createSvgTag(4,16);
  }
}
function openShare(trigger){
  const fragment=trigger.dataset.share;
  $('#share-heading').textContent=fragment?$('summary b',document.getElementById(fragment)).textContent:$('.title h1')?.textContent||labels['ui/resources'];
  $('#selection').replaceChildren();
  $('p',shareDialog).textContent='';
  shareDialog.dispatchEvent(new Event('prepare'));
  updateShare(fragment);
  showDialog(shareDialog,trigger);
}
$('#copy').onclick=async()=>{
  const input=$('input[type=url]',shareDialog);
  let status='ui/link-copied';
  try{await navigator.clipboard.writeText(input.value)}
  catch{input.select();status='ui/copy-the-selected-link'}
  $('[role=status]',shareDialog).textContent=labels[status];
};
if($('#print'))$('#print').onclick=()=>dismiss(shareDialog,'',()=>window.print());
clearButton.onclick=()=>{field.value='';field.dispatchEvent(new Event('input'));field.focus({preventScroll:true})};
field.oninput=()=>clearButton.hidden=!field.value;
function markedReading(){
  const target=document.getElementById(location.hash.slice(1));
  const ref=new URLSearchParams(location.search).get('ref');
  if(!ref||!target?.matches('.set')||target.closest('dialog'))return;
  const reading=$$('.reading',target).find(r=>r.dataset.ref===ref);
  reading?.classList.add('hit');
  return reading;
}
function direct(){
  const target=document.getElementById(location.hash.slice(1));
  if(!target||target.closest('dialog'))return;
  for(let el=target;el;el=el.parentElement)if(el.matches('details'))el.open=true;
  const reading=markedReading();
  const group=target.matches('.group')?target:target.matches('#leaders,#start')?target.nextElementSibling:null;
  const place=group?$('summary',group):reading||target;
  document.fonts.ready.then(()=>requestAnimationFrame(()=>{
    measure();
    place.scrollIntoView({block:'start'});
    // The next Tab reaches the reference. Do not draw a focus ring on a non-control.
    if(!place.matches('summary'))place.tabIndex=-1;
    place.focus({preventScroll:true});
  }));
}
window.addEventListener('hashchange',direct);
let getView=()=>({});
if($('.sets'))history.scrollRestoration='manual';
function anchorRow(){
  const rows=$$('#sets .reading'),inset=sticky();
  const visible=r=>r.getClientRects().length&&r.getBoundingClientRect().bottom>inset&&r.getBoundingClientRect().top<innerHeight;
  const focus=document.activeElement?.closest('.reading');
  const row=focus&&visible(focus)?focus:rows.find(visible);
  if(!row)return;
  const group=row.closest('.set,.highlights');
  return {id:group.id||group.dataset.id,index:$$('.reading',group).indexOf(row),
          preview:group.matches('.highlights'),offset:row.getBoundingClientRect().top-sticky()};
}
function restorePosition(view){
  measure();
  const a=view.anchor;
  const set=a&&document.getElementById(a.id);
  const group=a?.preview?set?.nextElementSibling:set;
  const row=group&&$$('.reading',group)[a.index];
  if(row?.getClientRects().length)scrollBy(0,row.getBoundingClientRect().top-sticky()-a.offset);
  else scrollTo(0,view.y);
}
window.addEventListener('pagehide',()=>{
  const open=$$('details[open][id]').map(el=>el.id);
  history.replaceState({view:{open,y:scrollY,...getView()}},'');
});
window.addEventListener('pageshow',async e=>{
  const view=e.persisted?history.state?.view:visit;
  if(!view){if(!e.persisted)direct();return}
  if(!e.persisted)for(const id of view.open){
    const details=document.getElementById(id);
    if(details)details.open=true;
  }
  await document.fonts.ready;
  if(!e.persisted)document.dispatchEvent(new Event('restore-view'));
  if($('.sets')){
    markedReading();
    // Wait for restored form values and both sticky bars before using the row offset.
    requestAnimationFrame(()=>requestAnimationFrame(()=>restorePosition(view)));
  }else if(!e.persisted)scrollTo(0,view.y);
});

// The full library and meeting picker use the same search and passage rows.
if($('#sets')){
  const select=$('#category'), sets=$$('.set'), categories=$$('.category');
  const plural=new Intl.PluralRules(root.lang);
  const options=$$('[data-category]');
  let before;
  select.value=visit?.category||'';
  for(const button of options)button.onclick=()=>{
    select.value=button.dataset.category;
    dismiss($('#categories'),'',()=>{
      filter();
      select.focus({preventScroll:true});
      if($('.sets'))$('#sets').scrollIntoView({block:'start'});
    });
  };
  function filter(){
    for(const [el,fold] of folds)if(el.closest('#sets,#suggested'))fold.finish();
    const query=field.value.trim();
    const active=query||select.value;
    if(active&&!before)before=$$('#sets details[open]');
    const matches=new Map(engine.find(query,'set').map((x,order)=>[x.a.id,{...x,order}]));
    const rank=set=>matches.get(set.id)?.order??Infinity;
    for(const button of options){
      const id=button.dataset.category,active=id===select.value;
      const count=sets.filter(s=>(!id||s.closest('.category').id===id)&&(!query||matches.has(s.id))).length;
      button.setAttribute('aria-pressed',active);
      $('small',button).textContent=count;
      if(active)$('span',select).textContent=$('span',button).textContent;
    }
    let count=0;
    for(const set of sets){
      const match=matches.get(set.id);
      set.hidden=!!(query&&!match||select.value&&set.closest('.category').id!==select.value);
      if(!set.hidden)count++;
      if(set.nextElementSibling?.matches('.highlights'))set.nextElementSibling.remove();
      const hits=node('div',null,'highlights');
      if(match||!set.hidden){
        for(const row of $$('.reading',set)){
          const hit=match?.hits?.includes(row.dataset.ref);
          row.classList.toggle('hit',!!hit);
          if(hit)hits.append(row.cloneNode(true));
        }
      }
      set.classList.toggle('matched',!!hits.childElementCount);
      if(hits.childElementCount){
        hits.dataset.id=set.id;
        set.after(hits);
      }
    }
    for(const cat of categories){
      const members=sets.filter(s=>cat.contains(s));
      for(const set of members.sort((a,b)=>rank(a)-rank(b))){
        const adjacent=set.nextElementSibling;
        $('.entries',cat).append(set);
        if(adjacent?.matches('.highlights'))set.after(adjacent);
      }
      cat.hidden=!$('.set:not([hidden])',cat);
      if(active)cat.open=!cat.hidden;
    }
    const best=cat=>rank($('.set',cat));
    for(const cat of [...categories].sort((a,b)=>best(a)-best(b)))$('#sets').append(cat);
    if(!active&&before){
      for(const d of [...sets,...categories])d.open=before.includes(d);
      before=null;
    }
    $('#count').textContent=labels['counts/set/'+plural.select(count)].replace('{n}',count);
    $('#empty').hidden=count>0;
    if($('#suggested')){
      $('#suggested').hidden=$('.browse-label').hidden=!!active;
      select.classList.toggle('filtered',!!select.value);
      select.setAttribute('aria-label',$('span',select).textContent);
      $('#picker .dialog-body').scrollTop=0;
    }
    markedReading();
    document.dispatchEvent(new Event('filtered'));
  }
  $('#empty').onclick=()=>{select.value='';clearButton.click()};
  field.addEventListener('input',()=>{
    filter();
    if($('.sets')&&$('.searchbar').getBoundingClientRect().top<=sticky()-$('.searchbar').offsetHeight+1){
      $('#sets').scrollIntoView();
    }
  });
  filter();
  if($('.sets')){
    getView=()=>({category:select.value,anchor:anchorRow()});
    document.addEventListener('restore-view',filter);
    function follow(){
      for(const cat of categories){
        const current=$$('.set[open]:not([hidden])',cat).find(el=>{
          const rect=el.getBoundingClientRect();return rect.top<sticky()&&rect.bottom>sticky()
        });
        $('.active-title',cat).textContent=current?$('b',current).textContent:'';
      }
    }
    addEventListener('resize',follow);
    addEventListener('scroll',follow,{passive:true});
    document.addEventListener('toggle',follow,true);
    $('#language').onclick=e=>{
      const open=$$('.set[open]').find(s=>s.getBoundingClientRect().bottom>sticky())||$('.set[open]')||$('.category[open]');
      if(open)e.currentTarget.hash=open.id;
    };
  }
}

// A wrapped heading uses the unused part of its first line, never a centered rule.
const ruled=$$('.stage-title>span+span,.guide-subtitle,.browse-label');
function rulePosition(el){
  const range=document.createRange();
  range.selectNodeContents(el);
  const first=range.getClientRects()[0];
  if(first)el.style.setProperty('--line-start',Math.min(el.clientWidth,first.right-el.getBoundingClientRect().left+11)+'px');
}
const ruledSize=new ResizeObserver(entries=>entries.forEach(e=>rulePosition(e.target)));
for(const el of ruled)ruledSize.observe(el);
document.fonts.ready.then(()=>ruled.forEach(rulePosition));
