/* ======================= CONCERTO ======================= */
const LV=[0.12,0.3,0.55,0.8,1],LB=['pp','p','mf','f','ff'];
function buildConcert(seed,dur){
  const R=mulberry32(seed),k=dur==='long'?2:1;
  const segs=[],secs=[];let tt=0,prev=0.3;
  const movs=[{dur:48*k,bias:.55},{dur:42*k,bias:.28},{dur:50*k,bias:.7}];
  movs.forEach((m,mi)=>{
    const s0=tt;let lastI=-1;
    while(tt<s0+m.dur-2){
      let len=5+R()*6;if(tt+len>s0+m.dur)len=s0+m.dur-tt;
      let i=Math.round(m.bias*4+(R()+R()-1)*2.4);i=Math.max(0,Math.min(4,i));
      if(i===lastI)i=i>=2?i-1-(R()<.5?1:0):i+1+(R()<.5?1:0);
      i=Math.max(0,Math.min(4,i));lastI=i;
      const hair=tt>s0&&R()<0.5?Math.min(len*0.6,2+R()*2.5):0;
      segs.push({t0:tt,t1:tt+len,v:LV[i],lab:LB[i],from:prev,hair,type:'mov'});prev=LV[i];tt+=len;
    }
    tt=s0+m.dur;segs[segs.length-1].t1=tt;secs.push({t0:s0,t1:tt,type:'mov',idx:mi});
    if(mi<2){segs.push({t0:tt,t1:tt+7,v:0,lab:'',from:0,hair:0,type:'pause'});secs.push({t0:tt,t1:tt+7,type:'pause'});tt+=7;prev=0.12;}
  });
  segs.push({t0:tt,t1:tt+9,v:1,lab:'',from:1,hair:0,type:'applause'});secs.push({t0:tt,t1:tt+9,type:'applause'});tt+=9;
  return {segs,secs,total:tt};
}
function segAt(tm){const s=G.segs;for(let i=0;i<s.length;i++)if(tm<s[i].t1)return s[i];return s[s.length-1];}
function level(tm){if(tm<0||tm>G.total)return 0;const s=segAt(tm);if(s.hair&&tm<s.t0+s.hair){const k=(tm-s.t0)/s.hair;return s.from+(s.v-s.from)*k;}return s.v;}
function secAt(tm){for(const s of G.secs)if(tm<s.t1)return s;return G.secs[G.secs.length-1];}
