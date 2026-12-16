// Dependency-free Chrome DevTools pipe. Only serve a local public/ tree, in a fresh browser profile.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import {tmpdir} from 'node:os';
import {once} from 'node:events';
import {createInterface} from 'node:readline';

export async function browser(root) {
  const server = spawn('python3',['-c',`
import sys
sys.path.insert(0,'scripts')
from preview_resources import Local, ThreadingHTTPServer, partial
Local.log_message = lambda *a: None
ThreadingHTTPServer.request_queue_size = 64
with ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory=sys.argv[1])) as server:
    print(server.server_port,flush=True)
    server.serve_forever()
`,root],{stdio:['ignore','pipe','inherit']});
  const [port] = await once(createInterface({input:server.stdout}),'line');
  if (!port) throw Error('Could not start local preview');
  const profile = fs.mkdtempSync(tmpdir()+'/resource-review-');
  const chrome = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',[
    '--headless','--disable-gpu','--disable-background-networking','--no-first-run','--disable-sync',
    '--disable-background-timer-throttling','--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows','--remote-debugging-pipe','--user-data-dir='+profile,
  ],{stdio:['ignore','ignore','ignore','pipe','pipe']});
  let id=0, buf='';
  const pending=new Map(), loads=new Map();
  chrome.stdio[4].setEncoding('utf8').on('data',data=>{
    const messages=(buf+data).split('\0');
    buf=messages.pop();
    for(const message of messages){
      const m=JSON.parse(message);
      if(m.id) {pending.get(m.id)?.(m);pending.delete(m.id)}
      if(m.method==='Page.loadEventFired') loads.get(m.sessionId)?.();
    }
  });
  const call=(method,params={},sessionId)=>new Promise((resolve,reject)=>{
    const key=++id;
    const timeout=setTimeout(()=>reject(Error(method+' timed out')),45000);
    pending.set(key,m=>{
      clearTimeout(timeout);
      if(m.error) reject(Error(JSON.stringify(m.error)));
      else resolve(m.result);
    });
    chrome.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0');
  });
  const close=async()=>{
    server.kill();
    if(chrome.exitCode===null && !chrome.signalCode){
      const done=once(chrome,'exit');
      await call('Browser.close');
      await done;
    }
    fs.rmSync(profile,{recursive:true,force:true});
  };
  async function tab(){
    const {targetId}=await call('Target.createTarget',{url:'about:blank'});
    const {sessionId}=await call('Target.attachToTarget',{targetId,flatten:true});
    const send=(method,params)=>call(method,params,sessionId);
    await send('Page.enable');
    await send('Network.enable');
    await send('Network.setBlockedURLs',{urls:['https://*']});
    const run=async expression=>{
      const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
      if(r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    };
    const resize=(width,height=844)=>send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
    const settle=()=>run('document.fonts.ready.then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))');
    async function visit(path,width,theme='light',media='screen',height=844,motion='reduce'){
      await resize(width,height);
      await send('Emulation.setEmulatedMedia',{media,features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:motion}]});
      const loaded=new Promise(r=>loads.set(sessionId,r));
      await send('Page.navigate',{url:'http://127.0.0.1:'+port+path});
      const timer=setTimeout(()=>loads.get(sessionId)?.(false),15000);
      if (await loaded === false) throw Error('Load timed out '+path+' '+width);
      clearTimeout(timer);
      await settle();
    }
    const screenshot=async file=>fs.writeFileSync(file,Buffer.from((await send('Page.captureScreenshot')).data,'base64'));
    return {visit,run,resize,settle,send,screenshot};
  }
  return {tab,close};
}
