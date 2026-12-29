# Chis! · Caramelos no concerto

Xogo web en pixel art: persoas maiores comendo caramelos nun concerto de música clásica sen que as pillen.
Publicado en acaramelados.vercel.app · by ancho

## Estrutura

- `index.html` — a páxina (só HTML: pantallas e botóns).
- `css/estilo.css` — todo o deseño.
- `js/` — o código, por partes (cárganse nesta orde):
  - `textos.js` — textos en galego, castelán, catalán e éuscaro, e bandeiras.
  - `config.js` — caramelos, nomes, menú de partida.
  - `son.js` — música e sons sintetizados.
  - `concerto.js` — xeración do concerto (matices, pausas, aplausos).
  - `graficos.js` — iconas, caramelos, efectos, decorado e rutas das imaxes.
  - `xogadores.js` — regras: picor, mocos, móbil, molestia, bots e acomodadores.
  - `sala.js` — patio de butacas, orquestra e paneis de xogo.
  - `partida.js` — inicio da partida, bucle, debuxo (director, diagrama de intensidade) e final.
  - `ranking.js` — reto do día e ranking (Supabase).
  - `enlinha.js` — modo en liña (Supabase Realtime, proxecto `xogos`).
  - `extras.js` — caixa de caramelos, medallas e consellos da primeira partida.
  - `inicio.js` — eventos xerais e arranque.
- `img/` — gráficos: público, director, acomodadores, orquestra, butaca, título, e as carpetas `caramelos/`, `iconos/`, `efectos/`, `decorado/`.
- `audio/musica/` — a orquestra gravada: tres movementos, en versión curta (`c`) e longa (`l`), con dúas capas sincronizadas (`p` suave, `f` tutti) que o xogo mestura segundo o matiz.
- `audio/fx/` — papel dos caramelos por materiais (celofán, papel, prata, lata), dentes, toses, espirros, afinación e aplausos.
- `favicon.png` — icona da pestana.
- `chis_scores.sql` — SQL da táboa do ranking (`chis_scores`) en Supabase `xogos`.

## Supabase

Proxecto `xogos`. O modo en liña só usa presenza (sen táboas). O ranking usa a táboa `chis_scores` (executar `chis_scores.sql` unha vez no SQL Editor).

- `ranking.html` — ranking do reto do día para o panel de Cagando. **Non borrar.**

## Créditos de son

- Música (dominio público), tres obras por movemento, escollidas pola semente do concerto:
  - I: Beethoven, Sinfonía n.º 5; Mozart, *Eine kleine Nachtmusik*; Mozart, Sinfonía n.º 25.
  - II: Beethoven, Sinfonía n.º 7; Pachelbel, Canon; Grieg, «A morte de Åse» (*Peer Gynt*).
  - III: Grieg, «Na gruta do rei da montaña» e «Danza de Anitra» (*Peer Gynt*); Mozart, obertura d'*A frauta máxica*.
- Partituras: Mutopia Project (CC0), arranxadas e recortadas para o xogo. A do Canon é de Michael Fischer v. Mollard, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), con cambios (instrumentación e recorte).
- Mostras de orquestra: VSCO 2 Community Edition, Versilian Studios (CC0).
- Toses, espirros e aplausos: gravacións CC0 de Freesound (sagetyrtle, Sempoo, bowlingballout, aneolus, jyoung20, loisgwenllian, tgfcoder, poorenglishjuggler, qubodup, pikachu09, Bramdv, oldedgar, Huminaatio, domvoice, Zajjman, Clagnut, issalcake, dianadesim, toiletrolltube), a través de ESC-50.
- Papel de caramelo, gravacións CC0 cortadas en xestos: Freesound (timgormly 142592, Hankof 655630, esperri 119142, razrox 197179, Bash360 214854), Spring Spring (OpenGameArt) e PDsounds. Móbil: jourblue (344365). Trabadas: LilMati (348112), Borgory (548367).
- Roncos: Freesound CC0 (sirplus, Erik Pritzens, trentbh), a través de ESC-50.
- Caixiña de lata, dentes e chupadas: síntese propia.

## Convites á sala

A sala amosa un QR e un botón «Convidar» coa ligazón `?sala=CÓDIGO`, que abre o xogo co código xa posto. O código está en `js/melloras.js` (tamén a pausa, o programa de man, a crítica e o botón de compartir o reto).
