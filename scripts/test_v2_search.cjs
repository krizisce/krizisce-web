// Run with the private, unpacked reference directory's parent as optional argument.
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8');
const kit=process.argv[2];
const lib=Function(read('public/viri/catalog.js')+read('public/viri/search.js')+
 ';return {catalogue,engines:[0,1].map(n=>resourceSearch(catalogue,n))}')();
const records=lib.catalogue.records;
for(const [lang,query,...ids] of [
 [0,'I want to start a Bible study','odkrivanje-svetega-pisma'],
 [0,'I want to hear God’s voice','molitev-poslusanja','hearing-god'],
 ...['Kako naj začnem brati Sveto pismo?','Kako začeti brati Sveto pismo'].map(q=>[1,q,'cas-z-bogom','svetopisemski-sklopi','odkrivanje-svetega-pisma']),
 [1,'Želim ustanoviti skupino','kako-postati-mikrocerkev','odkrivanje-svetega-pisma'],
 [1,'Kako lahko molim za prijatelje?','molitveni-koledar'],
 [1,'Kako lahko slišim Božji glas?','molitev-poslusanja','hearing-god'],
 [1,'Želim slišati Božji glas','molitev-poslusanja','hearing-god']
]){
 const found=lib.engines[lang].find(query).map(x=>x.a.id);
 assert.deepEqual(found.slice(0,ids.length),ids,query);
 if(ids.includes('hearing-god'))assert.ok(!found.slice(0,6).some(id=>['miscarriage','when-the-kids-leave-home'].includes(id)));
 if(!lang&&ids.length===1)assert.ok(['b1-stage-2','b1-picker'].every(id=>found.includes(id)));
}
for(const href of records.find(r=>r.id==='b1-picker').href)assert.ok(href.endsWith('?mode=facilitate#b1-picker'));
const rows=JSON.parse(read('content/resource-labels.json'));
const inventory=JSON.parse(read('content/tools.json')).tools;
const fixture=f=>JSON.parse(read(kit+'/'+f+'.json'));
const cases=kit?fixture('copy/finder-cases'):[];
const report={revision:[],inventory:{},examples:[],library:[],history:[],missing:[],passages:0};
for(const r of records){
 report.inventory[r.k]=(report.inventory[r.k]||0)+1;
 for(const link of r.href){
  const u=new URL(link,'http://localhost');
  const html=read('public'+u.pathname+'.html');
  if(u.hash&&!html.includes('id="'+u.hash.slice(1)+'"'))report.missing.push(link);
 }
}
for(const [i,lang] of ['en','sl'].entries()){
 const engine=lib.engines[i];
 const path='public/viri/'+(i?'':'en/');
 const home=read(path+'index.html');
 const tests=[...cases.filter(x=>x.lang===lang),...Object.keys(rows).filter(k=>k.startsWith('finder/example')||k.startsWith('izzivi/prompt/read-together')).map(k=>({query:rows[k][lang]}))];
 const links=xs=>xs.slice(0,3).map(({a,ref})=>[a.key,a.href[i],ref]);
 for(const {query,target} of tests){
   const results=engine.find(query);
   report.examples.push({lang,query,target,results:links(results)});
   if(target)assert.equal(results[0]?.a.key,target,query);
   assert.ok(results.length,query);
 }
 for(const r of records){
   if(['set','challenge','tool'].includes(r.k)){
     const found=engine.find(r.n[i],r.k);
     assert.equal(found[0]?.a.key,r.key,r.n[i]);
     if(r.k==='set')for(const ref of r.refs[i]){
       const alt=r.refs[1-i][r.refs[i].indexOf(ref)];
       assert.ok(alt);
       report.passages++;
     }
   }
   if(r.k==='tool'){
     const t=inventory.find(t=>t.slug_sl===r.id);
     const escape=s=>s.replaceAll('&','&amp;').replaceAll("'",'&#x27;').replaceAll('"','&quot;');
     const tile='<span>'+escape(t['grid_'+lang])+'</span>';
     assert.equal(home.includes(tile),r.id!=='izzivi',r.id);
     if(r.id!=='izzivi'){
       const row=home.split('data-tool="'+r.id+'"')[1].split('</a>')[0];
       assert.ok(row.includes('href="'+r.href[i]+'"'));
       const lead=lib.catalogue.groups.slice(1).some(group=>group[0]===r.id);
       assert.ok(row.includes(escape(t[(lead?'card_':'action_')+lang])),r.id);
     }
   }
 }
 for(const term of ['DBS','OSP','Discovery','Oikos']){
   const plan=engine.arrange(engine.find(term));
   assert.ok(engine.featuredTool(plan),term);
   assert.equal(plan.list.flat().filter(x=>x.a.key===plan.list[0][0].a.key).length,1);
 }
 const dbs='odkrivanje-svetega-pisma', collection='svetopisemski-sklopi';
 for(const [query,target,guide=false] of [
   ['I want to study the Bible with my friends',dbs],
   ['I want to do a Bible study with friends',dbs],
   ['Rad bi s prijatelji bral Sveto pismo',dbs],
   ['Želim brati Sveto pismo s prijatelji',dbs],
   ['Kje lahko najdem svetopisemske sklope?',collection],
   ['Želim najti svetopisemske sklope',collection],
   ['DBS',dbs],['OSP',dbs],['Learn DBS',dbs,true],['Nauči me OSP',dbs,true]
 ]){
   const first=engine.find(query)[0];
   assert.equal(first?.a.key,target,query);
   assert.equal(first.guide,guide,query);
   const scoped=engine.find(query,'set');
   if(/friends|prijatelji|sklope/.test(query))assert.equal(scoped.length,
     target===collection?records.filter(a=>a.k==='set').length:lib.catalogue.suggested.length);
   assert.ok(scoped.every(r=>r.a.k==='set'&&r.a.refs[i].length));
   report.revision.push({lang,query,target,guide,eligibleSets:scoped.length});
 }
 for(const r of records.filter(r=>['tool','set'].includes(r.k))){
   for(const name of r.n)assert.equal(engine.find(name,r.k==='set'?'set':'')[0]?.a.key,r.key,name);
 }
 const god=engine.arrange(engine.find(i?'Bog':'God'));
 assert.equal(god.list[0][0].a.id,'cas-z-bogom');
 assert.equal(engine.featuredTool(god),null);
 assert.deepEqual(god.list.slice(1).map(z=>z.length),[2,5,1,1]);
 for(const q of ['Acts 2','Apd 2','Acts 2:','Apostolska dela 2','Acts 2:42','Apd 2,42','Acts 2:42–47','John 3:16','Janez 3,16','Jn 3,16','Matt 6:25','John 3:']){
   const sets=engine.find(q,'set');
   assert.ok(sets.length);
   assert.deepEqual(sets.map(x=>x.a.id),engine.find(q).filter(x=>x.a.k==='set').map(x=>x.a.id));
   if(['Acts 2','Apd 2','Acts 2:','Apostolska dela 2'].includes(q)){
     assert.equal(sets[0].a.id,'acts-2-scripture-set');assert.equal(sets.length,7);
   }else if(/^(Acts|Apd)/.test(q))assert.ok(!sets.some(x=>x.a.id==='acts-2-scripture-set'));
 }
 if(!i){
   for(const query of ["I want to hear God's","I want to hear God’s","I want to hear God’s voice","hear god"]){
     const rows=engine.find(query);
     assert.equal(rows[0].a.id,'molitev-poslusanja');
     assert.equal(rows.find(r=>r.a.k==='set').a.id,'hearing-god');
     assert.deepEqual(engine.find(query,'set').map(r=>r.a.id),rows.filter(r=>r.a.k==='set').map(r=>r.a.id));
   }
   for(const query of ['I want to make a prayer calendar','I want to start using a prayer calendar']){
     assert.equal(engine.find(query)[0].a.id,'molitveni-koledar');
     assert.ok(engine.find(query,'set').every(r=>r.a.k==='set'));
   }
 }
 if(!kit)continue;
 for(const request of fixture('reference/homepage-tool-requests').requests){
   const hits=engine.find(request[lang]);
   assert.equal(hits[0].a.id,'molitveni-koledar');
   assert.equal(hits.filter(x=>x.a.id==='molitveni-koledar').length,1);
 }
 for(const item of fixture('reference/library-intents')){
   const hits=engine.find(item[lang],item.target==='fear-and-anxiety'?'set':'challenge');
   assert.equal(hits[0]?.a.id,item.target,item[lang]);
   report.library.push({lang,q:item[lang],target:item.target,results:links(hits)});
 }
 for(const test of fixture('reference/search-cases').filter(x=>x.language===lang)){
   const result=engine.find(test.query), plan=engine.byType(engine.arrange(result));
   const keys=p=>p.list.flat().map(x=>x.a.key);
   const filters=Object.fromEntries((plan.large&&plan.groups.length>1?plan.groups:[]).map(g=>[g.id,keys(engine.byType(plan,g.id))]));
   const actual={all:result.map(x=>x.a.key),top:keys(plan),filters,featured:engine.featuredTool(plan)?.a.key||null};
   const differences=Object.keys(actual).filter(k=>JSON.stringify(test[k])!==JSON.stringify(actual[k]));
   report.history.push({lang,query:test.query,differences,actual});
 }
}
console.log(JSON.stringify(report,null,2));
assert.deepEqual(report.missing,[]);
