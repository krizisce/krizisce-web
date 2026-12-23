'use strict';
const settings=$('#settings'),picker=$('#picker'),editor=$('#editor'),body=document.body;
const params=new URLSearchParams(location.search);
const mobile=matchMedia('(max-width:767px)');
const sets= catalogue.records.filter(r=>r.k==='set');
const label=k=>labels['dbs/recap/'+k], meetingLabel=k=>labels['meeting/'+k];
const setting=k=>meetingLabel('settings/'+k),recorder=k=>meetingLabel('recorder/'+k);
const bookmark=k=>meetingLabel('passage/'+k);
const first=$('#first'),stageButtons=$$('nav button[data-stage]');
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
function destination(url,l){
  url.search='';
  url.hash='';
  url.searchParams.set('mode',mode);
  if(first.checked)url.searchParams.set('first','1');
  const p=l===lang?pick:translate(pick,l);
  if(p?.id)url.searchParams.set('set',p.id);
  if(p)url.searchParams.set('ref',p.ref);
  return url;
}
shareURL=()=>destination(new URL(location.href),lang);
// Only explicit changes rewrite the address. Preserve clean arrivals and Back.
function syncAddress(keepAnchor=false){
  const url=shareURL();
  if(keepAnchor)url.hash=location.hash;
  history.replaceState(history.state,'',url);
}
shareDialog.addEventListener('prepare',()=>{
  if(pick)$('#selection').append(node('p',describe(pick)));
});
// Use the very same localized passage row as the picker, never infer a set.
function renderChoice(){
  const selected=$('#b1-picker span');
  if(selected.dataset.selection===describe(pick))return;
  selected.dataset.selection=describe(pick);
  $('#guide-selection').hidden=!pick;
  $('#guide-selection').textContent=describe(pick);
  $('#remove-ref').hidden=$('.choice-actions').hidden=!pick;
  $('#remove-ref').replaceChildren(node('span',describe(pick)),node('span',meetingLabel('clear')));
  $('#save-choice').hidden=!pick?.id;
  $('#passage').classList.toggle('picked',!!pick);
  if(!pick){selected.textContent=meetingLabel('choose');return}
  const section=pick.id&&document.getElementById(pick.id);
  const row=section&&$$('.reading',picker).find(r=>r.dataset.ref===pick.ref&&keyOf(r).id===pick.id);
  const title=row&&$('.choose>span',row).textContent.trim();
  selected.replaceChildren(node('span',title||pick.ref,'primary'));
  if(title)selected.append(node('small',pick.ref,'reference'));
  markSaved($('#save-choice'),pick);
}
function update(){
  body.classList.toggle('full',mode==='guide');
  body.classList.toggle('pages',pages());
  body.classList.toggle('first',first.checked);
  body.dataset.stage=current;
  body.style.setProperty('--stage',current-1);
  $('#layouts').hidden=mode==='guide';
  for(const btn of $$('[data-mode],[data-layout]'))btn.setAttribute('aria-pressed',btn.dataset.mode===mode||btn.dataset.layout===layout);
  for(const btn of stageButtons){
    if(+btn.dataset.stage===current)btn.setAttribute('aria-current','step');
    else btn.removeAttribute('aria-current');
  }
  for(const el of $$('#stages>.stage'))if(!el.matches('.outgoing,.adjacent'))settleStage(el);
  renderChoice();
  $('#language').href=destination(new URL($('#language').href),1-lang);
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

  for(const note of $$('details',sample)){
    note.open=false;
    note.classList.remove('closing','folding');
    note.style.removeProperty('height');
  }
  $('#stages').append(sample);
  body.style.setProperty('--stage-min',sample.offsetHeight+'px');
  sample.remove();
}
document.fonts.ready.then(reserveReading);
addEventListener('resize',reserveReading);
// Only the current owner may settle a slide. A later layout always wins.
const motion=new Map();
function settleStage(el){
  el.classList.remove('outgoing','adjacent');
  el.inert=false;
  el.hidden=pages()&&el.id!=='b1-stage-'+current;
}
function stop(){
  const slides=[...motion.values()];
  motion.clear();
  for(const a of slides)a.cancel();
  clearDrag();
  for(const el of $$('#stages>.stage'))settleStage(el);
}
const ease='cubic-bezier(.22,.7,.25,1)';
function slide(el,frames){
  const a=el.animate(frames,{duration:340,easing:ease});
  motion.set(el,a);
  const retire=()=>{
    if(motion.get(el)!==a)return;
    motion.delete(el);
    if(el!==track)settleStage(el);
  };
  a.finished.then(retire,retire);
}
function stage(n,distance=0){
  const adjacent=$('.adjacent'),old=current,prev=$('#b1-stage-'+old);
  const windowBox=track.getBoundingClientRect();
  const offset=prev.getBoundingClientRect().top-windowBox.top;
  stop();
  current=Math.max(1,Math.min(n,$$('#stages>.stage').length));
  update();
  if(!reduce.matches&&pages()&&(old!==current||distance)){
    const next=$('#b1-stage-'+current),sign=Math.sign(current-old);
    const outgoing=sign?prev:adjacent;
    if(outgoing){outgoing.hidden=false;outgoing.inert=true;outgoing.classList.add('outgoing')}
    if(wide.matches){
      // The seam starts at the trailing edge when advancing, the leading edge
      // when returning. Both natural-height cards travel the same pixel distance.
      const h1=prev.getBoundingClientRect().height,h2=next.getBoundingClientRect().height;
      const travel=sign>0?h1:-h2;
      const y=v=>({transform:'translateY('+v+'px)'});
      slide(prev,[y(offset),y(-travel)]);
      slide(next,[y(travel+offset),y(0)]);
      const windowFrame=(h,card)=>({height:h+'px',clipPath:'inset(0 0 '+Math.max(0,h-card)+'px 0)'});
      slide(track,[windowFrame(windowBox.height,h1),windowFrame(track.getBoundingClientRect().height,h2)]);
    }else{
      const x=(percent,dx)=>({transform:'translateX(calc('+percent+'% + '+dx+'px))'});
      slide(next,[x(sign*100,distance),x(0,0)]);
      if(sign)slide(prev,[x(0,distance),x(-sign*100,0)]);
      else if(adjacent){
        const side=distance>0?-100:100;
        slide(adjacent,[x(side,distance),x(side,0)]);
      }
    }
  }
  if(current!==old)scrollTo(0,0);
}
addEventListener('resize',()=>{if(motion.size)stop()});
reduce.addEventListener('change',()=>{if(reduce.matches)stop()});
function alignStage(){
  if(pages())scrollTo(0,0);
  else $('#b1-stage-'+current).scrollIntoView({block:'start',behavior:'instant'});
}
// A section link can open a teaching stage or launch the facilitator's picker.
// Accept earlier guide-mode links as well as current search destinations.
activateDestination=target=>{
  if(target.id!=='b1-picker')return false;
  stop();
  closeEditor(true);
  mode='facilitate';current=2;
  syncAddress(true);
  update();
  document.fonts.ready.then(()=>requestAnimationFrame(()=>{
    if(location.hash!=='#b1-picker'||$('dialog[open]'))return;
    alignStage();
    if(target.getBoundingClientRect().bottom>innerHeight-($('nav').offsetHeight||0))
      target.scrollIntoView({block:'center'});
    target.focus({preventScroll:true});
    target.click();
  }));
  return true;
};
function changeMode(value){
  dismiss(settings,'',()=>{
    stop();mode=value;syncAddress();
    if(mode==='guide')closeEditor(true);
    update();alignStage();
  });
}
$('#invitation').onclick=()=>{changeMode('guide');scrollTo(0,0)};
for(const b of $$('[data-mode]'))b.onclick=()=>changeMode(b.dataset.mode);
for(const b of $$('[data-layout]'))b.onclick=()=>dismiss(settings,'',()=>{
  stop();finishEditorMotion();
  if(!pages()&&layout!==b.dataset.layout){
    const visible=$$('#stages>.stage').filter(el=>el.getBoundingClientRect().top<=sticky()+12);
    if(visible.length)current=Number(visible.at(-1).id.slice(-1));
  }
  layout=b.dataset.layout;writeTab('layout',layout);
  if(!editor.hidden){current=3;place()}
  update();alignStage();
});
for(const b of stageButtons)b.onclick=()=>stage(+b.dataset.stage);
document.addEventListener('keydown',e=>{
  if(!pages()||$('dialog[open]')||!editor.hidden||e.altKey||e.metaKey||e.ctrlKey)return;
  const keys=wide.matches?['ArrowUp','ArrowDown']:['ArrowLeft','ArrowRight'];
  if(keys.includes(e.key)){e.preventDefault();stage(current+(e.key===keys[0]?-1:1));stageButtons[current-1].focus({preventScroll:true})}
});
let touch;
const track=$('#stages');
function clearDrag(){
  touch=null;
  for(const el of $$('.adjacent',track)){
    settleStage(el);
  }
  track.style.removeProperty('--drag');
  body.classList.remove('dragging');
}
track.addEventListener('touchstart',e=>{
  if(!pages()||wide.matches||!editor.hidden)return;
  stop();
  const p=e.touches[0];
  if(e.touches.length===1&&p.clientX>26&&p.clientX<innerWidth-26)touch={x:p.clientX,y:p.clientY,dx:0};
},{passive:true});
track.addEventListener('touchmove',e=>{
  if(!touch)return;
  if(e.touches.length!==1){clearDrag();return}
  const dx=e.touches[0].clientX-touch.x,dy=e.touches[0].clientY-touch.y;
  if(!touch.dx&&Math.abs(dy)>Math.abs(dx)){clearDrag();return}
  const next=current-Math.sign(dx);
  touch.dx=next<1||next>3?0:dx;
  if(reduce.matches)return;
  for(const el of $$('.stage',track)){
    const index=Number(el.id.slice(-1));
    if(index===current)continue;
    const show=index===next;
    el.hidden=!show;el.inert=show;
    el.classList.toggle('adjacent',show);
    if(show)el.style.setProperty('--side',index-current);
  }
  body.classList.add('dragging');
  body.style.setProperty('--stage',current-1-touch.dx/track.clientWidth);
  track.style.setProperty('--drag',touch.dx+'px');
},{passive:true});
for(const event of ['touchend','touchcancel'])track.addEventListener(event,()=>{
  if(!touch)return;
  const dx=touch.dx;
  stage(current-(event==='touchend'&&Math.abs(dx)>55?Math.sign(dx):0),dx);
});
first.onchange=()=>{
  syncAddress(true);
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
  showDialog(dialog);
}
function choose(p){
  const changed=describe(pick)!==describe(p);
  const apply=()=>dismiss(picker,'',()=>{
    stop();pick=p;current=2;syncAddress();update();
    const trigger=$('#b1-picker'),rect=trigger.getBoundingClientRect();
    trigger.focus({preventScroll:true});
    const bottom=innerHeight-(pages()&&!wide.matches?$('nav').offsetHeight:0);
    if(rect.top<sticky()||rect.bottom>bottom)trigger.scrollIntoView({block:'nearest'});
    if(p&&changed&&!reduce.matches){
      const color=getComputedStyle(root).getPropertyValue('--selection');
      $('.primary',trigger).animate([{color},{color,offset:.22},{}],{duration:420,easing:'ease-out'});
    }
  });
  if(changed)protect(apply);else apply();
}
$('#clear-choice').onclick=$('#remove-ref').onclick=()=>choose(null);
$('#save-choice').onclick=()=>save(pick,$('#save-choice'));
const keyOf=row=>({id:row.closest('.highlights')?.dataset.id||row.closest('details').id||row.closest('details').dataset.id,ref:row.dataset.ref});
function saved(){
  const panel=$('#saved');panel.replaceChildren();
  if(bookmarks.length)panel.append(node('h3',bookmark('saved-passages')));
  for(const p of bookmarks){
    const value=translate(p,lang);
    const button=node('button',describe(value));
    button.onclick=()=>choose(value);
    const remove=node('button','×');
    remove.setAttribute('aria-label',bookmark('remove-bookmark'));remove.onclick=()=>save(value);
    panel.append(button,remove);
  }
  for(const b of $$('.save',picker))markSaved(b,keyOf(b.parentNode));
  if(pick)markSaved($('#save-choice'),pick);
}
// Stored references may be in either language. Compare in the current locale
// while keeping separate sets that happen to contain the same passage distinct.
function savedMatch(stored,choice){
  return stored.id===choice.id&&translate(stored,lang).ref===choice.ref;
}
function markSaved(b,p){
  const on=bookmarks.some(v=>savedMatch(v,p));
  b.setAttribute('aria-pressed',on);
  b.setAttribute('aria-label',bookmark(on?'remove-bookmark':'save-passage-on-this-device'));
}
function save(p,b){
  const rest=bookmarks.filter(v=>!savedMatch(v,p));
  if(rest.length===bookmarks.length)rest.push(p);
  if(store('localStorage','dbs-passages',rest)){bookmarks=rest;saved()}
  else{
    const status=picker.open?$('#saved'):$('#save-status');
    status.textContent=bookmark('bookmarks-unavailable-in-this-bro');
  }
  if(b&&!reduce.matches&&b.getAttribute('aria-pressed')==='true')$('svg',b).animate(
    [{scale:1},{scale:1.2},{scale:1}],220);
}
picker.addEventListener('click',e=>{
  const b=e.target.closest('.choose,.save');
  if(!b)return;
  const p=keyOf(b.parentNode);
  if(b.matches('.save'))save(p,b);else choose(p);
});
function markCurrent(){
  for(const el of $$('.choose[aria-current]',picker))el.removeAttribute('aria-current');
  if(!pick?.id)return;
  let visible;
  for(const row of $$('.reading',picker)){
    if(row.dataset.ref!==pick.ref||keyOf(row).id!==pick.id)continue;
    const el=$('.choose',row);
    el.setAttribute('aria-current','true');
    if(!visible&&!el.closest('[hidden]'))visible=el;
  }
  return visible;
}
document.addEventListener('filtered',()=>{if(picker.open){saved();markCurrent()}});
for(const button of $$('[data-open=picker]'))button.addEventListener('click',()=>{
  saved();
  if(pick?.id&&document.getElementById(pick.id).hidden)$('#empty').click();
  const selected=markCurrent();
  if(!selected)return;
  for(const details of $$('details',picker))if(details.contains(selected))details.open=true;
  requestAnimationFrame(()=>{
    if(!picker.open)return;
    const scroller=$('.dialog-body',picker);
    scroller.scrollTop+=selected.getBoundingClientRect().top-scroller.getBoundingClientRect().top-scroller.clientHeight/2+selected.offsetHeight/2;
    selected.focus({preventScroll:true});
  });
});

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
    remove.prepend($('#remove-icon').content.cloneNode(true));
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
    if(share)await navigator.share({text});
    else{await navigator.clipboard.writeText(text);out.textContent=label('copied')}
  }catch(e){
    if(e.name==='AbortError')return;
    out.textContent=label('fallback');
    const fallback=$('textarea[readonly]',editor);
    fallback.value=text;fallback.hidden=false;fallback.select();
  }
}
$('#copy-recap').onclick=()=>recap(false);
const sendRecap=$('#send-recap');
sendRecap.hidden=typeof navigator.share!=='function';
if(!sendRecap.hidden)sendRecap.onclick=()=>recap(true);
const help=$('#record-help'),guidance=$('#record-guidance');
help.onclick=()=>{
  const opening=help.ariaExpanded!=='true';
  help.ariaExpanded=String(opening);
  disclose(guidance,opening,show=>guidance.hidden=!show,$('.record-actions'));
};
let position;
const prompts=$$('#b1-stage-3 .question');
const headerGap=6,sheetGap=8;
// Every disclosure owns only its current movement. The shared gesture listeners
// cancel pending alignment immediately, without disabling a later recovery.
for(const prompt of prompts){
  for(const fold of [prompt,...$$('.example',prompt)]){
    fold.alignFold=opening=>{
      if(!mobile.matches||editor.hidden||editor.classList.contains('expanded'))return;
      const start=scrollY;
      const token=pending={};
      const trigger=$('summary',fold);
      return progress=>{
        sizeEditor();
        if(pending!==token)return;
        const top=sticky()+headerGap;
        const end=editor.getBoundingClientRect().top-sheetGap;
        const first=prompts[0].getBoundingClientRect().top;
        const last=prompts.at(-1).getBoundingClientRect().bottom;
        // A long note may already be partway up the screen. On example close
        // move back only as far as the bottom of the questions requires.
        let delta=0;
        if(last-first<=end-top+1)delta=first-top;
        else if(opening){
          const rect=fold.getBoundingClientRect();
          if(rect.bottom>end)delta=Math.min(trigger.getBoundingClientRect().top-top,rect.bottom-end);
        }
        const target=scrollY+delta;
        const desired=start+(target-start)*progress;
        scrollTo({top:Math.min(desired,scrollY+last-end),behavior:'instant'});
        if(progress===1)pending=null;
      };
    };
  }
}
function sizeEditor(){
  if(!mobile.matches||editor.hidden)return;
  const viewport=window.visualViewport;
  const height=viewport?.height||innerHeight;
  const keyboard=Math.max(0,innerHeight-height-(viewport?.offsetTop||0));
  const available=Math.max(0,height-sticky()-sheetGap);
  const block=prompts.at(-1).getBoundingClientRect().bottom-prompts[0].getBoundingClientRect().top;
  // Reserve the prompt block first, then give the form the remaining height.
  const normal=Math.min(available,Math.max(216,available-headerGap-block));
  $('#meeting').style.setProperty('--sheet-height',normal+'px');
  editor.style.setProperty('--available',available+'px');
  $('#meeting').style.setProperty('--keyboard-offset',keyboard+'px');
}
function place(){
  const anchor=pages()&&wide.matches||mobile.matches?$('.guide-flow'):$('.record-actions');
  if(anchor.nextElementSibling!==editor)anchor.after(editor);
  sizeEditor();
}
const resizeSheet=new ResizeObserver(sizeEditor);
for(const el of [$('header'),...prompts])resizeSheet.observe(el);
let editorMotion;
function hideEditor(){
  resizing++;
  editor.hidden=true;editor.classList.remove('expanded','resizing');
  $('#expand').setAttribute('aria-label',recorder('expand-recorder'));
  $('#expand').setAttribute('aria-expanded','false');
  update();
  if(!$('dialog[open]'))$('#record').focus({preventScroll:true});
}
function finishEditorMotion(interrupted=false){
  const owner=editorMotion;
  if(!owner)return;
  editorMotion=null;
  owner.controller.abort();
  for(const a of owner.animations)a.cancel();
  $('#meeting').classList.remove('transitioning');
  editor.inert=false;
  $('nav').inert=false;
  if(!interrupted&&!owner.opening)hideEditor();
}
function moveEditor(opening){
  // When the user reverses in flight, sample each rendered property before
  // releasing the old animation. Its completion callback no longer owns the UI.
  const interrupted=new Map();
  if(editorMotion){
    for(const animation of editorMotion.animations){
      const el=animation.effect.target,style=getComputedStyle(el);
      const frame={};
      for(const key of ['height','paddingTop','paddingBottom','clipPath','transform','opacity','width']){
        if(key in animation.effect.getKeyframes()[0])frame[key]=style[key];
      }
      interrupted.set(el,frame);
    }
    finishEditorMotion(true);
  }
  const panel=$('#b1-stage-3'),meeting=$('#meeting'),nav=$('nav',meeting);
  const split=pages()&&wide.matches;
  const controller=new AbortController(),animations=[];
  const owner=editorMotion={controller,animations,opening};
  const animate=(el,frames)=>{
    if(!opening)frames.reverse();
    if(interrupted.has(el))frames[0]=interrupted.get(el);
    const a=el.animate(frames,{duration:330,easing:ease,fill:'both'});
    animations.push(a);
    return a;
  };
  const top=scrollY;
  let target=opening?(split?top:top+panel.getBoundingClientRect().top-sticky()-8):
    (pages()?position:mobile.matches?top:Math.min(top,top+$('#record').getBoundingClientRect().top-sticky()-12));
  if(opening&&mobile.matches){
    sizeEditor();
    target=top+prompts[0].getBoundingClientRect().top-sticky()-headerGap;
  }
  if(!opening)editor.inert=true;
  if(reduce.matches){
    finishEditorMotion();
    scrollTo(0,target);
    return;
  }
  meeting.classList.add('transitioning');
  if(mobile.matches)animate(editor,[{transform:'translateY(100%)'},{transform:'translateY(0)'}]);
  else if(split){
    nav.inert=true;
    const width=panel.getBoundingClientRect().width;
    const dx=nav.getBoundingClientRect().width+48;
    const closed={width:meeting.clientWidth-dx+'px',transform:'translateX('+dx+'px)'};
    const opened={width:width+'px',transform:'translateX(0)'};
    animate(panel,[closed,opened]);
    animate($('#tips'),[closed,opened]);
    animate(nav,[{opacity:1},{opacity:0}]);
    animate(editor,[{transform:'translateX(100%)',opacity:0},{transform:'translateX(0)',opacity:1}]);
  }else{
    const h=editor.getBoundingClientRect().height;
    const padding=getComputedStyle(editor).paddingTop;
    animate(editor,[{height:'0px',paddingTop:'0px',paddingBottom:'0px',clipPath:'inset(0 0 100% 0)'},
                    {height:h+'px',paddingTop:padding,paddingBottom:padding,clipPath:'inset(0)'}]);
  }
  // Match the reading position to the same clock. A user gesture owns scrolling immediately.
  for(const event of ['touchstart','pointerdown','wheel','keydown']){
    addEventListener(event,()=>controller.abort(),{signal:controller.signal,passive:true});
  }
  function frame(){
    if(owner!==editorMotion||controller.signal.aborted)return;
    const progress=animations[0].effect.getComputedTiming().progress;
    if(progress!=null)scrollTo(0,top+(target-top)*progress);
    requestAnimationFrame(frame);
  }
  if(top!==target)requestAnimationFrame(frame);
  Promise.all(animations.map(a=>a.finished)).then(()=>{
    if(owner!==editorMotion)return;
    if(!controller.signal.aborted&&top!==target)scrollTo(0,target);
    finishEditorMotion();
  },()=>{});
}
function closeEditor(instant=false){
  if(editor.hidden)return;
  if(instant){
    finishEditorMotion();
    if(!editor.hidden)hideEditor();
  }else if(!editorMotion||editorMotion.opening)moveEditor(false);
}
$('#done').onclick=()=>closeEditor();
let activeField;
editor.addEventListener('focusin',e=>{
  if(e.target.matches('input,textarea'))activeField=e.target;
});
function keepEntryVisible(){
  if(!mobile.matches||editor.hidden||editor.classList.contains('expanded')||!activeField?.isConnected)return;
  const rect=activeField.getBoundingClientRect();
  const bottom=editor.getBoundingClientRect().bottom-parseFloat(getComputedStyle(root).getPropertyValue('--safe-bottom')||0)-8;
  const top=$('.dialog-head',editor).getBoundingClientRect().bottom+8;
  if(rect.bottom>bottom)editor.scrollTop+=rect.bottom-bottom;
  else if(rect.top<top)editor.scrollTop+=rect.top-top;
}
let resizing=0;
$('#expand').onclick=e=>{
  const ticket=++resizing;
  const scroll=editor.scrollTop;
  editor.classList.add('resizing');
  const expanded=editor.classList.toggle('expanded');
  e.currentTarget.setAttribute('aria-label',recorder(expanded?'show-guide':'expand-recorder'));
  e.currentTarget.setAttribute('aria-expanded',expanded);
  editor.scrollTop=scroll;
  function settle(){
    if(ticket!==resizing)return;
    keepEntryVisible();
    if(editor.getAnimations().some(a=>a.transitionProperty==='height'&&a.playState==='running')){
      requestAnimationFrame(settle);
    }else editor.classList.remove('resizing');
  }
  settle();
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('dialog[open]'))closeEditor()});
$('#record').onclick=()=>{
  if(!editor.hidden){
    if(editorMotion&&!editorMotion.opening){moveEditor(true);$('#done').focus({preventScroll:true})}
    return;
  }
  stop();
  folds.get(guidance)?.finish();
  guidance.hidden=true;help.ariaExpanded='false';
  position=scrollY;current=3;
  if(!draft.people.length)draft.people.push({});
  draw();place();editor.hidden=false;update();
  moveEditor(true);
  $('#done').focus({preventScroll:true});
};
for(const media of [wide,mobile])media.onchange=()=>{finishEditorMotion();stop();place();update()};
reduce.addEventListener('change',()=>{if(reduce.matches)finishEditorMotion()});
for(const event of ['resize','scroll'])window.visualViewport?.addEventListener(event,()=>{
  sizeEditor();
  if(editor.contains(document.activeElement))keepEntryVisible();
});
// A language switch carries only the explicit meeting URL, never response fields.
const handoff=readTab('language');
const languageVisit=handoff?.url===location.href;
writeTab('language',null);
$('#language').addEventListener('click',e=>{
  if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey)writeTab('language',{
    url:e.currentTarget.href,current,notes:$$('.stage details[open][id]').map(el=>el.id)
  });
});
const requested=incoming();
if(!visit&&(requested||first.checked)){
  const accept=()=>{
    pick=requested;current=pick&&!first.checked?2:1;update();
    if(pick&&!first.checked&&mode==='facilitate'&&!pages()&&!location.hash&&!languageVisit)
      document.fonts.ready.then(()=>$('#b1-stage-2').scrollIntoView({block:'start'}));
  };
  if(hasDraft()&&!languageVisit){
    first.checked=false;
    protect(()=>{first.checked=params.get('first')==='1';accept()});
  }else accept();
}
if(languageVisit&&!visit){
  current=handoff.current;
  for(const id of handoff.notes){
    const el=document.getElementById(id);
    if(el?.matches('.stage details'))el.open=true;
  }
  document.fonts.ready.then(alignStage);
}
update();
