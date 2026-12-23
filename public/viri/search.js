// BEGIN shared scripture
const BibleReference = (() => {
  const aliases = new Map();
  const key = text => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}|[.\s]/gu, '');
  function book(names, numbers = ['']) {
    const variants = names.split('|');
    for (const n of numbers) {
      for (const name of variants) aliases.set(key(n + name), n + variants[0]);
    }
  }
  book('Genesis|Gen|Ge|Geneza|1 Mojzes|1 Mojzesova|1 Mz');
  book('Exodus|Exod|Ex|Eksodus|2 Mojzes|2 Mojzesova|2 Mz');
  book('Leviticus|Lev|Levitik|3 Mojzes|3 Mojzesova|3 Mz');
  book('Numbers|Num|Nm|Numeri|4 Mojzes|4 Mojzesova|4 Mz');
  book('Deuteronomy|Deut|Dt|Devteronomij|5 Mojzes|5 Mojzesova|5 Mz');
  book('Joshua|Josh|Jozue|Joz');
  book('Judges|Judg|Jdg|Sodniki|Sod');
  book('Ruth|Ru|Ruta|Rut');
  book('Samuel|Sam|Sa|Samuelova', [1,2]);
  book('Kings|Kgs|Ki|Kralji|Kr', [1,2]);
  book('Chronicles|Chron|Chr|Ch|Kroniška|Krn', [1,2]);
  book('Ezra|Ezr');
  book('Nehemiah|Neh|Nehemija');
  book('Esther|Esth|Est|Estera');
  book('Job|Jb');
  book('Psalm|Psalms|Ps|Psa|Psalmi');
  book('Proverbs|Prov|Pr|Pregovori|Prg');
  book('Ecclesiastes|Eccl|Ecc|Pridigar|Prd');
  book('Song of Songs|Song of Solomon|Song|SOS|Visoka pesem|Vp');
  book('Isaiah|Isa|Is|Izaija|Iz');
  book('Jeremiah|Jer|Jeremija');
  book('Lamentations|Lam|Žalostinke|Žal');
  book('Ezekiel|Ezek|Ezk|Ez');
  book('Daniel|Dan|Dn');
  book('Hosea|Hos|Ozej|Oz');
  book('Joel|Jl');
  book('Amos|Am');
  book('Obadiah|Obad|Abdija|Abd');
  book('Jonah|Jona|Jon');
  book('Micah|Mic|Mihej|Mih');
  book('Nahum|Nah');
  book('Habakkuk|Hab|Habakuk');
  book('Zephaniah|Zeph|Sofonija|Sof');
  book('Haggai|Hag|Agej|Ag');
  book('Zechariah|Zech|Zaharija|Zah');
  book('Malachi|Mal|Malahija');
  book('Matthew|Matt|Mat|Mt|Matej');
  book('Mark|Mk|Mr|Marko');
  book('Luke|Lk|Luka');
  book('John|Jn|Jhn|Janez', ['',1,2,3]);
  book('Acts|Ac|Apostolska dela|Apd');
  book('Romans|Rom|Ro|Rimljanom|Rim');
  book('Corinthians|Cor|Co|Korinčanom|Kor|Ko', [1,2]);
  book('Galatians|Gal|Galačanom');
  book('Ephesians|Eph|Efežanom|Ef');
  book('Philippians|Phil|Php|Filipljanom|Flp');
  book('Colossians|Col|Kološanom|Kol');
  book('Thessalonians|Thess|Th|Tesaloničanom|Tes', [1,2]);
  book('Timothy|Tim|Ti|Timotej|Timoteju', [1,2]);
  book('Titus|Tit|Titu');
  book('Philemon|Phlm|Phm|Filemonu|Flm');
  book('Hebrews|Heb|Hebrejcem');
  book('James|Jas|Jm|Jakob|Jak');
  book('Peter|Pet|Pe|Pt', [1,2]);
  book('Jude|Juda|Jud');
  book('Revelation|Rev|Razodetje|Raz');

  // Encode chapter and verse in a sortable position. Whole chapters extend
  // through the last verse. A semicolon starts a new chapter or book.
  function parse(text, allowBook = true) {
    if (!text || typeof text !== 'string') return null;
    const ranges = [];
    let current;
    for (let part of text.trim().replace(/[‐‑‒–—−]/g, '-').split(';')) {
      part = part.trim();
      const prefix = part.match(/^(?:[1-5]\.?\s*)?\p{L}[\p{L}.\s]*/u);
      if (prefix) {
        current = aliases.get(key(prefix[0]));
        part = part.slice(prefix[0].length);
        if (!part && current && allowBook && !ranges.length && !text.includes(';')) {
          return [{book:current, start:0, end:Infinity}];
        }
      }
      if (!current || !part) return null;
      let rest = part.replace(/\s*([:.,-])\s*/g, '$1').replace(/(\d)\s+(?=\d)/g, '$1:');
      if (rest.includes(':')) rest = rest.replaceAll(',', '|');
      else if (rest.includes(',')) rest = rest.replaceAll('.', '|');
      let chapter;
      while (rest) {
        // English commas and Slovene periods may introduce another selection.
        const match = rest.match(/^([1-9]\d{0,2})(?:[:,.]([1-9]\d{0,2}))?[ab]?(?:-(?:([1-9]\d{0,2})[:,.])?([1-9]\d{0,2})[ab]?)?(?:[|,.](?=\d)|$)/i);
        if (!match) return null;
        const [, first, verse, next, last] = match;
        const whole = !verse && !chapter;
        if (verse || whole) chapter = Number(first);
        const endChapter = Number(next || (whole && last) || chapter);
        const start = chapter * 1000 + (whole ? 0 : Number(verse || first));
        const end = endChapter * 1000 + (whole ? 999 : Number(last || verse || first));
        if (end < start || endChapter > 150) return null;
        ranges.push({book:current, start, end});
        chapter = endChapter;
        rest = rest.slice(match[0].length);
      }
    }
    return ranges;
  }
  function overlaps(a, b) {
    return a.some(x => b.some(y => x.book === y.book && x.start <= y.end && y.start <= x.end));
  }
  const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  return {parse, overlaps, normalize};
})();
// END shared scripture

// BEGIN shared matching
function meetingSearchKit(BibleReference){
 const norm=s=>BibleReference.normalize(String(s||'').replace(/[’']/g,''))
 const fillers=new Set(norm('a an the i ill ive us well me my we our you to can could would do did does where what when how about for is am are that which please read show looking find want need start using use passage passages scripture verse verses story parable bible from of on in with tell help like lets something some im feeling feel make begin give search called kako kje kaj naj mi bi rad rada zelim potrebujem poiscem najdi prosim pokazi odlomke odlomek odlomkov vrstice vrstico zgodbo zgodba pripoved prilika priliko priliki iscem brati prebrati svetopisemskih svetopisemski svetopisemskem svetopisemske svetega pisma o v za iz na se je sem me z da lahko').split(' '))
 const topics=[
 'anxiety anxious worried worry worries worrying zaskrbljena zaskrbljenost zaskrbljen tesnoba tesnobi tesnobo skrbi skrb strahovi',
 'fear fears afraid scared strah strahu strahom bojim',
 'forgiveness forgive forgiving forgiven odpustiti odpuscanje odpuscanju odpusti',
 'prayer praying pray prayers molitev molitve moliti molitvi',
 'peace peaceful mir miru', 'lonely loneliness alone osamljen osamljenost osamljena',
 'healing heal healed ozdravljenje ozdravi ozdravljenju', 'grief loss grieving zalost izguba zalovanju',
 'jesus jezus jezusa jezusu jezusom', 'prodigal lost pogubljeni izgubljeni izgubljenem izgubljenega',
 'son sinu sina', 'samaritan samarijan samarijanom samarijanu samarijana',
 'god bog boga bogu', 'baptism baptized baptised krst krstu', 'faith trust vera veri vero zaupanje zaupanju',
 'marriage zakon zakonu', 'children kids child otroci otrokih otrocih', 'friend friendship friends prijatelj prijatelji prijateljstvo'
 ].map(g=>g.split(' '))
 const synonyms=new Map()
 for(const g of topics)for(const word of g)synonyms.set(word,g)
 const stems=word=>synonyms.get(word)||[word]
 function clean(q){
  const n=norm(q)
  const words=n.split(' ').filter(x=>x&&!fillers.has(x))
  return words.length?words:n.split(' ').filter(Boolean)
 }
 function reference(input){
  const cut=input.trim().replace(/[:.,–—\s?-]+$/,'')
  if(!cut)return null
  const raw=BibleReference.parse(cut)
  if(raw&&(!fillers.has(norm(cut))||/\d/.test(cut)))return raw
  if(!/\d/.test(cut))return null
  const tail=cut.match(/(?:^|\s)((?:[1-5]\.?\s*)?[\p{L}.]+(?:\s+[\p{L}.]+){0,3}\s*\d[\d,.:–—;\s-]*)$/u)?.[1]
  if(!tail)return null
  let suffix=tail
  while(suffix){
   const parsed=BibleReference.parse(suffix,false)
   if(parsed)return parsed
   const next=suffix.replace(/^[^\s]+\s+/,'')
   if(next===suffix)break
   suffix=next
  }
  return null
 }
 function typo(a,b){
  if(a.length<5||Math.abs(a.length-b.length)>1)return false
  let i=0;while(i<a.length&&a[i]===b[i])i++
  if(a.length!==b.length)return a.length>b.length?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1)
  return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))
 }
 const match=(text,terms,near=false)=>{
  if(!text||!terms.length)return false
  const tokens=text.split(' ')
  return terms.every(w=>tokens.some(token=>token===w||(w.length>=3&&token.startsWith(w))||stems(w).includes(token)||(near&&typo(w,token))))
 }
// Index chapter names in either title, independent of the reading list.
function chaptersInTitle(title){
 const keys=[]
 for(const m of title.matchAll(/(?:^|\s)((?:[1-5]\.?\s*)?[\p{L}.]+(?:\s+[\p{L}.]+){0,3}\s*\d{1,3})(?!\d|[.,:]\d)/gu)){
  let phrase=m[1]
  while(phrase){
   const ref=BibleReference.parse(phrase,false)?.[0]
   if(ref){keys.push(ref.book+'@'+ref.start);break}
   phrase=phrase.split(/\s+/).slice(1).join(' ')
  }
 }
 return keys
}

 function titleKeys(titles){return [...new Set(titles.flatMap(chaptersInTitle))]}
 // A title can name a whole chapter without assigning it as a reading.
 // A verse or range still requires a genuine overlapping passage.
 function matchReference(ranges,keys,rows,passages){
  const r=ranges[0]
  const named=ranges.length===1 && r.start>0 && r.start%1000===0 &&
    r.end===r.start+999 && keys.includes(r.book+'@'+r.start)
  const hits=rows.filter(row=>BibleReference.overlaps(ranges,passages(row)||[]))
  return {named,hits}
 }
 return {norm,clean,match,reference,typo,titleKeys,matchReference}
}
const lookupKit=meetingSearchKit(BibleReference)
// END shared matching

// Display-independent ranking. Records are keyed by destination, never by slot.
function resourceSearch({groups, records, suggested=[]}, lang) {
 const normalize=lookupKit.norm;
 const data=Object.fromEntries(records.filter(r=>r.k==='tool').map(r=>[r.p,r]));

const stop=new Set('a an someone somebody naj the and or of at in on to with for my how do does can is am i im me why be being feel feeling like really trying get  want need about help please what when where are we you us it some z s in v iz o ob na da se za mi kako sem bi je so pa od do pri po kaj želim rad zakaj počutim hočem si me me zanima'.split(' ').map(normalize));
const words=q=>q.split(' ').filter(x=>x&&!stop.has(x));
// Ties follow the order of the sections in the library, then the order of their tools.
const pathway=new Map(groups.flatMap((group,section)=>group.map((id,slot)=>[id,{section,slot}])));
const positionOf=a=>pathway.get(a.p)??{section:-1,slot:0};
function compareMatches(x,y){
 const relevance=x.band-y.band||y.weight-x.weight;
 if(relevance)return relevance;
 if(x.band===2||x.band===0){
  const px=positionOf(x.a),py=positionOf(y.a);
  return px.section-py.section||Number(y.leading)-Number(x.leading)||px.slot-py.slot||x.a.name.length-y.a.name.length;
 }
 return x.a.name.length-y.a.name.length
}
const cleanName=s=>normalize(s).replace(/^\d+ (?=[a-z])/,'');
function prepare(r,l){
 const tool=r.k==='tool',d=data[r.p],name=normalize(r.n[l]),both=r.n.map(normalize);
 const alias=(r.topics||[]).map(normalize);
 if(tool)alias.push(...d.search[l][0].map(normalize),normalize(d.short[l]));
 if(r.practice)alias.push(cleanName(r.n[l]),normalize('myfriends '+cleanName(r.n[l])));
 const info=normalize(tool?[...d.search[l].slice(1),d.action[l],d.body[l]].join(' '):r.info[l]);
 const parent=r.k==='part'?normalize([d.n[l],...d.search[l][0]].join(' ')):'';
 const extra=r.k==='set'?(l?'svetopisemski sklop':'scripture set'):r.k==='challenge'?(l?'izziv':'challenge'):'';
 const namesList=tool?[...both,...d.search.flatMap(v=>v[0]).map(normalize),...d.short.map(normalize)]:[];
 const names=namesList.concat((r.names||[]).map(normalize));
 return {...r,titleChapters:r.k==='set'?lookupKit.titleKeys(both):[],infoKey:r.k==="challenge"?r.info[l].split("||")[0]:"",name,names,alias,both,info,parent,extra,full:[name,info,...alias,parent,extra].join(' '),passages:(r.refs?.[l]||[]).map(t=>[t,BibleReference.parse(t)||[]])};
}
const index=records.map(r=>prepare(r,lang));
// Match short, localized intent phrases independently of conversational filler.
function intentKey(q){
 return words(q.replace(/\b(lahko|naj)\b/g,'').replace(/\b(zacnem|zaceti|zacnemo)\b/g,'')
   .replace(/\bmolim\b/g,'moliti').replace(/\bslisim\b/g,'slisati')).join(' ');
}
const intents=new Map();
for(const a of index)for(const [phrase,priority] of Object.entries(a.intents||{})){
 const key=intentKey(normalize(phrase));
 if(!intents.has(key))intents.set(key,new Map());
 intents.get(key).set(a.key,priority);
}

function scriptureQuery(raw){
 const cut=raw.trim().replace(/[:.,–—-]+$/,'').trim();
 if(!cut||!/[a-zčšž]/i.test(cut)||cut.length<2)return null;
 if(index.some(a=>a.both.includes(normalize(cut))))return null;
 const parsed=lookupKit.reference(cut);
 return parsed?.length?parsed:null
}
function requestKind(q){
 const reading=/\b(friend|prijatelj|we\b|skupaj)/.test(q)&&/\b(bible|scripture|svet\w* pism)/.test(q)&&/\b(read|stud(?:y|ies|ied)|bra(?:t|l)|ber|preuc)/.test(q);
 // A collection request can name an inflected plural, even with no topic.
 const collection=/\bsvetopisemsk(?:i|e|ih|im|imi) sklop(?:i|e|ov|ih|om)?\b/.test(q)
   && !/^(?:svetopisemsk\w* sklop\w*) .+/.test(q);
 return {reading,collection};
}
function results(input){
 const literal=normalize(input);
 // Keep exact catalogue titles intact, including possessives.
 const raw=lang||index.some(a=>a.both.includes(literal))?literal:
   normalize(input.replace(/['’‘ʼ]s\b/gi,'')).replace(/\bhear god voice\b/,'hear god');
 const category=index.some(a=>a.both.includes(raw))?null:/^(?:scripture sets?|bible sets?|svetopisemski sklopi?|challenges?|izzivi?) /.exec(raw)?.[0];
 const q=category?raw.slice(category.length):raw,terms=words(q),rs=scriptureQuery(input),idx=index;
 const tokens=terms.length?terms:q.split(' ');
 const focused=rs||category?null:intents.get(intentKey(q));
 const namedInSentence=rs||category||idx.some(a=>a.both.includes(q))?[]:idx.filter(a=>a.k==='tool'&&a.both.some(name=>name.split(' ').length>=2&&(' '+q+' ').includes(' '+name+' ')));
 const {reading,collection}=requestKind(q);
 const guide=/\b(guide|learn|vodic|vodnik|navodil|nauc)/.test(q)&&/\b(dbs|osp|discovery bible|odkrivanje svetega)/.test(q);
 const intent=collection?idx.find(a=>a.key==='svetopisemski-sklopi'):reading||guide?idx.find(a=>a.key==='odkrivanje-svetega-pisma'):namedInSentence.length===1?namedInSentence[0]:null;
 const need=reading?'open-to-jesus':
  /\b(time|cas[au]?)\b/.test(q)&&/\b(god|boga)\b/.test(q)&&/\b(find|busy|najd|nimam|cant|never|enough)\w*/.test(q)?'time-with-god':
  /^(i feel anxious|cutim tesnobo|im anxious|tesnoben sem|anxious)$/.test(q)?'fear-and-shame':
  /\b(los[ei]|izgub)/.test(q)&&/\b(friend|prijatelj)/.test(q)?'protecting-friendships':
  /\b(one|ena|nekdo|someone)\b/.test(q)&&/\b(talk|govor|dominat)/.test(q)?'sharing-the-conversation':null;
 const hit=(s,w)=>{
  if((' '+s).includes(' '+w))return true;
  if(w.length<5)return false;
  const stem=w.replace(lang?/(ami|ema|ih|om|ov|[aeoui])$/:/(ies|ing|ed|s)$/,'');
  return stem.length>=4&&stem!==w&&(' '+s).includes(' '+stem);
 };
 const main=tokens.join(' ');
 // Molitev, molitve and molitveni are noun and adjective forms of the same topic.
 const titlePhrase=lang?q.replace(/^(molitev|molitve|molitvi|molitvijo|molitveni|molitvena|molitveno)$/,'molit'):q;
 const relevant=a=>!category||a.k===(/^(?:challenge|izziv)/.test(category)?'challenge':'set');
 const matches=s=>tokens.every(w=>hit(s,w));
 const out=[];
 for(const a of idx){
  if(!relevant(a))continue;
  const tool=a.k==='tool',part=a.k==='part',key=a.name;
  let rank=0,ref='';
  if(rs){
   const match=lookupKit.matchReference(rs,a.titleChapters,a.passages,p=>p[1])
   ref=match.hits[0]?.[0]||''
   if(match.named)rank=115
   else if(ref)rank=107
  }
  else if(focused?.has(a.key))rank=125-focused.get(a.key);
  else if(focused&&a.k==='part'&&focused.get(a.p)===1&&a.p==='odkrivanje-svetega-pisma')rank=89;
  else if(a===intent)rank=reading?117:120;
  else if(a.k==='challenge'&&a.id===need)rank=116;
  else if(tool&&a.both.includes(q))rank=120;
  else if(tool&&a.names.includes(q))rank=119;
  else if(tool&&a.alias.includes(q))rank=118;
  else if(a.both.includes(q))rank=112;
  else if(a.alias.includes(q))rank=109;
  else if(terms.length&&a.alias.some(alias=>words(alias).join(' ')===main))rank=tool?106:105;
  else if(tool&&(' '+key).includes(' '+titlePhrase))rank=104;
  else if(!tool&&key.startsWith(q))rank=101;
  else if(!tool&&(' '+key).includes(' '+q))rank=97;
  else if(terms.length&&matches(key))rank=tool?95:94;
  else if(q.length>=3&&terms.length){
    if(a.alias.some(s=>matches(s)))rank=tool?91:90;
    else if(part&&tokens.some(w=>hit(key,w))&&matches(key+' '+a.parent))rank=89;
    else if(matches(a.both[1-lang]))rank=85;
    else if(matches(a.info))rank=tool?66:62;
    else if(matches(a.full)&&tokens.some(w=>hit(key+' '+a.info+' '+a.alias.join(' '),w)))rank=60;
  }
  if(a.k==='challenge'&&rank<=62&&rank>0&&!['god','bog'].includes(q)&&!matches(a.name+' '+normalize(a.infoKey)+' '+a.alias.join(' ')))continue;
  if(rank)out.push({a,rank,ref,guide,hits:rs?lookupKit.matchReference(rs,a.titleChapters,a.passages,p=>p[1]).hits.map(p=>p[0]):[]});
 }
 if(!rs&&!out.length&&tokens.length&&tokens.some(t=>t.length>=5)){
  for(const a of idx)if(relevant(a)&&tokens.every(w=>[a.name,...a.alias].some(s=>s.split(' ').some(x=>x===w||lookupKit.typo(w,x)))))out.push({a,rank:40,ref:''});
 }
 if(!rs&&!out.length&&q.length>3){
  const words=lookupKit.clean(q)
  if(words.length)for(const a of idx){
   if(!relevant(a))continue;
   if(lookupKit.match(a.full,words))out.push({a,rank:38,ref:''});
  }
 }
 for(const x of out){
  const a=x.a;
  const shortcut=a.k==='tool'&&a.p==='cas-z-bogom'&&['god','bog'].includes(q);
  const named=a.k==='tool'&&(focused?.has(a.key)||a===intent||a.names.includes(q));
  x.band=named||shortcut?0:a.k==='challenge'?1:a.k==='set'?3:a.k==='song'?4:2;
  x.shortcut=shortcut;
  x.leading=a.k==='tool'&&x.rank===104&&a.name.startsWith(titlePhrase);
  x.weight=x.rank;
  if(rs&&(' '+a.name+' ').includes(' '+q+' '))x.weight+=5;
  if(a.k==='tool'&&x.rank===91&&q.split(' ').length===1&&!a.alias.some(s=>s.startsWith(q)))x.weight=74;
  if(a.k==='tool'&&x.band===2&&x.rank===66){
   const d=data[a.p],line=normalize(d.action[lang]),desc=normalize(d.body[lang]);
   x.weight+=matches(line)?6:matches(desc)?3:0;
  }
 }
 return out.sort(compareMatches);
}
function arrange(rows,showAll=false,moreChallenges=false){
 const bins=Array.from({length:5},(_,band)=>rows.filter(r=>r.band===band));
 const total=rows.length;
 // Keep incidental set descriptions behind Show all when a tool and a set
 // already match the request directly.
 const focused=total<=10&&rows[0]?.a.k==='tool'&&rows[0].rank>=100&&bins[3][0]?.rank>=90&&bins[3].filter(x=>x.rank<=62).length>=4;
 const large=total>10||focused;
 const caps=bins.map(b=>b.length);
 if(large&&!showAll&&bins.filter(b=>b.length).length===1){
  const only=bins.findIndex(b=>b.length);
  caps[only]=10;
 }
 else if(large&&!showAll){
  caps[1]=Math.min(2,caps[1]);caps[3]=focused?bins[3].filter(x=>x.rank>62).length:Math.min(1,caps[3]);caps[4]=Math.min(1,caps[4]);
  caps[2]=Math.min(caps[2],Math.max(0,10-caps[0]-caps[1]-caps[3]-caps[4]));
  if(moreChallenges)caps[1]=bins[1].length;
 }
 const list=bins.map((b,i)=>b.slice(0,caps[i]));
 return {list,bins,large,total,shown:list.flat().length,more:bins[1].length-list[1].length};
}
// Each match has just one destination in the category switcher.
const types=[{id:'tools',bands:[0,2]},{id:'challenge',bands:[1]},{id:'set',bands:[3]},{id:'song',bands:[4]}];
function byType(plan,selected=''){
 const groups=types.map(c=>({...c,count:c.bands.reduce((n,i)=>n+plan.bins[i].length,0)})).filter(c=>c.count);
 const active=plan.large&&groups.length>1?groups.find(c=>c.id===selected):null;
 if(!active)return {...plan,groups,active:null};
 const list=plan.bins.map((b,i)=>active.bands.includes(i)?b:[]);
 return {...plan,list,groups,active,shown:active.count,more:0};
}
// Promote only a single named tool, never a topic shortcut or an item in a collection.
function featuredTool(plan){
 const first=plan.list[0][0];
 if(!first||plan.bins[0].length!==1||first.a.k!=='tool'||first.shortcut||first.rank<119)return null;
 return first;
}
 function find(input,kind=''){

   if(!normalize(input))return [];
   const rows=results(input).filter(x=>!kind||x.a.k===kind);
   if(kind==='set'&&!rows.some(x=>x.a.both.includes(normalize(input)))){
     const {reading,collection}=requestKind(normalize(input));
     if(reading||collection){
       const sets=index.filter(a=>a.k==='set'&&a.passages.length);
       const eligible=collection?sets:suggested.map(id=>sets.find(a=>a.id===id)).filter(Boolean);
       return eligible.map(a=>({a,rank:38,hits:[]}));
     }
   }
   if(kind==='set'&&intents.has(intentKey(normalize(input)))){
     if(/\bbrati\b/.test(normalize(input)))return suggested.map(id=>index.find(a=>a.k==='set'&&a.id===id)).filter(Boolean).map(a=>({a,rank:38,hits:[]}));
     return rows;
   }
   const terms=lookupKit.clean(input);
   if(kind==='set'&&!scriptureQuery(input)){
     for(const a of index){
       if(a.k!==kind||rows.some(x=>x.a===a))continue;
       if(lookupKit.match(a.full,terms,!rows.length))rows.push({a,rank:38,hits:[]});
     }
   }
   return rows;
 }
 return {find,arrange,byType,featuredTool};
}
