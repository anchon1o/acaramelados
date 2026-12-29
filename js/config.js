/* ======================= CONFIG ======================= */
const COLORS=['#e4572e','#2e86ab','#5fa84f','#a855c7'];
const PALETTE=['#e4572e','#2e86ab','#5fa84f','#a855c7','#e0a526','#d6457f','#1fa39a','#8b5e3c','#5b6ee1','#ff8fa3','#9fb0c0','#b5c934'];
const colorFor=i=>i<4?COLORS[i]:`hsl(${(i*67)%360} 65% 55%)`;
const HUMAN_NAMES=['Pura','Manolo','Lola','Paco'];
const BOT_NAMES=['Encarna','Ramiro','Fina','Celso','Maruxa','Anxo','Remedios','Xusto'];
const NAME_POOL=['Amparo','Venancio','Pilarín','Ramona','Eladio','Conchita','Severino','Asunción','Herminia','Fermín','Rosalía','Telmo','Socorro','Baltasar','Engracia','Avelino','Ofelia','Nicanor','Generosa','Casimiro','Dorinda','Ximena','Lupe','Benito','Cándida','Olegario','Purificación','Teodoro','Manuela','Gumersindo'];
const sugName=()=>NAME_POOL[Math.floor(Math.random()*NAME_POOL.length)];
const vib=pt=>{try{if(navigator.vibrate)navigator.vibrate(pt);}catch(e){}};
const CANDY={
  violeta:{e:'violeta',noise:.12,time:.8,pts:1,pic:-15,w:8,rar:0},
  regaliz:{e:'regaliz',noise:.4,time:1.0,pts:1,pic:-30,w:7,rar:0},
  toffee:{e:'toffee',noise:.3,time:1.4,pts:1,pic:-22,w:8,rar:0},
  cafe:{e:'cafe',noise:.85,time:1.7,pts:2,pic:-20,w:8,rar:0},
  limon:{e:'limon',noise:.95,time:1.8,pts:2,pic:-25,w:7,rar:0},
  menta:{e:'menta',noise:.55,time:1.5,pts:2,pic:-50,w:6,rar:0},
  fresa:{e:'fresa',noise:.7,time:1.6,pts:2,pic:-15,w:5,rar:1},
  eucalipto:{e:'eucalipto',noise:.5,time:1.3,pts:2,pic:-90,w:3,rar:1},
  miel:{e:'miel',noise:.85,time:1.8,pts:3,pic:-45,w:3,rar:1},
  bombon:{e:'bombon',noise:.6,time:2.8,pts:3,pic:4,w:3,rar:1},
  piruleta:{e:'piruleta',noise:1,time:2.3,pts:4,pic:0,w:1.6,rar:2},
  avoa:{e:'avoa',noise:.9,time:2.6,pts:7,pic:-30,w:.6,rar:3}
};
const W3=[.6,1.8,2.4,2.4]; // no finale abundan os bos
function randCandy(R,fin){R=R||Math.random;const ks=Object.keys(CANDY),w=k=>CANDY[k].w*(fin?W3[CANDY[k].rar]:1);let tot=ks.reduce((a,k)=>a+w(k),0),r=R()*tot;for(const k of ks){r-=w(k);if(r<=0)return k}return 'toffee'}
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let x=Math.imul(a^a>>>15,1|a);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}}

const setup={n:1,lay2:'face',dur:'short',slots:HUMAN_NAMES.map((nm,i)=>({name:'',sug:sugName(),emo:i%2?'👴':'👵',color:COLORS[i]}))};
try{const c=localStorage.getItem('chis-color');if(c&&PALETTE.includes(c))setup.slots[0].color=c;}catch(e){}
function nextColor(cur,used){let i=PALETTE.indexOf(cur);for(let k=0;k<PALETTE.length;k++){i=(i+1)%PALETTE.length;if(!used.includes(PALETTE[i]))return PALETTE[i];}return cur;}
try{setup.slots[0].name=localStorage.getItem('chis-name')||'';}catch(e){}
function renderMenu(){
  const used=new Set(setup.slots.filter(x=>x.arow!=null).map(x=>x.arow));
  setup.slots.forEach((x,i)=>{if(x.arow==null){let r;do{r=Math.floor(Math.random()*29);}while(used.has(r)||(ATLAS.female.includes(r)!==(i%2===0)));x.arow=r;used.add(r);}});
  $('nbtns').innerHTML=[1,2,3,4].map(n=>`<button data-n="${n}" class="${n===setup.n?'sel':''}">${n}</button>`).join('');
  $('slots').innerHTML=setup.slots.slice(0,setup.n).map((s,i)=>
    `<div class="slot"><button class="cdot" data-col="${i}" aria-label="cor" style="background:${s.color}"></button><button class="av" data-av="${i}" aria-label="avatar">${headHTML(s.arow,34)}</button><input class="inp" data-nm="${i}" maxlength="12" value="${esc(s.name)}" placeholder="${esc(s.sug)}"></div>`).join('');
  $('lay2box').classList.toggle('hidden',setup.n!==2);
  document.querySelectorAll('#lay2 button').forEach(b=>b.classList.toggle('sel',b.dataset.v===setup.lay2));
  document.querySelectorAll('.durseg button').forEach(b=>b.classList.toggle('sel',b.dataset.v===setup.dur));
}
$('nbtns').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;setup.n=+b.dataset.n;renderMenu();});
$('slots').addEventListener('click',e=>{const b=e.target.closest('[data-av]');if(!b)return;const s=setup.slots[+b.dataset.av];const taken=new Set(setup.slots.filter(x=>x!==s).map(x=>x.arow));do{s.arow=(s.arow+1)%ATLAS.base.length;}while(taken.has(s.arow));b.innerHTML=headHTML(s.arow,34);});
$('slots').addEventListener('click',e=>{const b=e.target.closest('.cdot');if(!b)return;const i=+b.dataset.col;const used=setup.slots.slice(0,setup.n).filter((_,j)=>j!==i).map(x=>x.color);setup.slots[i].color=nextColor(setup.slots[i].color,used);b.style.background=setup.slots[i].color;if(i===0){try{localStorage.setItem('chis-color',setup.slots[0].color)}catch(err){}}});
$('slots').addEventListener('input',e=>{const i=e.target.dataset.nm;if(i!==undefined){setup.slots[+i].name=e.target.value;if(i==='0'){try{localStorage.setItem('chis-name',e.target.value.trim().slice(0,16))}catch(err){}}}});
$('lay2').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;setup.lay2=b.dataset.v;renderMenu();});
document.querySelectorAll('.durseg').forEach(sg=>sg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;setup.dur=b.dataset.v;renderMenu();if(NET.nr&&NET.host)NET.nr.presence({dur:setup.dur}).catch(()=>{});}));
$('tabLocal').addEventListener('click',()=>{$('tabLocal').classList.add('sel');$('tabOnline').classList.remove('sel');$('localBox').classList.remove('hidden');$('onlineBox').classList.add('hidden');});
$('tabOnline').addEventListener('click',()=>{$('tabOnline').classList.add('sel');$('tabLocal').classList.remove('sel');$('onlineBox').classList.remove('hidden');$('localBox').classList.add('hidden');});
