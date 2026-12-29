/* ======================= COMEZO ======================= */
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id));}
function baseGame(seed,dur){
  const c=buildConcert(seed,dur);
  G={...c,dur,seed,t:-4,running:true,ending:0,glareCool:0,glare:null,uq:[],players:[],ghosts:[],all:[],ushers:[],exits:[],chars:[],fin:false};
}
function startLocal(daily){
  daily=daily===true;
  audioInit();
  const dk=dayKey(),seed=daily?daySeed(dk):Math.floor(Math.random()*1e9);
  baseGame(seed,daily?'short':setup.dur);
  G.mode='local';G.daily=daily?dk:null;
  if(daily){const k='chis-daily-'+dk;G.dailyFirst=!lsGet(k);if(G.dailyFirst)lsSet(k,'xogando');}
  const R=daily?mulberry32(seed^0x9e3779b9):Math.random;
  const nH=daily?1:setup.n;
  const humans=setup.slots.slice(0,nH).map((s,i)=>({name:(s.name||'').trim().slice(0,12)||s.sug,emo:s.emo,arow:s.arow,color:s.color,human:true}));
  const bn=[...BOT_NAMES];for(let i=bn.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[bn[i],bn[j]]=[bn[j],bn[i]];}
  const bots=Array.from({length:Math.max(0,4-humans.length)},(_,i)=>({name:bn[i],emo:R()<.5?'👵':'👴',human:false}));
  const all=[...humans,...bots];
  const usedB=new Set(humans.map(h=>ATLAS.base[h.arow]));
  const usedC=humans.map(h=>h.color);const freeC=PALETTE.filter(c=>!usedC.includes(c));let fc=0;
  G.players=all.map((o,i)=>newPlayer({...o,id:i,color:o.color||freeC[fc++%freeC.length],seat:0,arow:o.arow!=null?o.arow:pickRow(o.emo,R,usedB)},R));
  G.players.forEach(p=>{p.crng=daily?mulberry32((seed+p.id*7919)>>>0):Math.random;p.candy=randCandy(p.crng);});
  G.all=G.players;
  // paneis
  const top=$('pzTop'),bot=$('pzBot');top.innerHTML='';bot.innerHTML='';
  const hs=G.players.filter(p=>p.human),n=hs.length;
  let topL=[],botL=[];
  if(n===1)botL=[hs[0]];
  else if(n===2){if(setup.lay2==='face'){botL=[hs[0]];topL=[hs[1]];}else botL=[hs[0],hs[1]];}
  else if(n===3){botL=[hs[0],hs[1]];topL=[hs[2]];}
  else{botL=[hs[0],hs[1]];topL=[hs[2],hs[3]];}
  top.className='pz top'+(topL.length===1&&n!==3?' one':'');bot.className='pz bot'+(botL.length===1?' one':'');
  // na zona de arriba (xirada) a orde visual invértese: así cada quen queda na súa esquina
  topL.slice().reverse().forEach(p=>top.appendChild(buildPanel(p)));
  if(n===3)top.insertBefore(document.createElement('div'),top.firstChild);
  botL.forEach(p=>bot.appendChild(buildPanel(p)));
  show('game');
  const seats=buildHall(all.length,R);
  G.players.forEach((p,i)=>{p.seat=seats[i];attachSeat(p,false);});
  commonStart(1);
}
function commonStart(nUshers){
  audioQuiet();musicPrep(G.dur,G.seed);coachReset();
  programCard();$('pausa').classList.remove('on');wake(true);
  buildChars();$('hall').classList.remove('finale');buildOrch();makeUshers(nUshers);
  $('board').classList.toggle('hidden',G.mode!=='online');$('fullboard').classList.remove('on');
  show('game');$('ticker').textContent='';$('ticker').style.opacity=0;requestAnimationFrame(layoutHall);
  cancelAnimationFrame(raf);lastTs=performance.now();raf=requestAnimationFrame(loop);
}

/* ======================= BUCLE ======================= */
function loop(ts){
  const real=(ts-lastTs)/1000,dt=Math.min(0.05,real);lastTs=ts;
  if(G&&G.running&&!G.paused){
    // en liña o concerto non agarda: quen volve de bloquear o móbil recupera o tempo perdido
    if(G.mode==='online'&&real>0.05){G.t=Math.min(G.total,G.t+real-dt);if(G.t>=0)$('overlay').classList.remove('on');if(real>1)for(const p of G.players)while(p.calls.length&&p.calls[0]<G.t)p.calls.shift();}
    update(dt);render();}
  raf=requestAnimationFrame(loop);
}
function update(dt){
  if(G.t<0){
    G.t+=dt;const ov=$('overlay');ov.classList.add('on');
    $('ovBig').textContent=G.t<-0.2?Math.ceil(-G.t):'♪';$('ovMsg').textContent=t('tuning');
    tuneUpdate();
    if(G.t>=0)ov.classList.remove('on');
    return;
  }
  G.t+=dt;
  const sec=secAt(G.t),loud=level(G.t);
  if(sec.type==='mov')MASK={w:loud,c:loud,sens:1};
  else if(sec.type==='pause')MASK={w:0,c:0.75,sens:1.5};
  else MASK={w:0.95,c:0.95,sens:1};
  {const f=sec.type==='mov'&&sec.idx===2;if(f!==G.fin){G.fin=f;$('hall').classList.toggle('finale',f);if(f)say(t('tFinale'));}}
  charsStep();
  musicUpdate(sec,loud);
  G.glareCool-=dt;if(G.glare){G.glare.left-=dt;if(G.glare.left<=0)G.glare=null;}
  G.glanceCool=(G.glanceCool||0)-dt;if(G.glance>0)G.glance-=dt;
  for(const p of G.players)stepPlayer(p,dt,sec,loud);
  coach(dt,sec,loud);
  usherUpdate(dt);salidas(dt);
  if(G.mode==='online')netTick(dt);
  if(tickT>0){tickT-=dt;if(tickT<=0)$('ticker').style.opacity=0;}
  if(G.mode==='local'){const humansIn=G.players.some(p=>p.human&&!p.out);if(!humansIn&&!G.ending)G.ending=G.t+5.5;}
  if(G.t>=G.total||(G.ending&&G.t>=G.ending))finish();
}

/* ======================= DEBUXO ======================= */
let cv,cx,cols={};
function readCols(){const cs=getComputedStyle(document.documentElement);cols={paper:cs.getPropertyValue('--scorepaper').trim(),ink:cs.getPropertyValue('--scoreink').trim()};}
function hash01(n){n=(n^61)^(n>>>16);n=Math.imul(n,9);n^=n>>>4;n=Math.imul(n,0x27d4eb2d);n^=n>>>15;return (n>>>0)/4294967296;}
function drawScore(){
  cv=cv||$('scoreCv');cx=cx||cv.getContext('2d');const dpr=window.devicePixelRatio||1;
  const w=cv.clientWidth,h=cv.clientHeight;if(!w)return;
  if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);readCols();}
  if(!cols.paper)readCols();
  const ink=cols.ink||'#3a2418';
  cx.setTransform(dpr,0,0,dpr,0,0);
  // fondo terciopelo escuro
  const bg=cx.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#2a0810');bg.addColorStop(1,'#17040a');cx.fillStyle=bg;cx.fillRect(0,0,w,h);
  const past=2.5,fut=11,pxs=w/(past+fut),nowX=past*pxs,t0=G.t-past,X=tm=>(tm-t0)*pxs;
  const L=34,top=8,bot=h-8,Y=v=>bot-(bot-top)*v;
  // zonas de pausa e aplausos
  cx.font='700 9px "Source Serif 4", Georgia, serif';cx.textBaseline='top';
  for(const sc of G.secs){if(sc.type==='mov')continue;const a=Math.max(L,X(sc.t0)),b=X(sc.t1);if(b<L||a>w)continue;
    if(sc.type==='pause'){cx.fillStyle='rgba(194,59,46,.18)';cx.fillRect(a,top-4,b-a,bot-top+8);
      cx.strokeStyle='rgba(194,59,46,.35)';cx.lineWidth=1;cx.save();cx.beginPath();cx.rect(a,top-4,b-a,bot-top+8);cx.clip();
      for(let x=a-40;x<b;x+=8){cx.beginPath();cx.moveTo(x,bot+4);cx.lineTo(x+20,top-4);cx.stroke();}cx.restore();
      cx.fillStyle='#ff9a8a';cx.fillText(t('pauseShort'),a+5,top-2);}
    else{cx.fillStyle='rgba(63,143,90,.22)';cx.fillRect(a,top-4,b-a,bot-top+8);cx.fillStyle='#9fe0a8';cx.fillText(t('applauseShort'),a+5,top-2);}}
  // liñas guía por matiz
  const LV2=[[0.12,'pp'],[0.55,'mf'],[1,'ff']];
  cx.textBaseline='middle';
  for(const [v,lab] of LV2){const y=Y(v);cx.strokeStyle='rgba(240,210,122,.12)';cx.lineWidth=1;cx.beginPath();cx.moveTo(L,y+.5);cx.lineTo(w,y+.5);cx.stroke();
    cx.fillStyle='rgba(240,210,122,.75)';cx.font='italic 800 11px "Playfair Display", Georgia, serif';cx.fillText(lab,6,y);}
  cx.fillStyle='rgba(212,166,64,.5)';cx.fillRect(L-4,top-2,1,bot-top+4);
  // curva de intensidade
  const pts=[];for(let x=L;x<=w;x+=2){const tm=t0+x/pxs;const sc=secAt(tm);let v=(tm<0||tm>G.total)?0:sc.type==='pause'?0.03:level(tm);pts.push([x,Y(v)]);}
  const gr=cx.createLinearGradient(0,bot,0,top);gr.addColorStop(0,'rgba(194,59,46,.85)');gr.addColorStop(.45,'rgba(224,165,38,.85)');gr.addColorStop(.8,'rgba(63,143,90,.9)');gr.addColorStop(1,'rgba(90,190,120,.95)');
  cx.beginPath();cx.moveTo(L,bot);for(const [x,y] of pts)cx.lineTo(x,y);cx.lineTo(w,bot);cx.closePath();cx.fillStyle=gr;cx.fill();
  cx.beginPath();pts.forEach(([x,y],i)=>i?cx.lineTo(x,y):cx.moveTo(x,y));cx.strokeStyle='#fbf3e6';cx.lineWidth=1.6;cx.stroke();
  // etiquetas de cambio de matiz
  cx.textBaseline='middle';let lastR=-1e9,lastY=0;
  for(const sg of G.segs){if(sg.type!=='mov')continue;const tl=sg.t0+(sg.hair||0);const a=X(tl);if(a<L+4||a>w-14)continue;
    let y=Math.max(top+7,Y(sg.v)-10);cx.font='italic 800 11px "Playfair Display", Georgia, serif';
    if(a<lastR+3){const alt=y>h/2?top+7:bot-7;if(Math.abs(alt-lastY)<14)continue;y=alt;}cx.font='italic 800 11px "Playfair Display", Georgia, serif';const tw=cx.measureText(sg.lab).width+8;
    cx.fillStyle='rgba(23,4,10,.85)';cx.fillRect(a-1,y-7,tw,14);cx.strokeStyle='rgba(212,166,64,.8)';cx.lineWidth=1;cx.strokeRect(a-.5,y-6.5,tw-1,13);
    cx.fillStyle='#f7d77a';cx.fillText(sg.lab,a+3,y+.5);lastR=a+tw;lastY=y;
    if(sg.hair){const xa=X(sg.t0);if(xa>L){cx.font='italic 600 9px "Playfair Display", Georgia, serif';cx.fillStyle='rgba(251,243,230,.8)';cx.fillText(sg.v>sg.from?'cresc.':'dim.',xa+2,bot-6);}}}
  // pasado esvaecido
  cx.fillStyle='rgba(23,4,10,.55)';cx.fillRect(L,0,Math.max(0,nowX-L),h);
  // cursor e punto actual
  const sc=secAt(Math.max(0,G.t)),vnow=G.t<0?0:sc.type==='pause'?0.03:level(G.t),yn=Y(vnow);
  cx.fillStyle='rgba(212,166,64,.9)';cx.fillRect(nowX-1,top-6,2,bot-top+12);
  const gl=cx.createRadialGradient(nowX,yn,0,nowX,yn,12);gl.addColorStop(0,'rgba(255,230,140,.9)');gl.addColorStop(1,'rgba(255,230,140,0)');cx.fillStyle=gl;cx.beginPath();cx.arc(nowX,yn,12,0,7);cx.fill();
  cx.fillStyle='#fff6d8';cx.beginPath();cx.arc(nowX,yn,4,0,7);cx.fill();cx.strokeStyle='#7a4a10';cx.lineWidth=1.2;cx.stroke();
}
function poseFor(p,sec){
  if(p.ghost){const s=p.s||'';
    if(s.includes('a')||s.includes('c'))return POSE.cough;if(s.includes('p')||s.includes('v'))return POSE.phone;
    if(s.includes('e'))return POSE.chew;if(s.includes('w'))return POSE.candy;if(s.includes('t'))return POSE.nose;
    return sec.type==='applause'?POSE.clap:POSE.calm;}
  if(p.attack)return POSE.cough;
  if(p.hold&&G.t<p.hold.until)return p.hold.pose;
  if(p.phone)return POSE.phone;
  if(p.snot&&p.snotHold)return POSE.nose;
  if(p.chew>0)return POSE.chew;
  if(p.holding)return POSE.candy;
  if(sec.type==='applause')return POSE.clap;
  return POSE.calm;
}
const DFX={vein:['.r.....r.','rRr...rRr','.rRr.rRr.','..r...r..','.........','..r...r..','.rRr.rRr.','rRr...rRr','.r.....r.'],
 puff:['..www....','.wWWWw.w.','wWWWWWwWw','wWWWWWWWw','.wwWWWWw.','...www...'],bang:['.y.','yYy','yYy','yYy','.y.','...','yYy']};
const DPAL={R:'#e0302a',r:'#8a1410',W:'#ffffff',w:'#d8d2cc',Y:'#ffd23f',y:'#8a5a00'};
function drawDirector(sec,loud){
  const cv=$('dirCv');if(!DIRIMG.complete)return;const TOP=18,f0=DIR.meta.frames[0],CWd=f0.w,CHd=f0.h;
  if(cv.width!==CWd){cv.width=CWd;cv.height=CHd+TOP;}
  let pose;
  if(sec.type==='applause')pose='bow';else if(G.glare)pose='furious';else if(G.glance>0)pose='glance';
  else if(sec.type==='pause')pose='piano';
  else pose=loud<0.2?'shh':loud<0.42?'piano':loud<0.67?'mf':loud<0.9?'f':'ff';
  const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.clearRect(0,0,cv.width,cv.height);
  const f=DIRF[pose];c.drawImage(DIRIMG,f.x,f.y,f.w,f.h,0,TOP,f.w,f.h);
  const px=(pat,x,y,a,k)=>{k=k||1;c.globalAlpha=a??1;pat.forEach((row,j)=>{for(let i=0;i<row.length;i++){const ch=row[i];if(ch!=='.'){c.fillStyle=DPAL[ch];c.fillRect(x+i*k,y+j*k,k,k);}}});c.globalAlpha=1;};
  const hx=f.head[0],hy=f.head[1]+TOP,tt=G.t;
  if(pose==='ff'){const fl=Math.floor(tt*5)%2;c.fillStyle='#f3eee4';for(let k=0;k<9;k++){const a=Math.PI*(-0.94+k*0.11)+(fl?0.045:0);for(let r=38;r<46;r++)c.fillRect(Math.round(hx+Math.cos(a)*r),Math.round(hy+28+Math.sin(a)*r),1,1);}}
  const di=(k,x,y,w,a)=>{const im=FXIMG[k];if(!im||!im.complete||!im.width)return;const h=w*im.height/im.width;c.globalAlpha=a??1;c.drawImage(im,Math.round(x),Math.round(y),Math.round(w),Math.round(h));c.globalAlpha=1;};
  if(pose==='glance'){di('bang',hx+14,hy-18,9);di('tension',hx+20,hy-6,14);}
  if(pose==='furious'){di('vein',hx+14,hy-16,18);const s=(tt*14)%14;di('steam_b',hx-30,hy-6-s,20,1-s/14);di('steam_s',hx-8,hy-12-((s+7)%14),16,1-((s+7)%14)/14);}
}
function render(){
  drawScore();
  if(G.t<0){drawDirector({type:'pause'},0);return;}
  const sec=secAt(G.t),loud=level(G.t);
  const mvN=sec.type==='mov'?(G.t-sec.t0<8?A.prog[sec.idx].n:['I. Allegro con caramelle','II. Adagio sostenuto','III. Finale: Presto tossendo'][sec.idx]):sec.type==='pause'?t('pause'):t('applause');
  if($('mvName').textContent!==mvN)$('mvName').textContent=mvN;
  const rem=Math.max(0,G.total-G.t);$('clock').textContent=Math.floor(rem/60)+':'+String(Math.floor(rem%60)).padStart(2,'0');
  const amp=sec.type==='mov'?loud*3.5:0;
  if(G.orch&&($('stagefg').clientWidth!==G.orchW||$('dirCv').offsetWidth!==G.orchDW))layoutOrch();
  if(G.orch){let st=0;if(sec.type==='mov'){st=beatStep(sec,G.t-sec.t0);}
    G.orch.forEach((g,i)=>{const slow=['cellos','bass','horns','trumpets','clarinets'].includes(g.name);const fr=(sec.type==='mov'&&loud>0.15)?Math.floor(st/(slow?2:1))%2:0;
      if(fr!==g.fr){g.fr=fr;const m=ORCH.meta[g.name],k=g.k||1;g.el.style.backgroundPosition=`${-fr*m.w*k}px ${-m.y*k}px`;}});}
  drawDirector(sec,loud);
  for(const i in G.fill){const fl=G.fill[i];if(fl.row<0)continue;
    const ps=sec.type==='applause'?POSE.clap:(G.t<fl.shush?POSE.shush:fl.base);setSprite(seatEls[i],fl.row,ps);}
  for(const p of G.all){
    if(!p.el)continue;
    if(p.out)setSprite(p.el,-1,0);else{p._pose=poseFor(p,sec);setSprite(p.el,p.arow,p._pose);
      p._fxT=(p._fxT||0)-0.016;
      if(p._fxT<=0){if(p._pose===POSE.candy){bubble(p.el,fxi('crinkle'),'fx');p._fxT=0.55;}else if(p._pose===POSE.phone){bubble(p.el,fxi('vibr'),'fx');p._fxT=0.7;}}}
    if(p.mb){p.mb.style.width=(p.mol||0)+'%';p.mb.style.background=(p.mol||0)>=70?'var(--bad)':'var(--warn)';}
  }
  for(const p of G.players)renderPanel(p);
  if(G.mode==='online')renderBoard();
}

/* ======================= FINAL ======================= */
function finalScore(p){return p.out?Math.floor(p.score/2):p.score;}
function finish(){
  G.running=false;G.players.forEach(ringStop);wake(false);closePause();critica();
  if(A.ctx){musicStop(.3);G.players.forEach(candyOff);}
  $('overlay').classList.remove('on');
  albumEnd();$('rmed').innerHTML=newMedalsHTML();
  if(G.mode==='online'){netFinish();return;}
  renderResults(G.players.map(p=>({name:p.name,arow:p.arow,color:p.color,score:finalScore(p),candies:p.candies,avisos:p.avisos,out:p.out,bot:!p.human,mine:false,done:true})));
  $('menuBtn').textContent=t('menu');$('againBtn').textContent=t('again');
  dailyAfter();
  show('results');
}
