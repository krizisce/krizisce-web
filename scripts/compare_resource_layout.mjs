import fs from 'node:fs';
import {browser} from './resource_browser.mjs';


const references=[
  ['/viri/','/viri/en/'],
  ['/viri/pot-delanja-ucencev','/viri/en/disciple-making-pathway'],
  ['/viri/zemljevid-oikos','/viri/en/oikos-map'],
  ['/viri/odkrivanje-svetega-pisma','/viri/en/discovery-bible-study']
];
const samples=[...references,
  ['/viri/sejmo-myfriends','/viri/en/sow-myfriends'],
  ['/viri/zaveza-partnerstva','/viri/en/covenant-of-partnership'],
  ['/viri/izzivi','/viri/en/challenges'],
  ['/viri/svetopisemski-sklopi','/viri/en/scripture-sets'],
  ['/viri/pesmarica','/viri/en/hymnal'],
  ['/ITGM','/en/ITGM'],['/myfriends','/en/myfriends']
];
const [root,dir,baseline]=process.argv.slice(2);
if(!root || !dir || fs.existsSync(dir)) throw Error('Provide public root and a new output directory, optionally followed by baseline captures');
fs.mkdirSync(dir,{recursive:true});
const b=await browser(root);
const jobs=[];
for(const pair of samples){
  for(const path of pair){
    for(const theme of ['light','dark']){
      for(const width of [768,1024,1280,1440,1920,860,861,880,881,1340,1341]){
        jobs.push({path,theme,width});
      }
      if(references.includes(pair)) for(const width of [320,375,390,430]){
        jobs.unshift({path,theme,width});
      }
    }
    jobs.push({path,theme:'light',width:740,media:'print'});
  }
}
function geometry(){
  const nodes=[...document.querySelectorAll('body *:not(svg *)')].filter(e=>e instanceof HTMLElement);
  return nodes.map(e=>{
    const {x,y,width,height}=e.getBoundingClientRect();
    const s=getComputedStyle(e);
    return [e.tagName,e.className,x,y,width,height,s.fontSize,s.lineHeight,s.padding,s.margin,s.display,s.visibility,s.color,s.backgroundColor];
  });
}
let count=0, failures=0;
async function capture(){
  const t=await b.tab();
  while(jobs.length){
    const {path,theme,width,media='screen'}=jobs.shift();
    const key=[path.replaceAll('/','_'),theme,width,media].join('-');
    await t.visit(path,width,theme,media);
    if(!await t.run(`document.documentElement.dataset.theme==='${theme}' && !!document.querySelector('h1') && !scrollY`)) throw Error('Unexpected page, theme or position '+key);
    const metrics=await t.run('('+geometry+')()');
    const file=dir+'/'+key;
    fs.writeFileSync(file+'.json',JSON.stringify(metrics));
    await t.screenshot(file+'.png');
    if(baseline && (width>=768 || media==='print')){
      for(const ext of ['.json','.png']){
        const before=fs.readFileSync(baseline+'/'+key+ext);
        if(!before.equals(fs.readFileSync(file+ext))){
          if(ext==='.json'){
            const expected=JSON.parse(before);
            const i=metrics.findIndex((row,i)=>JSON.stringify(row)!==JSON.stringify(expected[i]));
            console.error(key,'geometry row',i,'expected',expected[i], 'actual',metrics[i]);
          }else console.error(key,'expected identical screenshot, actual PNG differs');
          failures++;
        }
      }
    }
    if(++count%50===0) console.log(count,'captures');
  }
}
try {
  await capture();
  console.log(count,'captures',failures,'differences');
  if(failures) process.exitCode=1;
} finally {await b.close()}
