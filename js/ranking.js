/* ======================= RETO DO DÍA E RANKING ======================= */
function dayKey(){try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}catch(e){return new Date().toISOString().slice(0,10);}}
function daySeed(d){let h=2166136261;for(const c of 'chis'+d){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function getSB(){
  if(SB)return SB;
  if(!window.supabase||/claude/.test(location.hostname)||!SUPA_KEY||SUPA_KEY.startsWith('PEGA'))return null;
  try{SB=window.supabase.createClient(SUPA_URL,SUPA_KEY,{realtime:{params:{eventsPerSecond:20}}});}catch(e){SB=null;}
  return SB;
}
let DAILY=null;
function dailyAfter(){
  const box=$('dailyBox');
  if(!G.daily){box.classList.add('hidden');return;}
  box.classList.remove('hidden');$('dErr').textContent='';$('dRank').classList.add('hidden');
  const me=G.players.find(p=>p.human),key='chis-daily-'+G.daily,first=!!G.dailyFirst;
  DAILY={dia:G.daily,score:finalScore(me),candies:me.candies,avisos:me.avisos,out:me.out,arow:me.arow,saved:false};
  if(first)lsSet(key,String(DAILY.score));
  $('dailyMsg').textContent=first?t('dailyInfo'):t('already');
  $('dForm').classList.toggle('hidden',!first);$('dShare').classList.toggle('hidden',!first);
  $('dAv').innerHTML=headHTML(me.arow,34);let sv='';try{sv=localStorage.getItem('chis-name')||'';}catch(e){}$('dName').value=sv;$('dName').placeholder=t('name');
  if(!first)$('dRank').classList.remove('hidden');
}
$('dSave').addEventListener('click',async()=>{
  if(!DAILY||DAILY.saved)return;
  const sb=getSB();if(!sb){$('dErr').textContent=t('noRank');return;}
  const nome=($('dName').value||'').trim().slice(0,16);
  if(nome.length<2){$('dErr').textContent=t('needName');$('dName').focus();return;}
  try{localStorage.setItem('chis-name',nome);}catch(e){}
  $('dSave').disabled=true;$('dErr').textContent=t('loading');
  try{
    const {data,error}=await sb.from('chis_scores').insert({dia:DAILY.dia,nome,avatar:DAILY.arow,puntos:DAILY.score,caramelos:DAILY.candies,avisos:DAILY.avisos,expulsado:DAILY.out}).select('id').single();
    if(error)throw error;
    DAILY.saved=true;let ids=[];try{ids=JSON.parse(lsGet('chis-myids')||'[]');}catch(e){}ids.push(data.id);lsSet('chis-myids',JSON.stringify(ids.slice(-60)));
    const {count}=await sb.from('chis_scores').select('id',{count:'exact',head:true}).eq('dia',DAILY.dia).gt('puntos',DAILY.score);
    $('dForm').classList.add('hidden');$('dErr').textContent=t('saved')+' '+t('rankPos',(count||0)+1);$('dRank').classList.remove('hidden');
  }catch(e){$('dErr').textContent=t('errSave');}
  $('dSave').disabled=false;
});
let rankTab='today';
async function loadRank(){
  show('rank');const box=$('rankList');$('rankDay').textContent=rankTab==='today'?dayKey().split('-').reverse().join('/'):'';
  document.querySelectorAll('#rankTabs button').forEach(b=>b.classList.toggle('sel',b.dataset.v===rankTab));
  const sb=getSB();if(!sb){box.innerHTML=`<p class="hint" style="text-align:center;margin-top:16px">${esc(t('noRank'))}</p>`;return;}
  box.innerHTML=`<p class="hint" style="text-align:center;margin-top:16px">${esc(t('loading'))}</p>`;
  try{
    let q=sb.from('chis_scores').select('id,dia,nome,avatar,puntos,caramelos,avisos,expulsado');
    if(rankTab==='today')q=q.eq('dia',dayKey());
    const {data,error}=await q.order('puntos',{ascending:false}).order('avisos',{ascending:true}).order('created_at',{ascending:true}).limit(30);
    if(error)throw error;
    let ids=[];try{ids=JSON.parse(lsGet('chis-myids')||'[]');}catch(e){}
    if(!data.length){box.innerHTML=`<p class="hint" style="text-align:center;margin-top:16px">${esc(t('empty'))}</p>`;return;}
    const med=[ic('med1'),ic('med2'),ic('med3')];
    box.innerHTML=data.map((r,i)=>`<div class="rrow${ids.includes(r.id)?' mine':''}"><span class="med">${med[i]||(i+1)}</span><span class="re">${headHTML(Math.max(0,Math.min(ATLAS.base.length-1,r.avatar|0)),30)}</span>
      <span class="rn">${esc(r.nome)}<small>${r.caramelos} ${t('candies')} · ${r.avisos} ${t('warns')}${r.expulsado?' · '+t('expelled'):''}${rankTab==='always'?' · '+String(r.dia).split('-').reverse().join('/'):''}</small></span>
      <span class="rp">${r.puntos}</span></div>`).join('');
  }catch(e){box.innerHTML=`<p class="hint" style="text-align:center;margin-top:16px">${esc(t('errSave'))}</p>`;}
}
$('rankTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;rankTab=b.dataset.v;loadRank();});
$('rankBtn').addEventListener('click',()=>{rankTab='today';loadRank();});
$('dRank').addEventListener('click',()=>{rankTab='today';loadRank();});
$('rankBack').addEventListener('click',()=>{show('title');refreshDailyBtn();});
function refreshDailyBtn(){const done=!!lsGet('chis-daily-'+dayKey());const b=$('dailyBtn');b.textContent=t('daily')+(done?' ✓':'');b.classList.toggle('done',done);}
$('dailyBtn').addEventListener('click',()=>{renderMenu();startLocal(true);});

function renderResults(list){
  list.sort((a,b)=>b.score-a.score||a.avisos-b.avisos);
  const done=list.filter(r=>r.done);
  if(done.length){const top=done[0];const tie=done.filter(r=>r.score===top.score&&r.avisos===top.avisos).length>1;$('winner').textContent=tie?t('tie'):t('win',top.name);}
  const med=[ic('med1'),ic('med2'),ic('med3')];
  $('rlist').innerHTML=list.map((r,i)=>`<div class="rrow${r.mine?' mine':''}"><span class="med">${med[i]||(i+1)}</span><span class="re">${headHTML(r.arow,30)}</span>
    <span class="rn" style="color:${r.color}">${esc(r.name)}${r.bot?' <small style="display:inline">('+t('bot')+')</small>':''}${r.mine?' <small style="display:inline">('+t('you')+')</small>':''}
    <small>${r.done?`${r.candies} ${t('candies')} · ${r.avisos} ${t('warns')}${r.out?' · '+t('expelled'):''}`:t('playing')}</small></span>
    <span class="rp">${r.score}</span></div>`).join('');
}
