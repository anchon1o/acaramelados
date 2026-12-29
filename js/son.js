/* ======================= AUDIO ======================= */
/* Orquestra gravada con mostras reais (VSCO 2 Community Edition, CC0) a partir de partituras de dominio público
   (Mutopia Project, CC0). Toses e aplausos reais (Freesound, CC0). O papel dos caramelos sae de gravacións reais (Freesound e outras, CC0) cortadas en xestos soltos. */
const A={ctx:null,muted:false};
const audioURL=n=>'audio/'+n+'.mp3';
/* Repertorio: tres obras por movemento (dominio público). Cada gravación ten dúas capas sincronizadas,
   p (orquestra suave) e f (tutti); o xogo mestúraas segundo o matiz. pulso = segundos por golpe de arco [curta, longa]. */
const REP=[
  [{f:'m1',n:'I. Beethoven · Quinta sinfonía',pulso:[0.262,0.262]},{f:'m1b',n:'I. Mozart · Eine kleine Nachtmusik',pulso:[0.4214,0.4327]},{f:'m1d',n:'I. Mozart · Sinfonía n.º 25',pulso:[0.3456,0.383]}],
  [{f:'m2',n:'II. Beethoven · Sétima sinfonía',pulso:[0.71,0.71]},{f:'m2b',n:'II. Pachelbel · Canon',pulso:[0.9364,0.9043]},{f:'m2d',n:'II. Grieg · A morte de Åse',pulso:[1.1389,1.1528]}],
  [{f:'m3',n:'III. Grieg · O rei da montaña',pulso:null},{f:'m3b',n:'III. Mozart · A frauta máxica',pulso:[0.3543,0.3458]},{f:'m3d',n:'III. Grieg · Danza de Anitra',pulso:[0.3814,0.3594]}]
];
/* O programa sae da semente do concerto: o mesmo para toda a sala e para todo o mundo no reto do día. */
function programa(seed){const r=mulberry32((Number(seed)^0x5bd1e995)>>>0);return REP.map(l=>l[Math.floor(r()*l.length)]);}
const _xs=(n,k)=>Array.from({length:k},(_,i)=>n+(i+1));
const FXN=['celofan-xiro','celofan-fin','papel-xiro','papel-fin','prata-xiro','prata-fin',..._xs('celofan',6),..._xs('papel',6),..._xs('prata',5),'mobil','ronco1','ronco2','ronco3','lata','lata-xiro','dente1','dente2','dente3','moa1','moa2','brando1','brando2','chupa1','chupa2','boca',
 'tose1','tose2','tose3','tose4','tose5','tose6','tose7','tose8','tose9','tosina1','tosina2','tosina3','espirro1','espirro2','espirro3','espirro4','afina','aplauso'];
function b64buf(u){const b=atob(u.slice(u.indexOf(',')+1)),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer;}
async function getAB(n){const u=audioURL(n);if(u.startsWith('data:'))return b64buf(u);const r=await fetch(u);if(!r.ok)throw 0;return r.arrayBuffer();}
function decode(ab,cx){return new Promise((res,rej)=>{try{const p=cx.decodeAudioData(ab,res,rej);if(p&&p.then)p.then(res,rej);}catch(e){rej(e);}});}
// descodificar a 32 kHz: menos memoria no móbil
let OFF=null;
function offCtx(){if(OFF===null){try{const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;OFF=new O(2,1,32000);}catch(e){OFF=false;}}return OFF||A.ctx;}
function onsetOf(b){const d=b.getChannelData(0),n=Math.min(d.length,b.sampleRate*0.12);for(let i=0;i<n;i++)if(Math.abs(d[i])>0.008)return Math.max(0,i/b.sampleRate-0.002);return 0;}
async function loadFx(){
  A.fx={};
  await Promise.all(FXN.map(async n=>{try{const b=await decode(await getAB('fx/'+n),A.ctx);A.fx[n]={b,o:onsetOf(b)};}catch(e){}}));
}
/* ---------- música gravada ---------- */
function musicPrep(dur,seed){A.dur=dur==='long'?1:0;A.prog=programa(seed);A.names=A.prog.map(o=>o.f+(A.dur?'l':'c'));A.trk={};musicStop();A.lastMov=-1;if(A.ctx)musicLoad(0);}
function musicLoad(i){
  if(!A.names||i>2||A.trk[i])return;const T=A.trk[i]={},n=A.names[i],own=A.trk;
  Promise.all(['p','f'].map(async l=>decode(await getAB('musica/'+n+'-'+l),offCtx()))).then(([p,f])=>{if(A.trk===own){T.p=p;T.f=f;}}).catch(()=>{setTimeout(()=>{if(A.trk===own)delete own[i];},4000);});
}
function musicStop(fade){
  const pl=A.play;A.play=null;if(!pl)return;const t0=A.ctx.currentTime,f=fade||0.08;
  pl.g.gain.setTargetAtTime(0,t0,f/3);for(const s of pl.src)try{s.stop(t0+f*2);}catch(e){}
}
function musicStart(i,at){
  const T=A.trk[i],ctx=A.ctx,t0=ctx.currentTime+0.03;musicStop(0.06);
  const g=ctx.createGain(),gp=ctx.createGain(),gf=ctx.createGain();g.gain.value=1;gp.connect(g);gf.connect(g);g.connect(A.filt);gp.gain.value=gf.gain.value=0;
  const src=[[T.p,gp],[T.f,gf]].map(([b,d])=>{const s=ctx.createBufferSource();s.buffer=b;s.connect(d);s.start(t0,Math.max(0,at+0.03));return s;});
  A.play={i,src,g,gp,gf,zero:t0-at-0.03};
}
/* pulso para animar a orquestra */
function beatStep(sec,tin){
  const o=A.prog&&A.prog[sec.idx];if(o&&o.pulso)return Math.floor(tin/o.pulso[A.dur]);
  const T=sec.t1-sec.t0,x=Math.max(0,tin)/T;return Math.floor((x*0.72+x*x*0.42)*T*2);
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
  A.master=ctx.createGain();A.master.gain.value=A.muted?0:0.95;
  const comp=ctx.createDynamicsCompressor();comp.threshold.value=-10;comp.ratio.value=5;comp.attack.value=0.004;comp.release.value=0.18;
  A.master.connect(comp);comp.connect(ctx.destination);
  // reverberación de sala (só para os ruídos; a orquestra xa a leva gravada)
  A.verb=ctx.createConvolver();A.verb.buffer=makeImpulse(ctx,1.9,3.2);
  A.verbIn=ctx.createGain();A.verbIn.connect(A.verb);
  const vOut=ctx.createGain();vOut.gain.value=0.5;A.verb.connect(vOut);vOut.connect(A.master);
  const len=ctx.sampleRate*2,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<len;i++)d[i]=Math.random()*2-1;A.noise=buf;
  A.sfx=ctx.createGain();A.sfx.connect(A.master);
  A.sfxFar=ctx.createGain();A.sfxFar.gain.value=0.6;A.sfxFar.connect(A.master);
  const s1=ctx.createGain();s1.gain.value=0.14;A.sfx.connect(s1);s1.connect(A.verbIn);
  const s2=ctx.createGain();s2.gain.value=0.7;A.sfxFar.connect(s2);s2.connect(A.verbIn);
  A.filt=ctx.createBiquadFilter();A.filt.type='lowpass';A.filt.frequency.value=8000;A.filt.Q.value=0.3;
  A.mus=ctx.createGain();A.mus.gain.value=0;A.filt.connect(A.mus);A.mus.connect(A.master);
  // reserva moi suave por se a gravación aínda non chegou
  A.synth=ctx.createGain();A.synth.gain.value=0;A.synth.connect(A.filt);A.voices=[];
  for(let i=0;i<4;i++){const o=ctx.createOscillator();o.type='triangle';const g=ctx.createGain();g.gain.value=0.16;o.connect(g);g.connect(A.synth);o.start();A.voices.push(o);}
  A.lastChord=-1;A.lastMov=-1;A.fx={};
  loadFx();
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
/* reprodución dun efecto gravado, colocado na sala segundo a butaca */
function panOf(p){if(!p||!G||!G.cols||p.seat==null)return 0;return ((p.seat%G.cols)/(Math.max(1,G.cols-1))*2-1)*0.75;}
function panTo(dst,x){if(!x||!A.ctx.createStereoPanner)return dst;const n=A.ctx.createStereoPanner();n.pan.value=x;n.connect(dst);return n;}
function fx(n,v,o){
  const f=A.ctx&&A.fx&&A.fx[n];if(!f)return false;o=o||{};
  const s=A.ctx.createBufferSource(),g=A.ctx.createGain();s.buffer=f.b;s.playbackRate.value=o.rate||1;g.gain.value=v;
  s.connect(g);g.connect(panTo(out(o.far),o.pan||0));s.start(now()+(o.at||0),f.o);return s;
}
const one=(...a)=>a[Math.floor(Math.random()*a.length)];
const femOf=p=>!!(p&&p.arow!=null&&ATLAS.female.includes(p.arow));
/* ---- envoltorios: cada material cruxe distinto ---- */
const PAPEL={violeta:['lata',1.12],regaliz:['lata',.92],eucalipto:['lata',1],toffee:['papel',1],cafe:['celofan',1],limon:['celofan',1.1],menta:['celofan',.94],fresa:['celofan',1.04],miel:['celofan',.9],piruleta:['celofan',.8],bombon:['prata',.92],avoa:['prata',1.1]};
const SOFT={toffee:1,bombon:1,regaliz:1};
const XESTOS={celofan:6,papel:6,prata:5};
/* Cada xesto é unha gravación curta distinta; encadéanse ao chou, con pequenas pausas dos dedos, para que nunca soe a bucle. */
function candyOn(p,c){
  if(!A.ctx)return;const W=PAPEL[p.candy]||PAPEL.cafe,mine=isMine(p),t0=now();
  if(p.cs&&p.cs.k!==p.candy)candyOff(p);
  const v=(mine?1.15:.42)*(.34+.66*c.noise)*(.78+.4*p.prog);
  if(!p.cs){
    const g=A.ctx.createGain();g.gain.value=v;g.connect(panTo(out(!mine),mine?0:panOf(p)));p.cs={k:p.candy,g,s:null,next:t0,last:0};
    if(W[0]==='lata'){const f=A.fx.lata;if(!f){p.cs=null;return;}const s=A.ctx.createBufferSource();s.buffer=f.b;s.loop=true;s.loopStart=.06;s.loopEnd=f.b.duration-.06;s.playbackRate.value=W[1]*rnd(.96,1.04);s.connect(g);s.start(t0,rnd(.1,f.b.duration-.3));p.cs.s=s;p.cs.next=1e9;}
    if(p.prog<.08){const x=fx(W[0]+'-xiro',mine?.95:.34,{far:!mine,pan:mine?0:panOf(p),rate:W[1]*rnd(.94,1.06)});if(x&&W[0]!=='lata')p.cs.next=t0+x.buffer.duration*.62;}
  }
  p.cs.g.gain.setTargetAtTime(v,t0,.03);
  if(t0>=p.cs.next){
    let i;do{i=1+Math.floor(Math.random()*XESTOS[W[0]]);}while(i===p.cs.last);
    const f=A.fx[W[0]+i];if(!f)return;const s=A.ctx.createBufferSource(),e=A.ctx.createGain(),r=W[1]*rnd(.92,1.08)*(1+.1*p.prog);
    s.buffer=f.b;s.playbackRate.value=r;e.gain.value=rnd(.72,1.05);s.connect(e);e.connect(p.cs.g);s.start(t0);p.cs.last=i;p.cs.s=s;
    p.cs.next=t0+f.b.duration/r*(Math.random()<.22?1.1:rnd(.7,.88)-.1*p.prog);
  }
}
function candyOff(p){const c=p.cs;if(!c)return;p.cs=null;const t0=now();c.g.gain.cancelScheduledValues(t0);c.g.gain.setTargetAtTime(0,t0,.02);if(c.s)try{c.s.stop(t0+.14);}catch(e){}setTimeout(()=>c.g.disconnect(),400);}
function candyDone(p){ // último tirón e á boca
  if(!A.ctx)return;const W=PAPEL[p.candy]||PAPEL.cafe,mine=isMine(p),o={far:!mine,pan:mine?0:panOf(p)};candyOff(p);
  if(W[0]!=='lata')fx(W[0]+'-fin',mine?.75:.28,{...o,rate:W[1]});
  if(!mine)return;
  fx('boca',.6,{at:.2});
  if(SOFT[p.candy])fx(one('brando1','brando2'),.6,{at:.34});else{fx(one('dente1','dente2','dente3'),.7,{at:.3,rate:rnd(.94,1.06)});fx(one('chupa1','chupa2'),.4,{at:.5,rate:rnd(.9,1.1)});}
  if(p.candy==='avoa')[0,.09,.18,.3].forEach((d,i)=>tone([1319,1568,2093,2637][i],[1319,1568,2093,2637][i],.9,'sine',.07,.25+d));
}
function chewTick(p,dt){ // mentres chucha
  const last=p.chew<=dt&&p.chew>0;
  if(SOFT[p.lastCandy]){if(Math.random()<dt*2.4)fx(one('brando1','brando2'),.38,{rate:rnd(.88,1.12)});}
  else{if(Math.random()<dt*2)fx(one('dente1','dente2','dente3'),.34,{rate:rnd(.9,1.12)});if(Math.random()<dt*.8)fx(one('chupa1','chupa2'),.26,{rate:rnd(.9,1.15)});}
  if(last&&(p.lastCandy==='limon'||p.lastCandy==='cafe'||p.lastCandy==='miel')&&Math.random()<.6)fx(one('moa1','moa2'),.45);
}
const far2=(v,p)=>({far:v<.8,pan:v<.8?panOf(p):0});
const SND={
  crinkle:v=>{fx('papel-xiro',.6*v,{rate:rnd(.9,1.1)});},
  carr:(v,p)=>{if(!A.ctx)return;const f=femOf(p)?1.14:.94;if(Math.random()<.5&&fx(one('tosina1','tosina2','tosina3'),.5*v,{...far2(v,p),rate:f*rnd(.94,1.05)}))return;clearThroat(now(),v*.75,v<0.8);},
  cough:(v,p)=>{if(!A.ctx)return;const F=femOf(p);if(p&&!p.tv)p.tv=F?one(8,5,2,9):one(1,3,7,4,6);const k=p?(Math.random()<.7?p.tv:one(1,2,3,4,5,6,7,8,9)):one(1,2,3,4,5,6,7,8,9);fx('tose'+k,.95*v,{...far2(v,p),rate:(F&&k!==8?1.12:.96)*rnd(.95,1.05)});},
  sneeze:(v,p)=>{fx(one('espirro1','espirro2','espirro3','espirro4'),.8*v,{far:true,pan:p?panOf(p):rnd(-.8,.8),rate:rnd(.94,1.06)});},
  sniff:(v,p)=>{if(!A.ctx)return;sniffOne(now(),v,v<0.8);},
  blowSoft:v=>{if(!A.ctx)return;blowSoftOne(now(),v);},
  trumpet:v=>{if(!A.ctx)return;honk(now(),v,v<0.8);},
  chis:()=>{if(!A.ctx)return;shush(now(),0.9);},
  warn:()=>{tone(880,880,0.12,'triangle',0.08);tone(660,660,0.18,'triangle',0.08,0.15)},
  out:()=>tone(420,90,0.8,'sawtooth',0.06),
  key:()=>tone(1400,1400,0.06,'square',0.025),
  bad:()=>tone(200,160,0.25,'square',0.04),
  ok:()=>{tone(880,1320,0.12,'sine',0.08)},
  glare:()=>{if(!A.ctx)return;const t=now();tap(t,0.8);tap(t+0.14,0.8);}
};
function tuneUpdate(){ // a orquestra afina durante a conta atrás
  if(!A.ctx)return;if(A.tuned!==G){const f=A.fx&&A.fx.afina;if(!f||G.t>-1.2)return;A.tuned=G;const s=A.ctx.createBufferSource();s.buffer=f.b;const g=A.ctx.createGain();g.gain.value=.9;s.connect(g);g.connect(A.master);s.start(now(),f.o+Math.max(0,G.t+4));
    g.gain.setTargetAtTime(0,now()+Math.max(0,-G.t)-.15,.12);A.tuneS=s;}
}
function audioQuiet(){if(!A.ctx)return;musicStop(.15);for(const k of ['tuneS','clapS'])if(A[k]){try{A[k].stop(now()+.05);}catch(e){}A[k]=null;}A.synth.gain.setTargetAtTime(0,now(),.05);if(G)G.players.forEach(candyOff);}
/* o móbil: tapado coa man soa máis baixo e apagado */
function ringOn(p,v,tapa){
  if(!A.ctx)return;const mine=isMine(p);
  if(!p.ringO){const f=A.fx&&A.fx.mobil;if(!f)return;const s=A.ctx.createBufferSource(),lp=filt('lowpass',9000,.5),g=A.ctx.createGain();s.buffer=f.b;s.loop=true;s.loopEnd=f.b.duration+0;g.gain.value=0;s.connect(lp);lp.connect(g);g.connect(panTo(out(!mine),mine?0:panOf(p)));s.start();p.ringO=s;p.ringG=g;p.ringF=lp;}
  p.ringG.gain.setTargetAtTime((mine?.75:.3)*v*(tapa?.45:1),now(),.03);p.ringF.frequency.setTargetAtTime(tapa?900:9000,now(),.04);
}
function ringStop(p){if(A.ctx)candyOff(p);if(p.ringO){try{p.ringO.stop()}catch(e){}p.ringO.disconnect();p.ringO=null;}}

/* ---------- orquestra ---------- */
const PADS=[[48,60,63,67],[45,57,60,64],[47,59,62,66]];
function musicUpdate(sec,loud){
  if(!A.ctx)return;const tn=A.ctx.currentTime;
  if(sec&&sec.type==='mov'){
    const i=sec.idx,tin=G.t-sec.t0,T=A.trk&&A.trk[i];musicLoad(i);
    if(tin>(sec.t1-sec.t0)*.45)musicLoad(i+1);
    if(T&&T.p){
      if(!A.play||A.play.i!==i||Math.abs((tn-A.play.zero)-tin)>0.3){if(tin<T.p.duration-.2){musicStart(i,tin);if(i>0&&A.trk[i-1])A.trk[i-1].p=A.trk[i-1].f=null;}}
      A.synth.gain.setTargetAtTime(0,tn,.2);
      if(A.play){const x=Math.max(0,Math.min(1,(loud-.22)/.6));
        A.play.gp.gain.setTargetAtTime(Math.cos(x*Math.PI/2)*1.15,tn,.14);A.play.gf.gain.setTargetAtTime(Math.sin(x*Math.PI/2),tn,.14);}
    }else{ // aínda cargando
      if(A.lastMov!==i){A.lastMov=i;PADS[i].forEach((m,k)=>A.voices[k].frequency.setTargetAtTime(mf(m),tn,.05));}
      A.synth.gain.setTargetAtTime(.5,tn,.3);
    }
    A.mus.gain.setTargetAtTime(.42+.68*Math.pow(loud,1.2),tn,.18);A.filt.frequency.setTargetAtTime(5000+13000*loud,tn,.2);
  }else{
    A.synth.gain.setTargetAtTime(0,tn,.1);A.mus.gain.setTargetAtTime(0,tn,.4);
    if(A.play&&!A.play.end){A.play.end=1;const pl=A.play;setTimeout(()=>{if(A.play===pl)musicStop(.1);},1500);}
    if(sec&&sec.type==='applause'&&A.clapG!==G){const f=A.fx&&A.fx.aplauso;if(f){A.clapG=G;const s=A.ctx.createBufferSource();s.buffer=f.b;const g=A.ctx.createGain();g.gain.value=.75;s.connect(g);g.connect(A.master);s.start(tn,Math.max(0,G.t-sec.t0));A.clapS=s;}}
    if(sec&&sec.type==='pause'&&Math.random()<0.03){const r=Math.random(),v=rnd(.3,.7);if(r<.62)fx('tose'+one(1,2,3,4,5,6,7,8,9),v,{far:true,pan:rnd(-.9,.9),rate:rnd(.88,1.16)});else if(r<.86)fx(one('tosina1','tosina2','tosina3'),v,{far:true,pan:rnd(-.9,.9),rate:rnd(.88,1.16)});else SND.sneeze(v*.8);}
  }
}
