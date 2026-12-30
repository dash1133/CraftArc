// Frame-exact capture of a prototype flow under a virtual clock, at a high pixel scale so the film can zoom in sharply.
// Timers, rAF, Date and performance are virtual (Playwright clock); CSS animations are paused and seeked to virtual time each frame.
// Recorded voice lines "play" silently for their real length; each start is logged in virtual time with its text.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [url,cfgJson,out]=process.argv.slice(2);const cfg=JSON.parse(cfgJson);
const FPS=30,DT=1000/FPS,DPR=+(process.env.DPR||2.5);
const patch=`(()=>{
 const st=()=>{const s=document.createElement('style');s.textContent='*{scroll-behavior:auto!important}';(document.head||document.documentElement).appendChild(s)};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',st);else st();
 const d=Object.getOwnPropertyDescriptor(Element.prototype,'scrollTop');
 const tw=(el,v)=>{const y0=d.get.call(el),t0=performance.now(),D=520;el.__tw=(el.__tw||0)+1;const id=el.__tw;
   const step=()=>{if(el.__tw!==id)return;const k=Math.min(1,(performance.now()-t0)/D),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;d.set.call(el,y0+(v-y0)*e);if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)};
 Object.defineProperty(Element.prototype,'scrollTop',{get(){return d.get.call(this)},set(v){if(this.id==='doc'&&Math.abs(v-d.get.call(this))>4)tw(this,v);else{this.__tw=(this.__tw||0)+1;d.set.call(this,v)}},configurable:true});
 window.__sync=()=>{const vt=performance.now();for(const a of document.getAnimations()){if(a.__s===undefined)a.__s=vt;a.pause();a.currentTime=Math.max(0,vt-a.__s)}};
})();`;
(async()=>{
 fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out+'/f',{recursive:true});
 const b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:1536,height:864},deviceScaleFactor:DPR});
 const p=await ctx.newPage();
 await p.clock.install({time:new Date('2027-03-08T09:00:00')});await p.clock.pauseAt(new Date('2027-03-08T09:00:05'));
 await p.addInitScript({content:fs.readFileSync('fakeaudio.built.js','utf8')});
 await p.addInitScript({content:patch});
 await p.goto(url);
 await p.evaluate(()=>{window.__said=[];window.__p0=performance.now();if(typeof VO!=='undefined'){const o=VO.say.bind(VO);VO.say=function(h,who){const t=VO.text(h);window.__said.push({vt:performance.now()-window.__p0,who,key:VO.key(who,t),text:t});return o(h,who)}}});
 const acts=[...(cfg.acts||[])];const wins=cfg.wins;const end=Math.max(...wins.map(w=>w[1]));const frames=[];let n=0;const t1=Date.now();
 for(let f=0;f*DT<=end*1000;f++){
   const vt=f*DT;
   while(acts.length&&acts[0].at*1000<=vt){const a=acts[0];const l=p.getByText(a.click,{exact:false}).first();
     if(await l.count()&&await l.isVisible()){await l.click({noWaitAfter:true});frames.push({act:a.click,vt});acts.shift()}else break}
   const inWin=wins.some(w=>vt>=w[0]*1000&&vt<=w[1]*1000);
   if(inWin){await p.evaluate(()=>window.__sync());const fn=`f/${String(n++).padStart(5,'0')}.jpg`;await p.screenshot({path:path.join(out,fn),type:'jpeg',quality:92});frames.push({f:fn,vt})}
   await p.clock.runFor(DT);
 }
 const vlog=await p.evaluate(()=>window.__vlog);const said=await p.evaluate(()=>window.__said||[]);
 fs.writeFileSync(path.join(out,'log.json'),JSON.stringify({fps:FPS,dpr:DPR,frames,said,vlog}));
 console.log(out,'frames',n,'in',((Date.now()-t1)/1000).toFixed(0),'s');for(const s of said)console.log((s.vt/1000).toFixed(2),s.who,s.key,s.text.slice(0,70));
 for(const fr of frames)if(fr.act)console.log('act',fr.act,(fr.vt/1000).toFixed(2));
 await b.close()})();
