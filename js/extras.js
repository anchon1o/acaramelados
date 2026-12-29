/* ======================= EXTRAS: CAIXA DE CARAMELOS, MEDALLAS E CONSELLOS ======================= */
Object.assign(T.gl,{box:"A miña caixa",boxN:"{n} de 12 caramelos",medals:"Medallas",unk:"Por descubrir",newMedal:"Medalla: {n}",
 md:{avoa:["Tesouro da avoa","Come o caramelo da avoa"],todos:["Caixa completa","Proba os 12 caramelos"],santa:["Unha santa","12 puntos ou máis nun concerto sen ningún aviso"],larpeira:["Larpeirada","25 puntos nun só concerto"],cen:["Dentista contento","100 caramelos en total"],plane:["Por fin!","Pon o móbil en modo avión"]},
 co:{soft:"Agora a orquestra toca suave: agarda a que suba a curva.",loud:"Agora soa forte: mantén premido o caramelo!",pic:"Pícache a gorxa: carraspea ou come un caramelo.",snot:"Cáenche os mocos! Sónate suave (mantén) ou agarda a un forte.",phone:"O teu móbil! Cólgao e volverán chamar, ou mantén premido o modo avión e acabouse.",pause:"Pausa: aproveita para tusir, pero nada de papel.",mol:"Estás molestando: para un intre."}});
Object.assign(T.es,{box:"Mi caja",boxN:"{n} de 12 caramelos",medals:"Medallas",unk:"Por descubrir",newMedal:"Medalla: {n}",
 md:{avoa:["Tesoro de la abuela","Come el caramelo de la abuela"],todos:["Caja completa","Prueba los 12 caramelos"],santa:["Una santa","12 puntos o más en un concierto sin ningún aviso"],larpeira:["Atracón","25 puntos en un solo concierto"],cen:["Dentista contento","100 caramelos en total"],plane:["¡Por fin!","Pon el móvil en modo avión"]},
 co:{soft:"Ahora la orquesta toca suave: espera a que suba la curva.",loud:"Ahora suena fuerte: ¡mantén pulsado el caramelo!",pic:"Te pica la garganta: carraspea o come un caramelo.",snot:"¡Se te caen los mocos! Suénate suave (mantén) o espera a un fuerte.",phone:"¡Tu móvil! Cuélgalo y volverán a llamar, o mantén pulsado el modo avión y se acabó.",pause:"Pausa: aprovecha para toser, pero nada de papel.",mol:"Estás molestando: para un momento."}});
Object.assign(T.ca,{box:"La meva capsa",boxN:"{n} de 12 caramels",medals:"Medalles",unk:"Per descobrir",newMedal:"Medalla: {n}",
 md:{avoa:["Tresor de l'àvia","Menja el caramel de l'àvia"],todos:["Capsa completa","Tasta els 12 caramels"],santa:["Una santa","12 punts o més en un concert sense cap avís"],larpeira:["Tip de dolços","25 punts en un sol concert"],cen:["Dentista content","100 caramels en total"],plane:["Per fi!","Posa el mòbil en mode avió"]},
 co:{soft:"Ara l'orquestra toca fluix: espera que pugi la corba.",loud:"Ara sona fort: mantén premut el caramel!",pic:"Et pica la gola: escura't-la o menja un caramel.",snot:"Et cauen els mocs! Moca't suau (mantén) o espera un forte.",phone:"El teu mòbil! Penja i tornaran a trucar, o mantén premut el mode avió i s'ha acabat.",pause:"Pausa: aprofita per tossir, però res de paper.",mol:"Estàs molestant: para un moment."}});
Object.assign(T.eu,{box:"Nire kutxa",boxN:"12 gozokitik {n}",medals:"Dominak",unk:"Aurkitzeko",newMedal:"Domina: {n}",
 md:{avoa:["Amonaren altxorra","Jan amonaren gozokia"],todos:["Kutxa osoa","Dastatu 12 gozokiak"],santa:["Santu bat","12 puntu edo gehiago abisurik gabe"],larpeira:["Gozoki-betekada","25 puntu kontzertu bakarrean"],cen:["Dentista pozik","100 gozoki guztira"],plane:["Azkenean!","Jarri mugikorra hegaldi moduan"]},
 co:{soft:"Orain orkestrak leun jotzen du: itxaron kurba igo arte.",loud:"Orain indartsu: eutsi sakatuta gozokiari!",pic:"Eztarrian azkura duzu: garbitu eztarria edo jan gozoki bat.",snot:"Mukiak dituzu! Kendu leun (eutsi) edo itxaron forte bati.",phone:"Zure mugikorra! Eskegi eta berriro deituko dute, edo eduki sakatuta hegaldi modua eta kito.",pause:"Etenaldia: egin eztul orain, baina paperik ez.",mol:"Molestatzen ari zara: gelditu pixka bat."}});

/* ---- caixa: que caramelos probaches e cantos ---- */
let ALB={c:{},m:{}};try{const a=JSON.parse(lsGet('chis-caixa')||'{}');ALB={c:a.c||{},m:a.m||{}};}catch(e){}
const albSave=()=>lsSet('chis-caixa',JSON.stringify(ALB));
const MEDAL={avoa:'med1',todos:'trophy',santa:'med2',larpeira:'med3',cen:'ticket',plane:'plane'};
function medal(k){if(ALB.m[k])return;ALB.m[k]=1;albSave();if(G)(G.newMed=G.newMed||[]).push(k);say(t('newMedal',t0md(k)[0])+' ★');if(A.ctx)[784,988,1175,1568].forEach((f,i)=>tone(f,f,.5,'triangle',.05,i*.09));}
const t0md=k=>(T[lang].md||T.gl.md)[k];
function albumAdd(k){
  ALB.c[k]=(ALB.c[k]||0)+1;albSave();
  if(k==='avoa')medal('avoa');
  if(Object.keys(CANDY).every(x=>ALB.c[x]))medal('todos');
  if(Object.values(ALB.c).reduce((a,b)=>a+b,0)>=100)medal('cen');
}
function albumEnd(){for(const p of G.players){if(!p.human)continue;const s=finalScore(p);if(!p.out&&!p.avisos&&s>=12&&!G.ending)medal('santa');if(s>=25)medal('larpeira');}}
function newMedalsHTML(){return G&&G.newMed&&G.newMed.length?G.newMed.map(k=>`<div class="mrow on">${ic(MEDAL[k])}<span><b>${esc(t0md(k)[0])}</b><small>${esc(t0md(k)[1])}</small></span></div>`).join(''):'';}
function showBox(){
  const ks=Object.keys(CANDY),n=ks.filter(k=>ALB.c[k]).length;
  $('boxN').textContent=t('boxN',n);
  $('boxGrid').innerHTML=ks.map(k=>{const q=ALB.c[k]||0;return `<div class="bx r${CANDY[k].rar}${q?'':' no'}">${ic(k)}<b>${esc(q?T[lang].candy[k]:t('unk'))}</b><small>${q?'×'+q:T[lang].rar[CANDY[k].rar]}</small></div>`;}).join('');
  $('boxMed').innerHTML=Object.keys(MEDAL).map(k=>`<div class="mrow${ALB.m[k]?' on':''}">${ic(MEDAL[k])}<span><b>${esc(t0md(k)[0])}</b><small>${esc(t0md(k)[1])}</small></span></div>`).join('');
  show('box');
}
$('boxBtn').addEventListener('click',showBox);
$('boxBack').addEventListener('click',()=>show('title'));

/* ---- consellos na primeira partida: cada un sae unha soa vez ---- */
let COA={};try{COA=JSON.parse(lsGet('chis-consellos')||'{}');}catch(e){}
let coT=0,coEl=null;
function coach(dt,sec,loud){
  const el=$('coach');
  if(coT>0){coT-=dt;if(coT<=0){el.classList.remove('on');if(coEl)coEl.classList.remove('coHi');coEl=null;}return;}
  if(G.mode!=='local'||setup.n!==1&&!G.daily)return;
  const p=G.players[0];if(!p||p.out||!p.ui)return;
  let k=null,b=null;const mov=sec.type==='mov',first=x=>!COA[x];
  if(p.phone&&first('phone')){k='phone';b=p.ui.el.querySelector('.plane');}
  else if(p.mol>=35&&first('mol'))k='mol';
  else if(sec.type==='pause'&&first('pause')){k='pause';b=p.ui.tos;}
  else if(p.snot&&p.snot.lvl>25&&first('snot')){k='snot';b=p.ui.bs;}
  else if(mov&&loud>=.7&&first('loud')){k='loud';b=p.ui.cb;}
  else if(p.pic>=55&&first('pic')){k='pic';b=p.ui.carr;}
  else if(mov&&loud<=.35&&first('soft')&&G.t>1)k='soft';
  else if(first('racha')&&p.racha===2)k='racha';
  else if(mov&&first('chist')&&p.chist&&G.t>9)k='chist';
  else if(mov&&first('ron')&&p.ron&&p.ron.on&&loud<.6)k='ron';
  if(!k)return;
  COA[k]=1;lsSet('chis-consellos',JSON.stringify(COA));
  el.textContent=(T[lang].co||T.gl.co)[k];el.classList.add('on');coT=4.6;if(b){coEl=b;b.classList.add('coHi');}
}
function coachReset(){coT=0;if(coEl)coEl.classList.remove('coHi');coEl=null;$('coach').classList.remove('on');}
applyLang();
