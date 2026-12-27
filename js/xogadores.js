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
    phone:null,phoneSet:'normal',calls,pinCode:String(1000+Math.floor(R()*9000)),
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
function actTos(p){if(!canAct(p)||p.cd>0)return;p.hold={pose:POSE.cough,until:G.t+.75};burst(p,'c',1.25,0.7);p.pic=Math.max(0,p.pic-58);p.cd=0.9;SND.cough(isMine(p)?1:0.55,p);bubble(p.el,fxi('cough'),'fx');}
function actBlowF(p){if(!canAct(p)||!p.snot)return;p.hold={pose:POSE.nose,until:G.t+.9};burst(p,'c',1.3,0.8);p.snot=null;p.snotHold=false;p.nextSnot=G.t+30+Math.random()*35;SND.trumpet(isMine(p)?1:0.5);bubble(p.el,ic('horn')+' FOOONK!','big');if(effMask('c')<0.6)say(t('tTrumpet',p.name));}
function canAct(p){return G&&G.running&&G.t>=0&&!p.out&&!p.attack;}
function phHang(p){const ph=p.phone;if(!ph||ph.unlocked||p.out)return;p.phone=null;ringStop(p);SND.key();
  if(p.calls.length<6)p.calls.push(G.t+15+Math.random()*18),p.calls.sort((a,b)=>a-b);}
function phPaper(p){const ph=p.phone;if(!ph||p.out)return;ph.paperT=2.6;burst(p,'w',0.3,0.9);SND.rummage(isMine(p)?1:0.4);}
function phKey(p,d){const ph=p.phone;if(!ph||ph.unlocked||p.out)return;
  if(d==='x'){ph.pin=ph.pin.slice(0,-1);return;}
  ph.pin+=d;burst(p,'w',0.22,0.1);if(isMine(p))SND.key();
  if(ph.pin.length>=4){if(ph.pin===p.pinCode){ph.unlocked=true;if(isMine(p))SND.ok();}else{ph.pin='';ph.bad=0.6;if(isMine(p))SND.bad();}}}
function phSilent(p){const ph=p.phone;if(!ph||!ph.unlocked)return;p.phoneSet='silent';p.phone=null;ringStop(p);bubble(p.el,ic('bell'));}
function phPlaneDone(p){if(p.human)medal('plane');p.phoneSet='plane';p.phone=null;ringStop(p);bubble(p.el,ic('plane'));}

/* ---- simulación dunha persoa ---- */
let MASK={w:0,c:0,sens:1};
function effMask(k){return k==='w'?MASK.w:MASK.c;}
function stepPlayer(p,dt,sec,loud){
  if(p.out){p.raw=0;return;}
  if(p.bot)botThink(p,dt,sec,loud);
  let nw=0,nc=0;
  p.cd-=dt;
  for(let i=p.bursts.length-1;i>=0;i--){const b=p.bursts[i];b.left-=dt;if(b.left<=0){p.bursts.splice(i,1);continue;}if(b.k==='w')nw+=b.amt;else nc+=b.amt;}
  // móbil
  if(!p.phone&&p.phoneSet!=='plane'&&p.calls.length&&G.t>=p.calls[0]&&sec.type!=='applause'){
    p.calls.shift();p.phone={mode:p.phoneSet==='silent'?'vib':'ring',t:0,pin:'',unlocked:false,paperT:0,planeProg:0,planeHold:false,bad:0};if(p.human)vib([300,150,300]);
    if(p.phone.mode==='ring')say(t('tPhone',p.name));
    if(p.bot)p.bot.plan=null;
  }
  if(p.phone){const ph=p.phone;ph.t+=dt;ph.paperT-=dt;ph.bad-=dt;
    if(ph.mode==='ring'){nw+=Math.min(1,0.45+ph.t*0.15);const on=(ph.t%1.2)<0.7&&((ph.t*14|0)%2===0);ringOsc(p,on,((ph.t*7|0)%2)?1320:1580,(isMine(p)?0.035:0.016)*Math.min(1,0.4+ph.t*0.25));}
    else{nw+=0.2;const on=(ph.t%1)<0.5;ringOsc(p,on,95,(isMine(p)?0.05:0.02));}
    if(ph.unlocked&&ph.planeHold){ph.planeProg+=dt/2;if(ph.planeProg>=1)phPlaneDone(p);}
  }
  // picor e tose
  const pRate=(sec.type==='pause'?2.4:1.15);
  if(p.chew>0){p.pic+=p.chewPic*dt;}
  p.pic+=pRate*dt;p.pic=Math.max(0,p.pic);
  if(p.pic>=100&&!p.attack){p.attack={left:2.4,next:0};p.holding=false;p.snotHold=false;say(t('tAttack',p.name));}
  if(p.attack){p.attack.left-=dt;p.attack.next-=dt;
    if(p.attack.next<=0){burst(p,'c',1.35,0.35);SND.cough(isMine(p)?1:0.55,p);bubble(p.el,fxi('cough')+fxi('sneeze'),'fx');p.attack.next=0.75;}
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
    if(p.prog>=1){candyDone(p);p.candies++;(p.byM=p.byM||[0,0,0,0])[sec.type==='mov'?sec.idx:sec.type==='pause'?(G.t<G.secs[2].t0?0:1):3]++;if(p.human)albumAdd(p.candy);p.score+=c.pts;p.lastCandy=p.candy;p.chew=1.6;p.chewPic=c.pic/1.6;p.prog=0;
      bubble(p.el,ic(c.e+'_u')+' +'+c.pts+(c.rar===3?fxi('spark_g'):''));
      if(p.candy==='bombon'&&Math.random()<.4)say(t('tBon',p.name));
      p.candy=randCandy(p.crng);if(p.candy==='avoa'&&p.human){say(t('tMyth',p.name));vib([40,40,40,40,80]);}}
  }
  // ruído e molestia
  const nb=neighborNoise(p)*0.6;
  const mW=Math.max(MASK.w,nb),mC=Math.max(MASK.c,nb);
  const eff=nw*(1-0.92*mW)*MASK.sens+nc*(1-0.92*mC);
  p.raw=Math.min(1,nw+nc);p.eff=eff;
  p.mol=Math.max(0,Math.min(100,p.mol+eff*34*dt-2.5*dt));
  p.chisCool-=dt;
  if(p.mol>=35&&eff>0.15&&p.chisCool<=0){p.chisCool=3.4;bubble(neighbourSeat(p),t('title').replace(/[¡!]/g,'')+'!','red');SND.chis();if(p.mol>=50)say(t('tChis',p.name));}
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
    if(!p.holding)p.holding=loud>=thr&&ahead>=thr-0.2&&p.mol<55;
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
    if(!b.plan){b.plan={t:0.8+Math.random()*2,kind:Math.random()<0.4?'hang':(Math.random()<0.6?'silent':'plane'),step:0};}
    b.plan.t-=dt;
    if(b.plan.t<=0){
      if(b.plan.kind==='hang'){phHang(p);b.plan=null;}
      else if(!ph.unlocked){b.plan.step++;b.plan.t=0.4+Math.random()*0.7;if(b.plan.step===1)phPaper(p);else if(b.plan.step>=2){burst(p,'w',0.2,0.1);if(b.plan.step>=5)ph.unlocked=true;}}
      else if(b.plan.kind==='silent'){phSilent(p);b.plan=null;}
      else{ph.planeHold=true;}
    }
  }
}

/* ======================= ACOMODADORES ======================= */
function hallPt(el){const h=$('hall').getBoundingClientRect(),r=el.getBoundingClientRect();return{x:r.left-h.left+r.width/2,y:r.top-h.top+r.height*0.8};}
function homePt(){return{x:14,y:$('hall').clientHeight-8};}
function makeUshers(n){
  $('ushers').innerHTML='';G.ushers=[];G.ushStyle=Math.random()<.5?0:1;
  for(let i=0;i<n;i++){
    const el=document.createElement('div');el.className='usher';el.style.display='none';
    el.innerHTML=`<span class="say">${esc(t('usherSay'))}</span><span class="body"></span><span class="beam"></span>`;
    $('ushers').appendChild(el);
    G.ushers.push({el,body:el.querySelector('.body'),state:'home',x:0,y:0,path:[],seg:0,wait:0,cool:i*1.5,target:null,kind:0,anim:0,dx:0,dy:0,act:9});
  }
}
function ushFrame(u,fr){
  const k=(G.seatK||1)*0.72,[W,H]=USH.cell,b=u.body,key=fr+':'+u.kind+':'+k;if(b._k===key)return;b._k=key;
  b.style.width=W*k+'px';b.style.height=H*k+'px';b.style.backgroundSize=`${W*13*k}px ${H*4*k}px`;
  b.style.backgroundPosition=`${-fr*W*k}px ${-u.kind*H*k}px`;
}
function usherUpdate(dt){
  const speed=Math.max(80,$('hall').clientWidth/3.6),AX=20;
  for(const u of G.ushers){
    const el=u.el;
    if(u.state==='home'){
      el.style.display='none';u.cool-=dt;
      while(G.uq.length&&G.uq[0].out)G.uq.shift();
      if(u.cool<=0&&G.uq.length){
        u.target=G.uq.shift();const s=hallPt(u.target.el),h=homePt();
        const sw=(G.seatK||1)*ATLAS.cell[0];
        u.x=AX;u.y=h.y;u.path=[{x:AX,y:s.y},{x:Math.max(AX+10,s.x-sw*0.8),y:s.y}];u.seg=0;u.state='going';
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
      if(Math.abs(dy)>Math.abs(dx)){fr=dy<0?12:cyc%4;}else{fr=4+cyc%5;flip=dx<0;}
      if(d<=st){u.x=pt.x;u.y=pt.y;u.seg++;
        if(u.seg>=u.path.length){if(u.state==='going')judge(u);else{u.state='home';u.cool=2.5;if(u.target)u.target.flagged=false;u.target=null;}}}
      else{u.x+=dx/d*st;u.y+=dy/d*st;}
      if(fr===12&&cyc%2)el.style.marginTop='-1px';else el.style.marginTop='0';
    }else if(u.state==='inspect'){
      fr=u.act;u.wait-=dt;
      if(u.wait<=0){const h=homePt();u.path=[{x:AX,y:u.y},{x:AX,y:h.y}];u.seg=0;u.state='back';}
    }
    ushFrame(u,fr);
    el.classList.toggle('flip',flip);
    el.classList.toggle('beamon',u.state==='inspect'&&u.act===9);
    el.classList.toggle('shh',u.state==='inspect'&&u.act===10);
    el.style.left=u.x+'px';el.style.top=u.y+'px';
    if(G.lay){const L=G.lay,rf=(G.rows-1)-(u.y-L.y0-L.sh*0.8)/L.step;const r=Math.max(0,Math.min(G.rows,Math.ceil(rf-0.05)));el.style.zIndex=String((10+G.rows-r)*2+1);}
  }
}
function judge(u){
  const p=u.target;u.state='inspect';u.wait=1.6;u.act=9;
  if(!p||p.out)return;
  if(p.mol>=50){
    if(p.avisos>=1){expel(p);u.act=11;u.wait=1.9;}
    else{u.act=10;p.avisos++;p.mol=38;p.hold={pose:POSE.shame,until:G.t+2.2};bubble(p.el,ic('warn')+' '+t('warn'),'big');if(isMine(p)){SND.warn();vib(250);}say(t('tWarn',p.name));}
  }else{u.act=9;bubble(p.el,ic('torch')+' …');say(t('tSpared',p.name));}
}
function expel(p){if(p.human)vib([120,80,400]);
  p.out=true;p.holding=false;p.phone=null;p.attack=null;p.snot=null;ringStop(p);p.flagged=false;
  p.el.classList.add('out');
  bubble(p.el,t('out')+'!','red');SND.out();say(t('tOut',p.name));
}
