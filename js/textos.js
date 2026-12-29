/* ======================= TEXTOS ======================= */
const T={
gl:{title:"Chis!",subtitle:"Caramelos no concerto",program:"Sinfonía n.º 3 «A Insomne»",
modeLocal:"Neste dispositivo",modeOnline:"En liña",players:"Xogadores/as",botsHint:"As butacas libres ocúpaas a veciñanza (bots), que tamén compite.",
layout2:"Dúas persoas",facing:"Enfrontadas",together:"Xuntas",duration:"Duración",short:"Curta (uns 3 min)",long:"Longa (uns 6 min)",start:"Comezar o concerto",play:"Xogar",daily:"Reto do día",ranking:"Ranking",today:"Hoxe",always:"Sempre",save:"Gardar no ranking",saved:"Gardado!",already:"Xa xogaches o reto de hoxe: esta partida é de práctica.",dailyInfo:"O mesmo concerto e os mesmos caramelos para todo o mundo. Só conta o primeiro intento do día.",noRank:"O ranking só funciona na versión publicada (acaramelados.vercel.app).",loading:"Cargando…",empty:"Aínda non hai puntuacións.",back:"Volver",rankPos:"Estás no posto {n} de hoxe",errSave:"Non se puido gardar. Proba de novo.",howTitle:"Como se xoga",
how:["Mantén premido o caramelo para desenvolvelo. Canto máis forte toque a orquestra, menos se oe o papel: mira a partitura e agarda aos <b>f</b> e <b>ff</b>.",
"Cada caramelo ten os seus puntos e o seu ruído: celofán 2 (moi ruidoso), toffee 1 (discreto), menta 2 (quita moito picor), bombón de licor 3 (lento).",
"Os caramelos quitan o picor de gorxa. Se pica, podes carraspear (pouco ruído, pero hai que facelo moitas veces) ou tusir forte (moito ruído, pero quítase de vez). Se chega ao máximo: ataque de tose.",
"Cando che caian os mocos, sónate: suave (manter, lento e discreto) ou forte (un trompetazo rápido). Se non fas nada, irás sorbendo.",
"Se soa o móbil tes dúas saídas: <b>colgar</b> cun toque (volverán chamar) ou manter premido <b>modo avión</b> un par de segundos (non soa máis). Mentres o apagas tápalo coa man e soa menos: mellor nun forte.",
"Nas pausas entre movementos todo o mundo tose: aproveita para tusir, pero nada de papel. Nos aplausos finais, barra libre.",
"Cando tose quen tes ao carón tamén disimulas. Se molestas: primeiro «Chis!», logo vírase o director, despois vén o acomodador co aviso e, á segunda, á rúa (−50 % dos puntos)."],
keys:"Teclado (xogador/a 1): A caramelo (manter) · S carraspear · D tusir · F/G sonarse · H colgar · L avión (manter)",
hold:"Mantén premido",chew:"Chuchando…",carr:"Carraspear",tosF:"Tusir forte",panoS:"Sonarse suave",panoF:"Sonarse forte",
picor:"Picor",mocos:"Mocos",mol:"Molestia",ring:"Soa o móbil!",vib:"Vibra o móbil!",hang:"Colgar",paper:"Papeliño",silent:"Silencio",plane:"Modo avión",planeHold:"manter",unlocked:"Desbloqueado",
warn:"aviso",out:"Á rúa",pause:"Pausa entre movementos: tuse quen queira, pero nada de papel!",pauseShort:"PAUSA",applause:"Aplausos! Barra libre de papel",applauseShort:"APLAUSOS",tuning:"A orquestra afina…",
tChis:"Chis! A veciñanza mira a {n}",tUsher:"Un acomodador vai cara a {n}…",tUsherF:"Unha acomodadora vai cara a {n}…",tWarn:"Primeiro aviso para {n}!",tOut:"{n}, á rúa!",tSpared:"Falsa alarma con {n}",
tAttack:"Ataque de tose de {n}!",tPhone:"Soa o móbil de {n}!",tConductor:"O director virouse cara a {n}!",tSniff:"{n} sorbe os mocos…",tTrumpet:"{n} tocou a trompeta!",tBon:"{n} papou un bombón!",
endTitle:"Fin do concerto",win:"Gaña {n}!",tie:"Empate!",pts:"pts",candies:"caramelos",warns:"avisos",expelled:"expulsión −50 %",again:"Outra función",menu:"Menú",bot:"bot",you:"ti",playing:"aínda no concerto…",
name:"O teu nome",code:"Código da sala",create:"Crear sala",join:"Entrar",lobby:"Sala",share:"Comparte este código co resto. Cada quen entra desde o seu móbil.",waiting:"Agardando a que a persoa anfitriona comece…",
noRoom:"Non se puido conectar co modo en liña. Comproba a conexión e proba de novo, ou xoga neste dispositivo.",connecting:"Conectando…",badCode:"O código ten 4 letras ou números.",
inProgress:"Hai un concerto en curso. Entrarás no seguinte.",backLobby:"Volver á sala",leave:"Saír da sala",host:"anfitrión/a",outMe:"Á rúa! Agarda á fin do concerto.",full:"Clasificación",
candy:{violeta:"Caramelo de violeta",regaliz:"Pastilla de regaliz",toffee:"Toffee de manteiga",cafe:"Café con leite",limon:"Limón azucarado",menta:"Menta glacial",fresa:"Amorodo con nata",eucalipto:"Eucalipto",miel:"Caramelo de mel",bombon:"Bombón de licor",piruleta:"Piruleta",avoa:"O caramelo da avoa"},rar:["Común","Especial","Raro","Mítico"],noise:"ruído",needName:"Escribe o teu nome para o ranking.",roomFull:n=>`Sala chea (máximo ${n} persoas).`,tMyth:"{n} atopou o caramelo da avoa!",usherSay:"Chis…"},
es:{title:"¡Chis!",subtitle:"Caramelos en el concierto",program:"Sinfonía n.º 3 «La Insomne»",
modeLocal:"En este dispositivo",modeOnline:"En línea",players:"Jugadores/as",botsHint:"Las butacas libres las ocupa el vecindario (bots), que también compite.",
layout2:"Dos personas",facing:"Enfrentadas",together:"Juntas",duration:"Duración",short:"Corta (unos 3 min)",long:"Larga (unos 6 min)",start:"Empezar el concierto",play:"Jugar",daily:"Reto del día",ranking:"Ranking",today:"Hoy",always:"Siempre",save:"Guardar en el ranking",saved:"¡Guardado!",already:"Ya jugaste el reto de hoy: esta partida es de práctica.",dailyInfo:"El mismo concierto y los mismos caramelos para todo el mundo. Solo cuenta el primer intento del día.",noRank:"El ranking solo funciona en la versión publicada (acaramelados.vercel.app).",loading:"Cargando…",empty:"Todavía no hay puntuaciones.",back:"Volver",rankPos:"Estás en el puesto {n} de hoy",errSave:"No se pudo guardar. Vuelve a probar.",howTitle:"Cómo se juega",
how:["Mantén pulsado el caramelo para desenvolverlo. Cuanto más fuerte toque la orquesta, menos se oye el papel: mira la partitura y espera a los <b>f</b> y <b>ff</b>.",
"Cada caramelo tiene sus puntos y su ruido: celofán 2 (muy ruidoso), toffee 1 (discreto), menta 2 (quita mucho picor), bombón de licor 3 (lento).",
"Los caramelos quitan el picor de garganta. Si pica, puedes carraspear (poco ruido, pero hay que hacerlo muchas veces) o toser fuerte (mucho ruido, pero se quita de golpe). Si llega al máximo: ataque de tos.",
"Cuando se te caigan los mocos, suénate: suave (mantener, lento y discreto) o fuerte (un trompetazo rápido). Si no haces nada, irás sorbiendo.",
"Si suena el móvil tienes dos salidas: <b>colgar</b> con un toque (volverán a llamar) o mantener pulsado <b>modo avión</b> un par de segundos (no suena más). Mientras lo apagas lo tapas con la mano y suena menos: mejor en un fuerte.",
"En las pausas entre movimientos todo el mundo tose: aprovecha para toser, pero nada de papel. En los aplausos finales, barra libre.",
"Cuando tose quien tienes al lado también disimulas. Si molestas: primero «¡Chis!», luego se gira el director, después viene el acomodador con el aviso y, al segundo, a la calle (−50 % de los puntos)."],
keys:"Teclado (jugador/a 1): A caramelo (mantener) · S carraspear · D toser · F/G sonarse · H colgar · L avión (mantener)",
hold:"Mantén pulsado",chew:"Chupando…",carr:"Carraspear",tosF:"Toser fuerte",panoS:"Sonarse suave",panoF:"Sonarse fuerte",
picor:"Picor",mocos:"Mocos",mol:"Molestia",ring:"¡Suena el móvil!",vib:"¡Vibra el móvil!",hang:"Colgar",paper:"Papelito",silent:"Silencio",plane:"Modo avión",planeHold:"mantén",unlocked:"Desbloqueado",
warn:"aviso",out:"A la calle",pause:"Pausa entre movimientos: tose quien quiera, ¡pero nada de papel!",pauseShort:"PAUSA",applause:"¡Aplausos! Barra libre de papel",applauseShort:"APLAUSOS",tuning:"La orquesta afina…",
tChis:"¡Chis! El vecindario mira a {n}",tUsher:"Un acomodador va hacia {n}…",tUsherF:"Una acomodadora va hacia {n}…",tWarn:"¡Primer aviso para {n}!",tOut:"¡{n}, a la calle!",tSpared:"Falsa alarma con {n}",
tAttack:"¡Ataque de tos de {n}!",tPhone:"¡Suena el móvil de {n}!",tConductor:"¡El director se ha girado hacia {n}!",tSniff:"{n} sorbe los mocos…",tTrumpet:"¡{n} ha tocado la trompeta!",tBon:"¡{n} se ha zampado un bombón!",
endTitle:"Fin del concierto",win:"¡Gana {n}!",tie:"¡Empate!",pts:"pts",candies:"caramelos",warns:"avisos",expelled:"expulsión −50 %",again:"Otra función",menu:"Menú",bot:"bot",you:"tú",playing:"aún en el concierto…",
name:"Tu nombre",code:"Código de la sala",create:"Crear sala",join:"Entrar",lobby:"Sala",share:"Comparte este código con el resto. Cada cual entra desde su móvil.",waiting:"Esperando a que la persona anfitriona empiece…",
noRoom:"No se ha podido conectar con el modo en línea. Comprueba la conexión y vuelve a probar, o juega en este dispositivo.",connecting:"Conectando…",badCode:"El código tiene 4 letras o números.",
inProgress:"Hay un concierto en curso. Entrarás en el siguiente.",backLobby:"Volver a la sala",leave:"Salir de la sala",host:"anfitrión/a",outMe:"¡A la calle! Espera al final del concierto.",full:"Clasificación",
candy:{violeta:"Caramelo de violeta",regaliz:"Pastilla de regaliz",toffee:"Toffee de mantequilla",cafe:"Café con leche",limon:"Limón azucarado",menta:"Menta glacial",fresa:"Fresa con nata",eucalipto:"Eucalipto",miel:"Caramelo de miel",bombon:"Bombón de licor",piruleta:"Piruleta",avoa:"El caramelo de la abuela"},rar:["Común","Especial","Raro","Mítico"],noise:"ruido",needName:"Escribe tu nombre para el ranking.",roomFull:n=>`Sala llena (máximo ${n} personas).`,tMyth:"¡{n} ha encontrado el caramelo de la abuela!",usherSay:"Chis…"},
ca:{title:"Xit!",subtitle:"Caramels al concert",program:"Simfonia núm. 3 «La Insomne»",
modeLocal:"En aquest dispositiu",modeOnline:"En línia",players:"Jugadors/es",botsHint:"Les butaques lliures les ocupa el veïnat (bots), que també competeix.",
layout2:"Dues persones",facing:"Cara a cara",together:"Juntes",duration:"Durada",short:"Curta (uns 3 min)",long:"Llarga (uns 6 min)",start:"Començar el concert",play:"Jugar",daily:"Repte del dia",ranking:"Rànquing",today:"Avui",always:"Sempre",save:"Desar al rànquing",saved:"Desat!",already:"Ja has jugat el repte d'avui: aquesta partida és de pràctica.",dailyInfo:"El mateix concert i els mateixos caramels per a tothom. Només compta el primer intent del dia.",noRank:"El rànquing només funciona a la versió publicada (acaramelados.vercel.app).",loading:"Carregant…",empty:"Encara no hi ha puntuacions.",back:"Tornar",rankPos:"Ets a la posició {n} d'avui",errSave:"No s'ha pogut desar. Torna-ho a provar.",howTitle:"Com es juga",
how:["Mantén premut el caramel per desembolicar-lo. Com més fort toqui l'orquestra, menys se sent el paper: mira la partitura i espera els <b>f</b> i <b>ff</b>.",
"Cada caramel té els seus punts i el seu soroll: cel·lofana 2 (molt sorollós), toffee 1 (discret), menta 2 (treu molta picor), bombó de licor 3 (lent).",
"Els caramels treuen la picor de gola. Si pica, pots escurar-te la gola (poc soroll, però cal fer-ho moltes vegades) o tossir fort (molt soroll, però se'n va de cop). Si arriba al màxim: atac de tos.",
"Quan et caiguin els mocs, moca't: suau (mantenir, lent i discret) o fort (un cop de trompeta ràpid). Si no fas res, aniràs xuclant mocs.",
"Si sona el mòbil tens dues sortides: <b>penjar</b> amb un toc (tornaran a trucar) o mantenir premut <b>mode avió</b> un parell de segons (no sona més). Mentre l'apagues el tapes amb la mà i sona menys: millor en un fort.",
"A les pauses entre moviments tothom tus: aprofita per tossir, però res de paper. Als aplaudiments finals, barra lliure.",
"Quan tus qui tens al costat també dissimules. Si molestes: primer «Xit!», després es gira el director, després ve l'acomodador amb l'avís i, al segon, al carrer (−50 % dels punts)."],
keys:"Teclat (jugador/a 1): A caramel (mantenir) · S escurar · D tossir · F/G mocar-se · H penjar · L avió (mantenir)",
hold:"Mantén premut",chew:"Xuclant…",carr:"Escurar",tosF:"Tossir fort",panoS:"Mocar-se suau",panoF:"Mocar-se fort",
picor:"Picor",mocos:"Mocs",mol:"Molèstia",ring:"Sona el mòbil!",vib:"El mòbil vibra!",hang:"Penjar",paper:"Paperet",silent:"Silenci",plane:"Mode avió",planeHold:"mantén",unlocked:"Desbloquejat",
warn:"avís",out:"Al carrer",pause:"Pausa entre moviments: qui vulgui que tussi, però res de paper!",pauseShort:"PAUSA",applause:"Aplaudiments! Barra lliure de paper",applauseShort:"APLAUDIMENTS",tuning:"L'orquestra afina…",
tChis:"Xit! El veïnat mira {n}",tUsher:"Un acomodador va cap a {n}…",tUsherF:"Una acomodadora va cap a {n}…",tWarn:"Primer avís per a {n}!",tOut:"{n}, al carrer!",tSpared:"Falsa alarma amb {n}",
tAttack:"Atac de tos de {n}!",tPhone:"Sona el mòbil de {n}!",tConductor:"El director s'ha girat cap a {n}!",tSniff:"{n} xucla mocs…",tTrumpet:"{n} ha fet sonar la trompeta!",tBon:"{n} s'ha cruspit un bombó!",
endTitle:"Fi del concert",win:"Guanya {n}!",tie:"Empat!",pts:"pts",candies:"caramels",warns:"avisos",expelled:"expulsió −50 %",again:"Una altra funció",menu:"Menú",bot:"bot",you:"tu",playing:"encara al concert…",
name:"El teu nom",code:"Codi de la sala",create:"Crear sala",join:"Entrar",lobby:"Sala",share:"Comparteix aquest codi amb la resta. Cadascú entra des del seu mòbil.",waiting:"Esperant que l'amfitrió/ona comenci…",
noRoom:"No s'ha pogut connectar amb el mode en línia. Comprova la connexió i torna-ho a provar, o juga en aquest dispositiu.",connecting:"Connectant…",badCode:"El codi té 4 lletres o números.",
inProgress:"Hi ha un concert en curs. Entraràs al següent.",backLobby:"Tornar a la sala",leave:"Sortir de la sala",host:"amfitrió/ona",outMe:"Al carrer! Espera el final del concert.",full:"Classificació",
candy:{violeta:"Caramel de violeta",regaliz:"Pastilla de regalèssia",toffee:"Toffee de mantega",cafe:"Cafè amb llet",limon:"Llimona ensucrada",menta:"Menta glacial",fresa:"Maduixa amb nata",eucalipto:"Eucaliptus",miel:"Caramel de mel",bombon:"Bombó de licor",piruleta:"Piruleta",avoa:"El caramel de l'àvia"},rar:["Comú","Especial","Rar","Mític"],noise:"soroll",needName:"Escriu el teu nom per al rànquing.",roomFull:n=>`Sala plena (màxim ${n} persones).`,tMyth:"{n} ha trobat el caramel de l'àvia!",usherSay:"Xit…"},
eu:{title:"Ixo!",subtitle:"Gozokiak kontzertuan",program:"3. Sinfonia «Loezina»",
modeLocal:"Gailu honetan",modeOnline:"Sarean",players:"Jokalariak",botsHint:"Besaulki libreak bizilagunek (botek) hartzen dituzte, eta haiek ere lehiatzen dira.",
layout2:"Bi pertsona",facing:"Aurrez aurre",together:"Elkarrekin",duration:"Iraupena",short:"Laburra (3 min inguru)",long:"Luzea (6 min inguru)",start:"Kontzertua hasi",play:"Jolastu",daily:"Eguneko erronka",ranking:"Sailkapena",today:"Gaur",always:"Beti",save:"Sailkapenean gorde",saved:"Gordeta!",already:"Gaurko erronka jokatu duzu jada: partida hau praktika da.",dailyInfo:"Kontzertu bera eta gozoki berak denontzat. Eguneko lehen saiakera bakarrik zenbatzen da.",noRank:"Sailkapenak argitaratutako bertsioan bakarrik funtzionatzen du (acaramelados.vercel.app).",loading:"Kargatzen…",empty:"Oraindik ez dago puntuaziorik.",back:"Itzuli",rankPos:"Gaurko {n}. postuan zaude",errSave:"Ezin izan da gorde. Saiatu berriro.",howTitle:"Nola jokatu",
how:["Eutsi sakatuta gozokiari papera kentzeko. Orkestrak zenbat eta indartsuago jo, orduan eta gutxiago entzuten da papera: begiratu partiturari eta itxaron <b>f</b> eta <b>ff</b> uneei.",
"Gozoki bakoitzak bere puntuak eta zarata ditu: zelofana 2 (oso zaratatsua), toffee 1 (isila), menda 2 (azkura asko kentzen du), likore-bonboia 3 (motela).",
"Gozokiek eztarriko azkura kentzen dute. Azkura baduzu, eztarria garbitu dezakezu (zarata gutxi, baina askotan egin behar da) edo indarrez eztul egin (zarata handia, baina behingoz kentzen da). Gehienera iristen bada: eztul-erasoa.",
"Mukiak erortzen zaizkizunean, kendu itzazu: leun (eutsi, motel eta isil) edo indartsu (tronpeta-hots azkarra). Ezer egiten ez baduzu, zurrupatzen hasiko zara.",
"Mugikorrak jotzen badu, bi aukera: <b>eskegi</b> ukitu batez (berriro deituko dute) edo <b>hegaldi modua</b> sakatuta eduki bi segundoz (ez du gehiago joko). Itzaltzen duzun bitartean eskuaz estaltzen duzu eta gutxiago entzuten da: hobe forte batean.",
"Mugimenduen arteko etenaldietan denek egiten dute eztul: aprobetxatu eztul egiteko, baina paperik ez. Amaierako txaloetan, nahi beste.",
"Ondokoak eztul egiten duenean zu ere ezkutatzen zara. Molestatzen baduzu: lehenik «Ixo!», gero zuzendariak buelta ematen du, gero aretezaina abisuarekin eta, bigarrenean, kalera (puntuen % 50 galtzen da)."],
keys:"Teklatua (1. jokalaria): A gozokia (eutsi) · S garbitu · D eztula · F/G mukiak · H eskegi · L hegaldia (eutsi)",
hold:"Eutsi sakatuta",chew:"Txupatzen…",carr:"Eztarria garbitu",tosF:"Eztul indartsua",panoS:"Mukiak leun",panoF:"Mukiak indartsu",
picor:"Azkura",mocos:"Mukiak",mol:"Eragozpena",ring:"Mugikorra jotzen!",vib:"Mugikorrak dardara!",hang:"Eskegi",paper:"Papera",silent:"Isilean",plane:"Hegaldi modua",planeHold:"eutsi",unlocked:"Desblokeatuta",
warn:"abisua",out:"Kalera",pause:"Mugimenduen arteko etenaldia: eztul egin nahi duenak egin dezala, baina paperik ez!",pauseShort:"ETENALDIA",applause:"Txaloak! Papera nahi beste",applauseShort:"TXALOAK",tuning:"Orkestra afinatzen…",
tChis:"Ixo! Bizilagunak begira: {n}",tUsher:"Aretezaina badator: {n}…",tUsherF:"Aretezaina badator: {n}…",tWarn:"Lehen abisua: {n}!",tOut:"{n}: kalera!",tSpared:"Alarma faltsua: {n}",
tAttack:"Eztul-erasoa: {n}!",tPhone:"Mugikorra jotzen: {n}!",tConductor:"Zuzendariak buelta eman du: {n}!",tSniff:"Mukiak zurrupatzen: {n}…",tTrumpet:"Tronpeta-hotsa: {n}!",tBon:"Bonboia irentsi du: {n}!",
endTitle:"Kontzertuaren amaiera",win:"Irabazlea: {n}!",tie:"Berdinketa!",pts:"pt",candies:"gozoki",warns:"abisu",expelled:"kanporaketa −% 50",again:"Beste emanaldi bat",menu:"Menua",bot:"bot",you:"zu",playing:"oraindik kontzertuan…",
name:"Zure izena",code:"Gelaren kodea",create:"Gela sortu",join:"Sartu",lobby:"Gela",share:"Partekatu kode hau besteekin. Bakoitza bere mugikorretik sartzen da.",waiting:"Antolatzaileak hasi arte itxaroten…",
noRoom:"Ezin izan da sareko modura konektatu. Egiaztatu konexioa eta saiatu berriro, edo jokatu gailu honetan.",connecting:"Konektatzen…",badCode:"Kodeak 4 letra edo zenbaki ditu.",
inProgress:"Kontzertu bat abian da. Hurrengoan sartuko zara.",backLobby:"Gelara itzuli",leave:"Gelatik irten",host:"antolatzailea",outMe:"Kalera! Itxaron kontzertuaren amaierara.",full:"Sailkapena",
candy:{violeta:"Bioleta-gozokia",regaliz:"Erregaliz pastilla",toffee:"Gurin-toffee",cafe:"Esnedun kafea",limon:"Limoi azukreduna",menta:"Menda izoztua",fresa:"Marrubia esne-gainarekin",eucalipto:"Eukaliptoa",miel:"Ezti-gozokia",bombon:"Likore-bonboia",piruleta:"Piruleta",avoa:"Amonaren gozokia"},rar:["Arrunta","Berezia","Bitxia","Mitikoa"],noise:"zarata",needName:"Idatzi zure izena sailkapenerako.",roomFull:n=>`Gela beteta (gehienez ${n} pertsona).`,tMyth:"Amonaren gozokia aurkitu du: {n}!",usherSay:"Ixo…"}
};
const FLAGS={
gl:'<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#fff"/><path d="M0 0H5L30 16.7V20H25L0 3.3Z" fill="#0b9ad6"/></svg>',
ca:'<svg viewBox="0 0 30 18"><rect width="30" height="18" fill="#fcdd09"/>'+[2,6,10,14].map(y=>`<rect y="${y}" width="30" height="2" fill="#da121a"/>`).join('')+'</svg>',
eu:'<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#d52b1e"/><path d="M0 0L30 20M30 0L0 20" stroke="#009b48" stroke-width="3"/><path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="3"/></svg>',
es:'<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#aa151b"/><rect y="5" width="30" height="10" fill="#f1bf00"/></svg>'};
const LANGS=['gl','ca','eu','es'];
let lang='gl';
try{const l=localStorage.getItem('chis-lang');if(LANGS.includes(l))lang=l;}catch(e){}
const t=(k,n)=>{let s=T[lang][k]??T.gl[k];if(n!==undefined)s=s.split('{n}').join(n);return s;};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function applyLang(){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=t(el.dataset.i));
  $('howList').innerHTML=T[lang].how.map(x=>`<li>${x}</li>`).join('');
  document.title=t('title')+' · '+t('subtitle');
  document.querySelectorAll('#langs button').forEach(b=>b.classList.toggle('sel',b.dataset.l===lang));
  if(document.querySelector('#lobby.on')) renderLobby();
  if(typeof refreshDailyBtn==='function'&&document.getElementById('dailyBtn'))refreshDailyBtn();
}
$('langs').innerHTML=LANGS.map(l=>`<button data-l="${l}" aria-label="${l}">${FLAGS[l]}</button>`).join('');
$('langs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const box=$('langs');if(!box.classList.contains('open')){box.classList.add('open');return;}box.classList.remove('open');lang=b.dataset.l;try{localStorage.setItem('chis-lang',lang)}catch(e){}applyLang();});
