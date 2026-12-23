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

let pending,gesture=0;
for(const type of ['touchstart','wheel','pointerdown','keydown']){
  document.addEventListener(type,()=>{pending=null;gesture++},{capture:true,passive:true});
}
// Read expanded geometry before the first painted frame. The fold owns the clock.
// A fresh gesture releases just the scroll axis, even while the body keeps growing.
function reveal(trigger,body){
  const host=trigger.closest('.dialog-body')||(matchMedia('(max-width:767px)').matches&&trigger.closest('#editor'))||
    (wide.matches&&trigger.closest('#library'))||window;
  const start=host===window?scrollY:host.scrollTop;
  const viewport=window.visualViewport;
  const offset=viewport?.offsetTop||0;
  let top=offset,bottom=offset+(viewport?.height||innerHeight);
  if(host===window){
    top+=sticky();
    const sheet=matchMedia('(max-width:767px)').matches&&$('.editing>#editor:not([hidden])');
    const bar=!wide.matches&&$('.pages nav');
    const obstruction=sheet||bar;
    if(obstruction?.offsetHeight)bottom=Math.min(bottom,obstruction.getBoundingClientRect().top);
    else bottom-=parseFloat(getComputedStyle(root).getPropertyValue('--safe-bottom'))||0;
  }else{
    const box=host.getBoundingClientRect();
    top=Math.max(top,box.top);
    bottom=Math.min(bottom,box.bottom);
    if(host.id==='library')bottom-=$('#collection>.actions').offsetHeight;
    if(host.id==='editor')top+=$('.dialog-head',host).offsetHeight;
  }
  const rect=trigger.getBoundingClientRect();
  if(rect.top>=bottom||rect.bottom<=top)return;
  // Only nested help owns a question. Never promote a child to an entire stage or category.
  const owner=body.parentElement.closest('.question')?.getBoundingClientRect();
  const unit=owner&&owner.height+6<=bottom-top?owner:{top:rect.top,bottom:body.getBoundingClientRect().bottom};
  if(unit.top>=top-1&&unit.bottom<=bottom+1)return;
  const token=pending={},delta=unit.top-top-6;
  return progress=>{
    if(pending!==token)return;
    // The browser clamps the instant offset to the currently available range.
    host.scrollTo({top:start+delta*progress,behavior:'instant'});
    if(progress===1)pending=null;
  };
}

// Keep native summaries and keyboard activation. During a reversal start at the painted
// height. The natural end height follows nested notes, font loading and text reflow.
const folds=new Map();
function disclose(el,opening,display,trigger,from=el.getBoundingClientRect().height){
  pending=null;
  const details=el.matches('details');
  folds.get(el)?.finish();
  const content=details?[...el.children].filter(c=>!c.matches('summary')):[el];
  const setOpen=value=>{
    if(details){el.open=value;el.syncHits?.()}
    else display(value);
  };
  const duration=opening?240:190;
  const alignment=()=>el.alignFold?.(opening)??(opening&&trigger?reveal(trigger,el):null);
  if(reduce.matches){
    setOpen(opening);
    alignment()?.(1);
    return Promise.resolve();
  }
  // A closed intro restores its short copy. Measure the final layout without
  // closing the live disclosure (which can clamp scrolling or move focus).
  let closedHeight;
  if(!opening&&el.matches('.intro,.set,.category,.passage-set')){
    const probe=el.cloneNode(false);
    probe.open=false;
    probe.inert=true;
    probe.removeAttribute('id');
    const parent=el.parentElement;
    const style=getComputedStyle(parent);
    const width=parent.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
    probe.style.cssText='position:absolute;visibility:hidden;width:'+width+'px';
    probe.append($('summary',el).cloneNode(true));
    el.before(probe);
    closedHeight=probe.getBoundingClientRect().height;
    probe.remove();
  }
  setOpen(true);
  el.style.height='auto';
  const align=alignment();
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
      align?.(1);
      resolve();
    }};
    folds.set(el,fold);
    function frame(){
      if(folds.get(el)!==fold)return;
      const progress=easing.effect.getComputedTiming().progress;
      if(progress===null||progress===1||!el.isConnected||reduce.matches){fold.finish();return}
      el.style.height='auto';
      const target=opening?el.getBoundingClientRect().height:details?closedHeight??($('summary',el).getBoundingClientRect().height+el.clientTop):0;
      el.style.height=from+(target-from)*progress+'px';
      align?.(progress);
      requestAnimationFrame(frame);
    }
    frame();
  });
}
function toggleSection(el,opening,autoReveal=true){
  return disclose(el,opening,null,autoReveal?$('summary',el):null);
}

// Reserve only a scrollbar that was already present. Keep the native modal in the
// top layer through the reverse animation, including on browsers without allow-discrete.
function showDialog(dialog,trigger=document.activeElement){
  pending=null;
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
    const children=details.matches('.category')?$$('.set[open]',details):[];
    toggleSection(details,false).then(()=>{
      if(details.open)return;
      for(const child of children){
        folds.get(child)?.finish();
        child.open=false;
        child.syncHits?.();
      }
    });
    $('summary',details).focus({preventScroll:true});
    details.scrollIntoView({block:'start',behavior:'instant'});
  }
  const button=e.target.closest('[data-open]');
  if(button)showDialog(document.getElementById(button.dataset.open),button);
  const share=e.target.closest('[data-share]');
  if(share)openShare(share);
});
document.addEventListener('toggle',e=>{
  if(e.target.matches('details:not([open])'))for(const child of $$('.example',e.target))child.open=false;
},true);
// The shared form handler mounts the iframe on the button. Read its final
// layout on bubbling, preserving the existing frame through every toggle.
for(const link of $$('.invite>:first-child')){
  let timer;
  link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')link.classList.remove('touch')});
  link.addEventListener('pointerdown',event=>{
    link.classList.toggle('touch',event.pointerType!=='mouse');
    if(event.pointerType==='mouse')return;
    link.classList.add('tapped');
    clearTimeout(timer);
    timer=setTimeout(()=>link.classList.remove('tapped'),240);
  });
}
const contact=$('#contact-toggle');
if(contact){
  const panel=$('#contact-panel');
  let height,watch;
  contact.addEventListener('click',()=>{
    watch?.disconnect();
    height=panel.getBoundingClientRect().height;
    folds.get(panel)?.finish();
  },true);
  document.addEventListener('click',e=>{
    if(!contact.contains(e.target))return;
    const opening=contact.ariaExpanded==='true';
    const invitation=contact.closest('.invite');
    const before=scrollY,initialGesture=gesture;
    disclose(panel,opening,show=>panel.hidden=!show,invitation,height).then(()=>{
      if(!opening||panel.hidden||scrollY!==before||initialGesture!==gesture)return;
      // A late embed height can be the first time the invitation overflows.
      // Only follow it if the reader has not already moved on.
      const token=pending={};
      watch=new ResizeObserver(()=>{
        if(pending!==token||scrollY!==before||panel.hidden){watch.disconnect();return}
        const align=reveal(invitation,panel);
        if(!align)return;
        watch.disconnect();
        if(reduce.matches){align(1);return}
        const clock=panel.animate([{},{}],{duration:240,easing:'cubic-bezier(.22,.7,.25,1)'});
        function follow(){
          const progress=clock.effect.getComputedTiming().progress??1;
          align(progress);
          if(progress<1)requestAnimationFrame(follow);
        }
        follow();
      });
      watch.observe(panel);
    });
  });
}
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
function syncClear(){clearButton.hidden=!field.value}
field.addEventListener('input',syncClear);
syncClear();
function markedReading(){
  const target=document.getElementById(location.hash.slice(1));
  const ref=new URLSearchParams(location.search).get('ref');
  if(!ref||!target?.matches('.set')||target.closest('dialog'))return;
  const reading=$$('.reading',target).find(r=>r.dataset.ref===ref);
  reading?.classList.add('hit');
  return reading;
}
let activateDestination;
function direct(){
  const target=document.getElementById(location.hash.slice(1));
  if(!target||target.closest('dialog')||activateDestination?.(target))return;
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
  // The browser can restore the field without dispatching input, even after pageshow.
  syncClear();
  requestAnimationFrame(syncClear);
  const view=e.persisted?history.state?.view:visit;
  if(!view){if(!e.persisted)direct();return}
  if(!e.persisted)for(const id of view.open){
    const details=document.getElementById(id);
    if(details)details.open=true;
  }
  await document.fonts.ready;
  syncClear();
  if(!e.persisted)document.dispatchEvent(new Event('restore-view'));
  if($('.sets')){
    markedReading();
    // Wait for restored form values and both sticky bars before using the row offset.
    requestAnimationFrame(()=>requestAnimationFrame(()=>restorePosition(view)));
  }else if(!e.persisted)scrollTo(0,view.y);
});

// Measure a whole set in the active face, including numbered topics across groups.
// A filtered preview uses the same source rows, even while the set is closed.
function passageTracks(){
  const columns=matchMedia('(min-width:768px)');
  const cards=$$('.sets .passage-card');
  const observed=new Set();
  function layout(card){
    const link=$('.reading>a',card);
    if(!columns.matches||!link?.offsetWidth)return;
    const set=card.closest('.set')||document.getElementById(card.dataset.id);
    const links=$$('.reading>a',set);
    function widest(tag,selector){
      const probe=node(tag,links.map(a=>$(selector,a).textContent).join('\n'),'track-measure');
      probe.ariaHidden=true;
      link.append(probe);
      const width=Math.ceil(probe.getBoundingClientRect().width);
      probe.remove();
      return width;
    }
    const topic=widest('span','span'),reference=widest('u','u');
    const style=getComputedStyle(link);
    const space=link.getBoundingClientRect().width-parseFloat(style.paddingLeft)-
      parseFloat(style.paddingRight)-parseFloat(style.columnGap);
    // Borrow only unused width from the other track. Keep an even split
    // when both tracks fit or both need to wrap.
    const half=space/2;
    const split=topic>half
      ?Math.max(half,Math.min(topic,space-reference))
      :Math.max(topic,Math.min(half,space-reference));
    card.style.setProperty('--topic-track',split+'px');
  }
  const resize=new ResizeObserver(entries=>{
    for(const entry of entries)if(entry.contentRect.width)layout(entry.target);
  });
  function refresh(){
    for(const card of observed)if(!card.isConnected){
      resize.unobserve(card);
      observed.delete(card);
    }
    for(const card of [...cards,...$$('.sets .highlights')]){
      if(!observed.has(card)){resize.observe(card);observed.add(card)}
      layout(card);
    }
  }
  document.addEventListener('filtered',refresh);
  document.fonts.addEventListener('loadingdone',refresh);
  columns.addEventListener('change',refresh);
  refresh();
}
if($('.sets'))passageTracks();

// The full library and meeting picker use the same search and passage rows.
if($('#sets')){
  const select=$('#category'), sets=$$('.set'), categories=$$('.category');
  // Recommendations are the original nodes. Remember each category across promotion.
  const suggested=$('#suggested');
  const resetResults=()=>{
    const top=scrollY+$('#sets').getBoundingClientRect().top-$('.searchbar').getBoundingClientRect().height-$('header').offsetHeight;
    scrollTo({top:Math.ceil(top),behavior:'instant'});
  };
  const hint=field.placeholder,measureHint=document.createElement('canvas').getContext('2d');
  function fitHint(){
    if(!field.clientWidth)return;
    measureHint.font=getComputedStyle(field).font;
    field.placeholder=measureHint.measureText(hint).width+4>field.clientWidth?labels['sets/search']:hint;
  }
  new ResizeObserver(fitHint).observe(field);
  document.fonts.ready.then(fitHint);
  const promoted=suggested?suggested.dataset.ids.split(' ').map(id=>document.getElementById(id)):[];
  const owners=new Map(sets.map(set=>[set,set.closest('.category')]));
  // A matched reading is either a search result or part of its open set. Move
  // the actual buttons so that a bookmark and its focus target exist only once.
  const resultRows=new Map();
  function restoreHits(){
    for(const [set,rows] of resultRows){
      for(const [row,slot] of rows)slot.replaceWith(row);
      if(set.nextElementSibling?.matches('.highlights'))set.nextElementSibling.remove();
      delete set.syncHits;
    }
    resultRows.clear();
  }
  const plural=new Intl.PluralRules(root.lang);
  const options=$$('[data-category]');
  let before;
  select.value=visit?.category||'';
  for(const button of options)button.onclick=()=>{
    select.value=button.dataset.category;
    dismiss($('#categories'),'',()=>{
      filter();
      select.focus({preventScroll:true});
      if(!suggested)resetResults();
    });
  };
  function filter(){
    for(const [el,fold] of folds)if(el.closest('#sets,#suggested'))fold.finish();
    restoreHits();
    const query=field.value.trim();
    const active=query||select.value;
    if(active&&!before)before=[...categories,...sets].filter(d=>d.open);
    for(const set of promoted){
      set.classList.toggle('recommendation',!active);
      if(!active)suggested.append(set);
      else $('.entries',owners.get(set)).append(set);
    }
    const matches=new Map(engine.find(query,'set').map((x,order)=>[x.a.id,{...x,order}]));
    const rank=set=>matches.get(set.id)?.order??Infinity;
    for(const button of options){
      const id=button.dataset.category,active=id===select.value;
      const count=sets.filter(s=>(!id||owners.get(s).id===id)&&(!query||matches.has(s.id))).length;
      button.setAttribute('aria-pressed',active);
      $('small',button).textContent=count;
      if(active)$('span',select).textContent=$('span',button).textContent;
    }
    let count=0;
    for(const set of sets){
      const match=matches.get(set.id);
      set.hidden=!!(query&&!match||select.value&&owners.get(set).id!==select.value);
      if(!set.hidden)count++;
      if(set.nextElementSibling?.matches('.highlights'))set.nextElementSibling.remove();
      const hits=node('div',null,'highlights');
      const rows=new Map();
      if(match||!set.hidden){
        for(const row of $$('.reading',set)){
          const hit=match?.hits?.includes(row.dataset.ref);
          row.classList.toggle('hit',!!hit);
          if(!hit)continue;
          if(!suggested){hits.append(row.cloneNode(true));continue}
          const slot=document.createComment('passage');
          row.before(slot);
          rows.set(row,slot);
        }
      }
      if(rows.size){
        set.open=false;
        resultRows.set(set,rows);
        set.syncHits=()=>{
          for(const [row,slot] of rows){
            if(set.open&&row.parentNode===hits)slot.after(row);
            if(!set.open&&row.parentNode!==hits)hits.append(row);
          }
        };
        set.syncHits();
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
    const best=cat=>rank($('.set',cat)||{});
    for(const cat of [...categories].sort((a,b)=>best(a)-best(b)))$('#sets').append(cat);
    if(!active&&before){
      for(const d of [...sets,...categories])d.open=before.includes(d);
      before=null;
    }
    $('#count').textContent=labels['counts/set/'+plural.select(count)].replace('{n}',count);
    $('#empty').hidden=count>0;
    select.setAttribute('aria-label',$('span',select).textContent);
    if(suggested){
      $('#suggested').hidden=$('.browse-label').hidden=!!active;
      select.classList.toggle('filtered',!!select.value);
      $('#picker .dialog-body').scrollTop=0;
    }
    markedReading();
    document.dispatchEvent(new Event('filtered'));
  }
  if(suggested)document.addEventListener('toggle',e=>e.target.syncHits?.(),true);
  $('#empty').onclick=()=>{select.value='';clearButton.click()};
  field.addEventListener('input',()=>{
    const pinned=!suggested&&$('.searchbar').getBoundingClientRect().top<=$('header').offsetHeight+1;
    filter();
    if(pinned)resetResults();
  });
  filter();
  if($('.sets')){
    getView=()=>({category:select.value,anchor:anchorRow(),latest,priorOpen:before?.map(d=>d.id)});
    document.addEventListener('restore-view',()=>{
      // Clearing after a reconstructed Back should recover the pre-search library.
      if(visit.priorOpen)before=[...categories,...sets].filter(d=>visit.priorOpen.includes(d.id));
      filter();
    });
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
    const transfer=store('sessionStorage','sets-language');
    store('sessionStorage','sets-language',null);
    if(!visit&&transfer?.url===location.href){
      for(const id of transfer.open){
        const el=document.getElementById(id);
        if(el?.matches('.set,.category'))el.open=true;
      }
    }
    let latest=visit?.latest||location.hash.slice(1);
    document.addEventListener('click',e=>{
      const set=e.target.closest('.set');
      if(set)latest=set.id;
    },true);
    $('#language').onclick=e=>{
      const open=$$('#sets details[open][id]').map(d=>d.id);
      const visible=sets.filter(s=>s.open&&s.getClientRects().length);
      const current=visible.find(s=>{
        const r=s.getBoundingClientRect();
        return r.bottom>sticky()&&r.top<innerHeight;
      });
      const target=current||visible.find(s=>s.id===latest)||visible.at(-1)||$('.category[open]');
      e.currentTarget.hash=target?.id||'';
      if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey)store('sessionStorage','sets-language',{url:e.currentTarget.href,open});
    };
  }
}

// A wrapped heading uses the unused part of its first line, never a centered rule.
const ruled=$$('.stage-title>span+span,.guide-subtitle,.browse-label,.ruled,#related-heading');
function rulePosition(el){
  const range=document.createRange();
  // Localized headings can have more than one inline run on the first line.
  const text=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
  let right=0,center;
  while(text.nextNode()){
    range.selectNodeContents(text.currentNode);
    for(const rect of range.getClientRects()){
      if(!rect.width)continue;
      center??=rect.top+rect.height/2;
      if(rect.top<=center&&rect.bottom>=center)right=Math.max(right,rect.right);
    }
  }
  if(right)el.style.setProperty('--line-start',Math.min(el.clientWidth,right-el.getBoundingClientRect().left+11)+'px');
}
const ruledSize=new ResizeObserver(entries=>entries.forEach(e=>rulePosition(e.target)));
for(const el of ruled)ruledSize.observe(el);
document.fonts.ready.then(()=>ruled.forEach(rulePosition));
