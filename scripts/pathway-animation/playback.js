// Approved Pathway artwork. Keep the original colors, curves and timing in both themes.
(() => {
  'use strict';
  const hero = document.currentScript.parentElement;
  const svg = hero.querySelector('.pathway-art');
  const art = svg.querySelector('#journey-art');
  const replay = hero.querySelector('.journey-replay');
  const sl = document.documentElement.lang === 'sl';
  const outlines = JSON.parse(art.dataset.outlines);
  const harvest = JSON.parse(art.dataset.harvest);

  const startColors=['#d06911','#e9a009','#062541','#104167','#235d80'];
  const endColors=['#d06a28','#e9a123','#052541','#0f4267','#235e80'];
  const rad=Math.PI/180;
  const lerp=(a,b,t)=>a+(b-a)*t;
  const mix=(p,q,t)=>p.map((x,i)=>lerp(x,q[i],t));
  function ease(t,a,b){
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return u*u*(3-2*u);
  }
  function rotate([x,y],a) {
    let c=Math.cos(rad*a),s=Math.sin(rad*a);
    return [x*c-y*s,x*s+y*c];
  }
  const spin=([x,y],a)=>rotate([x-300,y-300],a).map(v=>v+300);
  const line=(a,b)=>[a,mix(a,b,1/3),mix(a,b,2/3),b];
  // Rounded triangle in its own coordinate system, based on the gold
  // arrow in krizisce-icon.svg. The local y axis runs clockwise.
  const A=[53.675,-42.87],B=[63.965,-25.05],C=[10.285,67.92],
        D=[-10.295,67.92],E=[-63.965,-25.05],F=[-53.675,-42.87];
  const triangle=[
    [A,[62.815,-42.87],[68.535,-32.97],B],line(B,C),
    [C,[5.715,75.84],[-5.715,75.84],D],line(D,E),
    [E,[-68.535,-32.97],[-62.825,-42.87],F],
    line(F,A)
  ];
  function arc(p,q){
    const a=Math.atan2(p[1]-300,p[0]-300), b=Math.atan2(q[1]-300,q[0]-300);
    const d=Math.atan2(Math.sin(b-a),Math.cos(b-a)), k=4/3*Math.tan(d/4);
    return [p,[p[0]-k*(p[1]-300),p[1]+k*(p[0]-300)],
      [q[0]+k*(q[1]-300),q[1]-k*(q[0]-300)],q];
  }
  // Use a single rigid transform for the entire pivot. Land the triangle's
  // original base on the segment's straight back edge at the ring radius.
  function positionTriangle(piece,i,turn){
    const outer=piece[0][0],inner=piece[4][3];
    const theta=18+72*i;
    const axis=Math.atan2(outer[1]-inner[1],outer[0]-inner[0])/rad;
    // Unwrap the local rotation before interpolation, including across ±180°.
    const localAxis=((axis-theta+540)%360)-180;
    const base=mix(outer,inner,.5);
    const mid=rotate(base.map(v=>v-300),-theta);
    const offset=rotate([0,42.87*.4],localAxis);
    const center=mix([103.4,0],[mid[0]+offset[0],mid[1]+offset[1]],turn);
    const size=lerp(.77,.4,turn),angle=lerp(90,localAxis,turn);
    return triangle.map(seg=>seg.map(p=>{
      const point=rotate(p.map(x=>x*size),angle);
      return rotate([center[0]+point[0],center[1]+point[1]],theta).map(c=>c+300);
    }));
  }
  const launch=outlines.map((part,i)=>positionTriangle(part,i,1));
  // The Slovene segments have unequal lengths. Rotate each head over
  // its own span, keeping the start and end times common to all five.
  const polar=p=>Math.atan2(p[1]-300,p[0]-300)/rad;
  const advance=(a,b)=>(polar(b)-polar(a)+360)%360;
  const spans=outlines.map(p=>sl ? (advance(p[0][0],p[0][3])+advance(p[4][3],p[4][0]))/2 : 69.8);
  function sweepShape(piece,i,u){
    if(u===0)return launch[i];
    const outer=piece[0][0],inner=piece[4][3];
    if(u>=1)return [...piece,line(inner,outer)];
    // Split the two rounded base corners at their widest point. Add arcs
    // between the stationary back and the moving tip, with no change in
    // tip proportions during the turn or at the start of the sweep.
    const source=launch[i];
    const [backA,frontA]=split(source[0],.75);
    const [frontB,backB]=split(source[4],.25);
    const flatten=ease(u,0,.32);
    const shorten=ease(u,.09,.86);
    const tailA=backA.map(p=>mix(p,outer,flatten));
    const tailB=backB.map(p=>mix(p,inner,flatten));
    const head=[frontA,...source.slice(1,4),frontB].map((seg,j)=>seg.map((p,k)=>{
      const target=j===0?piece[1][0]:j===4?piece[3][3]:piece[j][k];
      return mix(spin(p,spans[i]*u),spin(target,-spans[i]*(1-u)),shorten);
    }));
    const edges=[arc(tailA[3],head[0][0]),arc(head[4][3],tailB[0])];
    const exact=ease(u,.86,1);
    for(let n=0;n<2;n++){
      const original=piece[n*4],base=arc(original[0],original[3]);
      edges[n]=edges[n].map((p,j)=>p.map((v,k)=>
        v+exact*(original[j][k]-base[j][k])));
    }
    return [tailA,edges[0],...head,edges[1],tailB,line(tailB[3],tailA[0])];
  }
  function split(curve,t){
    const [a,b,c,d]=curve;
    const u=mix(a,b,t),v=mix(b,c,t),w=mix(c,d,t);
    const p=mix(u,v,t),q=mix(v,w,t),r=mix(p,q,t);
    return [[a,u,p,r],[r,q,w,d]];
  }
  // At this point the outside shoulder reaches the fork in the artwork.
  // Follow the same eased sweep for both heads, with no second timer.
  const forkAt=sl ? findFork() : .46586573412;
  function findFork(){
    const target=advance(outlines[1][0][0],harvest[1][0]);
    let low=.1,high=.9;
    for(let n=0;n<36;n++){
      const u=(low+high)/2, shoulder=sweepShape(outlines[1],1,u)[2][0];
      if(advance(outlines[1][0][0],shoulder)<target)low=u;
      else high=u;
    }
    return (low+high)/2;
  }
  const bearing=([x,y])=>Math.atan2(y,x)/rad;
  const diff=(a,b)=>a.map((v,k)=>v-b[k]);
  const forkAngle=bearing(diff(harvest[4][3],harvest[2][0]))-
                  bearing(diff(outlines[1][3][3],outlines[1][1][0]));
  function addExit(shape,u){
    if(u<=forkAt)return shape;
    if(u>=1)return [...harvest,...shape.slice(1)];
    const t=(u-forkAt)/(1-forkAt);
    const outside=split(harvest[1],t)[0];
    const anchor=shape[2][0],dest=outside[3];
    // The new head starts as an exact copy of the moving yellow tip.
    // Steer it along the outward curve, keeping its length in sync.
    const twin=shape.slice(2,7).map((seg,j)=>seg.map((p,k)=>{
      const delta=rotate(diff(p,anchor),forkAngle*t);
      const q=delta.map((v,n)=>v+dest[n]);
      const goal=j===0?harvest[2][0]:j===4?harvest[4][3]:harvest[j+1][k];
      const endPoint=j===0?outlines[1][1][0]:j===4?outlines[1][3][3]:outlines[1][j][k];
      const endDelta=rotate(diff(endPoint,outlines[1][1][0]),forkAngle);
      return q.map((v,n)=>v+(goal[n]-harvest[2][0][n]-endDelta[n])*ease(t,.35,1));
    }));
    // Trim the two facing edges where the heads intersect. Once they
    // separate, expose the short curved join from the original artwork.
    const a=twin[3][0],b=shape[3][0];
    const d=diff(twin[3][3],a),e=diff(shape[3][3],b);
    const cross=(p,q)=>p[0]*q[1]-p[1]*q[0];
    const k=cross(d,e),v=diff(b,a);
    const s=cross(v,e)/k,r=cross(v,d)/k;
    const fold=1-ease(t,.23,.47);
    const reach=lerp(Math.min(1,Math.max(0,s)),.45,fold);
    const left=split(twin[3],reach)[0],x=left[3];
    const [width,rise,dx,dy]=sl ? [13.4,3.6,.5,8.6] : [13.9,.7,2.4,8.5];
    const slope=rise/width;
    const contact=(x[1]-b[1]+slope*(b[0]-x[0]))/(e[1]-slope*e[0]);
    const start=lerp(Math.min(1,Math.max(0,s<1?r:contact)),.55,fold);
    const right=split(shape[3],start)[1],y=right[0];
    const center=mix(anchor,shape[6][3],.5);
    const bridge=[];
    if(s<1){
      const join=mix(mix(x,y,.5),center,fold);
      bridge.push(line(x,join),line(join,y));
    } else {
      // At the end of the fork the two tips are far enough apart for
      // the small return curve to meet the circular outside edge.
      const height=Math.max(0,(x[1]-y[1]+slope*(y[0]-x[0]))/(1-slope*dx/dy));
      const joint=[y[0]+height*dx/dy,y[1]+height];
      const joinCurve=(a,b,curve,size)=>curve.map((p,n)=>{
        const f=n/3;
        return mix(a,b,f).map((v,k)=>v+size*(p[k]-lerp(curve[0][k],curve[3][k],f)));
      });
      bridge.push(joinCurve(x,joint,harvest[5],(joint[0]-x[0])/width),
                  joinCurve(joint,y,harvest[6],height/dy));
    }
    return [harvest[0],outside,...twin.slice(0,3),left,...bridge,right,...shape.slice(4)];
  }

  const hold = 1000;
  const pace = 1.2;
  const turnEnd = hold + 780;
  const shapeEnd = turnEnd + 990 / pace;
  const sweepStart = shapeEnd - 150 / pace;
  const lap = 2100 / pace;

  function frame(ms){
    const turn = ease(ms, hold, turnEnd);
    const wipe = ease(ms, turnEnd, shapeEnd);
    return outlines.map((part,i)=>{
      let curves=turn<1?positionTriangle(part,i,turn):sweepShape(part,i,wipe);
      if(i===1) curves=addExit(curves,wipe);
      const rgb=[1,3,5].map(k=>Math.round(lerp(parseInt(startColors[i].slice(k,k+2),16),
        parseInt(endColors[i].slice(k,k+2),16),wipe)));
      return {rgb,curves};
    });
  }

  const el=id=>art.querySelector('#journey-'+id);
  const paths=art.querySelectorAll(':scope > path');
  const overlaps=art.querySelectorAll('mask path');
  const borders=el('borders').querySelectorAll('path');
  // Follow the broad base of the yellow arrowhead at the Žetev–Prebivajmo join.
  // Begin 125 ms early so the leading edge is moving as the arrows settle.
  // Extend the rear edge of Prebivajmo to the notch at the yellow fork. The
  // slightly tilted cut keeps the fork's outer outline for the end of the lap.
  const rearInner=outlines[2][4][3],rearOuter=sl ? [133.4,301.3] : [137.6,335.9];
  function edgeAt(radius){
    const [x,y]=diff(rearInner,[300,300]),[dx,dy]=diff(rearOuter,rearInner);
    const a=dx*dx+dy*dy,b=x*dx+y*dy,c=x*x+y*y-radius*radius;
    const u=(Math.sqrt(b*b-a*c)-b)/a;
    return Math.atan2(y+dy*u,x+dx*u);
  }
  const outerOrigin=edgeAt(219),innerOrigin=edgeAt(95.35);
  // Match the faster arrows at the handoff. Integrating a smooth
  // velocity ramp avoids a jump when the reveal accelerates or slows.
  function sweepProgress(elapsed,ms){
    if(elapsed<=0)return 0;
    if(elapsed>=ms)return 1;
    const lead = 150 / pace;
    const rampIn = 480 / pace;
    const rampOut = 600 / pace;
    const entry = pace / 4950;
    const exit = 0;
    const cruise=(1-entry*(lead+rampIn/2)-exit*rampOut/2)/
      (ms-lead-(rampIn+rampOut)/2);
    const ramp=(x,span)=>{
      if(x<=0)return 0;
      if(x>=span)return x-span/2;
      const u=x/span;
      return span*u*u*u*(1-u/2);
    };
    return entry*elapsed+(cruise-entry)*ramp(elapsed-lead,rampIn)
          +(exit-cruise)*ramp(elapsed-ms+rampOut,rampOut);
  }
  // Use short arcs so the endpoints of any arc remain distinct at the join.
  // The center has its own layer. Never switch to a solid clipping disc.
  function sectorPath(progress){
    if(progress<=0)return 'M0 0Z';
    const point=(r,a)=>(300+r*Math.cos(a)).toFixed(5)+' '+(300+r*Math.sin(a)).toFixed(5);
    const closed=progress>=.99997;
    const step=(closed?1:progress)*Math.PI/2;
    let d='M'+point(219,outerOrigin);
    for(let n=1;n<=4;n++){
      d+=' A219 219 0 0 1 '+point(219,outerOrigin+n*step);
    }
    d+=(closed?'Z M':' L')+point(95.35,innerOrigin+4*step);
    for(let n=3;n>=0;n--){
      d+=' A95.35 95.35 0 0 0 '+point(95.35,innerOrigin+n*step);
    }
    return d+'Z';
  }
  const lapEnd=sweepStart+lap, titleStart=lapEnd+120, titleEnd=titleStart+990;
  function finish(t){
    const progress=sweepProgress(t-sweepStart,lap);
    const sector=sectorPath(progress);
    if(sector!==lastSector){
      el('sector').setAttribute('d',sector);
      lastSector=sector;
    }
    // Keep the field clear while the edge travels around the lettering.
    el('paperCenter').setAttribute('opacity',ease(t,lapEnd-330,titleStart));
    const rise=1-ease(t,titleStart,titleEnd);
    el('lift').setAttribute('transform','translate(0 '+84*rise+')');
    el('pathwayWord').setAttribute('opacity',ease(t,titleStart+490,titleEnd));
    const title=ease(t,titleStart+250,titleStart+930);
    el('titleText').setAttribute('opacity',title);
    el('titleText').setAttribute('transform','translate(0 '+8*(1-title)+')');
  }
  let fixedRing=false, lastSector=null;
  function render(time){
    if(!fixedRing || time<shapeEnd){
      fixedRing=time>=shapeEnd;
      frame(time).forEach(({curves,rgb},i)=>{
        const coords=p=>p.map(c=>c.toFixed(3)).join(' ');
        const d='M'+coords(curves[0][0])+curves.map(s=>'C'+s.slice(1).map(coords).join(' ')).join('')+'Z';
        paths[i].setAttribute('d',d);
        // Each tip covers the next flat edge, including the last-to-first join.
        overlaps[i].setAttribute('d',d);
        borders[i].setAttribute('d',d);
        paths[i].setAttribute('fill','rgb('+rgb.join(',')+')');
      });
    }
    finish(time);
  }

  // Keep the static image and its five links intact until the first frame is ready.
  let observer, previous, elapsed;
  function stopWatching() {
    window.removeEventListener('resize', watchVisibility);
    observer?.disconnect();
  }

  function watchVisibility() {
    try {
      observer?.disconnect();
      // On short screens, aim for most of the space below the sticky header.
      const header = document.querySelector('.top').getBoundingClientRect().bottom;
      const available = Math.max(1, window.innerHeight - header);
      const height = svg.getBoundingClientRect().height;
      const threshold = available >= height * 0.75 ? 0.75 : 0.9 * available / height;
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= threshold)) play();
      }, { threshold, rootMargin: `-${header}px 0px 0px` });
      observer.observe(svg);
    } catch {
      fallback();
    }
  }

  function fallback() {
    stopWatching();
    delete hero.dataset.journey;
    replay.hidden = true;
  }

  function complete() {
    hero.dataset.journey = 'complete';
    replay.removeAttribute('aria-disabled');
    replay.hidden = false;
  }

  function tick(now) {
    try {
      // The reference caps long frames, including a return from a background tab.
      if (previous != null) elapsed += Math.min(70, now - previous);
      previous = now;
      render(Math.min(elapsed, titleEnd));
      if (elapsed >= titleEnd) complete();
      else requestAnimationFrame(tick);
    } catch {
      fallback();
    }
  }

  function play() {
    if (hero.dataset.journey === 'playing') return;
    try {
      stopWatching();
      elapsed = 0;
      previous = null;
      render(0);
      hero.dataset.journey = 'playing';
      // Native disabled would drop keyboard focus during replay.
      replay.setAttribute('aria-disabled', 'true');
      requestAnimationFrame(tick);
    } catch {
      fallback();
    }
  }

  try {
    replay.addEventListener('click', play);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      render(titleEnd);
      complete();
    } else {
      render(0);
      hero.dataset.journey = 'waiting';
      window.addEventListener('resize', watchVisibility);
      watchVisibility();
    }
  } catch {
    fallback();
  }
})();
