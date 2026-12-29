/* ======================= XOGADORES ======================= */
let G=null,raf=0,lastTs=0;
function newPlayer(o,R){
  R=R||Math.random;
  const calls=[],nC=G.dur==='long'?4:2;
  for(let k=0;k<nC;k++){
    let tm;
    if(R()<0.35){const ps=G.secs.filter(s=>s.type==='pause');const s=ps[Math.floor(R()*ps.length)];tm=s.t0+1+R()*3;}
    else tm=10+R()*(G.total-30);
    calls.push(tm);
  }
  calls.sort((a,b)=>a-b);
  return Object.assign({
    score:0,candies:0,mol:0,pic:15+R()*25,avisos:0,out:false,
    holding:false,prog:0,candy:randCandy(R),chew:0,chewPic:0,lastCandy:null,
    cd:0,bursts:[],attack:null,snot:null,snotHold:false,nextSnot:20+R()*30,
    phone:null,phoneSet:'normal',calls,_pin:R(),
    flagged:false,chisCool:0,raw:0,eff:0,
    bot:o.human?null:{thr:0.55+R()*0.3,greed:R()*0.25,react:1,plan:null,cdT:0}
  },o);
}
function noiseOf(p){return p.ghost?(p.nz||0):(p.raw||0);}
function neighborNoise(p){
  let m=0;const r=Math.floor(p.seat/G.cols),c=p.seat%G.cols;
  for(const q of G.all){if(q===p||q.out||q.gone)continue;const rr=Math.floor(q.seat/G.cols),cc=q.seat%G.cols;
    if(Math.abs(rr-r)<=1&&Math.abs(cc-c)<=1)m=Math.max(m,noiseOf(q));}
  return Math.min(1,m);
}

/* ---- accións ---- */
function burst(p,k,amt,dur){p.bursts.push({k,amt,left:dur});}
const isMine=p=>p.human; // son humanos neste dispositivo → soan máis
function actCarr(p){if(!canAct(p)||p.cd>0)return;p.hold={pose:POSE.cough,until:G.t+.4};burst(p,'c',0.32,0.4);p.pic=Math.max(0,p.pic-11);p.cd=0.45;SND.carr(isMine(p)?1:0.5,p);}
function actTos(p){if(!canAct(p)||p.cd>0)return;p.hold={pose:POSE.cough,until:G.t+.75};burst(p,'c',1.25,0.7);wakeNear(p);p.pic=Math.max(0,p.pic-58);p.cd=0.9;SND.cough(isMine(p)?1:0.55,p);bubble(p.el,fxi('cough'),'fx');}
function actBlowF(p){if(!canAct(p)||!p.snot)return;p.hold={pose:POSE.nose,until:G.t+.9};burst(p,'t',1.3,0.8);wakeNear(p,true);for(const s of aroundSeats(p.seat))if(G.fill[s]&&!G.fill[s].k)G.fill[s].shush=G.t+1.3;if(secAt(G.t).type==='mov'&&!G.glare){G.glance=1.3;G.glanceCool=3;}p.snot=null;p.snotHold=false;p.nextSnot=G.t+30+Math.random()*35;SND.trumpet(isMine(p)?1:0.5);bubble(p.el,ic('horn')+' FOOONK!','big');if(effMask('c')<0.6)say(t('tTrumpet',p.name));}
function canAct(p){return G&&G.running&&G.t>=0&&!p.out&&!p.attack;}
/* O móbil: colgar é inmediato pero volven chamar; o modo avión pide PLANE_T segundos coa man enriba (soa á metade) e resolve para sempre. */
const PLANE_T=1.8;
function phHang(p){if(!p.phone||p.out)return;p.phone=null;ringStop(p);if(isMine(p))SND.key();
  if(p.calls.length<4)p.calls.push(G.t+13+Math.random()*10),p.calls.sort((a,b)=>a-b);}
function phPlaneDone(p){if(p.human)medal('plane');p.phoneSet='plane';p.phone=null;ringStop(p);bubble(p.el,ic('plane'));}

/* ---- simulación dunha persoa ---- */
let MASK={w:0,c:0,sens:1};
function effMask(k){return k==='w'?MASK.w:MASK.c;}
function stepPlayer(p,dt,sec,loud){
  if(p.out){p.raw=0;return;}
  if(p.bot)botThink(p,dt,sec,loud);
  let nw=0,nc=0,nt=0;
  p.cd-=dt;
  for(let i=p.bursts.length-1;i>=0;i--){const b=p.bursts[i];b.left-=dt;if(b.left<=0){p.bursts.splice(i,1);continue;}if(b.k==='w')nw+=b.amt;else if(b.k==='t')nt+=b.amt;else nc+=b.amt;}
  // móbil
  if(!p.phone&&p.phoneSet!=='plane'&&p.calls.length&&G.t>=p.calls[0]&&sec.type!=='applause'){
    p.calls.shift();p.phone={mode:'ring',t:0,planeProg:0,planeHold:false};p.holding=false;if(p.human)vib([300,150,300]);
    say(t('tPhone',p.name));
    if(p.bot)p.bot.plan=null;
  }
  if(p.phone){const ph=p.phone,tapa=ph.planeHold;ph.t+=dt;
    nw+=Math.min(1,.35+ph.t*.2)*(tapa?.5:1);ringOn(p,Math.min(1,.45+ph.t*.2),tapa);
    if(tapa){ph.planeProg+=dt/PLANE_T;if(ph.planeProg>=1)phPlaneDone(p);}else ph.planeProg=Math.max(0,ph.planeProg-dt*.6);
  }
  // picor e tose
  const pRate=(sec.type==='pause'?2.4:1.15);
  if(p.chew>0){p.pic+=p.chewPic*dt;}
  p.pic+=pRate*dt;p.pic=Math.max(0,p.pic);
  if(p.pic>=100&&!p.attack){p.attack={left:2.4,next:0};p.holding=false;p.snotHold=false;say(t('tAttack',p.name));}
  if(p.attack){p.attack.left-=dt;p.attack.next-=dt;
    if(p.attack.next<=0){burst(p,'c',1.35,0.35);wakeNear(p);SND.cough(isMine(p)?1:0.55,p);bubble(p.el,fxi('cough')+fxi('sneeze'),'fx');p.attack.next=0.75;}
    if(p.attack.left<=0){p.attack=null;p.pic=25;}}
  // mocos
  if(!p.snot&&G.t>=p.nextSnot&&sec.type!=='applause')p.snot={lvl:0,prog:0,sniff:0};
  if(p.snot){const s=p.snot;s.lvl=Math.min(100,s.lvl+100/14*dt);
    if(s.lvl>=100){s.sniff-=dt;if(s.sniff<=0){p.hold={pose:POSE.nose,until:G.t+.35};burst(p,'c',0.45,0.3);SND.sniff(isMine(p)?1:0.5);s.sniff=1.4;if(Math.random()<.3)say(t('tSniff',p.name));}}
    if(p.snotHold&&!p.attack){s.prog+=dt/2.8;nc+=0.2;if(isMine(p)&&Math.random()<dt*8)SND.blowSoft(1);
      if(s.prog>=1){p.snot=null;p.snotHold=false;p.nextSnot=G.t+30+Math.random()*35;bubble(p.el,ic('hanky')+'✓');}}
  }
  // caramelo
  if(p.cs&&(p.chew>0||!p.holding||p.phone||p.attack))candyOff(p);
  if(p.chew>0){if(isMine(p)&&A.ctx)chewTick(p,dt);p.chew-=dt;}
  else if(p.holding&&!p.phone&&!p.attack){
    const c=CANDY[p.candy];p.prog+=dt/c.time;nw+=c.noise;
    candyOn(p,c);
    if(p.prog>=1){candyDone(p);p.candies++;const bo=rachaUp(p);(p.byM=p.byM||[0,0,0,0])[sec.type==='mov'?sec.idx:sec.type==='pause'?(G.t<G.secs[2].t0?0:1):3]++;if(p.human)albumAdd(p.candy);p.score+=c.pts+bo;p.lastCandy=p.candy;p.chew=1.6;p.chewPic=c.pic/1.6;p.prog=0;
      bubble(p.el,ic(c.e+'_u')+' +'+(c.pts+bo)+(bo?'★':'')+(c.rar===3?fxi('spark_g'):''));
      if(p.candy==='bombon'&&Math.random()<.4)say(t('tBon',p.name));
      p.candy=randCandy(p.crng,G.fin);if(p.candy==='avoa'&&p.human){say(t('tMyth',p.name));vib([40,40,40,40,80]);}}
  }
  // ruído e molestia
  const nb=Math.max(neighborNoise(p)*0.6,snoreOf(p)),IMP=G.fin?41:34,PAZ=G.fin?2:2.5;
  const mW=Math.max(MASK.w,nb),mC=Math.max(MASK.c,nb);
  const eff=nw*(1-0.92*mW)*MASK.sens+nc*(1-0.92*mC)+nt*(sec.type==='applause'?.05:1-0.92*Math.min(mC,.7)); // o trompetazo atravesa mesmo un ff
  {const c=CANDY[p.candy],q=(1-.92*mW)*MASK.sens*c.noise*IMP-PAZ,d=q*c.time*(1-p.prog);p.risk=p.mol+d>=66&&q>4?2:d<8?0:d<24?1:2;}
  p.raw=Math.min(1,nw+nc+nt);p.eff=eff;
  p.mol=Math.max(0,Math.min(100,p.mol+eff*IMP*dt-PAZ*dt));
  p.chisCool-=dt;
  const lim=limOf(p);if(p.racha&&p.mol>=lim)rachaOff(p);
  if(p.mol>=lim&&eff>0.15&&p.chisCool<=0){p.chisCool=3.4;bubble(p.chist?seatEls[p.chist.seat]:neighbourSeat(p),t('title').replace(/[¡!]/g,'')+'!','red');SND.chis();if(p.mol>=50)say(t('tChis',p.name));}
  if(sec.type==='mov'&&loud<0.55&&eff>0.28&&!G.glare&&(G.glanceCool||0)<=0){G.glance=1.3;G.glanceCool=3;}
  if(sec.type==='mov'&&loud<0.4&&eff>0.55&&G.glareCool<=0){G.glareCool=5;G.glare={left:1.8};p.mol=Math.min(100,p.mol+12);SND.glare();say(t('tConductor',p.name));}
  if(p.mol>=70&&!p.flagged){p.flagged=true;G.uq.push(p);}
}

function botThink(p,dt,sec,loud){
  const b=p.bot,ahead=level(G.t+0.8);
  // caramelo
  if(sec.type==='applause')p.holding=true;
  else if(sec.type==='pause')p.holding=false;
  else{const thr=b.thr-(p.score<4?b.greed:0);
    const si=loud>=thr&&ahead>=thr-0.2&&p.mol<55;b.dub=si&&p.chew<=0?(b.dub||0)+dt:0; // dubidan un intre antes de cada caramelo
    if(!p.holding)p.holding=b.dub>.9;else if(p.chew>0)p.holding=false;
    else if(loud<thr-0.12||p.mol>60)p.holding=false;}
  // tose
  b.cdT-=dt;
  if(b.cdT<=0&&!p.attack){
    if(p.pic>60&&(sec.type==='pause'||sec.type==='applause'||loud>0.75)){actTos(p);b.cdT=1.5;}
    else if(p.pic>82){actCarr(p);b.cdT=0.7+Math.random();}
  }
  // mocos
  if(p.snot){if(p.snot.lvl>55&&(sec.type!=='mov'||loud>0.8))actBlowF(p);else if(p.snot.lvl>70)p.snotHold=true;}
  // móbil
  if(p.phone){
    const ph=p.phone;
    if(!b.plan)b.plan={t:.6+Math.random()*1.2,kind:Math.random()<.45?'hang':'plane'};
    b.plan.t-=dt;
    if(b.plan.t<=0){if(b.plan.kind==='hang'){phHang(p);b.plan=null;}else ph.planeHold=true;}
  }
}

/* ======================= ACOMODADORES ======================= */
function hallPt(el){const h=$('hall').getBoundingClientRect(),r=el.getBoundingClientRect();return{x:r.left-h.left+r.width/2,y:r.top-h.top+r.height*0.8};}
/* Andan só polos dous corredores laterais, nunca por riba da xente: chegan á altura da fila e apuntan coa lanterna. */
function aisleX(side){return side<0?14:$('hall').clientWidth-14;}
function homePt(side){return{x:aisleX(side),y:$('hall').clientHeight-8};}
function makeUshers(n){
  $('ushers').innerHTML='';G.ushers=[];G.ushStyle=Math.random()<.5?0:1;
  for(let i=0;i<n;i++){
    const el=document.createElement('div');el.className='usher';el.style.display='none';
    el.innerHTML=`<span class="say">${esc(t('usherSay'))}</span><span class="body"></span>`;
    const beam=document.createElement('div');beam.className='beam';$('ushers').appendChild(beam);
    $('ushers').appendChild(el);
    G.ushers.push({el,beam,side:-1,body:el.querySelector('.body'),state:'home',x:0,y:0,path:[],seg:0,wait:0,cool:i*1.5,target:null,kind:0,anim:0,dx:0,dy:0,act:9});
  }
}
function ushFrame(u,fr){
  const k=(G.seatK||1)*0.72,[W,H]=USH.cell,b=u.body,key=fr+':'+u.kind+':'+k;if(b._k===key)return;b._k=key;
  b.style.width=W*k+'px';b.style.height=H*k+'px';b.style.backgroundSize=`${W*13*k}px ${H*4*k}px`;
  b.style.backgroundPosition=`${-fr*W*k}px ${-u.kind*H*k}px`;
}
function usherUpdate(dt){
  const speed=Math.max(80,$('hall').clientWidth/3.6);
  for(const u of G.ushers){
    const el=u.el;
    if(u.state==='home'){
      el.style.display='none';u.beam.style.display='none';u.cool-=dt;
      while(G.uq.length&&G.uq[0].out)G.uq.shift();
      if(u.cool<=0&&G.uq.length){
        u.target=G.uq.shift();u.side=(u.target.seat%G.cols)<(G.cols-1)/2?-1:1;const s=hallPt(u.target.el),h=homePt(u.side);
        u.x=h.x;u.y=h.y;u.path=[{x:h.x,y:s.y}];u.seg=0;u.state='going';
        const fem=Math.random()<.5;u.kind=G.ushStyle*2+(fem?1:0);
        say(t(fem?'tUsherF':'tUsher',u.target.name));
      }
      continue;
    }
    el.style.display='block';
    let fr=0,flip=false;
    if(u.state==='going'||u.state==='back'){
      const pt=u.path[u.seg],dx=pt.x-u.x,dy=pt.y-u.y,d=Math.hypot(dx,dy),st=speed*dt;
      u.anim+=dt*7;const cyc=Math.floor(u.anim);
      fr=dy<0?12:cyc%4;
      if(d<=st){u.x=pt.x;u.y=pt.y;u.seg++;
        if(u.seg>=u.path.length){if(u.state==='going')judge(u);else{u.state='home';u.cool=2.5;if(u.target)u.target.flagged=false;u.target=null;}}}
      else{u.x+=dx/d*st;u.y+=dy/d*st;}
      if(fr===12&&cyc%2)el.style.marginTop='-1px';else el.style.marginTop='0';
    }else if(u.state==='inspect'){
      fr=u.act;flip=u.side>0;u.wait-=dt;
      if(u.wait<=0){const h=homePt(u.side);u.path=[{x:h.x,y:h.y}];u.seg=0;u.state='back';}
    }
    ushFrame(u,fr);
    el.classList.toggle('flip',flip);
    pointBeam(u);el.classList.toggle('dta',u.side>0);
    el.classList.toggle('shh',u.state==='inspect'&&u.act>=10);
    el.style.left=u.x+'px';el.style.top=u.y+'px';
  }
}
function pointBeam(u){ // o feixe da lanterna vai do corredor ata a butaca
  const b=u.beam;if(u.state!=='inspect'||!u.target){b.style.display='none';return;}
  const k=G.seatK||1,s=hallPt(u.target.el),x0=u.x-u.side*9*k,y0=u.y-34*k,x1=s.x,y1=s.y-26*k,L=Math.hypot(x1-x0,y1-y0)+22*k,h=46*k;
  b.style.display='block';b.style.width=L+'px';b.style.height=h+'px';b.style.left=x0+'px';b.style.top=(y0-h/2)+'px';b.style.transform=`rotate(${Math.atan2(y1-y0,x1-x0)}rad)`;
}
function judge(u){
  const p=u.target;u.el.querySelector('.say').textContent=t(p&&p.mol>=50&&p.avisos>=1&&!p.out?'outNow':'usherSay');u.state='inspect';u.wait=1.6;u.act=9;
  if(!p||p.out)return;
  if(p.mol>=50){
    if(p.avisos>=1){u.wait=(expel(p)||1.6)+.75;u.act=11;}
    else{u.act=10;p.avisos++;p.mol=38;p.hold={pose:POSE.shame,until:G.t+2.2};bubble(p.el,ic('warn')+' '+t('warn'),'big');if(isMine(p)){SND.warn();vib(250);}say(t('tWarn',p.name));}
  }else{u.act=9;bubble(p.el,ic('torch')+' …');say(t('tSpared',p.name));}
}
function expel(p){if(p.human)vib([120,80,400]);
  p.out=true;p.holding=false;p.phone=null;p.attack=null;p.snot=null;ringStop(p);p.flagged=false;
  p.el.classList.add('out');
  SND.out();say(t('tOut',p.name));rachaOff(p);return salida(p);
}
