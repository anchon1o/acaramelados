/* ======================= VECIÑANZA CON CARÁCTER, REMATE E EXPULSIÓN ======================= */
Object.assign(T.gl,{streak:"racha",tFinale:"Finale! Mellores caramelos, menos paciencia",tWake:"{n} espertou a quen roncaba!",tStreak:"{n} leva {k} caramelos sen molestar!",outNow:"Fóra!",going:["Xa vou, xa vou…","Era só un caramelo!","Nunca tal vin!","Volverei!"]});
Object.assign(T.es,{streak:"racha",tFinale:"¡Finale! Mejores caramelos, menos paciencia",tWake:"¡{n} ha despertado a quien roncaba!",tStreak:"¡{n} lleva {k} caramelos sin molestar!",outNow:"¡Fuera!",going:["Ya voy, ya voy…","¡Era solo un caramelo!","¡Habrase visto!","¡Volveré!"]});
Object.assign(T.ca,{streak:"ratxa",tFinale:"Finale! Millors caramels, menys paciència",tWake:"{n} ha despertat qui roncava!",tStreak:"{n} porta {k} caramels sense molestar!",outNow:"Fora!",going:["Ja vaig, ja vaig…","Només era un caramel!","On s'és vist!","Tornaré!"]});
Object.assign(T.eu,{streak:"segida",tFinale:"Finale! Gozoki hobeak, pazientzia gutxiago",tWake:"{n}: zurrungaka zegoena esnatu duzu!",tStreak:"{n}: {k} gozoki molestatu gabe!",outNow:"Kanpora!",going:["Banoa, banoa…","Gozoki bat baino ez zen!","Hau da hau!","Itzuliko naiz!"]});
const COX={gl:{ron:"Ao teu carón ronca alguén: mentres soa o ronco, o papel nótase menos.",chist:"Tes ao lado unha persoa sen paciencia: chistará moito antes.",racha:"Racha! Cada tres caramelos seguidos sen que che chisten, +2 puntos."},
 es:{ron:"A tu lado ronca alguien: mientras suena el ronquido, el papel se nota menos.",chist:"Tienes al lado a alguien sin paciencia: chistará mucho antes.",racha:"¡Racha! Cada tres caramelos seguidos sin que te chisten, +2 puntos."},
 ca:{ron:"Al teu costat ronca algú: mentre sona el ronc, el paper es nota menys.",chist:"Tens al costat algú sense paciència: xiuxiuejarà molt abans.",racha:"Ratxa! Cada tres caramels seguits sense que et facin callar, +2 punts."},
 eu:{ron:"Ondoan norbait zurrungaka dago: zurrungak irauten duen bitartean, papera gutxiago entzuten da.",chist:"Ondoan pazientziarik gabeko norbait duzu: askoz lehenago isilaraziko zaitu.",racha:"Segida! Isilarazi gabe jandako hiru gozoki segidan, +2 puntu."}};
for(const l in COX)Object.assign(T[l].co,COX[l]);
{const H={gl:["<b>Racha</b>: cada tres caramelos seguidos sen que che chisten, +2 puntos.","Mira quen tes ao lado: se <b>ronca</b>, aproveita cada ronco para desenvolver (e non o espertes tusindo ou tocando a trompeta); se é <b>impaciente</b>, chistará moito antes.","No <b>finale</b> saen mellores caramelos, pero o público aguanta menos."],
 es:["<b>Racha</b>: cada tres caramelos seguidos sin que te chisten, +2 puntos.","Mira a quién tienes al lado: si <b>ronca</b>, aprovecha cada ronquido para desenvolver (y no lo despiertes tosiendo o tocando la trompeta); si es <b>impaciente</b>, chistará mucho antes.","En el <b>finale</b> salen mejores caramelos, pero el público aguanta menos."],
 ca:["<b>Ratxa</b>: cada tres caramels seguits sense que et facin callar, +2 punts.","Mira qui tens al costat: si <b>ronca</b>, aprofita cada ronc per desembolicar (i no el despertis tossint o tocant la trompeta); si és <b>impacient</b>, et farà callar molt abans.","Al <b>finale</b> surten millors caramels, però el públic aguanta menys."],
 eu:["<b>Segida</b>: isilarazi gabe jandako hiru gozoki bakoitzeko, +2 puntu.","Begiratu nor duzun ondoan: <b>zurrungaka</b> badago, aprobetxatu zurrunga bakoitza (eta ez esnatu eztulez edo tronpetaz); <b>pazientziarik gabekoa</b> bada, askoz lehenago isilaraziko zaitu.","<b>Finalean</b> gozoki hobeak ateratzen dira, baina publikoak gutxiago aguantatzen du."]};
 const TR={gl:[/\(un trompetazo rápido\)/,"(un trompetazo rápido, pero óese mesmo nun <b>ff</b> e esperta a quen dorme)"],es:[/\(un trompetazo rápido\)/,"(un trompetazo rápido, pero se oye hasta en un <b>ff</b> y despierta a quien duerme)"],ca:[/\(un cop de trompeta ràpid\)/,"(un cop de trompeta ràpid, però se sent fins i tot en un <b>ff</b> i desperta qui dorm)"],eu:[/\(tronpeta-hots azkarra\)/,"(tronpeta-hots azkarra, baina <b>ff</b> batean ere entzuten da eta lo dagoena esnatzen du)"]};
 for(const l in H){T[l].how[3]=T[l].how[3].replace(...TR[l]);T[l].how.push(...H[l]);}}
document.documentElement.style.setProperty('--fora',`url(${new URL('img/fora.png',location.href).href})`);

/* ---- quen che toca ao lado ----
   O sorteo (hai roncón? hai impaciente?) sae da semente, non da pantalla: no reto do día é igual para todo o mundo. */
const RON=2.4,RCICLO=5.4,RMASK=.6;
function aroundSeats(s){const r=Math.floor(s/G.cols),c=s%G.cols,o=[];
  [[0,-1],[0,1],[1,0],[1,-1],[1,1],[-1,0],[-1,-1],[-1,1]].forEach(([a,b])=>{const x=r+a,y=c+b;if(x>=0&&x<G.rows&&y>=0&&y<G.cols)o.push(x*G.cols+y);});return o;}
function buildChars(){
  G.chars=[];document.querySelectorAll('#labels .char').forEach(e=>e.remove());
  const put=(p,k,R)=>{ // prefire a xente dos lados; se todo está baleiro, senta alguén
    const free=aroundSeats(p.seat).filter(s=>G.fill[s]&&!G.fill[s].k);if(!free.length)return;
    const s=(free.find(x=>G.fill[x].row>=0&&Math.floor(x/G.cols)===Math.floor(p.seat/G.cols))??free.find(x=>G.fill[x].row>=0)??free[0]),f=G.fill[s];
    if(f.row<0)f.row=Math.floor(R()*29);f.k=k;const c={seat:s,k,ph:R()*RCICLO,awake:0,on:false,snd:1+Math.floor(R()*3)};G.chars.push(c);p[k==='r'?'ron':'chist']=c;
    const b=document.createElement('div');b.className='char '+k;b.innerHTML=k==='r'?'z<b>Z</b>':ic('shh');$('labels').appendChild(b);c.b=b;};
  for(const p of G.players){if(!p.human)continue;const R=mulberry32((G.seed^((p.id+1)*0x9e3779b1))>>>0),a=R(),b=R();if(a<.5)put(p,'r',R);if(b<.4)put(p,'s',R);}
  // nun mesmo dispositivo, tamén conta para quen estea sentado preto
  if(G.mode==='local'&&!G.daily)for(const p of G.players){const v=aroundSeats(p.seat);p.ron=p.ron||G.chars.find(c=>c.k==='r'&&v.includes(c.seat));p.chist=p.chist||G.chars.find(c=>c.k==='s'&&v.includes(c.seat));}
  charsStep();placeChars();
}
function placeChars(){for(const c of (G&&G.chars)||[]){const el=seatEls[c.seat];if(!el)continue;const s=seatTop(el),w=parseFloat(el.style.width||40),h=parseFloat(el.style.height||60);c.b.style.left=(s.x+w*.3)+'px';c.b.style.top=(s.y+h*.2)+'px';}}
function charsStep(){
  const sec=secAt(Math.max(0,G.t)),clap=sec.type==='applause';
  for(const c of G.chars||[]){const f=G.fill[c.seat];if(!f)continue;
    if(c.k==='s'){f.base=POSE.shush;continue;}
    const dorme=G.t>=c.awake&&!clap,on=dorme&&G.t>0&&((G.t+c.ph)%RCICLO)<RON;f.base=dorme?POSE.sleep:POSE.calm;
    if(on&&!c.on){fx('ronco'+c.snd,.42,{pan:panOf({seat:c.seat}),rate:rnd(.95,1.05)});c.b.classList.remove('zz');void c.b.offsetWidth;c.b.classList.add('zz');}
    c.on=on;c.b.classList.toggle('off',!dorme);
  }
}
const snoreOf=p=>p.ron&&p.ron.on?RMASK:0;
const limOf=p=>p.chist?20:35;
function wakeNear(p,forte){const c=p.ron;if(!c||G.t<c.awake||(!forte&&MASK.c>=.75))return;c.awake=G.t+14;c.on=false;const el=seatEls[c.seat];bubble(el,'!?','red');say(t('tWake',p.name));}

/* ---- rachas ---- */
const bonusOf=n=>n&&n%3===0?2:0; // cada tres seguidos, +2
function rachaUp(p){p.racha=(p.racha||0)+1;const b=bonusOf(p.racha);if(p.human&&b){say(t('tStreak',p.name).replace('{k}',p.racha));if(A.ctx)[659,784,988].forEach((f,i)=>tone(f,f*1.01,.22,'triangle',.05,i*.07));}return b;}
function rachaOff(p){if(p.racha>=3&&p.human&&A.ctx)tone(420,210,.3,'triangle',.06);p.racha=0;}

/* ---- á rúa: érguese, pide paso pola fila e baixa polo corredor diante do acomodador ---- */
function salida(p){
  if(!p.el||!G.exits)return;const box=$('rows'),k=G.seatK||1,[W,H]=ATLAS.cell,e=document.createElement('div'),x=parseFloat(p.el.style.left)+parseFloat(p.el.style.width)/2,y=parseFloat(p.el.style.top)+parseFloat(p.el.style.height);
  const side=(p.seat%G.cols)<(G.cols-1)/2?-1:1,ax=side<0?-14:box.clientWidth+14,r=Math.floor(p.seat/G.cols);
  e.className='fora';e.style.cssText=`width:${W*k}px;height:${H*k}px;background-size:${W*ATLAS.base.length*k}px ${H*k}px;background-position:${-p.arow*W*k}px 0;z-index:${(10+G.rows-r)*2+1}`;
  const g=document.createElement('span');g.textContent=one(...(T[lang].going||T.gl.going));g.className='bub';g.style.animation='none';e.appendChild(g);box.appendChild(e);
  const o={e,g,x,y,ax,row:r,side,yb:box.clientHeight+H*k*.25,ph:0,step:0,wait:.7,seen:{}};G.exits.push(o);
  if(p.lab)p.lab.style.display='none';for(const s of aroundSeats(p.seat))if(G.fill[s])G.fill[s].shush=G.t+1.6;
  return .7+Math.abs(ax-x)/salV();
}
const salV=()=>Math.max(60,$('rows').clientWidth/3.4);
function salidas(dt){
  for(let i=(G.exits||[]).length-1;i>=0;i--){const o=G.exits[i],v=salV();o.ph+=dt*9;
    if(o.wait>0)o.wait-=dt;
    else if(o.step===0){const d=o.ax-o.x,s=v*dt;if(Math.abs(d)<=s){o.x=o.ax;o.step=1;o.e.style.zIndex=70;}else o.x+=Math.sign(d)*s;
      const w=$('rows').clientWidth,seat=parseFloat(seatEls[0].style.width),c=Math.floor((o.x-(w-seat*G.cols)/2)/seat),q=o.row*G.cols+c;if(c>=0&&c<G.cols&&!o.seen[q]){o.seen[q]=1;if(G.fill[q])G.fill[q].shush=G.t+1.2;}}
    else{o.y+=v*1.05*dt;if(o.y>=o.yb){o.e.remove();G.exits.splice(i,1);if(A.ctx){noiseBurst(.16,'lowpass',260,.8,.5);noiseBurst(.05,'bandpass',1400,2,.18,.02);}continue;}}
    const mv=o.wait<=0?1:.25,k=G.seatK||1;o.e.style.left=o.x+'px';o.e.style.top=(o.y-Math.abs(Math.sin(o.ph))*3*k*mv)+'px';o.e.style.transform=`translate(-50%,-100%) rotate(${Math.sin(o.ph)*4*mv}deg)`;
    const gw=o.g.offsetWidth/2,lim=$('hall').clientWidth-4,cx=o.x+$('rows').offsetLeft;o.g.style.marginLeft=Math.max(gw+4-cx,Math.min(lim-gw-cx,0))+'px';
  }
}
