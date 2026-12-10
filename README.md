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
  - `inicio.js` — eventos xerais e arranque.
- `img/` — gráficos: público, director, acomodadores, orquestra, butaca, título, e as carpetas `caramelos/`, `iconos/`, `efectos/`, `decorado/`.
- `audio/` — mostras da orquestra (VSCO 2 Community Edition, dominio público CC0, vía tonejs-instruments). Os efectos (tose, mocos, celofán…) sintetízanse en `js/son.js`.
- `favicon.png` — icona da pestana.
- `chis_scores.sql` — SQL da táboa do ranking (`chis_scores`) en Supabase `xogos`.

## Supabase

Proxecto `xogos`. O modo en liña só usa presenza (sen táboas). O ranking usa a táboa `chis_scores` (executar `chis_scores.sql` unha vez no SQL Editor).
