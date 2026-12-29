/* ======================= EN LIÑA ======================= */
const NET={nr:null,code:null,host:false,peers:[],lastGo:null,send:0,goId:null,map:new Map(),me:{name:'',emo:'👵',arow:null}};
try{const s=JSON.parse(localStorage.getItem('chis-me')||'null');if(s){NET.me=s;if(!(NET.me.arow>=0&&NET.me.arow<ATLAS.base.length))NET.me.arow=null;}}catch(e){}
$('onName').value=NET.me.name||'';
if(!PALETTE.includes(NET.me.color))NET.me.color=PALETTE[Math.floor(Math.random()*PALETTE.length)];
$('onCol').style.background=NET.me.color;
$('onCol').addEventListener('click',()=>{NET.me.color=nextColor(NET.me.color,[]);$('onCol').style.background=NET.me.color;});
const MAXON=12;
$('onAv').addEventListener('click',()=>{NET.me.arow=((NET.me.arow??0)+1)%ATLAS.base.length;NET.me.emo=ATLAS.female.includes(ATLAS.base[NET.me.arow])?'👵':'👴';$('onAv').innerHTML=headHTML(NET.me.arow,34);});
function saveMe(){NET.me.name=($('onName').value||'').trim().slice(0,12)||sugName();try{localStorage.setItem('chis-me',JSON.stringify(NET.me))}catch(e){}}
/* Conexión en liña: dentro de Claude usa as salas de Claude; fóra (Vercel) usa Supabase Realtime do proxecto «xogos». */
const SUPA_URL='https://pmvbllviitutbnoqpnrs.supabase.co';
const SUPA_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBtdmJsbHZpaXR1dGJub3FwbnJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk4MTE3NTAsImV4cCI6MjEwNTM4Nzc1MH0.5WMnLv9oY3PXXLjCrxukt6qu2xkNwOvrkbcxYqUrdgo';
let SB=null;
function supaRoom(){
  if(!window.supabase||!SUPA_KEY||SUPA_KEY.startsWith('PEGA'))return null;
  SB=SB||window.supabase.createClient(SUPA_URL,SUPA_KEY,{realtime:{params:{eventsPerSecond:10}}});
  return {join:(name)=>new Promise((res,rej)=>{
    const myId=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2));
    const ch=SB.channel('chis:'+name,{config:{presence:{key:myId},broadcast:{self:false}}});
    let state={},cbs=[],mcbs=[],timer=null,pending=false,done=false;
    ch.on('broadcast',{event:'st'},({payload})=>{if(payload&&payload.k)mcbs.forEach(f=>f(payload.k,payload));});
    const peers=()=>{const st=ch.presenceState();return Object.keys(st).map(k=>({peer:k,isMe:k===myId,sameTab:k===myId,presence:(st[k]&&st[k][0])||{}}));};
    const flush=async()=>{pending=false;try{await ch.track({...state});}catch(e){}};
    const api={
      presence:async(patch)=>{Object.assign(state,patch);if(timer){pending=true;return;}await flush();timer=setTimeout(()=>{timer=null;if(pending)flush();},1500);},
      send:(obj)=>{try{ch.send({type:'broadcast',event:'st',payload:{...obj,k:myId}});}catch(e){}},
      onMsg:(f)=>{mcbs.push(f);},
      peers,
      onPeers:(f)=>{cbs.push(f);return()=>{cbs=cbs.filter(x=>x!==f);};},
      leave:async()=>{try{await ch.untrack();}catch(e){}try{SB.removeChannel(ch);}catch(e){}}
    };
    ch.on('presence',{event:'sync'},()=>{const ps=peers();cbs.forEach(f=>f({peers:ps}));});
    ch.subscribe(st=>{if(done){if(st==='SUBSCRIBED')flush();return;}/* reconexión: volver anunciarse */if(st==='SUBSCRIBED'){done=true;res(api);}else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'||st==='CLOSED'){done=true;rej(new Error(st));}});
    setTimeout(()=>{if(!done){done=true;rej(new Error('timeout'));}},9000);
  })};
}
async function getRoom(){
  try{if(window.claude&&typeof window.claude.use==='function'){const r=await window.claude.use('room');if(r)return r;}}catch(e){}
  return supaRoom();
}
function randCode(){const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<4;i++)s+=a[Math.floor(Math.random()*a.length)];return s;}
$('createBtn').addEventListener('click',()=>joinRoom(randCode(),true));
$('joinBtn').addEventListener('click',()=>{const c=($('onCode').value||'').trim().toUpperCase();if(!/^[A-Z0-9]{4}$/.test(c)){$('onMsg').textContent=t('badCode');return;}joinRoom(c,false);});
async function joinRoom(code,asHost){
  saveMe();audioInit();$('onMsg').textContent=t('connecting');
  const room=await getRoom();if(!room){$('onMsg').textContent=t('noRoom');return;}
  let nr;try{nr=await room.join('chis-'+code.toLowerCase());}catch(e){$('onMsg').textContent=t('noRoom');return;}
  NET.t0=performance.now();NET.seen={};NET.nr=nr;NET.code=code;NET.host=asHost;NET.lastGo=null;$('onMsg').textContent='';
  try{await nr.presence({n:NET.me.name,e:NET.me.emo,a:NET.me.arow,c:NET.me.color,h:asHost?1:0,g:null,go:null,dur:setup.dur});}catch(e){}
  NET.peers=nr.peers();
  if(lobbyPeers().length>MAXON){try{await nr.leave();}catch(e){}NET.nr=null;$('onMsg').textContent=t('roomFull',MAXON);return;}
  NET.st=new Map();if(nr.onMsg)nr.onMsg((k,pl)=>{NET.st.set(k,pl);if(pl.fin&&G&&G.mode==='online'&&document.querySelector('.screen.on').id==='results')netResults();});
  NET.unsub=nr.onPeers(ch=>{NET.peers=ch.peers;onPeers();},()=>{});
  show('lobby');renderLobby();onPeers();
}
function hostPeer(){return NET.peers.find(p=>p.presence&&p.presence.h===1);}
function lobbyPeers(){return NET.peers.filter(p=>p.presence&&p.presence.n);}
function renderLobby(){
  $('lobCode').textContent=NET.code||'';lobbyInvite();
  const hp=hostPeer(),iCanStart=NET.host||!hp;
  $('lobList').innerHTML=lobbyPeers().map(p=>`<div>${headHTML(Number.isInteger(p.presence.a)?p.presence.a:0,26)}${esc(p.presence.n)}${p.isMe&&p.sameTab?' <small>('+t('you')+')</small>':''}${p.presence.h===1?` <small title="${t('host')}">★</small>`:''}</div>`).join('');
  $('lobStart').classList.toggle('hidden',!iCanStart);$('lobDur').classList.toggle('hidden',!iCanStart);
  const go=latestGo(),running=go&&Date.now()-go.at<go.len*1000&&go.id!==NET.goId;
  $('lobWait').textContent=running?t('inProgress'):(iCanStart?'':t('waiting'));
  if(!iCanStart&&hp&&hp.presence.dur)setup.dur=hp.presence.dur;
  document.querySelectorAll('.durseg button').forEach(b=>b.classList.toggle('sel',b.dataset.v===setup.dur));
}
function latestGo(){let best=null;for(const p of NET.peers){const g=p.presence&&p.presence.go;if(g&&g.id&&(!best||g.at>best.at))best=g;}return best;}
function onPeers(){
  const scr=document.querySelector('.screen.on').id;
  /* non nos fiamos do reloxo de cada móbil: conta cando vimos chegar a saída. Só ao entrar na sala se mira a hora, para non meterse nun concerto xa empezado. */
  const go=latestGo(),now=performance.now();if(go&&!NET.seen[go.id])NET.seen[go.id]={at:now,ok:now-NET.t0>2500||Math.abs(Date.now()-go.at)<1500};
  if(scr==='lobby')renderLobby();
  if((scr==='lobby'||(scr==='results'&&G&&G.mode==='online'))&&go&&go.id!==NET.lastGo){NET.lastGo=go.id;const s=NET.seen[go.id];if(s.ok&&now-s.at<9000){startOnline(go);return;}}
  if(scr==='results'&&G&&G.mode==='online')netResults();
}
$('lobStart').addEventListener('click',()=>{
  if(!NET.nr)return;audioInit();
  const c=buildConcert(1,setup.dur);
  const go={id:Math.random().toString(36).slice(2,10),seed:Math.floor(Math.random()*1e9),dur:setup.dur,at:Date.now(),len:Math.ceil(c.total+10)};
  NET.nr.presence({go}).catch(()=>{});
  NET.lastGo=go.id;startOnline(go);
});
$('lobLeave').addEventListener('click',leaveRoom);
function leaveRoom(){if(NET.unsub)NET.unsub();if(NET.nr)NET.nr.leave().catch(()=>{});NET.nr=null;NET.code=null;NET.host=false;show('menu');renderMenu();}
function startOnline(go){
  audioInit();
  baseGame(go.seed,go.dur);G.mode='online';NET.goId=go.id;
  const ps=lobbyPeers().slice().sort((a,b)=>a.peer<b.peer?-1:a.peer>b.peer?1:0);
  if(!ps.some(p=>p.isMe&&p.sameTab))ps.push({peer:'~me',isMe:true,sameTab:true,presence:{n:NET.me.name,e:NET.me.emo}});
  const R=mulberry32(go.seed^0x5eed);
  // cores sen repetir: mesma orde en todos os móbiles, mesmo reparto
  const usedC=new Set(),corDe=(c,i)=>{let k=(typeof c==='string'&&PALETTE.includes(c))?c:colorFor(i);if(usedC.has(k))k=PALETTE.find(x=>!usedC.has(x))||k;usedC.add(k);return k;};
  const top0=$('pzTop'),bot0=$('pzBot');top0.innerHTML='';bot0.innerHTML='';top0.className='pz top';bot0.className='pz bot one';
  bot0.innerHTML='<div class="panel" style="height:190px;visibility:hidden"></div>';show('game');
  const seats=buildHall(ps.length,R);
  NET.map=new Map();const usedB=new Set();
  ps.forEach((pp,i)=>{
    const base={id:i,name:String(pp.presence.n||'?').slice(0,12),emo:String(pp.presence.e||'👵').slice(0,8),color:corDe(pp.presence.c,i),seat:seats[i],arow:(Number.isInteger(pp.presence.a)&&pp.presence.a>=0&&pp.presence.a<ATLAS.base.length)?pp.presence.a:pickRow(String(pp.presence.e||'👵'),R,usedB)};
    if(pp.isMe&&pp.sameTab){const me=newPlayer({...base,human:true});G.players=[me];G.me=me;G.all.push(me);attachSeat(me,true);}
    else{const gh={...base,ghost:true,peer:pp.peer,score:0,mol:0,s:'',nz:0,out:false,avisos:0,candies:0,fin:false,gone:false,prevS:''};G.ghosts.push(gh);G.all.push(gh);attachSeat(gh,false);NET.map.set(pp.peer,gh);}
  });
  const top=$('pzTop'),bot=$('pzBot');top.innerHTML='';bot.innerHTML='';top.className='pz top';bot.className='pz bot one';
  bot.appendChild(buildPanel(G.me));
  NET.send=0;NET.st=NET.st||new Map();
  NET.nr.presence({g:go.id,sc:0,mo:0,s:'',nz:0,av:0,o:0,fin:0,ca:0}).catch(()=>{});
  commonStart(Math.max(1,Math.ceil(ps.length/12)));
}
function netTick(dt){
  // ler a outra xente
  for(const pp of NET.peers){const gh=NET.map.get(pp.peer);if(!gh)continue;const pr=NET.nr.send?(NET.st.get(pp.peer)||{}):(pp.presence||{});
    if(pr.g!==NET.goId)continue;
    gh.score=+pr.sc||0;gh.mol=Math.max(0,Math.min(100,+pr.mo||0));gh.nz=Math.max(0,Math.min(1,+pr.nz||0));gh.avisos=+pr.av||0;gh.candies=+pr.ca||0;gh.fin=!!pr.fin;
    const s=typeof pr.s==='string'?pr.s.slice(0,12):'';
    if(s!==gh.prevS){if(s.includes('c')&&!gh.prevS.includes('c'))bubble(gh.el,fxi('cough'),'fx');if(s.includes('t')&&!gh.prevS.includes('t'))bubble(gh.el,ic('horn'),'big');if(s.includes('e')&&!gh.prevS.includes('e'))bubble(gh.el,ic('cafe'));gh.prevS=s;}
    gh.s=s;
    if(pr.o&&!gh.out){gh.out=true;gh.el.classList.add('out');bubble(gh.el,t('out')+'!','red');}
  }
  const live=new Set(NET.peers.map(p=>p.peer));
  for(const gh of G.ghosts){const g=!live.has(gh.peer);if(g!==gh.gone){gh.gone=g;gh.el.classList.toggle('gone',g);gh.lab.classList.toggle('gone',g);}}
  // enviar o meu estado
  NET.send-=dt;
  if(NET.send<=0){const nP=G.all.length;NET.send=NET.nr.send?Math.max(0.5,nP*nP/50):0.2;const m=G.me;
    let s='';if(m.holding&&m.chew<=0&&!m.phone)s+='w';if(m.attack)s+='a';if(m.phone)s+='p';if(m.snot)s+='m';
    if(m.bursts.some(b=>b.k==='c'&&b.amt>1&&b.left>0.3))s+='c';if(m.chew>1.3)s+='e';
    const st={g:NET.goId,sc:m.score,mo:Math.round(m.mol),s,nz:Math.round(m.raw*100)/100,av:m.avisos,o:m.out?1:0,ca:m.candies,fin:0};
    if(NET.nr.send)NET.nr.send(st);else NET.nr.presence(st).catch(()=>{});}
}
function standings(){
  const arr=G.all.filter(p=>!p.gone).map(p=>({p,sc:p.ghost?(p.out?Math.floor(p.score/2):p.score):finalScore(p)}));
  arr.sort((a,b)=>b.sc-a.sc);return arr;
}
let boardT=0;
function renderBoard(){
  boardT-=1;if(boardT>0)return;boardT=10;
  const st=standings(),me=G.me,myI=st.findIndex(x=>x.p===me);
  const lines=st.slice(0,3).map((x,i)=>`<div class="${x.p===me?'mine':''}">${ic('med'+(i+1))} ${esc(x.p.name)} · ${x.sc}</div>`);
  if(myI>=3)lines.push(`<div class="mine">${myI+1}.º ${esc(me.name)} · ${st[myI].sc}</div>`);
  lines.push(`<div style="opacity:.7">${ic('people')} ${st.length} ▾</div>`);
  $('board').innerHTML=lines.join('');
  if($('fullboard').classList.contains('on'))$('fullboard').innerHTML=`<div><b>${t('full')}</b></div>`+st.map((x,i)=>`<div style="${x.p===me?'color:var(--gold2)':''}"><span>${i+1}</span><span>${headHTML(x.p.arow,16)} ${esc(x.p.name)}${x.p.out?' '+seatIc():''}</span><span>${x.sc}</span></div>`).join('');
}
$('board').addEventListener('click',()=>{$('fullboard').classList.add('on');boardT=0;});
$('fullboard').addEventListener('click',()=>$('fullboard').classList.remove('on'));
function netFinish(){
  const m=G.me;
  const fst={g:NET.goId,sc:m.score,mo:0,s:'',nz:0,av:m.avisos,o:m.out?1:0,fin:1,ca:m.candies};
  if(NET.nr.send){NET.nr.send(fst);setTimeout(()=>NET.nr&&NET.nr.send&&NET.nr.send(fst),1500);}
  NET.nr.presence(fst).catch(()=>{});
  $('menuBtn').textContent=t('leave');$('againBtn').textContent=t('backLobby');
  netResults();show('results');
}
function netResults(){
  const list=[];const m=G.me;
  list.push({name:m.name,arow:m.arow,color:m.color,score:finalScore(m),candies:m.candies,avisos:m.avisos,out:m.out,mine:true,done:true});
  for(const gh of G.ghosts){const pp=NET.peers.find(p=>p.peer===gh.peer);const pr={...(pp&&pp.presence||{}),...((NET.st&&NET.st.get(gh.peer))||{})};
    const gone=!pp;const done=gone||!!pr.fin||pr.g!==NET.goId;
    const mesmo=pr.g===NET.goId,sc=(mesmo?+pr.sc:0)||gh.score||0,out=!!((mesmo&&pr.o)||gh.out);
    list.push({name:gh.name,arow:gh.arow,color:gh.color,score:out?Math.floor(sc/2):sc,candies:(mesmo?+pr.ca:0)||gh.candies||0,avisos:(mesmo?+pr.av:0)||gh.avisos||0,out,done});}
  renderResults(list);
}
