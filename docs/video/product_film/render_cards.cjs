// Renders the film's title cards frame by frame (30 fps), and the overlays (sample badge, voice lower-thirds) as transparent stills.
const {chromium}=require('playwright');const fs=require('fs');
const jobs=JSON.parse(process.argv[2]);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
 await p.goto('file://'+process.cwd()+'/cards/cards.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
 for(const j of jobs){fs.mkdirSync(j.out,{recursive:true});
   if(j.still){await p.evaluate(([id,x])=>show(id,0,{},x),[j.id,j.extra||'']);await p.screenshot({path:j.out+'/still.png',omitBackground:true});continue}
   const n=Math.round(j.dur*30);
   for(let f=0;f<n;f++){await p.evaluate(([id,t,c])=>show(id,t,c),[j.id,f/30,j.cues]);await p.screenshot({path:`${j.out}/${String(f).padStart(5,'0')}.jpg`,type:'jpeg',quality:93})}
   console.log(j.id,n,'frames')}
 await b.close()})();
