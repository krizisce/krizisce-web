'use strict';
const library=$('#library'),collection=$('#collection'),browse=$('#browse'),groups=$('#groups'),grid=$('#grid');
const bulk=$('#bulk'),view=$('#view'),matches=$('#matches'),filters=$('#filters');
const groupList=$$('.group');
const fragment=location.hash.slice(1);
const selectedGroup=document.getElementById(({leaders:'network',start:'pathway'})[fragment]||fragment);
if(selectedGroup?.matches('.group'))selectedGroup.open=true;
let browsing=visit?.browsing||!!selectedGroup?.closest('#collection'), tiles=visit?.tiles||false, all=visit?.all||false, more=visit?.more||false;
let category=visit?.category||'', searching=false, prior=visit?.prior||[0,0];
getView=()=>({browsing,tiles,all,more,category,prior,library:library.scrollTop});
const transfer=store('sessionStorage','finder-language');
store('sessionStorage','finder-language',null);
if(!visit&&transfer?.url===location.href){
  browsing=transfer.browsing;
  tiles=transfer.tiles;
  for(const group of groupList)group.open=transfer.open.includes(group.id);
  if(tiles)document.fonts.ready.then(()=>requestAnimationFrame(()=>library.scrollTop=transfer.library));
}
function fitCards(){
  for(const card of $$('.lead[data-tool],.lead[data-key]')){
    const copy=$('small',card);
    if(!copy?.offsetWidth)continue;
    const r=records.get(card.dataset.tool||card.dataset.key);
    copy.textContent=r.body[lang];
    if(copy.offsetHeight>parseFloat(getComputedStyle(copy).lineHeight)*3+1)copy.textContent=r.action[lang];
  }
}
function fit(){
  fitCards();
  if(!grid.offsetWidth)return;
  grid.classList.remove('two','tight');
  const wraps=()=>$$('span',grid).some(el=>el.scrollWidth>el.clientWidth+1||
    el.offsetHeight>parseFloat(getComputedStyle(el).lineHeight)*2+1);
  if(wraps()){
    grid.classList.add('tight');
    if(wraps())grid.classList.replace('tight','two');
  }
}
document.fonts.ready.then(fit);
document.fonts.addEventListener('loadingdone',fit);
let previousWidth;
new ResizeObserver(([entry])=>{
  if(previousWidth===entry.contentRect.width)return;
  previousWidth=entry.contentRect.width;fit();
}).observe(library);
function sync(){
  const expanded=groupList.every(d=>d.open);
  bulk.hidden=tiles;
  bulk.dataset.expanded=expanded;
  bulk.setAttribute('aria-label',labels[expanded?'ui/collapse-all':'ui/expand-all']);
  view.setAttribute('aria-label',labels[tiles?'ui/switch-to-list-view':'ui/switch-to-grid-view']);
  view.dataset.grid=tiles;
  grid.hidden=!tiles;groups.hidden=tiles;
  browse.setAttribute('aria-expanded',browsing);
  browse.hidden=searching;
  collection.hidden=searching||(!browsing&&!wide.matches);
  $('#results').hidden=!searching;
  document.body.classList.toggle('searching',searching);
  fit();
}
function start(){if(wide.matches)library.scrollTop=0;else library.scrollIntoView({block:'start'})}
wide.addEventListener('change',sync);
$('.hero').addEventListener('click',e=>{
  if(!e.target.closest('input,button,a')&&getSelection().isCollapsed)field.focus({preventScroll:true});
});
browse.onclick=()=>{
  const opening=!browsing||collection.classList.contains('closing');
  disclose(collection,opening,visible=>{browsing=visible;sync()},browse);
  browse.setAttribute('aria-expanded',opening);
};
groupList.forEach(d=>d.ontoggle=sync);
bulk.onclick=()=>{const open=groupList.some(d=>!d.open);groupList.forEach(d=>toggleSection(d,open,false));sync();start()};
view.onclick=()=>{tiles=!tiles;sync();start()};
// Templates keep the small search symbols independent of the illustrated invitations.
const symbol=id=>$('#icon-'+id).content.firstElementChild.cloneNode(true);
function parentIcon(id){
  const source=$('[data-tool="'+id+'"] svg');
  return source?source.cloneNode(true):symbol('challenge');
}
function row(x,featured,single=''){
  const {a,ref}=x;
  const url=new URL(a.href[lang],location.origin);
  if(x.guide&&a.k==='tool'&&url.searchParams.has('mode'))url.searchParams.set('mode','guide');
  if(ref)url.searchParams.set('ref',ref);
  const el=node('a',null,'row result');
  if(a.k==='set'&&!ref&&!single)el.classList.add('compact');
  el.dataset.key=a.key;el.href=url.pathname+url.search+url.hash;
  const original=$('[data-tool="'+a.p+'"]');
  if(a.k==='tool'||single){
    el.append(parentIcon(a.p));
    if(featured&&!x.guide)el.classList.add('lead');
    el.classList.add(original?.closest('details').id||'pathway');
  }else el.classList.add('child');
  const copy=node('span');
  if(single)copy.append(node('b',single),node('small',a.n[lang]));
  else copy.append(node(a.k==='tool'?'b':'span',a.n[lang]));
  if(a.k==='tool')copy.append(node('small',x.guide?labels['search/dbs-guide']:featured?a.body[lang]:a.action[lang]));
  if(ref)copy.append(node('small',ref));
  el.append(copy,node('i',null,'arrow'));
  return el;
}
function action(text,run,cls=''){
  const b=node('button',text,cls);
  b.onclick=()=>{
    run();render();
    const target=$('.'+cls);
    target?.focus({preventScroll:true});
    if(cls==='more'&&!more)$('#challenge-heading')?.scrollIntoView({block:'start'});
  };
  return b;
}
function render(){
  const rows=engine.find(field.value);
  const plan=engine.byType(engine.arrange(rows,all,more),category);
  filters.replaceChildren();matches.replaceChildren();
  const names={tools:'tools',challenge:'challenges',set:'category-scripture-sets',song:'songs'};
  if(plan.large&&plan.groups.length>1){
    for(const {id,count} of plan.groups){
      const button=action('',()=>{category=category===id?'':id;all=more=false;start()},'filter-'+id);
      const tally=node('span',null,'total');
      tally.append(symbol(id),String(count));
      button.append(tally,node('span',labels['ui/'+names[id]]));
      button.setAttribute('aria-pressed',category===id);
      filters.append(button);
    }
  }
  if(!rows.length){
    const empty=node('div',null,'no-results');
    const reset=node('button',labels['search/browse-again']);
    reset.onclick=()=>{
      browsing=true;
      clearButton.click();
      start();
      (wide.matches?library:browse).focus({preventScroll:true});
    };
    empty.append(node('p',labels['ui/no-resources-found-try-a-different-word']),reset);
    matches.append(empty);
    return;
  }
  const toolbar=node('div',null,'actions');
  const count=labels[plan.large?'ui/showing-n-of-total':plan.total===1?'ui/n-result':'ui/n-results'];
  toolbar.append(node('small',(rows[0].rank<=40?labels['ui/closest-matches']+' · ':'')+count.replace('{n}',plan.shown).replace('{total}',plan.total)));
  if(plan.large){
    const show=action(labels[all||category?'ui/top-results':'ui/show-all'],()=>{
      all=!(all||category);more=false;category='';start();
    },'show-all');
    show.setAttribute('aria-expanded',Boolean(all||category));
    show.append(node('i',null,'plus'));
    toolbar.append(show);
  }
  matches.append(toolbar);
  for(const [i,band] of plan.list.entries()){
    const parents=new Set();
    for(const x of band){
      if(x.a.k!=='tool'&&!parents.has(x.a.p)){
        const n=band.filter(r=>r.a.p===x.a.p).length;
        const kind=x.a.k,total=plan.bins[i].filter(r=>r.a.p===x.a.p).length;
        const type={challenge:total===1?'challenge':'challenges',set:total===1?'scripture-set':'scripture-sets',song:'songs'}[kind];
        const title=type?labels['ui/'+type]:records.get(x.a.p).n[lang];
        if(total===1){
          matches.append(row(x,false,title));
          continue;
        }
        const heading=node('h3');
        heading.append(parentIcon(x.a.p),node('span',title));
        const count=n===total?total:labels['ui/n-of-total'].replace('{n}',n).replace('{total}',total);
        heading.append(node('span',count,'total'));
        if(kind==='challenge')heading.id='challenge-heading';
        matches.append(heading);parents.add(x.a.p);
      }
      matches.append(row(x,x===engine.featuredTool(plan)));
    }
    if(i===1&&!all&&!category&&(plan.more||more)){
      const b=action(more?labels['ui/show-less']:labels['ui/show-n-more'].replace('{n}',plan.more),()=>more=!more,'more');
      b.setAttribute('aria-expanded',more);b.append(node('i',null,'plus'));matches.append(b);
    }
  }
  fitCards();
}
function refresh(reset=true){
  folds.get(collection)?.finish();
  const next=!!field.value.trim();
  if(next&&!searching&&reset)prior=[scrollY,library.scrollTop];
  const restore=searching&&!next;
  searching=next;
  if(reset){category='';more=all=false}
  sync();
  if(searching){render();if(reset)library.scrollTop=0}
  if(restore){scrollTo(0,prior[0]);library.scrollTop=prior[1]}
}
field.addEventListener('input',()=>refresh());
document.addEventListener('restore-view',()=>{refresh(false);library.scrollTop=visit.library});
refresh(false);
// Measure the actual hint font, including the short and narrow reviewed variants.
const probe=node('span',null,'measure-hint');
probe.ariaHidden=true;
field.after(probe);
let example=0;
function hint(advance){
  const first=advance?example+1:example||1;
  for(let i=0;i<12;i++){
    const n=(first+i-1)%12+1;
    const variants=n===8?['','/short','/narrow'].map(s=>labels['izzivi/prompt/read-together'+s]):[labels['finder/example-'+n]];
    for(const text of variants){
      probe.textContent=text;
      if(text&&probe.offsetWidth<=field.clientWidth-4){
        field.placeholder=text;example=n;return;
      }
    }
  }
  field.placeholder='';
}
new ResizeObserver(()=>hint(false)).observe(field);
document.fonts.ready.then(()=>hint(false));
const idle=()=>!document.hidden&&!field.value&&document.activeElement!==field&&!reduce.matches&&!$('dialog[open]');
setInterval(async()=>{
  if(!idle())return;
  field.classList.add('fading');
  await new Promise(resolve=>setTimeout(resolve,375));
  if(idle())hint(true);
  field.classList.remove('fading');
},6750);

$('#language').onclick=e=>{
  const group=groupList.find(d=>d.open&&d.getBoundingClientRect().bottom>sticky())||groupList.find(d=>d.open);
  e.currentTarget.hash=!tiles&&group?group.id:'';
  if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey)store('sessionStorage','finder-language',{
    url:e.currentTarget.href,browsing,tiles,library:library.scrollTop,open:groupList.filter(d=>d.open).map(d=>d.id)
  });
};

// Both layers use the same title. Clip the contrasting ink to the moving arrow.
const ribbonSize=new ResizeObserver(entries=>{
  for(const {target} of entries){
    const w=target.offsetWidth,h=target.offsetHeight+24;
    if(!w)continue;
    const path=(x,y,width,height,tip)=>{
      const end=x+width,base=end-tip,mid=y+height/2,bottom=y+height;
      return 'path("M '+x+' '+(y+3)+' Q '+x+' '+y+' '+(x+3)+' '+(y+1)+
        ' L '+base+' '+(y+1)+' L '+(end-2)+' '+(mid-2)+' Q '+end+' '+mid+' '+(end-2)+' '+(mid+2)+
        ' L '+base+' '+(bottom-1)+' L '+(x+3)+' '+(bottom-1)+' Q '+x+' '+bottom+' '+x+' '+(bottom-3)+' Z")';
    };
    target.style.setProperty('--closed',path(11,h/2-9,16,18,13));
    target.style.setProperty('--over',path(8,h/2-12,22,24,19));
    target.style.setProperty('--open',path(0,0,w,h,20));
  }
});
for(const title of $$('.movement-name b')){
  const copy=node('span',title.textContent,'ribbon');
  copy.ariaHidden=true;
  title.append(copy);
  ribbonSize.observe(title);
  const subtitle=title.nextElementSibling;
  subtitle.replaceChildren(node('span',subtitle.textContent));
}
for(const subtitle of $$('.mark+span small'))subtitle.replaceChildren(node('span',subtitle.textContent));

// Keep native overflow for wheel, keyboard and touch. Replace just the thumb.
const trail=$('#trail');
const nativeScroll=matchMedia('(forced-colors:active),(prefers-contrast:more)');
$('#trail path').setAttribute('d',KZ.runner);
function scrollProgress(){
  const custom=wide.matches&&!nativeScroll.matches&&CSS.supports('scrollbar-width','none');
  library.classList.toggle('custom-scroll',custom);
  const range=library.scrollHeight-library.clientHeight;
  trail.hidden=!custom||range<=1;
  if(!trail.hidden){
    trail.style.height=library.clientHeight+'px';
    trail.style.setProperty('--progress',Math.max(0,Math.min(1,library.scrollTop/range)));
  }
}
let grab;
function dragTrail(e){
  const track=trail.getBoundingClientRect(),size=$('svg',trail).getBoundingClientRect().height;
  library.scrollTop=(e.clientY-track.top-grab)/(track.height-size)*(library.scrollHeight-library.clientHeight);
}
trail.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return;
  const thumb=$('svg',trail).getBoundingClientRect();
  grab=e.clientY>=thumb.top&&e.clientY<=thumb.bottom?e.clientY-thumb.top:thumb.height/2;
  trail.setPointerCapture(e.pointerId);
  dragTrail(e);
};
trail.onpointermove=e=>{if(trail.hasPointerCapture(e.pointerId))dragTrail(e)};
trail.addEventListener('wheel',e=>{
  if(e.ctrlKey)return;
  e.preventDefault();
  library.scrollTop+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?library.clientHeight:1);
},{passive:false});
const sizes=new ResizeObserver(scrollProgress);
for(const el of [library,collection,$('#results'),$('#groups'),$('#grid')])sizes.observe(el);
nativeScroll.addEventListener('change',scrollProgress);
wide.addEventListener('change',scrollProgress);
library.addEventListener('scroll',scrollProgress,{passive:true});
scrollProgress();
