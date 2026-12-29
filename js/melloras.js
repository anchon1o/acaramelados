/* ======================= PAUSA, PROGRAMA DE MAN, CRÍTICA, CONVITES E COMPARTIR ======================= */
Object.assign(T.gl,{again2:"volverán chamar",never:"mantén · non soa máis",go1:"Agora!",go2:"Con coidado",go3:"Agarda…",paused:"Entreacto",resume:"Seguir",exitG:"Saír",netNoPause:"En liña o concerto segue mentres miras isto.",tonight:"Esta noite",invite:"Convidar",copied:"Copiado!",scan:"ou escanea para entrar",invited:"Convidáronte á sala {n}. Pon o teu nome e entra.",inviteMsg:"Vente ao concerto (trae caramelos): sala {n}",shareD:"Compartir resultado",shareT:"Reto do {n}",outS:"á rúa",paperS:"A Voz da Platea",
 cr:{out:"{n} deixou a sala antes que o público. A orquestra agradeceu o detalle.",zero:"{n} veu escoitar música. Que cousa máis rara.",gula:"{c} caramelos nunha noite. Na consulta do dentista xa agardan por {n}.",santa:"{c} caramelos e nin un renxer. {n} toca o celofán coma quen toca a arpa.",aviso:"O solo de papel de {n} non viña no programa. O acomodador, tampouco.",normal:"Actuación discreta de {n}. Caramelos: {c}. Suspiros na fila de diante: algún."}});
Object.assign(T.es,{again2:"volverán a llamar",never:"mantén · no suena más",go1:"¡Ahora!",go2:"Con cuidado",go3:"Espera…",paused:"Entreacto",resume:"Seguir",exitG:"Salir",netNoPause:"En línea el concierto sigue mientras miras esto.",tonight:"Esta noche",invite:"Invitar",copied:"¡Copiado!",scan:"o escanea para entrar",invited:"Te han invitado a la sala {n}. Pon tu nombre y entra.",inviteMsg:"Vente al concierto (trae caramelos): sala {n}",shareD:"Compartir resultado",shareT:"Reto del {n}",outS:"a la calle",paperS:"La Voz de la Platea",
 cr:{out:"{n} dejó la sala antes que el público. La orquesta agradeció el detalle.",zero:"{n} vino a escuchar música. Qué cosa más rara.",gula:"{c} caramelos en una noche. En la consulta del dentista ya esperan a {n}.",santa:"{c} caramelos y ni un crujido. {n} toca el celofán como quien toca el arpa.",aviso:"El solo de papel de {n} no venía en el programa. El acomodador, tampoco.",normal:"Actuación discreta de {n}. Caramelos: {c}. Suspiros en la fila de delante: alguno."}});
Object.assign(T.ca,{again2:"tornaran a trucar",never:"mantén · no sona més",go1:"Ara!",go2:"Amb compte",go3:"Espera…",paused:"Entreacte",resume:"Continuar",exitG:"Sortir",netNoPause:"En línia el concert continua mentre mires això.",tonight:"Aquesta nit",invite:"Convidar",copied:"Copiat!",scan:"o escaneja per entrar",invited:"T'han convidat a la sala {n}. Posa el teu nom i entra.",inviteMsg:"Vine al concert (porta caramels): sala {n}",shareD:"Compartir el resultat",shareT:"Repte del {n}",outS:"al carrer",paperS:"La Veu de la Platea",
 cr:{out:"{n} va deixar la sala abans que el públic. L'orquestra va agrair el detall.",zero:"{n} va venir a escoltar música. Quina cosa més estranya.",gula:"{c} caramels en una nit. A la consulta del dentista ja esperen {n}.",santa:"{c} caramels i ni un cruixit. {n} toca el cel·lofana com qui toca l'arpa.",aviso:"El solo de paper de {n} no sortia al programa. L'acomodador, tampoc.",normal:"Actuació discreta de {n}. Caramels: {c}. Sospirs a la fila del davant: algun."}});
Object.assign(T.eu,{again2:"berriro deituko dute",never:"eutsi · ez du gehiago joko",go1:"Orain!",go2:"Kontuz",go3:"Itxaron…",paused:"Atsedenaldia",resume:"Jarraitu",exitG:"Irten",netNoPause:"Linean kontzertuak aurrera jarraitzen du.",tonight:"Gaur gauean",invite:"Gonbidatu",copied:"Kopiatuta!",scan:"edo eskaneatu sartzeko",invited:"{n} aretora gonbidatu zaituzte. Jarri izena eta sartu.",inviteMsg:"Zatoz kontzertura (ekarri gozokiak): {n} aretoa",shareD:"Partekatu emaitza",shareT:"Eguneko erronka: {n}",outS:"kalera",paperS:"Plateako Ahotsa",
 cr:{out:"{n}: publikoa baino lehen kanpora. Orkestrak eskertu du.",zero:"{n} musika entzutera etorri da. Bai gauza arraroa.",gula:"{c} gozoki gau bakarrean. Dentistak badu nori itxaron: {n}.",santa:"{c} gozoki eta zaratarik ez. {n} eta zelofana: harpa-jotzaile fina.",aviso:"Paper-soloa ez zegoen egitarauan, {n}. Areto-zaintzailea ere ez.",normal:"Emanaldi zuhurra: {n}. Gozokiak: {c}. Hasperenak aurreko ilaran: batzuk."}});
const fill=(s,o)=>s.replace(/\{(\w)\}/g,(m,k)=>o[k]!=null?o[k]:m);

/* ---- pausa ---- */
function openPause(){
  if(!G||!G.running||$('pausa').classList.contains('on'))return;
  const net=G.mode==='online';
  G.players.forEach(p=>{if(p.human){p.holding=false;p.snotHold=false;}});
  if(!net){G.paused=true;if(A.ctx&&A.ctx.suspend)A.ctx.suspend();}
  $('pzNet').textContent=net?t('netNoPause'):'';$('pausa').classList.add('on');
}
function closePause(){$('pausa').classList.remove('on');if(G&&G.paused){G.paused=false;lastTs=performance.now();}if(A.ctx&&A.ctx.resume)A.ctx.resume();}
function quitGame(){
  closePause();
  if(G){G.running=false;G.players.forEach(ringStop);}audioQuiet();wake(false);
  $('overlay').classList.remove('on');
  if(G&&G.mode==='online'&&NET.nr){NET.nr.presence({g:null}).catch(()=>{});show('lobby');renderLobby();}
  else if(G&&G.daily){show('title');refreshDailyBtn();}
  else{show('menu');renderMenu();}
}
$('pzGo').addEventListener('click',closePause);
$('pzOut').addEventListener('click',quitGame);

/* ---- que a pantalla non se apague no medio do concerto ---- */
let WL=null,wlOn=false;
async function wake(on){
  wlOn=on;
  try{if(on&&!WL&&navigator.wakeLock&&!document.hidden){const w=await navigator.wakeLock.request('screen');w.addEventListener('release',()=>{if(WL===w)WL=null;});if(wlOn)WL=w;else w.release();}
    else if(!on&&WL){const w=WL;WL=null;await w.release();}}catch(e){}
}

/* ---- programa de man, mentres afina a orquestra ---- */
function programCard(){requestAnimationFrame(()=>{const o=$('overlay').parentElement;$('overlay').classList.toggle('cp',o.clientHeight<340);});$('ovProg').innerHTML=`<b>${esc(t('tonight'))}</b>`+A.prog.map(o=>`<span>${esc(o.n)}</span>`).join('');}

/* ---- crítica do día seguinte ---- */
function critica(){
  const hs=G.players.filter(p=>p.human);if(!hs.length){$('critica').innerHTML='';return;}
  const p=hs.slice().sort((a,b)=>finalScore(b)-finalScore(a))[0],s=finalScore(p);
  const k=p.out?'out':!p.candies?'zero':p.avisos?'aviso':s>=25?'gula':s>=12?'santa':'normal';
  $('critica').innerHTML=`<q>${esc(fill((T[lang].cr||T.gl.cr)[k],{n:p.name,c:p.candies}))}</q><cite>${esc(t('paperS'))}</cite>`;
}

/* ---- compartir: menú do móbil ou, se non hai, copiar ---- */
const DENTRO=!!window.claude||/claude/.test(location.hostname);
const WEB=DENTRO?'https://acaramelados.vercel.app/':location.origin+location.pathname;
async function compartir(txt,btn,lab){
  if(navigator.share&&!DENTRO){try{await navigator.share({text:txt});return;}catch(e){if(e&&e.name==='AbortError')return;}}
  let ok=false;try{await navigator.clipboard.writeText(txt);ok=true;}catch(e){}
  if(!ok){const a=document.createElement('textarea');a.value=txt;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();try{ok=document.execCommand('copy');}catch(e){}a.remove();}
  if(ok){btn.textContent=t('copied');setTimeout(()=>{btn.textContent=t(lab);},1600);}
}
function textoReto(p){
  const m=p.byM||[0,0,0,0],r=['I','II','III','👏'].map((n,i)=>n+' '+(m[i]?'🍬'.repeat(Math.min(8,m[i])):'·')).join('\n');
  return `${t('title')} ${fill(t('shareT'),{n:G.daily.split('-').reverse().join('/')})}\n${r}\n${finalScore(p)} ${t('pts')} · ${p.avisos} ${t('warns')}${p.out?' · 🚪 '+t('outS'):''}\n${WEB}`;
}
$('dShare').addEventListener('click',()=>{const p=G&&G.daily&&G.players.find(q=>q.human);if(p)compartir(textoReto(p),$('dShare'),'shareD');});

/* ---- convites á sala: ligazón e QR ---- */
const salaURL=c=>WEB+'?sala='+c;
$('lobInv').addEventListener('click',()=>compartir(fill(t('inviteMsg'),{n:NET.code})+'\n'+salaURL(NET.code),$('lobInv'),'invite'));
let qrLoad=null,qrFor=null;
function lobbyInvite(){
  $('lobInvBox').classList.toggle('hidden',DENTRO);$('lobInv').classList.toggle('hidden',DENTRO);$('lobHint').classList.toggle('hidden',!DENTRO);if(DENTRO||!NET.code||qrFor===NET.code)return;
  const c=qrFor=NET.code,box=$('lobQr');box.innerHTML='';$('lobScan').classList.add('hidden');
  qrLoad=qrLoad||new Promise((ok,ko)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';s.onload=ok;s.onerror=()=>{qrLoad=null;ko();};document.head.appendChild(s);});
  qrLoad.then(()=>{if(NET.code!==c)return;const q=qrcode(0,'M');q.addData(salaURL(c));q.make();box.innerHTML=q.createSvgTag({cellSize:4,margin:8,scalable:true});$('lobScan').classList.remove('hidden');}).catch(()=>{qrFor=null;});
}
function abrirConvite(){
  let c='';try{c=(new URLSearchParams(location.search).get('sala')||'').toUpperCase();}catch(e){}
  if(!/^[A-Z0-9]{4}$/.test(c))return;
  show('menu');renderMenu();$('tabOnline').click();$('onCode').value=c;$('onMsg').innerHTML=`<span class="okm">${esc(fill(t('invited'),{n:c}))}</span>`;
  try{history.replaceState(null,'',location.pathname);}catch(e){}
}
