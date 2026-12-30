const fs=require('fs');
const s=fs.readFileSync(process.argv[2],'utf8');
const i=s.indexOf('const MODS={');const j=s.indexOf('};',i);
// find the real end: the object ends at '"};' followed by newline const NAMES
const k=s.indexOf('\nconst NAMES',i);
const objSrc=s.slice(i+'const MODS='.length,s.lastIndexOf('};',k)+1);
const MODS=(new Function('return '+objSrc))();
for(const [k2,v] of Object.entries(MODS)){fs.writeFileSync(process.argv[3]+'/'+k2+'.html',v);console.log(k2,v.length)}
