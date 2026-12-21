# Convencions del lloc

- Cada pàgina HTML nova ha de portar, just abans de `</head>`, el comptador de visites:
  `<script data-goatcounter="https://ildemoralesmates.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>`
- Afegir cada recurs nou a `index.html` (targeta) i a `sitemap.xml`.
- **Últimes pàgines afegides:** la portada mostra les 8 pàgines amb la data més recent de `novetats.json` (un bloc que el llig amb `fetch`; sense el fitxer no apareix). Cada vegada que s'afegeix un recurs nou **o es retoca** un d'existent, cal actualitzar-lo: `python3 tools/novetats.py <slug>` (retocat: data = avui i puja al capdamunt) o `python3 tools/novetats.py <slug> --t "Títol" --d "Descripció breu" --cat <id>` (nou). La data és la del dia en què es fa el canvi, no la de modificació del fitxer. La descripció és d'una frase (~100 caràcters). Només compta un canvi de contingut: no s'actualitza per canvis massius de manteniment (llicència, comptador, estils comuns). `python3 tools/novetats.py --check` avisa de recursos de la portada que falten al JSON.
- Cada entrada de `RES` a `index.html` du metadades per als filtres de la portada, just després de `href`:
  - `niv`: llista de nivells entre `Primària`, `1r ESO`, `2n ESO`, `3r ESO`, `4t ESO`, `Batxillerat`. Si s'omet o és `[]`, el recurs és general i apareix en tots els nivells d'ESO i Batxillerat (no en Primària).
  - `bloc`: només per als recursos de mates, un dels blocs del currículum: `Numèric`, `Algebraic`, `Funcions`, `Espacial i geometria`.
  - `tipus`: llista entre `Simulador`, `Full de treball`, `Línia del temps`, `Joc`, `Aventura`.
  - El buscador de la portada indexa `t`, `d`, `tag`, `sub`, nom de categoria, `niv`, `bloc` i `tipus` (sense accents ni majúscules): convé que el text de la targeta continga els mots que un company buscaria.
  - Si cal un valor nou, afegir-lo també a les constants `NIVELLS`, `BLOCS` o `TIPUS` del script de la portada; si no, el filtre no el mostrarà.
  - `ic`: nom de la icona de la targeta, una clau de l'objecte `IC` del script de la portada (icones de línia, `viewBox` 24, trac 2). Cada recurs en du una de pròpia; si falta, la targeta mostra el `glyph`. Per a una icona nova, afegir-ne el contingut SVG a `IC`.
- La portada té una pestanya per matèria (`CATS`), cadascuna amb el seu color (`--c-<id>`, `--t-<id>`, també en mode fosc) i la seua icona: Matemàtiques, Física, Química, Biologia, Geologia, Geografia (`id: 'geo'`), Cultura (`id: 'curio'`) i Contes (`id: 'misc'`; aventures per a xiquets). Els ids no es canvien per no trencar enllaços (`#cat=misc`). Una matèria nova necessita color, icona i entrada a `CATS`.
- Els subtítols (`sub`) només es mostren quan agrupen més d'una targeta dins de la matèria.

# Versions en castellà (`es/`)

- L'original valencià (`<recurs>/index.html`) és l'única font. **No s'edita mai `es/` a mà.**
- Les traduccions estan en `i18n/es/<recurs>.json` com a parells `[text valencià exacte, text castellà]`.
- Després de canviar un original o una traducció: `python3 tools/genera_es.py` (regenera `es/` i el sitemap; avisa de textos no trobats o de restes de valencià).
- Per a traduir un recurs nou: a l'original, afegir els `<link rel="alternate" hreflang>` (ca, es, x-default), embolicar l'enllaç `.back` en `<nav class="navtop">` amb `<a class="lang" href="../es/<recurs>/" hreflang="es" lang="es">Castellano</a>` i els estils `.navtop`/`.lang` (vegeu `thales/`), crear el JSON i executar l'script.

# Simuladors bilingües (Punnett, models atòmics, lleis dels gasos, selecció natural)

- Estan en `genetica-punnett/`, `models-atomics/`, `lleis-gasos/`, `seleccio-natural/` i en `es/<mateix nom>/`. **No s'editen a mà**: són generats.
- La font és `tools/simuladors/src/` (`*.src.html` + `common.css`/`common.js`); cada simulador du un diccionari `I18N` amb `ca` i `es`.
- Després de canviar una font: `python3 tools/simuladors/genera.py` (cal Playwright). Escriu les dues versions amb el text també en l'HTML estàtic, `canonical` i `hreflang`.
- El sitemap d'aquestes 8 URLs es manté a mà (ja hi són). `tools/genera_es.py` no els toca.

# Regla general per a TOTS els recursos interactius nous (simuladors i animacions)

- Sempre bilingües: valencià (`/<slug>/`) i castellà (`/es/<slug>/`), amb **URL pròpia per idioma**, text escrit també en l'HTML estàtic (no només omplit per JS), `canonical`, `hreflang` ca/es/x-default i les dues URLs al `sitemap.xml`. Un selector que només canvia el text dins la pàgina no posiciona en Google.
- El text es redacta **una sola vegada** per idioma, dins un diccionari `I18N = {ca:{…}, es:{…}}` de la font; no es dupliquen parells en JSON a banda.
- Les fonts viuen a `tools/simuladors/src/` i les pàgines es generen amb `python3 tools/simuladors/genera.py` (afegir el nou recurs al `MAP` de `genera.py`). Mai s'editen les pàgines generades a mà.
- Per a cada recurs nou: targeta a `index.html`, les dues URLs al `sitemap.xml`, comptador GoatCounter, enllaç de tornada a la portada i verificar amb Playwright (sense errors de JS, text estàtic = text renderitzat, mode fosc i mòbil de 390 px).
- **Maquetació:** el dibuix (canvas) a l'esquerra i els números, missatges i càlculs en un panell a la dreta, perquè es vegen alhora sense fer scroll en un portàtil de 1366 × 768 o a la pissarra digital. Patró de referència: `.simgrid` / `.side` de `tools/simuladors/src/rectangles.src.html` (columnes `minmax(0,1.45fr) minmax(15rem,1fr)`; per davall de 820 px el panell passa baix del dibuix).
- Les pàgines estàtiques sense JS poden seguir el flux antic de `tools/genera_es.py` (JSON de parells).

# Animacions amb passos i predicció (meiosi, osmosi-difusio, fotosintesi-respiracio)

- Fonts a `tools/simuladors/src/` (`meiosi.src.html`, `osmosi.src.html`, `fotosintesi.src.html`) amb el motor de passos compartit `steps.js`/`steps.css` (es crida des de `build.py` amb `/*@STEPS_JS@*/` i `/*@STEPS_CSS@*/`). Cada pas té text, pregunta de predicció (`<id>.q/.o0../.why`) i pregunta per a pensar (`<id>.tq/.th`) dins el diccionari `I18N`. Es generen amb `python3 tools/simuladors/genera.py`; no s'editen les pàgines generades.
- Les targetes i les 6 URLs del sitemap es mantenen a mà (ja hi són).

# Química interactiva (estats-materia, ajust-reaccions, dissolucions, mescles-separacio)

- Pàgines generades (va + es) amb `python3 tools/quimica/publica.py`; font a `tools/quimica/` (`sims/<slug>/strings.json` amb `va`/`es`, `body.html`, `sim.js`, `sim.css`). **No s'editen a mà.** Comptador GoatCounter i `base_url` ja configurats a `tools/quimica/config.json`.
- Les targetes i les 8 URLs del sitemap es mantenen a mà (ja hi són); `tools/genera_es.py` no els toca.

# Secció «Raona-ho» (activitats de raonament dins l'animació)

- Motor compartit: `tools/simuladors/src/raona.js` + `raona.css` (es criden des de `build.py` amb `/*@RAONA_JS@*/`, `/*@RAONA_CSS@*/` i `<!--@RAONA@-->`; el marcat va després de la targeta del simulador). Ja el fan servir engranatges, zoom, potències, arrel, rebaixes i  i tir parabòlic (`tir.src.html`), lleis de Kepler (`kepler.src.html`) i muntanya russa (`muntanya.src.html`, amb el seu motor de física i preguntes de la vagoneta) (`rectangles.src.html` du la mateixa idea escrita a mà).
- Cada animació només aporta contingut: `RZ.init({F, sim, M, S, E, D})` abans de `const QDATA` i les cadenes al seu `I18N` (ca i es). Quatre pestanyes: **M** missions inverses (`chk(v)` torna `null` o `{k,p}`), **S** sempre/de vegades/mai (`ans` `S|D|M`; si és `D` demana contraexemple amb `f`+`cx`), **E** qui té raó (`who` 0/1/2/3 i la raó correcta sempre és `w0`; ordre barrejat en pantalla), **D** decideix (camps `f`, opcions `chips`).
- Claus per tasca `<id>`: `.q`, `.more`, `.h`/`.e` (S), `.ctx .n0 .n1 .s0 .s1 .w0 .w1 .w2 .frame .model` (E), `.l0..` (camps de D). Els textos comuns (títols, «Missió», «Mostra-ho al simulador»…) els posa el motor; no es repeteixen.
- Cada tasca amb botó «Mostra-ho al simulador» ha de carregar el cas al dibuix (`sim`). Regles de contingut: respostes úniques o rangs comprovables per codi, errors típics reals d'1r ESO, una pregunta `.more` que obligue a generalitzar. Es prova amb Playwright: cada tasca bé i mal, ca i es, sense claus sense traduir.

# Tecnologia (pestanya `tecno`, 8 animacions `tec-*`)

- Fonts a `tools/simuladors/src/tec-*.src.html` (engr, mec, pal, circ, sim, res, rob, vist) amb ajudes compartides `tec.js` (`TEC.cv`, `TEC.loop`, `TEC.seg`, `TEC.gear`…) i `tec.css` (`.simgrid`, `.side`, `.kv`…), cridades des de `build.py` amb `/*@TEC_JS@*/` i `/*@TEC_CSS@*/`. Es generen amb `python3 tools/simuladors/genera.py`; no s'editen les pàgines generades.
- **Totes porten «Raona-ho»** (regla general: cada animació nova, siga de la matèria que siga). La funció `ld(...)` de cada font carrega un cas al simulador des de les tasques; es prova amb Playwright (cada tasca bé i mal, ca i es, sense claus sense traduir).
- Les targetes (matèria `tecno`) i les 16 URLs del sitemap es mantenen a mà (ja hi són).


# Puzle del mapa d'Espanya (`puzle-mapa-espanya`, matèria `geo`)

- Font: `tools/simuladors/src/mapa.src.html` (amb «Raona-ho»); es genera amb `python3 tools/simuladors/genera.py` com els altres simuladors.
- La geometria és `tools/simuladors/src/mapa.geo.js`, generada (no s'edita a mà) per `python3 tools/simuladors/geo/mapa_espanya.py <ne_10m_admin_1_states_provinces.geojson>` a partir de Natural Earth (domini públic). `build.py` l'insereix amb `/*@INC:mapa.geo.js@*/` (qualsevol font pot incloure un fitxer de `src/` així).
- La targeta i les 2 URLs del sitemap es mantenen a mà (ja hi són).

# Aventures interactives bilingües amb URL pròpia (`numeros-perduts`)

- Font: `tools/aventures/<slug>.src.html` (HTML autònom de l'aventura, amb selector VAL/CAS intern). Les pàgines `<slug>/index.html` i `es/<slug>/index.html` són **generades** amb `python3 tools/aventures/genera.py [slug]` (cal Playwright); no s'editen a mà. El generador afegeix canonical, hreflang ca/es/x-default, og, GoatCounter i la portada de l'aventura com a HTML estàtic; el selector d'idioma navega a l'altra URL i `?lang=es` redirigeix.
- Una aventura nova: afegir-la al diccionari `AVENTURES` de `genera.py`, targeta a `index.html`, entrada (sense `url`) a `i18n/portada-es.json` + `python3 tools/genera_portada_es.py`, les dues URLs al `sitemap.xml` amb hreflang i `tools/novetats.py`.
- Les aventures anteriors (`ultima-senyal`, `maquina-temps-*`) segueixen en una sola URL amb `?lang=es`.

# Portada en castellà (`es/index.html`)

- `es/index.html` és generat: **no s'edita a mà**. Es crea amb `python3 tools/genera_portada_es.py` a partir de `index.html` (estructura, filtres i codi) i `i18n/portada-es.json` (matèries `cats`, subtítols `subs` i, per recurs, `t`, `d`, `tag` i `nv`). `--check` només comprova si cal regenerar.
- Només hi apareixen els recursos que tenen `es/<recurs>/` o una entrada amb `url` al JSON (pàgines bilingües en una sola URL, com `ultima-senyal` i `maquina-temps-engranatges`: s'enllacen amb `?lang=es`, que fa que s'òbrin en castellà); Cultura i Contes no tenen pestanya fins que hi haja un recurs en castellà. Un recurs castellà nou **sense** entrada al JSON no apareix i l'script ho avisa.
- Cada vegada que es canvie `index.html` (targetes, filtres, text) o s'afegisca/traduïsca un recurs: actualitzar `i18n/portada-es.json` si cal i executar l'script. També actualitza el sitemap (portada ca + es amb `hreflang`).
- `nv` és la frase curta del bloc «Últimes pàgines» en castellà; si es canvia la descripció a `novetats.json`, convé revisar-la.

# Jocs d'aula (pestanya `jocs`: `hexaciencia`, `bingo-resultats` i els jocs arcade de monomis)

- Fonts a `tools/jocs/` (`hexaciencia.src.html`, `bingo.src.html`, HTML autònom amb diccionari `I18N` ca/es). Les pàgines `<slug>/index.html` i `es/<slug>/index.html` són **generades** amb `python3 tools/jocs/genera.py [slug]` (cal Playwright); no s'editen a mà. El generador afig canonical, hreflang, og, GoatCounter, enllaç ⌂ a la portada i la pantalla inicial com a HTML estàtic; l'idioma el fixa la URL i el selector VAL/CAS canvia el text sense perdre la partida (i actualitza la URL).
- Un joc nou: afegir-lo al diccionari `JOCS` de `genera.py` (les fonts noves porten els marcadors `<!--@HOME@-->`, `/*@URL@*/` i `let lang = 'ca';`; la pantalla inicial va dins `<div id="setup" class="overlay">`), targeta a `index.html` (`cat: 'jocs'`), entrada a `i18n/portada-es.json` + `python3 tools/genera_portada_es.py`, les dues URLs al `sitemap.xml` amb hreflang i `tools/novetats.py`.

- **Jocs arcade de monomis** (`monomis-en-orbita`, `monomis-a-la-fuga`, `fabrica-de-monomis`, `monosalt`, `defensa-monomial`): fonts `tools/jocs/<slug>.src.html` (HTML autònom, canvas, diccionari `TX` amb `es` i `ca`) i entrada amb `"arcade": True` a `JOCS` de `genera.py`. Marcadors: `let lang = 'ca';`, `/*@URL@*/` dins `setLang(l)`, `/*@TITLES@*/null` (títol de pestanya en els dos idiomes), `<!--@HOME@-->` (⌂ a la barra `#tb`) i la pantalla inicial `#ovStart .panel`, que el generador torna a escriure com a HTML estàtic. El rànquing local usa la clau `jocs_<slug>_3min_hs` (una per joc); el nom del jugador i el so es comparteixen entre jocs. Es prova amb Playwright (ca i es, teclat i mòbil de 390 px, sense errors de JS).
  - Partides de 3 minuts sense vides: cada errada o monomi que s'escapa resta 3 s (`GAME`, `PENALTY`, `tickClock`, `timeUp`). Nivell adaptatiu (`adapt`: +1 amb `UP` encerts nets, −1 amb 2 fallades seguides) i resum d'errades al final (`errHTML`). La velocitat puja amb el temps de partida, no amb el nivell.
  - Els quatre jocs de carrils/plataformes comparteixen el mateix generador per a 2n d'ESO (`makeQ`, 6 nivells: sumes i restes → amb signes → productes → amb signes → divisions → dues variables). Cada distractor du el tipus d'error (`s` signes, `l` part literal en sumar/restar, `c` coeficients, `x` exponents, `k` càlcul; `t` = no arribar a temps). Si es canvia el generador, cal canviar-lo en els quatre fitxers. Defensa monomial manté el seu generador (5 nivells) i classifica l'errada amb `errKind`.
- **Jocs de sumes de 4t de Primària** (`tetris-de-sumes`, `defensa-de-sumes`, `defensa-de-sumes-contrarellotge`, `triples-de-sumes`, `triples-de-restes`): mateixa estructura que els arcade de monomis (font `tools/jocs/<slug>.src.html`, entrada amb `"arcade": True` a `JOCS`, mateixos marcadors). Partides finites (Triples: 4 quarts d'1 min; Tetris: 4 min; Defensa: aguanta 4 min amb 5 cors que no es recuperen; Defensa contrarellotge és la mateixa amb −3 s per cada tret equivocat i font pròpia) i 6 nivells adaptatius (`genAB`/`genSum`: de desenes rodones a centenes ± dues xifres portant-ne; +1 amb 4 encerts nets, −1 amb 2 fallades seguides). Els distractors porten el tipus d'error (`p` portar-ne, `d`, `u`, `c`) i la pantalla final en fa el resum. Si es canvien, regenerar amb `python3 tools/jocs/genera.py <slug>`. Targetes amb `niv: ['Primària']`.

- **Stop** (`stop-categories`, font `tools/jocs/stop.src.html`): dos modes (`paper`, la pantalla només fa d'àrbitre; `screen`, s'escriu per torns i les repetides es detecten soles). Una categoria nova: clau `c_<id>` en els dos idiomes, `<id>` a `PRESET` o `EXTRA` i, si es vol el botó «Una idea?», una paraula per lletra a `IDEES` (ca i es, en l'ordre de `BL`; `-` si no n'hi ha).

# Xifres i lletres (`xifres-i-lletres`, matèria `jocs`): diccionari opcional

- Font: `tools/simuladors/src/xifres.src.html` (amb «Raona-ho»); es genera amb `python3 tools/simuladors/genera.py xifres`.
- La prova de lletres busca paraules si existeix `xifres-i-lletres/diccionari-ca.txt` (valencià) o `xifres-i-lletres/diccionari-es.txt` (castellà; la pàgina `es/` el llig de la mateixa carpeta). Sense el fitxer, el joc funciona igual i la paraula la valida el professor.
- Format: text UTF-8, una paraula per línia, amb formes flexionades (plurals, conjugacions). Les línies que comencen per `#` s'ignoren; s'accepta `paraula/FLAGS` (es talla en `/`); es descarten les de més de 9 lletres, les que duen espais, guions, apòstrofs o punts i els noms propis (Inicial majúscula). Els accents es normalitzen (es conserven Ñ i Ç; `l·l` compta com dues L).
- Els dos diccionaris publicats són **generats** (no s'editen a mà) amb `python3 tools/simuladors/dicc/genera_diccionaris.py <catalan-dict-tools> <LibreOffice-dictionaries>` a partir de les formes de Softcatalà (LGPL 2.1 / GPL 2, amb el DNV; amb totes les formes dialectals: valencianes, centrals i balears, que no s'han de llevar) i del Hunspell `es_ES` de RLA-ES expandit (GPL 3 / LGPL 3 / MPL 1.1); la capçalera `#` de cada fitxer en diu la font i la llicència. Per a llevar o afegir paraules, tocar les llistes `STOP_*` o el filtre de l'script i regenerar.
- Amb diccionari: botó «Mostra les millors paraules», avís de si la paraula de cada equip és al diccionari (el professor continua decidint) i recompte d'ordenacions possibles. Es prova servint el lloc per HTTP (amb `file://` no es carrega).

# Geometria amb passos (`cossos-geometrics-volums`, `moviments-pla`)

- Fonts `tools/simuladors/src/cossos.src.html` i `moviments.src.html`, amb el motor de passos (`steps.js`) i «Raona-ho»; es generen amb `python3 tools/simuladors/genera.py cossos moviments`. No s'editen les pàgines generades.
- `cossos`: canvas amb projecció 3D pròpia (cares que es despleguen: `prismFaces`, `pyrFaces`, `coneFaces`; el cilindre és un prisma de 48 costats) i pestanya «💧 Aigua» (con→cilindre, piràmide→prisma, esfera→cilindre). `moviments`: SVG amb quadrícula de −9 a 9, vèrtexs i centre arrossegables, taula de coordenades al panell i botó «Continua des de la imatge» per a encadenar moviments. En tots dos, `ld(...)` carrega un cas des de les activitats.
- Les targetes i les 4 URLs del sitemap es mantenen a mà (ja hi són).

# Interpretació de gràfiques (`interpretar-grafiques`, `de-la-grafica-a-la-historia`)

- Fonts `tools/simuladors/src/grafiques.src.html` i `grafhist.src.html`, amb «Raona-ho»; es generen amb `python3 tools/simuladors/genera.py grafiques grafhist`. No s'editen les pàgines generades.
- `grafiques` (història → gràfica): 9 històries `SC` amb trams `{d, y, e}` i escenes `road`/`tank`/`gauge`/`dial`; modes «Mira la història», «Tria la gràfica» (distractors generats per mutació dels trams) i «Construeix-la». `grafhist` (gràfica → història): famílies `FAM` de 4 històries semblants (frases per tram) amb justificació del tram on falla cada descartada, i moviments `MOT` amb les gràfiques de distància i velocitat. En tots dos, `load`/`loadA`/`loadB` carreguen un cas des de les activitats.
- Les targetes i les 4 URLs del sitemap es mantenen a mà (ja hi són).

# Unitats didàctiques per a projectar (`ud3-proporcionalitat-percentatges`, matèria `mates`)

- Una pàgina per sessió (`sessio-N.html`, `sa-1.html`…`sa-5.html` per a la situació d'aprenentatge, `repas.html`, `ampliacio.html`) i un índex, **només en valencià** (decisió del professor). Són **generades**: no s'editen a mà.
- El text ve del dossier en paper (mateixa font): `dossier.js` amb `WEB=1` escriu `content.json` `ampliacio.js` amb `WEB=1` escriu `ampliacio.json` i la SA ve de `sa.json`, el mateix JSON que genera els documents de la SA (els scripts del kit són fora del repositori). El que només és web (pla de minuts, pàgines del dossier, animacions, figures SVG i tasques «Raona-ho») està a `tools/unitats/ud3/extras.js`.
- Regenerar: `OUTDIR=ud3-proporcionalitat-percentatges node tools/unitats/ud3/build.js` (des de l'arrel). Mode projecció: ▶/AvPàg revela el pas següent i, quan no en queden, passa a la pantalla següent.
- La targeta (tipus `Unitat didàctica`, icona `ud`) i les 15 URLs del sitemap es mantenen a mà (ja hi són).

# De l'enunciat a l'equació (`enunciat-equacio`, matèria `mates`)

- Font: `tools/simuladors/src/enunciats.src.html` (amb «Raona-ho»); es genera amb `python3 tools/simuladors/genera.py enunciats`. No s'editen les pàgines generades.
- Quatre modes: «Tradueix» (plantilles `TR`), «Planteja» i «Caça l'error» (plantilles de problemes `TP`, compartides: incògnita, traduccions `fr`, equacions `eq` i errors típics `er` de cada pas) i «Al revés» (famílies `RV`). Les respostes es comproven per equivalència numèrica (expressions iguals en diversos punts; equacions proporcionals), no per text. `loadP(id, base)` i `loadT(id, p)` carreguen un cas des de les activitats.
- La targeta (icona `wordeq`) i les 2 URLs del sitemap es mantenen a mà (ja hi són).

# Rectes en l'espai (`rectes-espai`, matèria `mates`)

- Font: `tools/simuladors/src/rectes3d.src.html` (amb «Raona-ho»); es genera amb `python3 tools/simuladors/genera.py rectes3d`. No s'editen les pàgines generades.
- 14 passos (`STEPS`, textos `s0`…`s13` de l'`I18N`) amb reproducció automàtica, més el mode lliure (`s14`, objecte `Fr`). Motor 3D propi en canvas: cada pas torna un diccionari d'objectes (`line`, `vec`, `plane`, `box`, `dron`…) i el canvi de pas els interpola. Els vectors van en negreta amb fletxa (`vv()`). `ld(...)` carrega dues rectes, o una recta i un punt, des de les activitats.
- Pestanya «Problemes PAU» (`ch6`, pas `pau`, darrere del mode lliure): 8 problemes de la fitxa PAU de la UD6 (`PB`, números de la fitxa en paper) amb predicció, escena 3D, lliscador als de paràmetre i la resolució en un `<details>` tancat d'entrada; els càlculs del panell només apareixen quan s'encerta la predicció o s'obri la resolució. Textos a `PAUTX` (claus `pq<n>.*`, ca i es).
- La targeta (icona `skew`) i les 2 URLs del sitemap es mantenen a mà (ja hi són).

# Enllaç químic i Lewis/TRPECV (`enllac-quimic`, `lewis-trpecv`, matèria `quimica`)

- Fonts `tools/simuladors/src/enllac.src.html` + `enllac.sim.js` i `lewis.src.html` + `lewis.sim.js` (textos a l'`.src.html`, codi al `.sim.js`), amb el motor de passos, «Raona-ho» i test. Comparteixen `quim3d.js` (dades dels elements, esferes, electrons, núvol electrònic, projecció 3D i `dyn()` per a textos que depenen del cas). Es generen amb `python3 tools/simuladors/genera.py enllac lewis`. No s'editen les pàgines generades.
- `enllac`: pestanyes Covalent (H₂ amb potencial de Morse, compartir electrons, molècula o xarxa), Iònic, Metàl·lic i Quin enllaç? (triangle de van Arkel–Ketelaar). Els exemples són als objectes `MOL`, `ION`, `MET` i `PAIRS`.
- `lewis`: cada espècie és una línia de `MOL` (central `c`, àtoms `t`, càrrega `q`, ordres `o`, parells solitaris del central `E`, angle i moment dipolar); la resta (electrons, càrregues formals, dominis, polaritat, preguntes) es calcula. Una molècula nova necessita també `f_<id>` (frase) en els dos idiomes i el lloc a `GROUPS`. El SO₂ va amb octet i càrregues formals; el constructor també accepta O=S=O.
- Les targetes (icones `bond` i `molecule`) i les 4 URLs del sitemap es mantenen a mà (ja hi són).
