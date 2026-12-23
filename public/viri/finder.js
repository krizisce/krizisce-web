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
  grid.classList.remove('two');
  const wrap=$$('span',grid).some(el=>el.scrollWidth>el.clientWidth+1||
    el.offsetHeight>parseFloat(getComputedStyle(el).lineHeight)*2+1);
  grid.classList.toggle('two',wrap);
}
document.fonts.ready.then(fit);
let previousWidth;
new ResizeObserver(([entry])=>{
  if(previousWidth===entry.contentRect.width)return;
  previousWidth=entry.contentRect.width;fit();
}).observe(library);
function sync(){
  const expanded=groupList.every(d=>d.open);
  bulk.hidden=tiles;
  bulk.dataset.expanded=expanded;
  $('span',bulk).textContent=labels[expanded?'ui/collapse-all':'ui/expand-all'];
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
browse.onclick=()=>{browsing=!browsing;sync();if(browsing)reveal(browse,collection)};
groupList.forEach(d=>d.ontoggle=sync);
bulk.onclick=()=>{const open=groupList.some(d=>!d.open);groupList.forEach(d=>d.open=open);sync();start()};
view.onclick=()=>{tiles=!tiles;sync();start()};
function row(x,featured){
  const {a,ref}=x;
  const url=new URL(a.href[lang],location.origin);
  if(x.guide&&url.searchParams.has('mode'))url.searchParams.set('mode','guide');
  if(ref)url.searchParams.set('ref',ref);
  const el=node('a',null,'row result');
  el.dataset.key=a.key;el.href=url.pathname+url.search+url.hash;
  const original=$('[data-tool="'+a.p+'"]');
  if(a.k==='tool'){
    if(original)el.append($('svg',original).cloneNode(true));
    if(featured&&!x.guide)el.classList.add('lead');
    el.classList.add(original?.closest('details').id||'pathway');
  }else el.classList.add('child');
  const copy=node('span');
  copy.append(node(a.k==='tool'?'b':'span',a.n[lang]));
  if(a.k==='tool')copy.append(node('small',x.guide?labels['search/dbs-guide']:featured?a.body[lang]:a.action[lang]));
  if(ref)copy.append(node('small',ref));
  el.append(copy,node('i',null,'arrow'));
  return el;
}
function action(text,run,cls=''){
  const b=node('button',text,cls);
  b.onclick=()=>{run();render();$('.'+cls)?.focus({preventScroll:true})};
  return b;
}
function render(){
  const rows=engine.find(field.value);
  const plan=engine.byType(engine.arrange(rows,all,more),category);
  filters.replaceChildren();matches.replaceChildren();
  const names={tools:'tools',challenge:'challenges',set:'scripture-sets',song:'songs'};
  if(plan.large&&plan.groups.length>1){
    for(const {id,count} of plan.groups){
      const button=action(labels['ui/'+names[id]]+' · '+count,()=>{category=category===id?'':id;all=more=false;start()},'filter-'+id);
      const symbol=$('[data-tool="'+({tools:'zemljevid-oikos',set:'svetopisemski-sklopi',song:'pesmarica'})[id]+'"] svg')||$('.invite svg');
      button.prepend(symbol.cloneNode(true));
      button.setAttribute('aria-pressed',category===id);
      filters.append(button);
    }
  }
  if(!rows.length){matches.append(node('p',labels['ui/no-resources-found-try-a-different-word']));return}
  const toolbar=node('div',null,'actions');
  const count=labels[plan.large?'ui/showing-n-of-total':plan.total===1?'ui/n-result':'ui/n-results'];
  toolbar.append(node('small',(rows[0].rank<=40?labels['ui/closest-matches']+' · ':'')+count.replace('{n}',plan.shown).replace('{total}',plan.total)));
  if(plan.large)toolbar.append(action(labels[all||category?'ui/top-results':'ui/show-all'],()=>{all=!(all||category);more=false;category='';start()},'show-all'));
  matches.append(toolbar);
  for(const [i,band] of plan.list.entries()){
    const parents=new Set();
    for(const x of band){
      if(x.a.k!=='tool'&&!parents.has(x.a.p)){
        const n=band.filter(r=>r.a.p===x.a.p).length;
        const heading=node('h3',records.get(x.a.p).n[lang]+(n>1?' · '+n:''));
        const svg=$('[data-tool="'+x.a.p+'"] svg');
        if(svg)heading.prepend(svg.cloneNode(true));
        matches.append(heading);parents.add(x.a.p);
      }
      matches.append(row(x,x===engine.featuredTool(plan)));
    }
    if(i===1&&!all&&!category&&(plan.more||more)){
      const b=action(more?labels['ui/show-fewer-challenges']:labels['ui/show-n-more'].replace('{n}',plan.more),()=>more=!more,'more');
      b.setAttribute('aria-expanded',more);matches.append(b);
    }
  }
  fitCards();
}
function refresh(reset=true){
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
let example=0;
setInterval(()=>{
  if(document.hidden||field.value||document.activeElement===field||reduce.matches)return;
  example=example%12+1;
  const width=field.clientWidth;
  const suffix=width<235?'/narrow':width<300?'/short':'';
  field.placeholder=labels[example===8?'izzivi/prompt/read-together'+suffix:'finder/example-'+example];
},4500);

$('#language').onclick=e=>{
  const group=groupList.find(d=>d.open&&d.getBoundingClientRect().bottom>sticky())||groupList.find(d=>d.open);
  if(group)e.currentTarget.hash=group.id;
};
