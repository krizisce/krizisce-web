'use strict';
const settings=$('#settings'),picker=$('#picker'),editor=$('#editor'),body=document.body;
const params=new URLSearchParams(location.search);
const mobile=matchMedia('(max-width:767px)');
const sets= catalogue.records.filter(r=>r.k==='set');
const label=k=>labels['dbs/recap/'+k], meetingLabel=k=>labels['meeting/'+k];
const setting=k=>meetingLabel('settings/'+k),recorder=k=>meetingLabel('recorder/'+k);
const bookmark=k=>meetingLabel('passage/'+k);
const first=$('#first');
const readTab=k=>store('sessionStorage','dbs-v2-'+k);
const writeTab=(k,v)=>store('sessionStorage','dbs-v2-'+k,v);
let draft=readTab('draft')||{people:[],next:''},undo=null;
let mode=visit?.mode||(params.get('mode')==='guide'||/^#dbs-/.test(location.hash)?'guide':'facilitate');
let layout=visit?.layout||readTab('layout')||'scroll';
let current=visit?.current||1, pick=visit?.pick||null;
first.checked=visit?.first??(params.get('first')==='1');
let bookmarks=store('localStorage','dbs-passages')||[];
const recordFor=id=>sets.find(r=>r.id===id);
function translate(p,l){
  if(!p)return null;
  const r=recordFor(p.id);
  if(!r)return {id:'',ref:JSON.parse($('.dbs-reference-translations').textContent)[p.ref]||p.ref};
  const index=r.refs[1-l].indexOf(p.ref);
  return {id:p.id,ref:r.refs[l][index]||p.ref};
}
function incoming(){
  const ref=params.get('ref')?.trim();
  if(!ref||ref.length>160)return null;
  const set=recordFor(params.get('set'));
  if(set?.refs[lang].includes(ref))return {id:set.id,ref};
  if(set?.refs[1-lang].includes(ref))return translate({id:set.id,ref},lang);
  return BibleReference.parse(ref)?{id:'',ref}:null;
}
const describe=p=>p?[recordFor(p.id)?.n[lang],p.ref].filter(Boolean).join(' · '):'';
const pages=()=>layout==='pages'&&mode==='facilitate';
const populated=p=>Object.values(p).some(x=>x.trim());
const countPeople=()=>draft.people.filter(populated).length;
const hasDraft=()=>!!(countPeople()||draft.next.trim());
getView=()=>({mode,layout,current,first:first.checked,pick});
function destination(url,include,l){
  url.search='';
  url.hash='';
  url.searchParams.set('mode',mode);
  if(include){
    if(first.checked)url.searchParams.set('first','1');
    const p=l===lang?pick:translate(pick,l);
    if(p?.id)url.searchParams.set('set',p.id);
    if(p)url.searchParams.set('ref',p.ref);
  }
  return url;
}
shareURL=()=>destination(new URL(location.href),$('#include')?.checked??true,lang);
shareDialog.addEventListener('prepare',()=>{
  if(!pick)return;
  const box=node('label',bookmark('include-passage')),input=node('input');
  input.id='include';input.type='checkbox';input.checked=true;
  const text=node('p',describe(pick));
  input.onchange=()=>{text.hidden=!input.checked;updateShare('')};
  box.prepend(input);$('#selection').append(box,text);
});
function update(){
  body.classList.toggle('full',mode==='guide');
  body.classList.toggle('pages',pages());
  body.classList.toggle('first',first.checked);
  body.dataset.stage=current;
  body.style.setProperty('--stage',current-1);
  $('#layouts').hidden=mode==='guide';
  for(const btn of $$('[data-mode],[data-layout]'))btn.setAttribute('aria-pressed',btn.dataset.mode===mode||btn.dataset.layout===layout);
  for(const btn of $$('[data-stage]')){
    if(+btn.dataset.stage===current)btn.setAttribute('aria-current','step');
    else btn.removeAttribute('aria-current');
  }
  $$('.stage').forEach((el,i)=>el.hidden=pages()&&i+1!==current);
  $('#b1-picker span').textContent=describe(pick)||meetingLabel('choose');
  $('#remove-ref').hidden=!pick;
  $('#language').href=destination(new URL($('#language').href),true,1-lang);
  $('#record span').textContent=countPeople()?recorder('responses')+' · '+countPeople():label('action');
  $('#meeting').classList.toggle('editing',!editor.hidden);
  $('#tips').hidden=pages()&&!wide.matches&&current!==2;
  $('#invitation').hidden=mode==='guide'||pages()&&current!==1;
  reserveReading();
}
// Size the desktop question column against Looking Up with guidance closed.
// Use an inert copy so measuring never closes the facilitator's actual notes.
function reserveReading(){
  if(!wide.matches||!pages()||!editor.hidden)return;
  const sample=$('#b1-stage-2').cloneNode(true);
  sample.hidden=false;sample.inert=true;
  sample.classList.remove('outgoing');
  sample.style.cssText='position:absolute;inset:0 0 auto;visibility:hidden';
  sample.removeAttribute('id');

  for(const note of $$('details',sample))note.removeAttribute('open');
  $('#stages').append(sample);
  body.style.setProperty('--stage-min',sample.offsetHeight+'px');
  sample.remove();
}
document.fonts.ready.then(reserveReading);
addEventListener('resize',reserveReading);
let motion=[];
function stop(){
  motion.forEach(a=>a.cancel());motion=[];
  for(const el of $$('.outgoing')){
    el._slide=null;el.classList.remove('outgoing');el.inert=false;el.hidden=true;
  }
}
function stage(n,distance=0){
  stop();
  const old=current;
  current=Math.max(1,Math.min(n,3));
  if(!reduce.matches&&pages()&&(old!==current||distance)){
    const prev=$('.stage:not([hidden])');
    update();
    const next=$('.stage:not([hidden])'),axis=wide.matches?'Y':'X';
    const duration=340, easing='cubic-bezier(.22,.7,.25,1)';
    const sign=Math.sign(current-old);
    const slide=(el,a,b)=>el.animate([{transform:'translate'+axis+'('+a+')'},{transform:'translate'+axis+'('+b+')'}],{duration,easing});
    motion.push(slide(next,'calc('+sign*100+'% + '+distance+'px)','0px'));
    if(sign){
      prev.hidden=false;prev.inert=true;prev.classList.add('outgoing');
      const anim=slide(prev,distance+'px',-sign*100+'%');
      const finish=()=>{if(prev._slide!==anim)return;prev.inert=false;prev.classList.remove('outgoing');prev.hidden=current!==old};
      prev._slide=anim;
      anim.onfinish=anim.oncancel=finish;motion.push(anim);
    }
  }else update();
  if(n!==old)scrollTo(0,0);
}
function changeMode(value){
  stop();mode=value;
  if(mode==='guide')closeEditor();
  update();settings.close();scrollTo(0,0);
}
$('#invitation').onclick=()=>changeMode('guide');
for(const b of $$('[data-mode]'))b.onclick=()=>changeMode(b.dataset.mode);
for(const b of $$('[data-layout]'))b.onclick=()=>{
  stop();layout=b.dataset.layout;writeTab('layout',layout);
  if(!editor.hidden){current=3;place()}
  update();settings.close();scrollTo(0,0);
};
for(const b of $$('[data-stage]'))b.onclick=()=>stage(+b.dataset.stage);
document.addEventListener('keydown',e=>{
  if(!pages()||$('dialog[open]')||!editor.hidden||e.altKey||e.metaKey||e.ctrlKey)return;
  const keys=wide.matches?['ArrowUp','ArrowDown']:['ArrowLeft','ArrowRight'];
  if(keys.includes(e.key)){e.preventDefault();stage(current+(e.key===keys[0]?-1:1));$('[aria-current=step]').focus({preventScroll:true})}
});
let touch;
$('#stages').addEventListener('touchstart',e=>{
  const p=e.touches[0];
  touch=pages()&&!wide.matches&&editor.hidden&&p.clientX>26&&p.clientX<innerWidth-26? p:null;
},{passive:true});
$('#stages').addEventListener('touchmove',e=>{
  if(!touch)return;
  const dx=e.touches[0].clientX-touch.clientX;
  if(Math.abs(e.touches[0].clientY-touch.clientY)>Math.abs(dx)){touch=null;$('#stages').style.transform='';return}
  if(!reduce.matches)$('#stages').style.transform='translateX('+dx+'px)';
},{passive:true});
for(const event of ['touchend','touchcancel'])$('#stages').addEventListener(event,e=>{
  $('#stages').style.transform='';
  if(!touch)return;
  const dx=e.changedTouches[0].clientX-touch.clientX;
  stage(current-(event==='touchend'&&Math.abs(dx)>55?Math.sign(dx):0),dx);touch=null;
});
first.onchange=()=>{
  const url=destination(new URL(location.href),true,lang);
  url.hash=location.hash;
  history.replaceState(history.state,'',url);
  const previous=$$('.returning').map(d=>d.offsetHeight).reduce((a,b)=>a+b,0);
  if(first.checked)for(const d of $$('.returning'))d.open=false;
  update();
  if(!reduce.matches){
    if(first.checked&&!pages())$('#b1-stage-2').animate([{transform:'translateY('+previous+'px)'},{}],240);
    if(!first.checked)for(const d of $$('.returning'))d.animate([{opacity:0,transform:'translateY(-8px)'},{}],240);
  }
};
for(const btn of $$('[data-first]'))btn.onclick=()=>{first.checked=true;first.onchange();$('#b1-stage-1 summary').focus()};
const awake=$('#awake');
let lock;
async function wake(){
  if(!awake.checked){await lock?.release();lock=null;return}
  try{
    lock=await navigator.wakeLock.request('screen');
    lock.addEventListener('release',()=>{if(!document.hidden)awake.checked=false});
    $('#wake-info').textContent=setting('your-screen-stays-on-while-this-t');
    if(!awake.checked)await lock.release();
  }catch{awake.checked=false;$('#wake-info').textContent=setting('your-device-couldn-t-keep-the-scr')}
}
awake.disabled=!navigator.wakeLock;
$('#wake-info').textContent=setting(awake.disabled?'unavailable-in-this-browser':'your-screen-stays-on-while-this-t');
awake.onchange=wake;
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&awake.checked)wake()});

function protect(next){
  if(!hasDraft()){next();return}
  const dialog=$('#confirm');dialog.returnValue='';
  dialog.onclose=()=>{
    if(!['clear','keep'].includes(dialog.returnValue))return;
    if(dialog.returnValue==='clear')reset();
    next();
  };
  dialog.showModal();
}
function choose(p){
  const apply=()=>{
    pick=p;current=2;picker.close();update();
    if(!pages())$('#b1-picker').scrollIntoView({block:'center'});
    if(!reduce.matches)$('#b1-picker').animate([{opacity:.4},{opacity:1}],{duration:280});
  };
  if(describe(pick)===describe(p))apply();else protect(apply);
}
$('#remove-ref').onclick=()=>choose(null);
for(const id of $('#suggested').dataset.ids.split(' ')){
  const copy=document.getElementById(id).cloneNode(true);
  copy.removeAttribute('id');copy.dataset.id=id;copy.className='recommendation';$('#suggested').append(copy);
}
const keyOf=row=>({id:row.closest('.highlights')?.dataset.id||row.closest('details').id||row.closest('details').dataset.id,ref:row.dataset.ref});
function saved(){
  const panel=$('#saved');panel.replaceChildren();
  if(bookmarks.length)panel.append(node('h3',bookmark('saved-passages')));
  for(const p of bookmarks){
    const value=translate(p,lang);
    const button=node('button',describe(value));
    button.onclick=()=>choose(value);
    const remove=node('button','×');
    remove.setAttribute('aria-label',bookmark('remove-bookmark'));remove.onclick=()=>save(p);
    panel.append(button,remove);
  }
  for(const b of $$('.save',picker)){
    const p=keyOf(b.parentNode);
    const on=bookmarks.some(v=>describe(translate(v,lang))===describe(p));
    b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',bookmark(on?'remove-bookmark':'save-passage-on-this-device'));
  }
}
function save(p){
  const rest=bookmarks.filter(v=>describe(translate(v,lang))!==describe(p));
  if(rest.length===bookmarks.length)rest.push(p);
  if(store('localStorage','dbs-passages',rest)){bookmarks=rest;saved()}
  else $('#saved').textContent=bookmark('bookmarks-unavailable-in-this-bro');
}
picker.addEventListener('click',e=>{
  const b=e.target.closest('.choose,.save');
  if(!b)return;
  const p=keyOf(b.parentNode);
  if(b.matches('.save'))save(p);else choose(p);
});
$('#b1-picker').addEventListener('click',saved);

const fields=['name','step','person'];
function persist(){
  const fallback=$('textarea[readonly]',editor);
  fallback.hidden=true;fallback.value='';
  if(!writeTab('draft',draft))$('output',editor).textContent=label('unavailable');
  update();
}
function draw(){
  $('#people').replaceChildren();
  draft.people.forEach((person,index)=>{
    const row=node('fieldset');
    row.append(node('legend',String(index+1)));
    for(const key of fields){
      const group=node('label',label(key)),input=node('input');
      input.autocomplete='off';input.value=person[key]||'';
      input.oninput=()=>{person[key]=input.value;persist()};
      group.append(input);row.append(group);
    }
    const remove=node('button',label('remove'));
    remove.onclick=()=>{
      draft.people.splice(index,1);
      if(populated(person)){
        const item=undo={index,person};$('#undo').hidden=false;
        setTimeout(()=>{if(item===undo){undo=null;$('#undo').hidden=true}},12000);
      }
      draw();persist();
    };
    row.append(remove);$('#people').append(row);
  });
  $('#next').value=draft.next;
}
$('#next').oninput=e=>{draft.next=e.target.value;persist()};
$('#add').onclick=()=>{draft.people.push({});draw();persist();$('#people fieldset:last-child input').focus()};
$('#undo').onclick=()=>{if(undo)draft.people.splice(undo.index,0,undo.person);undo=null;$('#undo').hidden=true;draw();persist()};
function reset(){
  draft={people:[],next:''};undo=null;$('#undo').hidden=true;
  $('output',editor).textContent='';$('textarea[readonly]',editor).hidden=true;draw();persist();
}
$('#erase').onclick=()=>{if(confirm(label('confirm'))){pick=null;reset()}};
async function recap(share){
  const out=$('output',editor);
  if(!hasDraft()){out.textContent=recorder('add-a-response-first');return}
  const text=[label('title'),describe(pick),...draft.people.filter(populated).map(person=>fields.filter(k=>person[k]).map(k=>label(k)+' '+person[k]).join('\n')),draft.next&&label('meeting')+' '+draft.next].filter(Boolean).join('\n\n');
  try{
    if(share&&navigator.share)await navigator.share({text});
    else{await navigator.clipboard.writeText(text);out.textContent=label('copied')}
  }catch(e){
    if(e.name==='AbortError')return;
    out.textContent=label('fallback');
    const fallback=$('textarea[readonly]',editor);
    fallback.value=text;fallback.hidden=false;fallback.select();
  }
}
$('#copy-recap').onclick=()=>recap(false);
$('#send-recap').onclick=()=>recap(true);
let position;
function place(){
  const split=pages()&&wide.matches;
  if(split||mobile.matches)$('#stages').after(editor);else $('#record').after(editor);
  root.style.setProperty('--available',Math.max(120,(visualViewport?.height||innerHeight)-sticky()-8)+'px');
}
function closeEditor(){
  if(editor.hidden)return;
  editor.hidden=true;editor.classList.remove('expanded');update();
  if(pages())scrollTo(0,position);
  $('#record').focus({preventScroll:true});
}
$('#done').onclick=closeEditor;
$('#expand').onclick=e=>e.currentTarget.setAttribute('aria-label',recorder(editor.classList.toggle('expanded')?'show-guide':'expand-recorder'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('dialog[open]'))closeEditor()});
function alignEditor(){
  const top=scrollY,dy=$('#b1-stage-3').getBoundingClientRect().top-sticky()-8;
  if(reduce.matches){scrollBy(0,dy);return}
  const signal=new AbortController(),start=performance.now();
  for(const event of ['touchstart','pointerdown','wheel','keydown']){
    addEventListener(event,()=>signal.abort(),{signal:signal.signal,passive:true});
  }
  // Sample the same cubic-bezier as the editor's clip transition.
  const timing=editor.animate([{},{}],{duration:330,easing:'cubic-bezier(.22,.7,.25,1)'});
  function frame(now){
    if(signal.signal.aborted||editor.hidden){signal.abort();return}
    const progress=timing.effect.getComputedTiming().progress??1;
    scrollTo(0,top+dy*progress);
    if(now-start<360&&progress<1)requestAnimationFrame(frame);else signal.abort();
  }
  requestAnimationFrame(frame);
}
$('#record').onclick=()=>{
  position=scrollY;current=3;
  if(!draft.people.length)draft.people.push({});
  const questions=$('#b1-stage-3 .questions'),from=questions.getBoundingClientRect();
  draw();place();editor.hidden=false;update();
  const easing='cubic-bezier(.22,.7,.25,1)';
  if(!reduce.matches){
    editor.animate(pages()&&wide.matches?[{transform:'translateX(100%)',opacity:0},{}]:[{clipPath:'inset(0 0 96% 0)'},{clipPath:'inset(0)'}],{duration:330,easing});
    if(pages()&&wide.matches)questions.animate([{transform:'translateX('+(from.left-questions.getBoundingClientRect().left)+'px)'},{}],{duration:330,easing});
  }
  if(!pages()||!wide.matches)alignEditor();
  $('#done').focus({preventScroll:true});
};
for(const media of [wide,mobile])media.onchange=()=>{stop();place();update()};
visualViewport?.addEventListener('resize',()=>root.style.setProperty('--available',Math.max(120,visualViewport.height-sticky()-8)+'px'));
// A language switch carries only the explicit meeting URL, never response fields.
const languageVisit=readTab('language')===location.href;
writeTab('language',null);
$('#language').addEventListener('click',e=>{
  if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey)writeTab('language',e.currentTarget.href);
});
const requested=incoming();
if(!visit&&(requested||first.checked)){
  const accept=()=>{
    pick=requested;current=pick&&!first.checked?2:1;update();
    if(pick&&!first.checked&&mode==='facilitate'&&!pages()&&!location.hash)
      document.fonts.ready.then(()=>$('#b1-stage-2').scrollIntoView({block:'start'}));
  };
  if(hasDraft()&&!languageVisit){
    first.checked=false;
    protect(()=>{first.checked=params.get('first')==='1';accept()});
  }else accept();
}
update();
