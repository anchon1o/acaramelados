/* ======================= SALA (BUTACAS) ======================= */
let seatEls=[];
function hallGrid(n){
  const box=$('rows'),W=box.clientWidth||360,H=box.clientHeight||300,[CWa,CHa]=ATLAS.cell;
  let cols=W<520?7:Math.max(7,Math.min(16,Math.round(W/70)));
  const sh=(W/cols)*CHa/CWa;
  let rows=Math.max(3,Math.min(10,Math.floor((H/sh-1)/0.62)+1));
  while(cols*rows<n*1.6+6){if(cols<16)cols++;else rows++;}
  return {cols,rows};
}
function buildHall(n,R){
  const g=hallGrid(n),cols=g.cols,rows=g.rows,total=cols*rows;
  G.cols=cols;G.rows=rows;
  // asentos para concursantes (non na fila de diante tras o director)
  const blocked=i=>{const r=Math.floor(i/cols),c=i%cols;return r===0&&Math.abs(c-(cols-1)/2)<1.6;};
  let seats=[];
  if(n<=4){let guard=0;while(seats.length<n&&guard++<800){const r=Math.floor(R()*rows),c=1+Math.floor(R()*(cols-1)),i=r*cols+c;
      if(!blocked(i)&&seats.every(s=>Math.abs(Math.floor(s/cols)-r)+Math.abs(s%cols-c)>1))seats.push(i);}
    while(seats.length<n){const x=Math.floor(R()*total);if(!seats.includes(x))seats.push(x);}}
  else{const idx=[...Array(total).keys()].filter(i=>!blocked(i));for(let i=idx.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]];}seats=idx.slice(0,n);}
  const box=$('rows');box.innerHTML='';$('labels').innerHTML='';seatEls=new Array(total);G.fill={};
  for(let i=0;i<total;i++){
    const el=document.createElement('div');el.className='seat';box.appendChild(el);seatEls[i]=el;
    if(!seats.includes(i)){const empty=R()<.1;G.fill[i]={row:empty?-1:Math.floor(R()*ATLAS.base.length),base:(R(),POSE.calm),shush:0};}
  }
  layoutHall();
  for(const i in G.fill)setSprite(seatEls[i],G.fill[i].row,G.fill[i].base);
  return seats;
}
function layoutHall(){
  if(!G||!seatEls.length)return;
  const hh=$('hall').clientHeight;$('dirCv').style.height=hh<210?Math.max(64,Math.round(hh*.56))+'px':'';
  const box=$('rows'),W=box.clientWidth,H=box.clientHeight,[CWa,CHa]=ATLAS.cell,ST=0.62;
  let sw=W/G.cols, shFromH=H/(1+ST*(G.rows-1));
  sw=Math.min(sw,shFromH*CWa/CHa); const k=sw/CWa, sh=CHa*k, step=sh*ST;
  const x0=(W-sw*G.cols)/2, y0=Math.max(0,H-(sh+step*(G.rows-1)));
  G.seatK=k;G.lay={y0:y0+box.offsetTop,sh,step};
  for(let i=0;i<seatEls.length;i++){const el=seatEls[i];if(!el)continue;const r=Math.floor(i/G.cols),c=i%G.cols;
    el.style.left=(x0+c*sw)+'px';el.style.top=(y0+(G.rows-1-r)*step)+'px';el.style.width=sw+'px';el.style.height=sh+'px';el.style.zIndex=(10+G.rows-r)*2;
    el.style.backgroundSize=`${CWa*10*k}px ${CHa*ATLAS.base.length*k}px`;el._k=null;}
  for(const i in (G.fill||{}))setSprite(seatEls[i],G.fill[i].row,G.fill[i].base,true);
  for(const p of (G.all||[]))if(p.el)setSprite(p.el,p.out?-1:p.arow,p._pose||0,true);
  for(const p of (G.all||[]))placeLab(p);
  placeChars();
  if(G.orch)layoutOrch();
}
function setSprite(el,row,pose,force){
  const key=row+':'+pose+':'+G.seatK;if(!force&&el._k===key)return;el._k=key;
  if(row<0){el.style.backgroundImage=`url(${SEATIMG})`;el.style.backgroundSize='72% auto';el.style.backgroundPosition='center bottom';return;}
  const k=G.seatK,[CWa,CHa]=ATLAS.cell;
  el.style.backgroundImage='var(--atlas)';el.style.backgroundSize=`${CWa*10*k}px ${CHa*ATLAS.base.length*k}px`;
  el.style.backgroundPosition=`${-pose*CWa*k}px ${-row*CHa*k}px`;
}
addEventListener('resize',()=>{if(G&&G.running)layoutHall();});
function attachSeat(p,meFlag){
  const el=seatEls[p.seat];el.classList.add('c');if(meFlag)el.classList.add('me');el.style.setProperty('--pc',p.color);
  const lb=document.createElement('div');lb.className='lab'+(meFlag?' me':'');lb.style.setProperty('--pc',p.color);lb.innerHTML=`<i class="mb"><b></b></i><span class="tag">${esc(p.name)}</span>`;$('labels').appendChild(lb);p.lab=lb;
  delete G.fill[p.seat];
  p.el=el;p.mb=lb.querySelector('.mb b');placeLab(p);setSprite(el,p.arow,0,true);
}
function neighbourSeat(p){
  const r=Math.floor(p.seat/G.cols),c=p.seat%G.cols,o=[];
  [[0,-1],[0,1],[1,0],[-1,0],[1,-1],[1,1]].forEach(([dr,dc])=>{const rr=r+dr,cc=c+dc;if(rr>=0&&rr<G.rows&&cc>=0&&cc<G.cols)o.push(rr*G.cols+cc);});
  const j=o[Math.floor(Math.random()*o.length)];if(G.fill&&G.fill[j]&&G.fill[j].row>=0)G.fill[j].shush=G.t+1.6;
  return seatEls[j]||p.el;
}
/* Nomes, barras e globos van nunha capa propia por riba de toda a xente: así ninguén os tapa. */
function seatTop(el){const r=$('rows');return{x:r.offsetLeft+parseFloat(el.style.left||0)+parseFloat(el.style.width||0)/2,y:r.offsetTop+parseFloat(el.style.top||0)};}
function edgeX(x,w){const W=$('hall').clientWidth;return Math.max(w/2+3,Math.min(W-w/2-3,x));}
function placeLab(p){if(!p.lab||!p.el)return;const s=seatTop(p.el);p.lab.style.left=edgeX(s.x,p.lab.offsetWidth||40)+'px';p.lab.style.top=Math.max(44,s.y+5)+'px';}
function bubble(el,txt,cls){if(!el)return;const b=document.createElement('span');b.className='bub'+(cls?' '+cls:'');b.innerHTML=txt;$('labels').appendChild(b);
  const s=seatTop(el);b.style.left=edgeX(s.x,b.offsetWidth||30)+'px';b.style.top=Math.max(34+(b.offsetHeight||16),cls==='fx'?s.y+parseFloat(el.style.height||60)*.72:s.y-9)+'px';setTimeout(()=>b.remove(),1500);}
let tickT=0;
function say(msg){const tk=$('ticker');tk.textContent=msg;tk.style.opacity=1;tickT=3.2;}

/* ---- orquestra (de costas, en primeiro plano) ---- */
const ORCH={src:'img/orquestra.png',meta:{"bass": {"y": 0, "w": 83, "h": 84}, "cellos": {"y": 84, "w": 99, "h": 62}, "violas": {"y": 146, "w": 117, "h": 64}, "violins": {"y": 210, "w": 108, "h": 66}, "flutes": {"y": 276, "w": 112, "h": 66}, "clarinets": {"y": 342, "w": 108, "h": 69}, "horns": {"y": 411, "w": 120, "h": 71}, "trumpets": {"y": 482, "w": 113, "h": 74}}};
document.documentElement.style.setProperty('--orch',`url(${new URL(ORCH.src,location.href).href})`);
function buildOrch(){
  const box=$('stagefg');box.querySelectorAll('svg,.orchg').forEach(e=>e.remove());
  G.orchPlan=true;G.orch=[];requestAnimationFrame(layoutOrch);
}
/* Disposición real vista desde detrás da orquestra (espello da vista do público):
   esquerda contrabaixos/violonchelos, centro violas, dereita violíns; madeiras no centro; metais diante. */
const ORCH_PICK={
  back:f=>f<0.14?'bass':f<0.36?'cellos':f<0.56?'violas':'violins',
  mid:f=>f<0.16?'cellos':f<0.5?'clarinets':f<0.84?'flutes':'violins',
  front:f=>f<0.5?'trumpets':'horns'
};
function layoutOrch(){
  if(!G||!G.orchPlan)return;
  const box=$('stagefg'),W=box.clientWidth,dw=($('dirCv').offsetWidth||90),k0=(G.seatK||1);
  G.orchW=W;G.orchDW=dw;
  const AW=Math.max(...Object.values(ORCH.meta).map(m=>m.w))*2,AH=Object.values(ORCH.meta).reduce((a,m)=>a+m.h,0);
  const ROWS=[['back',0.78,0.62,0.74],['mid',0.92,0.32,0.87],['front',1.08,0,1]];
  const stageH=Math.round(70*k0*0.92+70*k0*0.62*0.78+6);
  if(Math.abs(box.clientHeight-stageH)>2){box.style.height=stageH+'px';if(!G._relay){G._relay=true;requestAnimationFrame(()=>{G._relay=false;layoutHall();});}}
  box.querySelectorAll('.orchg').forEach(e=>e.remove());G.orch=[];
  // o director no podio, detrás de todos e algo máis alto
  const dc=$('dirCv');dc.style.bottom=Math.round(0.62*70*k0+4*k0)+'px';dc.style.zIndex='0';
  const pod=$('podium');pod.style.bottom=Math.round(0.62*70*k0-2*k0)+'px';pod.style.width=Math.round(dw*0.9)+'px';pod.style.height=Math.round(8*k0)+'px';
  let z=1;
  for(const [row,sc,lift,br] of ROWS){
    const k=k0*sc*1.08,avg=105*k,step=avg*0.66,n=Math.max(2,Math.ceil(W/step)),x0=(W-(n-1)*step)/2-avg/2;
    for(let i=0;i<n;i++){
      const name=ORCH_PICK[row]((i+0.5)/n),m=ORCH.meta[name],gw=m.w*k,gh=m.h*k,odd=i%2;
      const gx=x0+i*step+(avg-gw)/2;
      const el=document.createElement('div');el.className='orchg';el.style.zIndex=z*2+(odd?0:1);
      el.style.left=gx+'px';el.style.width=gw+'px';el.style.height=gh+'px';el.style.bottom=(lift*70*k0-3*k+(odd?5*k:0))+'px';
      el.style.backgroundSize=`${AW*k}px ${AH*k}px`;const b2=br*(odd?0.9:1);if(b2<1)el.style.filter=`brightness(${b2})`;
      box.appendChild(el);G.orch.push({name,el,k,fr:-1});
    }
    z++;
  }
}
addEventListener('resize',()=>{if(G&&G.orch)layoutOrch();});

/* ======================= PANEIS ======================= */
function tapBind(el,fn){el.addEventListener('pointerdown',e=>{e.preventDefault();fn();});el.addEventListener('contextmenu',e=>e.preventDefault());}
function holdBind(el,on,off){
  el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(_){}on();el.classList.add('down');});
  const u=()=>{off();el.classList.remove('down');};
  ['pointerup','pointercancel','lostpointercapture'].forEach(v=>el.addEventListener(v,u));
  el.addEventListener('contextmenu',e=>e.preventDefault());
}
function buildPanel(p){
  const el=document.createElement('div');el.className='panel';el.style.setProperty('--pc',p.color);
  el.innerHTML=`<div class="ph"><span class="pn">${headHTML(p.arow,20)} ${esc(p.name)}</span><span class="prc"></span><span class="pav"></span><span class="ps"></span></div>
  <div class="pbars"><span>${t('picor')}</span><i class="bar pic"><b></b></i><span>${t('mocos')}</span><i class="bar moc"><b></b></i><span>${t('mol')}</span><i class="bar mol"><b></b></i></div>
  <div class="pmain"><button class="cbtn"><i class="crib"></i><span class="ce"></span><span class="cn"></span><span class="cm"></span><span class="ch"></span></button>
   <div class="agrid">
    <button class="ab carr">${ic('puffs')}<small>${t('carr')}</small></button>
    <button class="ab tos">${ic('cloud')}<small>${t('tosF')}</small></button>
    <button class="ab bs">${ic('hanky')}<small>${t('panoS')}</small><i class="pr"></i></button>
    <button class="ab bf">${ic('horn')}<small>${t('panoF')}</small></button>
   </div>
   <div class="phone hidden"><div class="phst">${ic('phone')} ${t('ring')}</div>
    <button class="pb red hang">${ic('handset')}<b>${t('hang')}</b><small>${t('again2')}</small></button>
    <button class="pb plane"><i class="pr"></i>${ic('plane')}<b>${t('plane')}</b><small>${t('never')}</small></button>
   </div>
  </div>`;
  const q=s=>el.querySelector(s);
  p.ui={el,ps:q('.ps'),pav:q('.pav'),prc:q('.prc'),pic:q('.pic b'),picBar:q('.bar.pic'),moc:q('.moc b'),mol:q('.mol b'),molBar:q('.bar.mol'),
    cb:q('.cbtn'),ce:q('.ce'),cn:q('.cn'),ch:q('.ch'),cm:q('.cm'),crib:q('.crib'),carr:q('.carr'),tos:q('.tos'),bs:q('.bs'),bsPr:q('.bs .pr'),bf:q('.bf'),
    phone:q('.phone'),plane:q('.plane'),planePr:q('.plane .pr'),last:{}};
  holdBind(p.ui.cb,()=>{if(!p.out)p.holding=true;},()=>{p.holding=false;});
  tapBind(p.ui.carr,()=>actCarr(p));tapBind(p.ui.tos,()=>actTos(p));
  holdBind(p.ui.bs,()=>{if(p.snot&&!p.out)p.snotHold=true;},()=>{p.snotHold=false;});
  tapBind(p.ui.bf,()=>actBlowF(p));
  tapBind(q('.hang'),()=>phHang(p));
  holdBind(q('.plane'),()=>{if(p.phone&&!p.out)p.phone.planeHold=true;},()=>{if(p.phone)p.phone.planeHold=false;});
  return el;
}
function setTxt(u,k,el,v){if(u.last[k]!==v){u.last[k]=v;el.textContent=v;}}
function renderPanel(p){
  const u=p.ui;if(!u)return;
  {const sc=(p.out?Math.floor(p.score/2):p.score);if(u.last.ps!==sc){u.last.ps=sc;u.ps.innerHTML=ic('cafe')+' '+sc;}}
  if(u.last.pav!==p.avisos){u.last.pav=p.avisos;u.pav.innerHTML=p.avisos?ic('warn'):'';}
  {const n=p.out?0:p.racha||0,q=n?(n-1)%3+1:0,s=n?'●'.repeat(q)+'○'.repeat(3-q):'';if(u.last.prc!==s+n){u.last.prc=s+n;u.prc.textContent=s;u.prc.title=t('streak')+' '+n;u.prc.className='prc'+(q===3?' b2':'');}}
  u.pic.style.width=Math.min(100,p.pic)+'%';u.picBar.classList.toggle('hot',p.pic>=80);
  u.moc.style.width=(p.snot?p.snot.lvl:0)+'%';
  u.mol.style.width=p.mol+'%';u.molBar.classList.toggle('hot',p.mol>=50);
  u.el.classList.toggle('out',p.out);
  const c=CANDY[p.candy];
  u.cb.style.setProperty('--p',p.chew>0?1:p.prog);u.cb.classList.toggle('chew',p.chew>0);
  const key=p.out?'out':p.chew>0?'chew':'c'+p.candy;
  if(u.last.cand!==key){u.last.cand=key;
    u.cb.classList.remove('rar0','rar1','rar2','rar3');u.cm.innerHTML='';u.crib.textContent='';
    if(p.out){u.ce.innerHTML=seatIc();u.cn.textContent=t('out');u.ch.textContent='';}
    else if(p.chew>0){u.ce.innerHTML=ic((p.lastCandy||'cafe')+'_u','chewing');const ci=u.ce.firstChild;if(ci)ci.style.width=(u.cb.clientWidth>=150?96:48)+'px';u.cn.textContent=t('chew');u.ch.textContent='';}
    else{u.ce.innerHTML=ic(c.e);const ci=u.ce.firstChild;if(ci){const cw=u.cb.clientWidth;ci.style.width=(cw>=150?96:48)+'px';}u.cn.textContent=T[lang].candy[p.candy];const nd=c.noise<0.35?1:c.noise<0.75?2:3;u.cm.innerHTML=`<b>${c.pts} ${t('pts')}</b> · ${t('noise')} <span class="nz">${'●'.repeat(nd)}${'○'.repeat(3-nd)}</span>`;u.cb.classList.add('rar'+c.rar);u.crib.textContent=T[lang].rar[c.rar];}}
  const busy=p.out||!!p.attack;
  u.carr.disabled=busy;u.tos.disabled=busy;u.bs.disabled=busy||!p.snot;u.bf.disabled=busy||!p.snot;
  u.tos.classList.toggle('hot',p.pic>=70&&!busy);u.carr.classList.toggle('hot',p.pic>=50&&!busy);
  u.bs.classList.toggle('hot2',!!p.snot&&p.snot.lvl>=70);u.bf.classList.toggle('hot2',!!p.snot&&p.snot.lvl>=70);
  u.bsPr.style.width=(p.snot?p.snot.prog*100:0)+'%';
  const ph=p.phone;
  u.phone.classList.toggle('hidden',!ph||p.out);
  if(ph)u.planePr.style.width=(ph.planeProg*100)+'%';
  // semáforo do caramelo: canto molestaría rematalo agora mesmo
  const rk=(p.out||p.chew>0||ph||G.t<0)?-1:(p.risk??-1);
  if(u.last.rk!==rk){u.last.rk=rk;u.cb.classList.toggle('go1',rk===0);u.cb.classList.toggle('go2x',rk===1);u.cb.classList.toggle('go3',rk===2);}
  if(!p.out&&p.chew<=0)setTxt(u,'chT',u.ch,rk<0?t('hold'):t('go'+(rk+1)));else u.last.chT=null;
}
