// Replaces the browser's Audio for recorded lines: no sound, but it "plays" for the recording's exact length and logs when.
(()=>{const FP=__FP__;window.__vlog=[];window.__t0=performance.now();
 class FA{constructor(src){this.src=src||'';const b=this.src.split('base64,')[1]||'';const hit=FP[b.slice(200,280)];this.key=hit?hit[0]:null;this.dur=hit?hit[1]:1;this.paused=true;this.onended=null;this.onerror=null;this.currentTime=0}
  play(){this.paused=false;const t=performance.now()-window.__t0;window.__vlog.push({t:Math.round(t),key:this.key,dur:this.dur});this._tm=setTimeout(()=>{this.paused=true;this.onended&&this.onended()},this.dur*1000);return Promise.resolve()}
  pause(){this.paused=true;clearTimeout(this._tm);const l=window.__vlog[window.__vlog.length-1];if(l&&l.key===this.key&&!l.cut)l.cut=Math.round(performance.now()-window.__t0)}
  addEventListener(n,f){if(n==='ended')this.onended=f}removeEventListener(){}}
 window.Audio=FA;})();
