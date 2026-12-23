// Exercise the generated UI. No external data, real sharing or clipboard access.
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';

function helpers(tab){
  const run=body=>tab.run(`(()=>{const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],
    box=s=>q(s).getBoundingClientRect(),click=s=>q(s).click();${body}})()`);
  const check=async expression=>assert.ok(await run('return '+expression),expression);
  const frames=(start,sample,until)=>run(`return new Promise(resolve=>{
    const values=[];function read(){values.push(${sample})}
    read();${start};
    function frame(){
      read();
      if((${until})||values.length>150)resolve(values);else requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })`);
  return {run,check,frames};
}

export async function meetingMotion(tab,visit,path){
  const {run,check,frames}=helpers(tab);
  for(const [w,locale] of [[1440,path],[390,'/viri/odkrivanje-svetega-pisma?mode=facilitate']]){
    await visit(locale,w,'light','reduce');
    for(const action of ['','[data-layout=pages]','[data-mode=guide]']){
      if(action)await run("click('[data-open=settings]');click('"+action+"')");
      if(action.includes('pages'))await run("click('nav button:nth-child(2)')");
      await tab.settle();
      await check(`document.fonts.check('400 18px "Schibsted Grotesk"','čšž')&&
        ['p.question','details.question>summary'].every(sel=>all(sel).some(el=>el.offsetHeight)&&all(sel).every(el=>{
          const style=getComputedStyle(el);
          return style.fontWeight==='400'&&style.fontSize==='18px'&&style.fontFamily.includes('Schibsted Grotesk');
        }))`);
    }
    await run('sessionStorage.clear()');
  }
  const load=async(width,layout)=>{
    await visit(path,width,'dark','no-preference');
    await run("sessionStorage.clear();click('[data-open=settings]');click('[data-layout="+layout+"]')");
    await delay(310);
  };
  await load(1440,'pages');
  await run("all('#b1-stage-1 details.question').slice(0,2).forEach(d=>d.querySelector('summary').click())");
  await delay(330);
  for(const n of [2,1]){
    const samples=await frames("click('nav [data-stage=\""+n+"\"]')",
      `[box('#tips').top,box('#stages').height,q('.outgoing')?box('#b1-stage-1').bottom-box('#b1-stage-2').top:null]`,
      "!q('.outgoing')");
    const diffs=samples.map(v=>v[2]).filter(v=>v!=null);
    const seam=Math.max(...diffs.map(Math.abs));
    console.log('stage',n,'tips y',samples.map(v=>Math.round(v[0])).join(' '),'max edge error',seam);
    assert.ok(diffs.length>=3&&seam<1);
    assert.ok(Math.abs(samples[0][0]-samples.at(-1)[0])>50);
    assert.ok(new Set(samples.map(v=>v[1])).size>3);
    assert.ok(samples.every(([y,h])=>Math.abs(y-h-samples[0][0]+samples[0][1])<1));
    await check("!q('.outgoing,.adjacent')&&all('#b1-stage-1 details.question[open]').length===2");
  }
  await run("click('nav button:nth-child(2)')");await delay(80);
  await run("click('nav button:first-child')");await delay(420);
  await check("!q('.outgoing,.adjacent')&&q('#b1-stage-1').offsetHeight&&all('.stage:not([hidden])').length===1");
  await run("click('nav button:nth-child(2)');click('[data-open=settings]');click('[data-mode=guide]')");
  await delay(600);
  await check("all('#stages>.stage:not([inert]):not([hidden])').length===3&&!q('.outgoing')");
  await run('sessionStorage.clear()');

  for(const [width,layout] of [[1440,'scroll'],[840,'pages'],[1440,'pages'],[390,'pages']]){
    await load(width,layout);
    if(layout==='pages'){await run("click('nav button:last-child')");await delay(410)}
    for(const people of [1,3]){
      await run("q('#record').scrollIntoView({block:'center'});click('#record')");
      await delay(420);
      await run(`if(${people}===3){click('#add');click('#add')}
        const f=q('#people input');f.value='test';f.dispatchEvent(new Event('input'))`);
      await tab.settle();
      await check("q('#send-recap').hidden===(typeof navigator.share!=='function')&&box('#erase').top>=box('#copy-recap').bottom");
      await check("!q('#send-recap').hidden||box('#copy-recap').width===box('#editor .actions').width");
      const hits=await run(`
        const editor=q('#editor'),phone=innerWidth<768,header=box('header').bottom;
        const top=phone?0:scrollY+box('#editor').top-header;
        const end=phone?editor.scrollHeight-editor.clientHeight:editor.offsetHeight-box('#editor .dialog-head').height-24;
        let count=0;
        for(let i=0;i<=end;i+=7){
          if(phone)editor.scrollTop=i;else scrollTo(0,top+i);
          const r=box('#done'),cx=r.x+r.width/2,cy=r.y+r.height/2;
          for(const [x,y] of [[cx,cy],[r.x+1,cy],[r.right-1,cy],[cx,r.y+1],[cx,r.bottom-1]]){
            if(r.top<header||document.elementFromPoint(x,y)?.closest('button')!==q('#done'))return [false,i,r.top,x,y];
            count++;
          }
        }
        return [true,count]`);
      console.log(width,layout,people,'close hits',hits);
      assert.ok(hits[0]&&hits[1]>0);
      const split=layout==='pages'&&width>=1000;
      const data=await frames("click('#done')",
        `[box('#editor').height,box('#editor').top,box('#b1-stage-3').width,scrollY]`,"q('#editor').hidden");
      const col=split?2:width<768?1:0;
      assert.ok(new Set(data.map(row=>Math.round(row[col]))).size>=4,'dismissal progress');
      console.log('dismiss',data.map(row=>Math.round(row[col])+'/'+row[3]).join(' '));
      assert.ok(Math.abs(data.at(-2)[3]-data.at(-1)[3])<60,'no final scroll jump');
      await check("q('#editor').hidden&&document.activeElement===q('#record')&&sessionStorage.getItem('dbs-v2-draft').includes('test')");
    }
    await run("click('#record')");await delay(80);
    await run("click('#done');click('#done')");await delay(70);
    await run("click('#record')");await delay(400);
    await check("!q('#editor').hidden&&!q('#editor').inert&&!q('.transitioning')&&q('#people input').value==='test'");
    await run("click('#done')");await delay(370);
    await check("!q('.transitioning')&&q('#editor').hidden");
    await run('sessionStorage.clear()');
  }
}

export async function sharedMotion(tab,visit,templates){
  const {run,check,frames}=helpers(tab);
  const [home,library,meeting]=templates.map(t=>t.paths[0]);
  for(const path of templates.flatMap(t=>t.paths)){
    for(const theme of ['dark','light']){
      await visit(path,320,theme);
      const next=theme==='dark'?'light':'dark';
      const height=await run("const h=box('.footer-tools').height;click('.theme-choice');return h");
      await check(`document.documentElement.dataset.theme==='${next}'&&box('.footer-tools').height===${height}&&
        q('#language').nextElementSibling===q('#theme-system')&&q('#theme-system').nextElementSibling===q('.theme-choice')&&
        box('#language').right<=box('#theme-system').left&&box('#theme-system').right<=box('.theme-choice').left&&
        box('#language').top===box('.theme-choice').top&&box('#theme-system').top===box('#language').top&&
        q('#theme-system').ariaLabel===q('#theme-system').title&&box('#theme-system svg').width>0&&
        q('#theme-system svg').getBBox().width>0&&q('#theme-system svg').innerHTML.includes(' / devices ')`);
      await run("click('#theme-system')");
      await check(`document.documentElement.dataset.theme==='${theme}'&&q('#theme-system').hidden`);
      await tab.send('Emulation.setEmulatedMedia',{media:'screen',features:[{name:'prefers-color-scheme',value:next}]});
      await tab.settle();
      await check(`document.documentElement.dataset.theme==='${next}'&&q('#theme-system').hidden`);
      console.log(path,theme,'reset devices, row height, system change',height,next);
    }
  }
  const pointer=async selector=>{
    const [x,y]=await run(`const r=box('${selector}');return [r.x+r.width/2,r.y+r.height/2]`);
    for(const type of ['mousePressed','mouseReleased'])await tab.send('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1});
  };
  for(const path of templates[1].paths){
    await visit(path,390,'light','no-preference');
    const before=await run("return box('#query').top");
    for(const reverse of [false,true]){
      await pointer('.intro strong');
      await delay(reverse?100:320);
      await run(`cancelAnimationFrame(window.tracking);window.positions=[];q('.intro summary').focus({preventScroll:true});
        window.track=()=>{positions.push(box('#query').top);if(positions.length<90)window.tracking=requestAnimationFrame(track)};track()`);
      for(const type of ['keyDown','keyUp'])await tab.send('Input.dispatchKeyEvent',{type,key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:type==='keyDown'?'\r':''});
      await delay(350);
      const samples=await run('return positions');
      console.log(path,reverse?'reverse':'close','query y',samples.map(Math.round));
      assert.ok(Math.abs(samples.at(-1)-before)<1&&Math.min(...samples)>=before-1);
      await check("!q('.intro').open&&!q('.folding')");
    }
  }
  for(const motion of ['no-preference','reduce']){
    await visit(meeting,1280,'dark',motion,760);
    const question='#dbs-stay-in-the-passage',example=question+'-example summary';
    await run("q('#dbs-stay-in-the-passage').open=true");
    for(const start of [360,90]){
      await run(`scrollBy(0,box('${question}').top-${start})`);
      await tab.settle();
      const bounds=()=>run(`return [box('${question}').top,box('${example}').top,box('${question}').bottom]`);
      const before=await bounds();
      await pointer(example);await delay(320);
      const after=await bounds();
      console.log(motion,'direct example',before,after);
      assert.ok(Math.abs(after[0]-(start===360?58:start))<1&&after[2]<760);
      await check("q('#dbs-stay-in-the-passage-example').open");
      await pointer(example);await delay(235);
    }
  }
  await visit(home,1440,'dark','no-preference');
  await run("click('.theme-choice')");
  await check("document.documentElement.dataset.theme==='light'&&!q('#theme-system').hidden");
  await run("click('#theme-system')");
  await check("document.documentElement.dataset.theme==='dark'&&q('#theme-system').hidden");
  const grow=await frames("click('#grow summary')",
    "[box('#grow').height,q('#library').scrollTop,box('#grow summary').top]","!q('#grow.folding')");
  console.log('Grow height / scroll',grow.map(([h,y])=>Math.round(h)+'/'+y).join(' '));
  assert.ok(grow.some(([h,y])=>h<grow.at(-1)[0]-10&&y>5));
  assert.ok(Math.abs(grow.at(-1)[2]-await run("return box('#library').top+6"))<2);
  await tab.settle();
  await check("q('#library').scrollTop==="+grow.at(-1)[1]+"&&box('#collection').width===416");
  await check("q('#trail').hidden===(q('#library').scrollHeight<=q('#library').clientHeight+1)");
  await run("click('#grow summary')");await delay(300);
  await run("q('#library').scrollTop=0;click('#grow summary')");await delay(70);
  const interrupted=await run("q('#library').dispatchEvent(new WheelEvent('wheel',{bubbles:true}));return q('#library').scrollTop");
  await delay(310);
  assert.equal(await run("return q('#library').scrollTop"),interrupted);
  await visit(library,1440,'dark','no-preference');
  await run("click('#sets-exploring-jesus>summary')");
  await delay(80);
  const y=await run("const y=scrollY;click('header button');return y");
  await delay(370);
  await check("q('#share').open&&scrollY==="+y);
  await run("click('#share form button')");await delay(280);
  await check("!q('#share').open&&scrollY==="+y);
  console.log('wheel interruption and Share during reveal',interrupted,y);

  for(const w of [1440,390]){
    await visit(meeting,w,'dark','no-preference');
    const sel='.question>summary';
    await tab.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
    await run("q('.question summary').focus({preventScroll:true})");
    for(const dir of ['open','close']){
      const edges=await frames("click('"+sel+"')",`(()=>{
        const s=q('${sel}'),r=s.getBoundingClientRect();
        return [r.width,...[r.left+7,r.right-7].map(x=>document.elementFromPoint(x,r.top+24)?.closest('summary')===s),
          s.matches(':focus-visible')&&getComputedStyle(s).outlineStyle!=='none'];
      })()`,"!q('.question.folding')");
      console.log(w,dir,'summary edge and focus samples',edges.length,edges.find(v=>!v.slice(1).every(Boolean)));
      assert.ok(edges.length>=4&&edges.every(row=>row[0]===edges[0][0]&&row.slice(1).every(Boolean)));
    }
    if(w===390){
      await tab.send('Emulation.setTouchEmulationEnabled',{enabled:true});
      const [x,y]=await run("const r=box('.question summary');return [r.left+7,r.y+27]");
      for(let i=0;i<2;i++){
        await tab.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
        await tab.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        await delay(95);
        await check("document.elementFromPoint("+x+","+y+").closest('summary')===q('.question summary')");
      }
      await delay(260);await check("!q('.question').open");
      await tab.send('Emulation.setTouchEmulationEnabled',{enabled:false});
    }
  }
  for(const theme of ['dark','light']){
    await visit(meeting,1440,theme,'reduce');
    await run("click('#b1-picker')");
    await check("all('#picker .set').length===78&&new Set(all('#picker .set').map(e=>e.id)).size===78");
    await check("all('#suggested .set').length===2&&box('#suggested summary').width===q('#picker .dialog-body').clientWidth");
    await run("click('#sets-exploring-jesus>summary');click('#stories-of-hope>summary')");
    await check("!q('#sets #life-principles')&&getComputedStyle(q('#stories-of-hope summary b'),':before').rotate==='90deg'");
    await check("getComputedStyle(q('#stories-of-hope')).backgroundColor==='rgba(0, 0, 0, 0)'&&getComputedStyle(q('#stories-of-hope .set-body')).backgroundColor===getComputedStyle(q('#stories-of-hope .passage-card')).backgroundColor");
    const rows=await run("return all('#stories-of-hope .reading').slice(0,2).map(row=>[row.textContent,row.querySelector('.save').offsetWidth,row.querySelector('.choose>span').getBoundingClientRect().x-row.querySelector('.choose').getBoundingClientRect().x])");
    console.log(theme,rows);
    assert.ok(rows[0][0].includes('At Levi’s Table')&&rows[1][0].includes('Nicodemus Comes at Night'));
    assert.ok(rows.every(row=>row[1]>=44&&row[2]===15));
    await run("click('#category');click('[data-category=sets-exploring-jesus]')");
    await check("q('#suggested').hidden&&q('#sets #life-principles')&&!q('#life-principles').hidden");
    await run("q('#query').value='Life Principles';q('#query').dispatchEvent(new Event('input'))");
    await check("all('#picker #life-principles').length===1&&!q('#life-principles').hidden");
    await run("click('#empty')");
    await check("q('#suggested #life-principles')&&all('#picker .set').length===78");
  }
}
