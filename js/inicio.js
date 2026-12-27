/* ======================= EVENTOS XERAIS ======================= */
$('goBtn').addEventListener('click',()=>startLocal(false));
$('playBtn').addEventListener('click',()=>{show('menu');renderMenu();});
$('backTitle').addEventListener('click',()=>show('title'));
$('againBtn').addEventListener('click',()=>{
  if(G&&G.mode==='online'){if(NET.nr){NET.nr.presence({g:null,fin:0}).catch(()=>{});show('lobby');renderLobby();}else{show('menu');renderMenu();}}
  else startLocal(!!(G&&G.daily));
});
$('menuBtn').addEventListener('click',()=>{if(G&&G.mode==='online')leaveRoom();else if(G&&G.daily){show('title');refreshDailyBtn();}else{show('menu');renderMenu();}});
$('quitBtn').addEventListener('click',openPause);
$('muteBtn').addEventListener('click',()=>{A.muted=!A.muted;lsSet('chis-mute',A.muted?'1':'');$('muteBtn').innerHTML=ic(A.muted?'spkoff':'spk');if(A.master)A.master.gain.value=A.muted?0:0.95;});
function kbPlayer(){return G&&G.running?G.players.find(p=>p.human):null;}
addEventListener('keydown',e=>{
  if(e.key==='Escape'&&G&&G.running){$('pausa').classList.contains('on')?closePause():openPause();return;}
  if(G&&G.paused)return;
  const p=kbPlayer();if(!p||e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();
  if(/^[0-9]$/.test(k)){if(!e.repeat)phKey(p,k);e.preventDefault();return;}
  if(k==='backspace'){phKey(p,'x');e.preventDefault();return;}
  const map={a:()=>{if(!p.out)p.holding=true;},s:()=>actCarr(p),d:()=>actTos(p),f:()=>{if(p.snot)p.snotHold=true;},g:()=>actBlowF(p),h:()=>phHang(p),j:()=>phPaper(p),k:()=>phSilent(p),l:()=>{if(p.phone&&p.phone.unlocked)p.phone.planeHold=true;}};
  if(map[k]){e.preventDefault();if(e.repeat&&k!=='a'&&k!=='f'&&k!=='l')return;map[k]();}
});
addEventListener('keyup',e=>{const p=kbPlayer();if(!p)return;const k=e.key.toLowerCase();
  if(k==='a')p.holding=false;if(k==='f')p.snotHold=false;if(k==='l'&&p.phone){p.phone.planeHold=false;p.phone.planeProg=0;}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G)G.players.forEach(p=>{if(p.human){p.holding=false;p.snotHold=false;}});
  // ao saír da páxina cala todo; ao volver, segue onde estaba
  if(document.hidden&&G&&G.running&&G.mode==='local')openPause();
  if(!document.hidden&&wlOn)wake(true);
  if(A.ctx){if(document.hidden)A.ctx.suspend&&A.ctx.suspend();else if(!(G&&G.paused))A.ctx.resume&&A.ctx.resume();}});
if(window.matchMedia){const mq=matchMedia('(prefers-color-scheme: dark)');if(mq.addEventListener)mq.addEventListener('change',()=>{cols={};});}

applyLang();renderMenu();refreshDailyBtn();
$('heroIc').innerHTML=ic('violeta')+ic('menta')+ic('avoa')+ic('cafe')+ic('piruleta');$('doorIc').innerHTML=ic('door');A.muted=!!lsGet('chis-mute');$('muteBtn').innerHTML=ic(A.muted?'spkoff':'spk');
if(NET.me.arow==null)NET.me.arow=Math.floor(Math.random()*29);$('onAv').innerHTML=headHTML(NET.me.arow,34);

abrirConvite();
