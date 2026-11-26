/* Križišče prototype kit: header, hero mark, section breaks, flow line, map. Needs brand.js first. */
(function(){
var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
var NS='http://www.w3.org/2000/svg';
function markInner(o){ return KZ.svg(o).replace(/^<svg[^>]*>|<\/svg>$/g,''); }
KZ.reduce = reduce;

/* Header: blends into the page at the top, gains a surface once you scroll */
KZ.header = function(el){
  function f(){ el.classList.toggle('scrolled', scrollY > 10); }
  addEventListener('scroll', f, {passive:true}); f();
};

/* Hero mark: gathers on load, highlights per phrase, scatters on scroll */
KZ.hero = function(o){
  var g=o.group, stage=o.stage, word=o.word, phrases=o.phrases, quote=o.quote;
  g.innerHTML = markInner({mono:o.mono});
  var tris = g.querySelectorAll('.kz-t');
  tris.forEach(function(t){ t.style.setProperty('--g', reduce?0:1); });
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ tris.forEach(function(t){ t.style.setProperty('--g',0); }); }); });
  var i=0;
  function focus(idx){ stage.classList.add('focus'); tris.forEach(function(t,k){ var on=k===idx; t.classList.toggle('on',on); t.style.setProperty('--push',on?1:0); }); }
  function set(n){ var p=phrases[n]; word.textContent=p[0]; word.style.setProperty('--c',p[1]); focus(p[2]); if(quote&&p[3]){ quote.querySelector('q').textContent=p[3]; quote.querySelector('cite').textContent=p[4]; } if(o.onChange) o.onChange(n); }
  setTimeout(function(){ focus(phrases[0][2]); }, reduce?0:1500);
  if(!reduce) setInterval(function(){
    if(document.hidden) return;
    word.classList.add('out'); if(quote) quote.classList.add('out');
    setTimeout(function(){ i=(i+1)%phrases.length; set(i); word.classList.remove('out'); if(quote) quote.classList.remove('out'); }, 450);
  }, o.interval||3600);
  var ticking=false,endT;
  if(!reduce) addEventListener('scroll', function(){
    if(ticking) return; ticking=true;
    requestAnimationFrame(function(){
      var r=stage.getBoundingClientRect(), p=Math.min(1,Math.max(0,-r.top/(r.height*1.1)));
      stage.classList.add('scrolling'); clearTimeout(endT); endT=setTimeout(function(){stage.classList.remove('scrolling')},150);
      tris.forEach(function(t){ t.style.setProperty('--p',p.toFixed(3)); }); ticking=false;
    });
  },{passive:true});
};

/* Section break: rules either side of the symbol; it gathers as you scroll down and slides apart again as you scroll back up */
KZ.breaks = function(){
  var els=[].slice.call(document.querySelectorAll('.kz-break'));
  els.forEach(function(el){ el.setAttribute('aria-hidden','true'); el.innerHTML = KZ.svg({vb:'-215 -205 430 415', mono:el.dataset.mono}); el._t=el.querySelectorAll('.kz-t'); });
  if(reduce) return;
  function upd(){ var vh=innerHeight; els.forEach(function(el){ var r=el.getBoundingClientRect(); if(r.bottom<-50||r.top>vh+50) return;
    var maxS=document.documentElement.scrollHeight-vh, endTop=Math.max(vh*.45, r.top+scrollY-maxS-2), span=Math.max(60,Math.min(vh*.33, vh-endTop-40));
    var g=Math.min(1,Math.max(0,(r.top-endTop)/span)); if(g<.04) g=0; el.style.setProperty('--bg',g.toFixed(3)); el._t.forEach(function(t){ t.style.setProperty('--g',g.toFixed(3)); }); }); }
  addEventListener('scroll',function(){ requestAnimationFrame(upd); },{passive:true}); addEventListener('resize',upd); upd();
};

/* Flow: a shard runs down a line through the page; at each section it hands the baton to the next colour.
   Desktop: angled S-curves between sides. Phone (<700px): straight horizontal crossings with rounded corners. */
KZ.flow = function(o){
  o=o||{};
  var stops=[].slice.call(document.querySelectorAll('[data-flow]'));
  if(!stops.length) return;
  var colors=o.colors||['#DFA43A','#C46F2D','#335C7D','#1F4064'];
  var svg=document.createElementNS(NS,'svg'); svg.setAttribute('class','kz-flow'); svg.setAttribute('aria-hidden','true');
  document.body.style.position='relative'; document.body.appendChild(svg);
  var samples=[], segs=[], hand=[], runner, S=22, disp=-1, raf=0;
  function shard(cls,color,scale){ var g=document.createElementNS(NS,'g'); g.setAttribute('class',cls); var p=document.createElementNS(NS,'path'); p.setAttribute('d',KZ.runner); p.setAttribute('fill',color); g.appendChild(p); g._p=p; g._s=scale; return g; }
  function build(){
    svg.innerHTML=''; samples=[]; segs=[]; hand=[]; runner=null;
    var vw=document.documentElement.clientWidth, docH=document.documentElement.scrollHeight, phone=vw<700;
    S = phone ? (o.sizeMobile||16) : (o.size||22);
    svg.setAttribute('height',docH); svg.setAttribute('viewBox','0 0 '+vw+' '+docH); svg.style.height=docH+'px';
    var maxW=o.maxW||1280, m=(vw-Math.min(vw,maxW))/2;
    var inset = phone ? 14 : (m>70 ? m/2 : Math.max(12,m/2));
    // leftOnly: a quiet lane in the left margin; hidden where that lane is too narrow (and below hideBelow)
    if(o.leftOnly){ var lane=m+(o.gutter||24); inset=lane/2; if(lane<(o.minLane||40)||(o.hideBelow&&vw<o.hideBelow)){ svg.style.display='none'; samples=[]; return; } }
    svg.style.display='';
    var pts=[], idx=[];
    stops.forEach(function(el,i){
      var r=el.getBoundingClientRect(), top=r.top+scrollY, bot=r.bottom+scrollY;
      var side=o.leftOnly?'l':el.dataset.flow, x = side==='r' ? vw-inset : side==='c' ? vw/2 : inset;
      var pad=Math.min(phone?48:90,(bot-top)*.2);
      idx.push(pts.length);
      pts.push([x, top+(i===0?(+el.dataset.flowStart||pad):pad)]); pts.push([x, bot-pad]);
    });
    var g0=0;
    for(var i=0;i<stops.length;i++){
      var a=pts[idx[i]], b=pts[idx[i]+1], c=pts[idx[i+1]];
      var d='M'+a[0]+' '+a[1]+' L'+b[0]+' '+b[1];
      if(c){
        if(phone && b[0]!==c[0]){
          // straight across at the section boundary, with small rounded corners
          var top2=stops[i+1].getBoundingClientRect().top+scrollY, ym=Math.min(c[1]-20,Math.max(b[1]+20,top2)), rr=14, dir=c[0]>b[0]?1:-1;
          d+=' L'+b[0]+' '+(ym-rr)+' Q'+b[0]+' '+ym+' '+(b[0]+dir*rr)+' '+ym+' L'+(c[0]-dir*rr)+' '+ym+' Q'+c[0]+' '+ym+' '+c[0]+' '+(ym+rr)+' L'+c[0]+' '+c[1];
        } else if(b[0]!==c[0]){
          var dy=c[1]-b[1]; d+=' C'+b[0]+' '+(b[1]+dy*.55)+' '+c[0]+' '+(c[1]-dy*.55)+' '+c[0]+' '+c[1];
        } else d+=' L'+c[0]+' '+c[1];
      }
      var col=stops[i].dataset.flowColor||colors[i%colors.length];
      var base=document.createElementNS(NS,'path'); base.setAttribute('d',d); base.setAttribute('class','seg-base'); base.setAttribute('stroke',o.base||'rgba(51,92,125,.35)');
      var seg=document.createElementNS(NS,'path'); seg.setAttribute('d',d); seg.setAttribute('class','seg'); seg.setAttribute('stroke',col);
      svg.appendChild(base); svg.appendChild(seg);
      var L=seg.getTotalLength(); seg.style.strokeDasharray=L+' '+L; seg.style.strokeDashoffset=L;
      segs.push({el:seg,L:L,col:col});
      for(var l=0;l<=L;l+=4){ var p=seg.getPointAtLength(l); samples.push({x:p.x,y:p.y,s:i,l:l,g:g0+l}); }
      g0+=L;
    }
    for(var j=1;j<stops.length;j++){
      var hp=pts[idx[j]];
      var w=shard('wait',segs[j].col,.55), pk=shard('park',segs[j-1].col,.8);
      [w,pk].forEach(function(gg){ gg.setAttribute('transform','translate('+hp[0]+' '+hp[1]+') rotate(180) scale('+(S/143*gg._s)+')'); svg.appendChild(gg); });
      pk.style.opacity=0; w.style.opacity=.35;
      hand.push({w:w,pk:pk});
    }
    runner=shard('runner',segs[0].col,1); svg.appendChild(runner);
    if(reduce){ runner.style.display='none'; segs.forEach(function(s){ s.el.style.strokeDashoffset=0; }); hand.forEach(function(h){ h.pk.style.opacity=1; h.w.style.opacity=0; }); return; }
    disp=-1; tick();
  }
  // target: first point on the path at (or below) the reading line; the runner then glides there along the path
  function target(){
    var t=scrollY+innerHeight*(o.at||.55), lo=0, hi=samples.length-1;
    while(lo<hi){ var mid=(lo+hi)>>1; if(samples[mid].y<t) lo=mid+1; else hi=mid; }
    return samples[lo].g;
  }
  function at(g){ var lo=0, hi=samples.length-1; while(lo<hi){ var mid=(lo+hi)>>1; if(samples[mid].g<g) lo=mid+1; else hi=mid; } return lo; }
  function draw(k){
    var p=samples[k], q=samples[Math.max(0,k-2)], nx=samples[Math.min(samples.length-1,k+2)];
    var ang=Math.atan2(nx.y-q.y, nx.x-q.x)*180/Math.PI+90;
    runner.setAttribute('transform','translate('+p.x.toFixed(1)+' '+p.y.toFixed(1)+') rotate('+ang.toFixed(1)+') scale('+(S/143)+')');
    runner._p.setAttribute('fill',segs[p.s].col);
    segs.forEach(function(s,i){ s.el.style.strokeDashoffset = i<p.s ? 0 : i>p.s ? s.L : Math.max(0,s.L-p.l); });
    hand.forEach(function(h,i){ var passed=p.s>i; h.pk.style.opacity=passed?1:0; h.w.style.opacity=passed?0:.35; });
  }
  function tick(){
    cancelAnimationFrame(raf);
    if(!samples.length||reduce||!runner) return;
    var tg=target();
    if(disp<0) disp=tg;
    var diff=tg-disp;
    disp += Math.abs(diff)<1 ? diff : diff*0.18 + Math.sign(diff)*Math.min(Math.abs(diff),2);
    draw(at(disp));
    if(Math.abs(tg-disp)>0.5) raf=requestAnimationFrame(tick);
  }
  var t; function rebuild(){ clearTimeout(t); t=setTimeout(build,120); }
  addEventListener('scroll',function(){ cancelAnimationFrame(raf); raf=requestAnimationFrame(tick); },{passive:true});
  addEventListener('resize',rebuild); addEventListener('load',rebuild);
  if(document.fonts) document.fonts.ready.then(rebuild);
  if('ResizeObserver' in window){ var lastH=0; new ResizeObserver(function(){ var h=document.body.scrollHeight; if(Math.abs(h-lastH)>4){ lastH=h; rebuild(); } }).observe(document.body); }
  build();
};

/* Flow 2: a quiet line in the left margin. Colours blend into each other; at each handoff the arrowhead dips into the line and re-emerges in the next colour.
   A stop with data-flow-break starts a fresh line; o.onLaunch fires once when the arrow reaches the end of the line before a break. */
KZ.flow2 = function(o){
  o=o||{};
  var stops=[].slice.call(document.querySelectorAll('[data-flow]')); if(!stops.length) return;
  var colors=o.colors||['#104167','#D06911','#235D80','#E9A009'];
  var svg=document.createElementNS(NS,'svg'); svg.setAttribute('class','kz-flow'); svg.setAttribute('aria-hidden','true');
  document.body.style.position='relative'; document.body.appendChild(svg);
  var segs=[], hand=[], ends=[], grad=[], X=0, S=18, disp=-1, raf=0, runner=null, launched=false, hidden=true;
  function hex(c){ c=c.replace('#',''); return [0,2,4].map(function(i){return parseInt(c.substr(i,2),16)}); }
  function mix(a,b,u){ a=hex(a); b=hex(b); return 'rgb('+a.map(function(v,i){return Math.round(v+(b[i]-v)*u)}).join(',')+')'; }
  function colAt(y){ var c=grad[0].c; for(var i=1;i<grad.length;i++){ if(y<grad[i].y){ var p=grad[i-1]; return y<=p.y?p.c:mix(p.c,grad[i].c,(y-p.y)/(grad[i].y-p.y)); } c=grad[i].c; } return c; }
  function build(){
    svg.innerHTML=''; segs=[]; hand=[]; ends=[]; grad=[]; runner=null;
    var vw=document.documentElement.clientWidth, docH=document.documentElement.scrollHeight, phone=vw<700;
    var w=document.querySelector('main .wrap')||document.querySelector('.wrap'), left=w.getBoundingClientRect().left+parseFloat(getComputedStyle(w).paddingLeft);
    if(left<(o.minLane||26)){ svg.style.display='none'; return; } svg.style.display='';
    X=Math.round(left/2); S=phone?(o.sizeMobile||13):(o.size||18);
    svg.setAttribute('height',docH); svg.setAttribute('viewBox','0 0 '+vw+' '+docH); svg.style.height=docH+'px';
    var gid='kzg'+Math.random().toString(36).slice(2,7), defs=document.createElementNS(NS,'defs'), lg=document.createElementNS(NS,'linearGradient');
    lg.setAttribute('id',gid); lg.setAttribute('gradientUnits','userSpaceOnUse'); lg.setAttribute('x1',0); lg.setAttribute('x2',0); lg.setAttribute('y1',0); lg.setAttribute('y2',docH);
    defs.appendChild(lg); svg.appendChild(defs);
    var B=[]; stops.forEach(function(el,i){ var r=el.getBoundingClientRect(), top=r.top+scrollY, bot=r.bottom+scrollY, pad=Math.min(phone?40:80,(bot-top)*.15);
      B.push({a:top+(i===0?(+el.dataset.flowStart||pad):pad), b:bot-pad, brk:el.hasAttribute('data-flow-break'), c:el.dataset.flowColor||colors[i%colors.length]}); });
    B.forEach(function(s,i){ var n=B[i+1], y1=(n&&!n.brk)?n.a:s.b;
      if(i===0) grad.push({y:s.a,c:s.c});
      else if(s.brk) grad.push({y:s.a-1,c:B[i-1].c},{y:s.a,c:s.c});
      else { grad.push({y:s.a-70,c:B[i-1].c},{y:s.a+70,c:s.c}); hand.push(s.a); }
      if(!n||n.brk) ends.push({y:y1,brk:!!n});
      var base=document.createElementNS(NS,'line'), seg=document.createElementNS(NS,'line');
      [base,seg].forEach(function(l){ l.setAttribute('x1',X); l.setAttribute('x2',X); l.setAttribute('y1',s.a); l.setAttribute('y2',y1); });
      base.setAttribute('class','seg-base'); base.setAttribute('stroke',o.base||'rgba(35,93,128,.22)');
      seg.setAttribute('class','seg'); seg.setAttribute('stroke','url(#'+gid+')');
      svg.appendChild(base); svg.appendChild(seg);
      var L=Math.max(1,y1-s.a); seg.style.strokeDasharray=L+' '+L; seg.style.strokeDashoffset=L; segs.push({el:seg,y0:s.a,y1:y1,L:L});
    });
    grad.forEach(function(g){ var st=document.createElementNS(NS,'stop'); st.setAttribute('offset',Math.max(0,Math.min(1,g.y/docH)).toFixed(5)); st.setAttribute('stop-color',g.c); lg.appendChild(st); });
    runner=document.createElementNS(NS,'path'); runner.setAttribute('d',KZ.runner); svg.appendChild(runner);
    if(reduce){ runner.style.display='none'; segs.forEach(function(s){ s.el.style.strokeDashoffset=0; }); return; }
    disp=-1; tick();
  }
  function locate(y){ // which segment holds y, or null in a gap
    for(var i=0;i<segs.length;i++){ if(y<segs[i].y0) return i===0?{i:0,y:segs[0].y0}:null; if(y<=segs[i].y1) return {i:i,y:y}; }
    return {i:segs.length-1,y:segs[segs.length-1].y1}; }
  function draw(y){
    var at=locate(y);
    ends.forEach(function(e){ if(e.brk&&y<e.y-40) launched=false; }); // re-arm when the arrow is back on the line above the map
    segs.forEach(function(s){ var v=Math.min(s.L,Math.max(0,y-s.y0)); s.el.style.strokeDashoffset=s.L-v; });
    if(!at){ runner.style.opacity=0; hidden=true;
      ends.forEach(function(e){ if(e.brk&&!launched&&y>e.y+8){ launched=true; if(o.onLaunch) o.onLaunch({x:X,y:e.y-scrollY,color:colAt(e.y)}); } }); return; }
    var bump=0; hand.forEach(function(h){ bump=Math.max(bump,1-Math.abs(at.y-h)/70); });
    var sc=S/131*(1-.75*bump);
    runner.style.opacity=1; hidden=false;
    runner.setAttribute('fill',colAt(at.y));
    runner.setAttribute('transform','translate('+X+' '+at.y.toFixed(1)+') rotate(180) scale('+sc.toFixed(3)+')');
  }
  function tick(){
    cancelAnimationFrame(raf); if(!runner||reduce) return;
    var tg=scrollY+innerHeight*(o.at||.55); if(disp<0) disp=tg;
    var d=tg-disp; disp+= Math.abs(d)<1?d:d*.2; draw(disp);
    if(Math.abs(tg-disp)>.5) raf=requestAnimationFrame(tick);
  }
  var t; function rebuild(){ clearTimeout(t); t=setTimeout(build,120); }
  addEventListener('scroll',function(){ cancelAnimationFrame(raf); raf=requestAnimationFrame(tick); },{passive:true});
  addEventListener('resize',rebuild); addEventListener('load',rebuild);
  if(document.fonts) document.fonts.ready.then(rebuild);
  if('ResizeObserver' in window){ var lastH=0; new ResizeObserver(function(){ var h=document.body.scrollHeight; if(Math.abs(h-lastH)>4){ lastH=h; rebuild(); } }).observe(document.body); }
  build();
};

/* Map of Slovenia: a group forms in every municipality */
KZ.map = function(o){
  var M=window.KZMAP, el=o.el, colors=o.colors||['#1F4064','#C46F2D','#335C7D','#DFA43A','#0F243F'];
  var svg='<svg viewBox="-10 -10 '+(M.w+20)+' '+(M.h+20)+'" role="img" aria-label="'+(o.label||'Zemljevid slovenskih občin')+'"><g class="obs">';
  M.o.forEach(function(m,i){ svg+='<path class="ob" data-i="'+i+'" d="'+m.d+'"><title>'+m.n+'</title></path>'; });
  svg+='</g><g class="grps">';
  var sc=(o.scale||0.085);
  M.o.forEach(function(m,i){
    var c=colors[(i*7)%colors.length];
    svg+='<g class="grp" data-i="'+i+'" transform="translate('+m.x+' '+m.y+')"><circle class="pulse" r="4"/><g class="rise"><g transform="scale('+sc+')"><path d="'+KZ.runner+'" fill="'+c+'"/></g></g></g>';
  });
  svg+='</g></svg><div class="tip" aria-hidden="true"></div>';
  el.innerHTML=svg;
  var grps=el.querySelectorAll('.grp'), tip=el.querySelector('.tip'), obs=el.querySelectorAll('.ob');
  var order=M.o.map(function(_,i){return i}); var seed=11; order.sort(function(){ seed=(seed*16807)%2147483647; return seed/2147483647-.5; });
  var count=0, timers=[];
  function setCount(n){ count=n; if(o.counter) o.counter.textContent=n; }
  function reset(){ timers.forEach(clearTimeout); timers=[]; grps.forEach(function(g){ g.classList.remove('lead','formed'); }); setCount(0); }
  function fill(instant){
    reset();
    var pre=o.initial||0;
    order.forEach(function(i,n){
      var g=grps[i];
      if(instant || n<pre){ g.classList.add('lead','formed'); setCount(count+1); return; }
      var t0=(n-pre)*(o.step||45);
      timers.push(setTimeout(function(){ g.classList.add('formed'); setCount(count+1); }, t0));
    });
  }
  // resting state: the "initial" groups shown, others waiting
  (function(){ order.forEach(function(i,n){ if(n<(o.initial||0)) grps[i].classList.add('lead','formed'); }); setCount(o.initial||0); })();
  if(reduce){ fill(true); }
  else if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){ if(es[0].isIntersecting){ fill(false); io.disconnect(); } },{threshold:.35}); io.observe(el);
  }
  // hover tooltip
  el.addEventListener('pointermove',function(e){
    var p=e.target.closest('.ob'); if(!p){ tip.classList.remove('on'); return; }
    var r=el.getBoundingClientRect(); tip.textContent=M.o[+p.dataset.i].n; tip.style.left=(e.clientX-r.left)+'px'; tip.style.top=(e.clientY-r.top)+'px'; tip.classList.add('on');
  });
  el.addEventListener('pointerleave',function(){ tip.classList.remove('on'); });
  el.addEventListener('click',function(e){ var p=e.target.closest('.ob'); if(p&&o.onPick) o.onPick(M.o[+p.dataset.i].n, +p.dataset.i); });
  var api={
    replay:function(){ fill(reduce); },
    names:M.o.map(function(m){return m.n}),
    select:function(i){ obs.forEach(function(p){p.classList.remove('sel')}); grps.forEach(function(g){g.classList.remove('sel')}); if(i==null||i<0) return; obs[i].classList.add('sel'); grps[i].classList.add('sel'); grps[i].parentNode.appendChild(grps[i]); },
    find:function(q){ q=(q||'').trim().toLowerCase(); if(!q) return -1; var i=M.o.findIndex(function(m){return m.n.toLowerCase()===q}); if(i<0) i=M.o.findIndex(function(m){return m.n.toLowerCase().indexOf(q)===0}); return i; }
  };
  return api;
};

/* Small helper: fills <i data-shard="ochre"> etc. */
document.querySelectorAll('[data-shard]').forEach(function(e){ e.classList.add('kz-s','kz-s-'+(e.dataset.shard||'ochre')); });
})();
