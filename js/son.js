/* ======================= AUDIO ======================= */
/* Orquestra con mostras reais (VSCO 2 Community Edition, CC0) e efectos sintetizados
   con formantes de voz: tose, carraspeo, mocos, celofán, «chis»… Todo pasa por unha
   reverberación de sala para que soe a auditorio. */
const A={ctx:null,muted:false};
const SAMPLES={
  vln:[[55,'vln-G3'],[60,'vln-C4'],[64,'vln-E4'],[67,'vln-G4'],[72,'vln-C5'],[76,'vln-E5'],[79,'vln-G5'],[84,'vln-C6']],
  cb:[[36,'cb-C2'],[40,'cb-E2'],[45,'cb-A2'],[49,'cb-Cs3'],[56,'cb-Gs3']],
  fl:[[72,'fl-C5'],[76,'fl-E5'],[81,'fl-A5'],[84,'fl-C6']],
  cl:[[62,'cl-D4'],[65,'cl-F4'],[70,'cl-As4'],[74,'cl-D5'],[77,'cl-F5']],
  hn:[[50,'hn-D3'],[53,'hn-F3'],[57,'hn-A3'],[60,'hn-C4']],
  tp:[[65,'tp-F4'],[70,'tp-As4'],[74,'tp-D5']],
  fg:[[43,'fg-G2'],[48,'fg-C3']]
};
const audioURL=n=>'audio/'+n+'.mp3';
function b64buf(u){const b=atob(u.slice(u.indexOf(',')+1)),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer;}
function decode(ab){return new Promise((res,rej)=>{try{const p=A.ctx.decodeAudioData(ab,res,rej);if(p&&p.then)p.then(res,rej);}catch(e){rej(e);}});}
async function loadSamples(){
  A.smp={};let ok=0,total=0;
  const jobs=[];
  for(const k in SAMPLES){A.smp[k]=[];for(const [m,n] of SAMPLES[k]){total++;
    jobs.push((async()=>{try{const u=audioURL(n);const ab=u.startsWith('data:')?b64buf(u):await (await fetch(u)).arrayBuffer();
      const buf=await decode(ab);A.smp[k].push([m,buf]);ok++;}catch(e){}})());}}
  await Promise.all(jobs);
  for(const k in A.smp)A.smp[k].sort((a,b)=>a[0]-b[0]);
  A.ready=ok>total*0.8;
}
function makeImpulse(ctx,secs,decay){
  const sr=ctx.sampleRate,len=Math.floor(sr*secs),b=ctx.createBuffer(2,len,sr);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;
    for(let i=0;i<len;i++){const t=i/len,n=Math.random()*2-1;lp+=(n-lp)*(0.25+0.6*(1-t));d[i]=lp*Math.pow(1-t,decay)*(i<sr*0.012?i/(sr*0.012):1);}}
  return b;
}
function audioInit(){
  if(A.ctx){A.ctx.resume&&A.ctx.resume();return}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  const ctx=A.ctx=new C();
  A.master=ctx.createGain();A.master.gain.value=A.muted?0:0.9;
  const comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.attack.value=0.005;comp.release.value=0.2;
  A.master.connect(comp);comp.connect(ctx.destination);
  // reverberación de sala
  A.verb=ctx.createConvolver();A.verb.buffer=makeImpulse(ctx,2.6,3.2);
  A.verbIn=ctx.createGain();A.verbIn.gain.value=1;A.verbIn.connect(A.verb);
  const vOut=ctx.createGain();vOut.gain.value=0.55;A.verb.connect(vOut);vOut.connect(A.master);
  // ruído base
  const len=ctx.sampleRate*2,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<len;i++)d[i]=Math.random()*2-1;A.noise=buf;
  A.crk=makeCrinkle(ctx);
  // bus de efectos (seco + un pouco de sala)
  A.sfx=ctx.createGain();A.sfx.connect(A.master);
  A.sfxFar=ctx.createGain();A.sfxFar.gain.value=0.7;A.sfxFar.connect(A.master);
  const s1=ctx.createGain();s1.gain.value=0.18;A.sfx.connect(s1);s1.connect(A.verbIn);
  const s2=ctx.createGain();s2.gain.value=0.6;A.sfxFar.connect(s2);s2.connect(A.verbIn);
  // bus da orquestra
  A.filt=ctx.createBiquadFilter();A.filt.type='lowpass';A.filt.frequency.value=2500;A.filt.Q.value=0.5;
  A.mus=ctx.createGain();A.mus.gain.value=0;A.filt.connect(A.mus);A.mus.connect(A.master);
  const s3=ctx.createGain();s3.gain.value=0.75;A.mus.connect(s3);s3.connect(A.verbIn);
  // reserva sintética mentres cargan as mostras
  A.synth=ctx.createGain();A.synth.gain.value=1;A.synth.connect(A.filt);
  A.voices=[];
  for(let i=0;i<4;i++){
    const o=ctx.createOscillator();o.type=i===0?'triangle':'sawtooth';const g=ctx.createGain();g.gain.value=i===0?0.5:0.12;o.connect(g);g.connect(A.synth);
    const o2=ctx.createOscillator();o2.type='sawtooth';o2.detune.value=9;const g2=ctx.createGain();g2.gain.value=i===0?0:0.07;o2.connect(g2);g2.connect(A.synth);
    o.start();o2.start();A.voices.push([o,o2]);
  }
  A.lastChord=-1;A.lastStep=-1;A.lastMov=-1;A.prevLoud=0;A.mel=null;
  loadSamples().then(()=>{if(A.ready){A.synth.gain.setTargetAtTime(0,ctx.currentTime,0.3);}});
}
const mf=m=>440*Math.pow(2,(m-69)/12);
const rnd=(a,b)=>a+Math.random()*(b-a);

/* ---------- utilidades de síntese ---------- */
function out(far){return far?A.sfxFar:A.sfx;}
function nsrc(t0,dur,rate){const s=A.ctx.createBufferSource();s.buffer=A.noise;s.loop=true;if(rate)s.playbackRate.value=rate;s.start(t0,Math.random()*1.5);s.stop(t0+dur+0.1);return s;}
function filt(type,f,q){const b=A.ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q||0.7;return b;}
function gainEnv(t0,pts){const g=A.ctx.createGain();g.gain.setValueAtTime(0.0001,t0);for(const [dt,v,lin] of pts){if(lin)g.gain.linearRampToValueAtTime(Math.max(v,0.0001),t0+dt);else g.gain.exponentialRampToValueAtTime(Math.max(v,0.0001),t0+dt);}return g;}
function chain(...n){for(let i=0;i<n.length-1;i++)n[i].connect(n[i+1]);return n[n.length-1];}
// fonte vocal: dúas serras lixeiramente desafinadas (voz rouca de persoa maior)
function vsrc(t0,dur,f0pts,rough){
  const ctx=A.ctx,mix=ctx.createGain();mix.gain.value=1;
  [0,rough||14].forEach((dt,i)=>{const o=ctx.createOscillator();o.type='sawtooth';o.detune.value=dt;
    o.frequency.setValueAtTime(f0pts[0][1],t0);for(const [tt,f] of f0pts.slice(1))o.frequency.exponentialRampToValueAtTime(f,t0+tt);
    const g=ctx.createGain();g.gain.value=i?0.6:1;o.connect(g);g.connect(mix);o.start(t0);o.stop(t0+dur+0.05);});
  return mix;
}
// banco de formantes en paralelo
function formants(src,F,dst){F.forEach(([f,q,g])=>{const b=filt('bandpass',f,q),gg=A.ctx.createGain();gg.gain.value=g;src.connect(b);b.connect(gg);gg.connect(dst);});}
// modulación de «humidade» (aleteo rápido)
function flutter(t0,dur,rate,depth){const ctx=A.ctx,g=ctx.createGain();g.gain.value=1-depth/2;const o=ctx.createOscillator();o.frequency.value=rate;const og=ctx.createGain();og.gain.value=depth/2;o.connect(og);og.connect(g.gain);o.start(t0);o.stop(t0+dur+0.05);return g;}
function pop(t0,f,vol,far){const o=A.ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(f*1.6,t0);o.frequency.exponentialRampToValueAtTime(f,t0+0.012);
  const g=gainEnv(t0,[[0.002,vol,1],[0.03,0.0001]]);o.connect(g);g.connect(out(far));o.start(t0);o.stop(t0+0.05);}

/* celofán: miles de microestalidos agrupados en racimos */
function makeCrinkle(ctx){
  const sr=ctx.sampleRate,len=Math.floor(sr*3),b=ctx.createBuffer(1,len,sr),d=b.getChannelData(0);
  let t=0;
  while(t<len){
    const cl=Math.floor(rnd(4,30));let tt=t;
    for(let k=0;k<cl;k++){
      tt+=Math.floor(Math.pow(Math.random(),2.2)*sr*0.012);if(tt>=len)break;
      const amp=Math.pow(Math.random(),2.5),gl=Math.floor(rnd(0.0002,0.0025)*sr),dec=rnd(0.15,0.5)*gl;
      for(let i=0;i<gl&&tt+i<len;i++)d[tt+i]+=(Math.random()*2-1)*amp*Math.exp(-i/dec);
    }
    t=tt+Math.floor(rnd(0.005,0.06)*sr);
  }
  let p=0;for(let i=0;i<len;i++){const x=d[i];d[i]=x-p*0.92;p=x;}
  let mx=0;for(let i=0;i<len;i++)mx=Math.max(mx,Math.abs(d[i]));for(let i=0;i<len;i++)d[i]/=mx||1;
  return b;
}

/* tose dunha persoa maior: estalido glotal + «kof» sonoro + cola de aire */
function coughOne(t0,v,far,pitch){
  const ctx=A.ctx,o=out(far),p=pitch||1;
  chain(nsrc(t0,0.03),filt('highpass',1400),gainEnv(t0,[[0.002,0.7*v,1],[0.025,0.001]]),o);
  const dst=gainEnv(t0,[[0.012,0.9*v,1],[0.07,0.55*v,1],[0.17,0.08*v],[0.24,0.0001]]);dst.connect(o);
  const voice=vsrc(t0,0.26,[[0,175*p],[0.08,140*p],[0.22,105*p]],22);
  const vg=ctx.createGain();vg.gain.value=0.35;voice.connect(vg);
  const breath=chain(nsrc(t0,0.26),ctx.createGain());breath.gain.value=1.1;
  const F=[[560,5,1],[1150,7,0.55],[2500,9,0.25],[3500,8,0.12]];
  formants(vg,F,dst);formants(breath,F,dst);
  chain(nsrc(t0,0.2),filt('lowpass',260),gainEnv(t0,[[0.01,0.5*v,1],[0.18,0.0001]]),o);
  chain(nsrc(t0+0.16,0.3),filt('bandpass',900,0.8),gainEnv(t0+0.16,[[0.02,0.18*v,1],[0.28,0.0001]]),o);
}
/* carraspeo «ejem»: fritura vocal grave e logo un «hm» nasal */
function clearThroat(t0,v,far){
  const ctx=A.ctx,o=out(far);
  const d1=gainEnv(t0,[[0.03,0.7*v,1],[0.16,0.45*v,1],[0.22,0.0001]]);d1.connect(o);
  const fry=vsrc(t0,0.24,[[0,85],[0.2,70]],30);const fl=flutter(t0,0.24,31,0.9);fry.connect(fl);
  formants(fl,[[420,5,1],[1750,8,0.5],[2600,9,0.25]],d1);
  const ns=nsrc(t0,0.24);const nf=flutter(t0,0.24,27,1);ns.connect(nf);formants(nf,[[420,4,0.6],[1750,6,0.3]],d1);
  const t1=t0+0.2,d2=gainEnv(t1,[[0.03,0.6*v,1],[0.16,0.35*v,1],[0.24,0.0001]]);d2.connect(o);
  const hm=vsrc(t1,0.26,[[0,118],[0.22,104]],10);formants(hm,[[260,4,1.2],[2100,10,0.15]],d2);
}
function sniffOne(t0,v,far){
  const ctx=A.ctx,o=out(far),dur=rnd(0.28,0.4);
  const bp=filt('bandpass',1300,1.6);bp.frequency.setValueAtTime(1100,t0);bp.frequency.exponentialRampToValueAtTime(2800,t0+dur);
  const fl=flutter(t0,dur,rnd(18,26),0.5);
  chain(nsrc(t0,dur),bp,fl,gainEnv(t0,[[0.06,0.55*v,1],[dur*0.7,0.45*v,1],[dur,0.0001]]),o);
  for(let i=0;i<3;i++)pop(t0+rnd(0.04,dur),rnd(250,520),0.12*v,far);
}
function blowSoftOne(t0,v){
  const fl=flutter(t0,0.2,rnd(14,22),0.7);
  chain(nsrc(t0,0.2),filt('lowpass',900),fl,gainEnv(t0,[[0.04,0.18*v,1],[0.18,0.0001]]),A.sfx);
}
/* trompetazo: zumbido nasal húmido que sobe e baixa, rematado en chapoteo */
function honk(t0,v,far){
  const ctx=A.ctx,o=out(far),dur=0.85;
  const dst=gainEnv(t0,[[0.05,0.75*v,1],[0.55,0.6*v,1],[dur,0.0001]]);dst.connect(o);
  const voice=vsrc(t0,dur,[[0,205],[0.18,255],[0.5,238],[0.8,180]],35);
  const fl=flutter(t0,dur,29,0.8);voice.connect(fl);
  formants(fl,[[280,4,1.1],[1050,6,0.6],[2600,7,0.35]],dst);
  const ns=nsrc(t0,dur),nf=flutter(t0,dur,24,0.9);ns.connect(nf);formants(nf,[[900,1.2,0.9],[2400,2,0.4]],dst);
  for(let i=0;i<6;i++)pop(t0+dur-0.15+i*0.035+rnd(0,0.02),rnd(180,420),0.22*v,far);
}
/* «chis!»: ch + s + t, coma un sopro desde a butaca do lado */
function shush(t0,v){
  const o=A.sfxFar;
  chain(nsrc(t0,0.09),filt('bandpass',2700,1.6),gainEnv(t0,[[0.015,0.35*v,1],[0.08,0.0001]]),o);
  chain(nsrc(t0+0.06,0.4),filt('highpass',4800,0.8),gainEnv(t0+0.06,[[0.05,0.3*v,1],[0.3,0.22*v,1],[0.4,0.0001]]),o);
  chain(nsrc(t0+0.47,0.02),filt('highpass',2500),gainEnv(t0+0.47,[[0.002,0.3*v,1],[0.018,0.0001]]),o);
}
/* caramelo contra os dentes */
function clack(t0,v){
  [2300,3450,5200].forEach((f,i)=>{const o=A.ctx.createOscillator();o.frequency.value=f*rnd(0.95,1.05);const g=gainEnv(t0,[[0.001,v*[0.2,0.1,0.05][i],1],[0.05-i*0.01,0.0001]]);o.connect(g);g.connect(A.sfx);o.start(t0);o.stop(t0+0.07);});
  chain(nsrc(t0,0.01),filt('highpass',3000),gainEnv(t0,[[0.001,0.2*v,1],[0.008,0.0001]]),A.sfx);
}
function slurp(t0,v){
  const bp=filt('bandpass',700,3);bp.frequency.setValueAtTime(500,t0);bp.frequency.exponentialRampToValueAtTime(1800,t0+0.16);
  chain(nsrc(t0,0.18),bp,flutter(t0,0.18,40,0.6),gainEnv(t0,[[0.03,0.2*v,1],[0.17,0.0001]]),A.sfx);
}
/* golpecitos da batuta no atril */
function tap(t0,v){chain(nsrc(t0,0.03),filt('bandpass',1900,7),gainEnv(t0,[[0.001,0.9*v,1],[0.04,0.0001]]),A.sfxFar);
  const o=A.ctx.createOscillator();o.frequency.value=1150;const g=gainEnv(t0,[[0.001,0.12*v,1],[0.05,0.0001]]);o.connect(g);g.connect(A.sfxFar);o.start(t0);o.stop(t0+0.06);}
function noiseBurst(dur,type,freq,q,vol,at){
  if(!A.ctx)return;const t0=A.ctx.currentTime+(at||0);
  chain(nsrc(t0,dur),filt(type,freq,q),gainEnv(t0,[[Math.min(0.02,dur/3),vol,1],[dur,0.0008]]),A.sfx);
}
function tone(f1,f2,dur,type,vol,at){
  if(!A.ctx)return;const ctx=A.ctx,o=ctx.createOscillator(),g=ctx.createGain(),t0=ctx.currentTime+(at||0);
  o.type=type;o.frequency.setValueAtTime(f1,t0);o.frequency.exponentialRampToValueAtTime(f2,t0+dur);
  g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(0.0008,t0+dur);o.connect(g);g.connect(A.sfx);o.start(t0);o.stop(t0+dur+0.02);
}
const now=()=>A.ctx.currentTime;
const SND={
  crinkle:v=>{if(!A.ctx)return;const t0=now(),len=rnd(0.05,0.14),s=A.ctx.createBufferSource();s.buffer=A.crk;s.playbackRate.value=rnd(0.8,1.25);
    const g=gainEnv(t0,[[0.004,0.55*v,1],[len*0.7,0.45*v,1],[len,0.0001]]);chain(s,filt('highpass',1800,0.6),g,v<0.5?A.sfxFar:A.sfx);s.start(t0,rnd(0,2.8));s.stop(t0+len+0.02);},
  carr:v=>{if(!A.ctx)return;clearThroat(now(),v,v<0.8);},
  cough:v=>{if(!A.ctx)return;const t=now(),far=v<0.8,p=rnd(0.9,1.1);coughOne(t,v,far,p);coughOne(t+rnd(0.26,0.32),v*0.8,far,p*0.94);},
  sniff:v=>{if(!A.ctx)return;sniffOne(now(),v,v<0.8);},
  blowSoft:v=>{if(!A.ctx)return;blowSoftOne(now(),v);},
  trumpet:v=>{if(!A.ctx)return;honk(now(),v,v<0.8);},
  chis:()=>{if(!A.ctx)return;shush(now(),0.9);},
  eat:()=>{if(!A.ctx)return;const t=now();clack(t,0.7);slurp(t+0.07,0.8);},
  clack:v=>{if(!A.ctx)return;clack(now(),v);},
  warn:()=>{tone(880,880,0.12,'triangle',0.08);tone(660,660,0.18,'triangle',0.08,0.15)},
  out:()=>tone(420,90,0.8,'sawtooth',0.06),
  key:()=>tone(1400,1400,0.06,'square',0.025),
  bad:()=>tone(200,160,0.25,'square',0.04),
  ok:()=>{tone(880,1320,0.12,'sine',0.08)},
  rummage:v=>{if(!A.ctx)return;for(let i=0;i<7;i++)setTimeout(()=>SND.crinkle(v*0.8),i*110+rnd(0,40));chain(nsrc(now(),0.7),filt('bandpass',600,0.7),gainEnv(now(),[[0.1,0.08*v,1],[0.7,0.0001]]),A.sfx);},
  glare:()=>{if(!A.ctx)return;const t=now();tap(t,0.8);tap(t+0.14,0.8);},
  tune:()=>{if(!A.ctx||!A.ready)return;const t=now();playS('vln',69,t,1.6,0.12*rnd(0.5,1),rnd(-12,12),A.filt);if(Math.random()<0.3)playS('cl',69,t+0.2,1.2,0.08,rnd(-8,8),A.filt);if(Math.random()<0.2)playS('hn',57,t,1.4,0.07,0,A.filt);}
};
function ringOsc(p,on,freq,vol){
  if(!A.ctx)return;
  if(!p.ringO){const o=A.ctx.createOscillator();o.type='square';const bp=filt('bandpass',1800,0.9);const g=A.ctx.createGain();g.gain.value=0;o.connect(bp);bp.connect(g);g.connect(A.sfx);o.start();p.ringO=o;p.ringG=g;}
  p.ringO.frequency.value=freq;p.ringG.gain.setTargetAtTime(on?vol*1.6:0,A.ctx.currentTime,0.004);
}
function ringStop(p){if(p.ringO){try{p.ringO.stop()}catch(e){}p.ringO.disconnect();p.ringO=null;}}

/* ---------- orquestra ---------- */
function playS(inst,m,t0,dur,vol,detune,dst,att){
  const L=A.smp&&A.smp[inst];if(!L||!L.length)return;
  let best=L[0];for(const s of L)if(Math.abs(s[0]-m)<Math.abs(best[0]-m))best=s;
  const s=A.ctx.createBufferSource();s.buffer=best[1];s.playbackRate.value=Math.pow(2,(m-best[0])/12);if(detune)s.detune.value=detune;
  const a=att||0.06,end=Math.min(dur,best[1].duration/s.playbackRate.value-0.05);
  const g=A.ctx.createGain();g.gain.setValueAtTime(0.0001,t0);g.gain.linearRampToValueAtTime(vol,t0+a);
  g.gain.setValueAtTime(vol,t0+Math.max(a,end-0.25));g.gain.linearRampToValueAtTime(0.0001,t0+end+0.2);
  s.connect(g);g.connect(dst||A.filt);s.start(t0);s.stop(t0+end+0.25);
}
// sección: varias copias lixeiramente desafinadas e desfasadas soan a grupo
function section(inst,m,t0,dur,vol,n,att){for(let i=0;i<n;i++)playS(inst,m,t0+i*rnd(0.008,0.025),dur,vol/Math.sqrt(n),rnd(-11,11),A.filt,att);}
function timp(m,t0,v){
  const o=A.ctx.createOscillator();o.frequency.setValueAtTime(mf(m)*1.04,t0);o.frequency.exponentialRampToValueAtTime(mf(m),t0+0.08);
  const g=gainEnv(t0,[[0.004,0.5*v,1],[1.2,0.0001]]);o.connect(g);g.connect(A.filt);o.start(t0);o.stop(t0+1.3);
  const o2=A.ctx.createOscillator();o2.frequency.value=mf(m)*1.5;const g2=gainEnv(t0,[[0.004,0.12*v,1],[0.5,0.0001]]);o2.connect(g2);g2.connect(A.filt);o2.start(t0);o2.stop(t0+0.6);
  chain(nsrc(t0,0.06),filt('lowpass',900),gainEnv(t0,[[0.002,0.35*v,1],[0.05,0.0001]]),A.filt);
}
function cymbal(t0,v){chain(nsrc(t0,2.6,1.3),filt('highpass',5000,0.5),gainEnv(t0,[[0.005,0.35*v,1],[2.5,0.0001]]),A.mus);
  chain(nsrc(t0,1.2),filt('bandpass',3200,1.2),gainEnv(t0,[[0.005,0.2*v,1],[1.1,0.0001]]),A.mus);}
const PROGS=[
  {ch:[[48,60,64,67],[43,59,62,67],[45,60,64,69],[41,60,65,69]],dur:2.6,oct:12,scale:[0,2,4,5,7,9,11],mel:'fl',bass:'cb'},
  {ch:[[45,57,60,64],[50,57,62,65],[40,56,59,64],[45,57,60,64]],dur:3.4,oct:12,scale:[9,11,0,2,4,5,8],mel:'cl',bass:'cb'},
  {ch:[[43,55,59,62],[48,55,60,64],[38,54,57,62],[43,55,59,62]],dur:1.8,oct:24,scale:[7,9,11,0,2,4,6],mel:'fl',bass:'cb'}
];
function melNext(P,ch,st,lo,hi){
  const tones=[];for(let m=lo;m<=hi;m++)if(P.scale.includes(((m%12)+12)%12))tones.push(m);
  const ct=new Set(ch.slice(1).map(x=>x%12));
  if(A.mel==null||A.mel<lo||A.mel>hi)A.mel=tones[Math.floor(tones.length/2)];
  let i=tones.indexOf(A.mel);if(i<0)i=Math.floor(tones.length/2);
  const strong=st%2===0;let best=null,bs=-1e9;
  for(let d=-3;d<=3;d++){const j=i+d;if(j<0||j>=tones.length||d===0&&Math.random()<0.7)continue;const m=tones[j];
    let sc=-Math.abs(d)*0.6+Math.random()*1.6;if(strong&&ct.has(m%12))sc+=2;if(!strong&&!ct.has(m%12))sc+=0.4;if(sc>bs){bs=sc;best=m;}}
  A.mel=best;return best;
}
function scheduleStep(P,sec,st,t0,loud){
  const step=P.dur/4,ci=Math.floor(st/4)%4,ch=P.ch[ci],beat=st%4,v=0.35+0.65*loud;
  if(beat===0){
    const len=P.dur+0.1;
    section('cb',ch[0]-12,t0,len,0.5*v,2,0.08);
    section('cb',ch[0],t0,len,0.32*v,2,0.08);
    ch.slice(1).forEach((m,i)=>section('vln',m+(i===2&&loud>0.5?12:0),t0,len,0.36*v,loud>0.5?3:2,sec.idx===1?0.25:0.1));
    if(loud>=0.5)section('fg',ch[0],t0,len,0.22*v,1,0.08);
    if(loud>=0.75){section('hn',ch[1]-12,t0,len,0.28*v,2,0.06);section('hn',ch[2]-12,t0,len,0.24*v,2,0.06);timp(ch[0]<45?ch[0]:ch[0]-12,t0,v);}
    if(loud>=0.95&&A.prevLoud<0.9)cymbal(t0,1);
  }
  if(loud>=0.95&&(beat===0||beat===2)){section('tp',ch[3],t0,step*0.9,0.3,2,0.02);section('tp',ch[2],t0,step*0.9,0.24,1,0.02);if(beat===2)timp(ch[0]<45?ch[0]:ch[0]-12,t0,0.7);}
  if(loud>=0.28){
    const lo=P.mel==='fl'?72:62,hi=P.mel==='fl'?88:79;
    const m=melNext(P,ch,st,lo,hi);const longN=sec.idx===1;
    section(P.mel,m,t0,longN?step*1.9:step*0.95,(0.25+0.3*loud),loud>0.7?2:1,longN?0.12:0.03);
    if(loud>=0.7&&P.mel==='fl')section('cl',m-12,t0,step*0.95,0.18,1,0.03);
  }else if(beat===2&&Math.random()<0.6){section('vln',ch[3]+12,t0,step*1.8,0.12,2,0.3);}
  A.prevLoud=loud;
}
function musicUpdate(sec,loud){
  if(!A.ctx)return;const tnow=A.ctx.currentTime;
  if(sec&&sec.type==='mov'){
    const P=PROGS[sec.idx%3],tin=G.t-sec.t0,step=P.dur/4,ci=Math.floor(tin/P.dur)%4;
    if(sec.idx!==A.lastMov){A.lastMov=sec.idx;A.lastStep=Math.floor(tin/step)-1;A.mel=null;A.prevLoud=loud;}
    if(ci!==A.lastChord){A.lastChord=ci;P.ch[ci].forEach((m,i)=>{A.voices[i][0].frequency.setTargetAtTime(mf(m),tnow,0.04);A.voices[i][1].frequency.setTargetAtTime(mf(m),tnow,0.04);});}
    if(A.ready){
      const look=0.15;
      while((A.lastStep+1)*step-tin<look){const s=A.lastStep+1;const at=tnow+Math.max(0,s*step-tin);scheduleStep(P,sec,s,at,loud);A.lastStep=s;}
    }
    A.mus.gain.setTargetAtTime(0.16+0.8*Math.pow(loud,1.3),tnow,0.25);
    A.filt.frequency.setTargetAtTime(900+9000*loud*loud,tnow,0.3);
  }else{
    A.mus.gain.setTargetAtTime(0,tnow,sec&&sec.type==='applause'?0.6:0.35);A.lastMov=-1;
    if(sec&&sec.type==='applause'){for(let i=0;i<6;i++)if(Math.random()<0.8){const t0=tnow+Math.random()*0.03;
      chain(nsrc(t0,0.03),filt('bandpass',rnd(900,2600),rnd(1,2.5)),gainEnv(t0,[[0.002,rnd(0.12,0.4),1],[0.025,0.0001]]),A.sfxFar);}}
    if(sec&&sec.type==='pause'&&Math.random()<0.012){const r=Math.random();if(r<0.5)SND.cough(0.3);else if(r<0.8)SND.carr(0.35);else SND.sniff(0.4);}
  }
}
