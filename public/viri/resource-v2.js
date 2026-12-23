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
function reveal(trigger,body){
  const host=trigger.closest('dialog')||(wide.matches&&trigger.closest('#library'))||window;
  const scroll=()=>host===window?scrollY:host.scrollTop;
  const y=scroll(),token=pending={};
  requestAnimationFrame(async()=>{
    await Promise.allSettled(body.getAnimations().map(a=>a.finished));
    if(pending!==token||Math.abs(y-scroll())>1||!body.getClientRects().length)return;
    const rect=trigger.getBoundingClientRect();
    const box=host===window?{top:sticky(),bottom:visualViewport?.height||innerHeight}:host.getBoundingClientRect();
    const inset=host.tagName==='DIALOG'?$('.dialog-head',host).offsetHeight+($('.searchbar',host)?.offsetHeight||0):0;
    const top=box.top+inset, bottom=box.bottom-($('.pages nav')&&!wide.matches?$('.pages nav').offsetHeight:0);
    if(rect.top>=bottom||rect.bottom<=top||rect.top>=top-1&&body.getBoundingClientRect().bottom<=bottom+1)return;
    host.scrollBy({top:rect.top-top-6,behavior:reduce.matches?'instant':'smooth'});
  });
}
document.addEventListener('click',e=>{
  const summary=e.target.closest('summary');
  if(summary&&!summary.parentNode.open)reveal(summary,summary.parentNode);
  if(e.target.closest('[data-collapse]')){
    const details=e.target.closest('details');
    details.open=false;
    $('summary',details).focus({preventScroll:true});
    details.scrollIntoView({block:'start'});
  }
  const button=e.target.closest('[data-open]');
  if(button)document.getElementById(button.dataset.open).showModal();
  const share=e.target.closest('[data-share]');
  if(share)openShare(share.dataset.share);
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
function openShare(fragment){
  $('#selection').replaceChildren();
  $('p',shareDialog).textContent='';
  shareDialog.dispatchEvent(new Event('prepare'));
  updateShare(fragment);
  shareDialog.showModal();
}
$('#copy').onclick=async()=>{
  const input=$('input[type=url]',shareDialog);
  let status='ui/link-copied';
  try{await navigator.clipboard.writeText(input.value)}
  catch{input.select();status='ui/copy-the-selected-link'}
  $('[role=status]',shareDialog).textContent=labels[status];
};
$('#print').onclick=()=>{shareDialog.close();window.print()};
clearButton.onclick=()=>{field.value='';field.dispatchEvent(new Event('input'));field.focus({preventScroll:true})};
field.oninput=()=>clearButton.hidden=!field.value;
function direct(){
  const target=document.getElementById(location.hash.slice(1));
  if(!target||target.closest('dialog'))return;
  for(let el=target;el;el=el.parentElement)if(el.matches('details'))el.open=true;
  const ref=new URLSearchParams(location.search).get('ref');
  const reading=$$('.reading',target).find(r=>r.dataset.ref===ref);
  if(reading)reading.classList.add('hit');
  const place=reading||target;
  requestAnimationFrame(()=>{place.scrollIntoView({block:'start'});place.tabIndex=-1;place.focus({preventScroll:true})});
}
window.addEventListener('hashchange',direct);
let getView=()=>({});
window.addEventListener('pagehide',()=>{
  const open=$$('details[open][id]').map(el=>el.id);
  history.replaceState({view:{open,y:scrollY,...getView()}},'');
});
window.addEventListener('pageshow',async e=>{
  if(e.persisted)return;
  if(!visit){direct();return}
  for(const id of visit.open)if(document.getElementById(id))document.getElementById(id).open=true;
  await document.fonts.ready;
  document.dispatchEvent(new Event('restore-view'));
  scrollTo(0,visit.y);
});

// The full library and meeting picker use the same search and passage rows.
if($('#sets')){
  const select=$('#category'), sets=$$('.set'), categories=$$('.category');
  const plural=new Intl.PluralRules(root.lang);
  let before;
  function filter(){
    const query=field.value.trim();
    const active=query||select.value;
    if(active&&!before)before=$$('#sets details[open]');
    const matches=new Map(engine.find(query,'set').map((x,order)=>[x.a.id,{...x,order}]));
    const rank=set=>matches.get(set.id)?.order??Infinity;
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
    if($('#suggested'))$('#suggested').hidden=!!active;
  }
  $('#empty').onclick=()=>{select.value='';clearButton.click()};
  field.addEventListener('input',()=>{
    filter();
    if($('.sets')&&$('.searchbar').getBoundingClientRect().top<=sticky()-$('.searchbar').offsetHeight+1){
      $('#sets').scrollIntoView();
    }
  });
  select.onchange=filter;
  if(visit?.category)select.value=visit.category;
  filter();
  if($('.sets')){
    getView=()=>({category:select.value});
    document.addEventListener('restore-view',filter);
    function follow(){
      for(const cat of categories){
        const current=$$('.set[open]:not([hidden])',cat).find(el=>{
          const rect=el.getBoundingClientRect();return rect.top<sticky()&&rect.bottom>sticky()
        });
        $('.active-title',cat).textContent=current?$('b',current).textContent:'';
      }
    }
    addEventListener('scroll',follow,{passive:true});
    document.addEventListener('toggle',follow,true);
    $('#language').onclick=e=>{
      const open=$$('.set[open]').find(s=>s.getBoundingClientRect().bottom>sticky())||$('.set[open]')||$('.category[open]');
      if(open)e.currentTarget.hash=open.id;
    };
  }
}
