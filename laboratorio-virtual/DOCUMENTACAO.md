# EduSolos: laboratório de ensaios em 3D

Documentação técnica do protótipo do módulo Ensaiar, para continuar o trabalho no Claude Code.
Última atualização: 23/12/2026, versão 16 (item 37 do histórico; os ensaios 1 a 4 são jogáveis em `ensaios/amostragem`, `tatil`, `umidade` e `picnometro`; a pasta `testes/`, o `TESTES-E-VISTORIAS.md` e o ensaio de peneiramento citados abaixo não estão nesta cópia). Antes, versão 14 (ensaio 6 jogável, granulometria apenas por peneiramento pela NBR 7181:2025, na bancada de caracterização de verdade, item 35 do histórico; antes, versão 13, a versão que o Samuel mandou em 21/12, feita por ele: modelos separados em `models/`, inspetor `studio.html`, poses na mão em `engine/poses.js`, renderização PBR com mapa de ambiente e ACES no ensaio, torrões do ensaio 2 num pote à frente de cada bacia; o manual de criação de ensaios dele está em `GUIA-CRIACAO-ENSAIOS.md`, item 34 do histórico; antes, 12.5: móveis das fotos na sala comum e no pátio, pilares de azulejo nas bancadas, guia de testes e vistorias em `TESTES-E-VISTORIAS.md`; antes, 12.4: luz das luminárias e sol da tarde com sombras, texturas de parede, fachada e piso com mais tons, correr com Shift ou espaço; antes, 12.3: lado de fora da sala comum: porta que abre, pátio cercado com SPT montado, árvores, céu com nuvens e névoa, janelas vazadas; antes, 12.2: andar livre pela sala comum com colisão, tanque de alvenaria, balcão de amostras indeformadas; antes, 12.1: sala comum nos ensaios 1, 2 e 3, balcão extra, prateleira de peneiras, peneirador e dispersor novos, cadernos sem anotações; item 28 do histórico). Antes, versão 8 (etapas 3 e 4 do plano técnico: tela Ensaiar sem escolha de solo, ensaio 3 como Umidade por métodos rápidos, limites de liquidez e plasticidade num ensaio só, 16 ensaios, e o código separado em `engine/` e `ensaios/` com registro sob demanda). O ensaio 1 está na versão 7.2, sem mudança de jogo.

Este documento descreve o código desta pasta. As decisões gerais do redesign (Aprender, Calcular, Ensaiar, telas do Claude Design) estão em `../decisoes-redesign-edusolos.md`. A lista de módulos e dos 18 ensaios está em `../documentos/modulos-edusolos.md`, e as fotos, fontes e regras de desenho dos equipamentos em `../documentos/guia-visuais-ensaios-edusolos.md`.

## 1. Arquivos

| Arquivo | O que faz |
|---|---|
| `index.html` | Tela Ensaiar do EduSolos: cabeçalho, faixa de abertura (título numa linha só, com o tamanho pela largura da coluna em `cqi`, e três passos de como usar) e o laboratório 3D no resto da altura. Não há mais escolha de solo: cada ensaio traz a amostra dele. Carrega Three.js r128 do cdnjs, `world.js`, o motor (`engine/`), o registro (`ensaios/registry.js`) e `lab3d.js`, e chama `EduLab3D.mount(#lab, { fill: true })`. |
| `lab3d.js` | O laboratório montável (`EduLab3D.mount(elemento, opções)`, com `entrance`, `destroy` e `setSoil`, que ainda existe mas a página não usa): estados de câmera (laboratório, bancada, ensaio), transparência das bancadas, etiquetas com linha até o equipamento, entrada animada e o botão Fazer o ensaio, que aparece só nos ensaios do registro. |
| `lab3d.css` | Estilos do palco e das etiquetas (`.et`). |
| `world.js` | Constrói a cena inteira (terreno, prédio, paredes, as quatro bancadas, o campo) e exporta o kit de peças (`kit`) e funções de câmera (`aim`, `testView`, `apply`). Expõe `window.buildLab(THREE, opt)`. |
| `engine/soil.js` | Catálogo de solos (perfis com cor, umidades, massa, passantes, LL, LP, Gs e o que se sente no tátil-visual), `resolve(soilConfig)` e as contas de lote (`lot`, `mass`, `mix`, `take`, `airDry`) e de formato (`fmt.num`, `fmt.fmtG`, `fmt.pct`). Expõe `EduSolosSoil`. |
| `engine/mats.js` | Texturas desenhadas em canvas e os materiais leves (Lambert para o fosco, Phong para metal, vidro e porcelana), o visor de sete segmentos (`lcdTex`) e as etiquetas (`plateTex`). Expõe `EduSolosMats` (e o nome antigo `EduSolosAmoMats`). |
| `engine/models.js` | Peças que todo ensaio de bancada usa: formas (`cyl`, `lathe`, `plane`, `label`, `rock`), textura em canvas (`canvasTex`, `redraw`), a luz de sala (`lights`), a sala com piso, forro, rodapé, janelas basculantes e luminárias (`room`) e a bancada de granito sobre alvenaria (`bench`). Expõe `EduSolosModels(T, kit, M)`. |
| `GUIA-CRIACAO-ENSAIOS.md` | Manual do Samuel (21/12/2026) para criar ensaios novos: arquitetura, mapa das zonas e dos 16 ensaios, contrato do registro e da fábrica, coordenadas, `models/`, materiais, poses, animações, interação, regras, caderno, som e a lista de validação. Ler antes de começar um ensaio. Conferido contra o código e corrigido em 21/12 (item 34 do histórico). |
| `studio.html` | Estúdio 3D (versão 13): inspetor dos modelos do catálogo, das cenas completas e das poses na mão (aba Poses na Mão, com Copiar JSON). |
| `models/` | Catálogo de modelos: `catalog.js` (`EduSolosCatalog.register`), `recipientes.js`, `balancas.js`, `termicos.js`, `ensaios-prep.js`, `ensaios-car.js`, `world/` (caracterização, mecânica, estações) e `labroom/` (sala, externo, mobiliário, casca, pátio). |
| `engine/poses.js` | Poses centralizadas dos itens na mão (`offset`, `rot`, `label`, `assay`, `catId`). Expõe `EduSolosPoses` com `get(id)`. |
| `TESTES-E-VISTORIAS.md` | Roteiro do que conferir num navegador de verdade (versão 12.5): o que os testes automáticos não alcançam e como registrar o resultado. |
| `engine/labroom.js` | Sala comum dos ensaios (versão 12; nos ensaios 1, 2 e 3 desde a 12.1): `EduSolosLabRoom({ T, P, M, kit, B, labOpt, active, c, front })` constrói uma cópia nova do laboratório com `buildLab` (as opções `labOpt` vêm de `lab3d.js` pelo contexto do ensaio), põe em volta do balcão do ensaio as bancadas paradas (car, com, agu), leva a zona da preparação para um balcão extra na parede da frente (sem o aparelho do ensaio ativo) com o tanque de lavagem, os blocos indeformados parafinados num estrado e sacos de amostra, faz a casca com `room()` do tamanho do laboratório, mas com as paredes feitas no próprio `labroom.js` (`room(..., { noWalls: true })`): vão de verdade na porta da parede do fundo e nas quatro janelas da parede da direita, pintura por dentro e fachada por fora; monta o lado de fora (versão 12.3) e os móveis das fotos (12.5) e junta tudo numa malha por material (`mergeStatic`). Devolve também `env(scene, cam)` (fundo, névoa, alcance da câmera e as duas luzes, 12.4), `update(dt, x, y)` (abre e fecha a porta), `bounds` e `walk` (pátio inteiro e grade de ocupação), `door`, `DOOR` e `YARD`. Mapeamento: x do ensaio = c − y do laboratório, y do ensaio = x do laboratório (c = 860, parede da frente em y = 940 do laboratório). Desde a versão 14: `frame: 'lab'` devolve a sala num grupo girado para o ensaio usar as coordenadas do próprio laboratório (o `update`, o `walk.mark`, o `walk.blocked`, o `bounds`, o `DOOR` e as luzes de `env` são convertidos), `hide(lab)` devolve peças a tirar das bancadas paradas (além das de `active`, que agora saem também delas) e `zone: false` deixa o balcão extra vazio. Expõe `EduSolosLabRoom`. |
| `engine/fps-controller.js` | Câmera em primeira pessoa: WASD, trava do ponteiro, balanço ao andar, olhar de perto (`setFocus`), cursor desenhado (`setCursor`) e os trechos da bancada. Os limites (`bounds`) e os trechos (`spots`) vêm do ensaio. Expõe `EduSolosFps`. |
| `engine/anim-engine.js` | Animações por tempo (`anim`, `seq`, `glide`), grãos caindo, o objeto na mão (`updateHeldSlot`) e, desde a versão 10, os gestos usados pelos dois ensaios: `pourTo(item, alvo, {lot, mid, done, dur})` (despejar da concha ou da cápsula), `scoopFrom(item, topo, {mid, done})` (pegar solo com a concha) e `squirt(item, alvo, {mid, done, dur, side})` (jato da pisseta, com gotas). A pegada vem do próprio item (`holdOffset`, `holdRot`); sem ela, vale o padrão. Expõe `EduSolosAnim`. |
| `engine/interaction.js` | O que todo ensaio faz igual: tela cheia com a trava do Esc, ouvintes que saem juntos no `destroy()`, tamanho do palco (`resize`, `observe`), renderizador do ensaio (`setRender`) e os raios da mira (`cast`, `dropAt` com as superfícies de soltar do ensaio). Expõe `EduSolosInteraction`. |
| `engine/hud.js` e `engine/hud.css` | Interface: mira, rótulo, dica, menu no meio da tela, passo a passo, cursor desenhado, caderno recolhido, relógio, lupa das balanças, barra da vista de perto, ficha do objeto na mão, resumo e tela de carregamento. O ensaio passa o título do menu (`title`), as teclas (`controls`, opcional), o HTML do caderno (`setNotebook(html, n)`) e o resumo (`showResult({ title, lead, rows, obs }, sair, refazer)`). A lupa mostra as estações que têm `readout: { key, post }`. Expõe `EduSolosHud`. |
| `engine/sound.js` | Sons gerados no navegador com Web Audio, sem arquivos (versão 9): materiais (metal, porcelana, vidro, plástico, saco, madeira, pele), solo caindo, água, atrito contínuo (`rub`/`stopRub`), quebra, cliques, porta, bipe, passos, o fundo da sala (ar e zumbido de lâmpada) e uma música ambiente de acordes lentos com notas soltas. Três canais (`sons`, `sala`, `musica`) com chave no menu do ensaio; as escolhas ficam em `localStorage` (`edusolos-som`). O áudio só liga no primeiro clique (`wake`). Expõe `EduSolosSound.get()`, uma instância só para a página. |
| `ensaios/registry.js` | Registro dos ensaios jogáveis (`EduSolosAssays`): para cada id do laboratório, o nome, os arquivos, a função que cria o ensaio e o `soilConfig`. Os arquivos são carregados em segundo plano pouco depois de a página abrir (`preload`) e criados na primeira entrada (`create`). Hoje o `amo`, o `tat` e o `umi`. |
| `ensaios/tat/scene.js` | Ensaio 2 (versão 10.1): bancada com três postos (Amostras e torrões; Placa e pia; Provetas). Três bacias de alumínio (o perfil da bacia do ensaio 1, a 0,72) com o solo A, B e C e quatro torrões por bacia, cada um uma estação `tor:K:j` que fica toda verde na mira (brilho do próprio material). Itens da mão: `torrao` (recebe a forma do torrão escolhido), `punhado`, concha, pisseta (na mão, inclinada com o bico para frente), placa de cerâmica (camadas: solo seco, pasta, água, anel turvo e resíduo), pano, as três provetas `pro:A/B/C` com 200 mL de água; estações: pia com torneira e jato, suporte e caderno. `applySlots(slots)` pinta cada peça com o solo sorteado. Expõe `EduSolosTatScene`. |
| `ensaios/tat/rules.js` | Regras dos cinco testes (`TESTES`: cor e aspecto; tato a seco; plasticidade e dilatância; resistência a seco; sedimentação na proveta) e o comportamento de cada solo (`PROPS`), a placa (limpa, molhada, seco, mistura, pasta, resíduo; solo e água em qualquer ordem levam à mesma observação), o torrão na mão (`pickTor`, `squeeze`, quebra na força do solo), o punhado (`pickPun`, `rubOpen`, `rubDone`), o pano levado à placa, o agitar da proveta, a decantação, o sorteio, o relógio, o passo a passo, as dicas e a classificação. Expõe `EduSolosTatRules`. |
| `ensaios/tat/notebook.js` | Caderno do ensaio 2 (matriz 5 testes × 3 amostras, botões de classificação e Concluir) e o resumo (acertos, testes por amostra e por que cada uma é aquele solo, de `PROPS.resumo`). Expõe `EduSolosTatNotebook`. |
| `ensaios/tat/lupa.js` | Vista ampliada do punhado esfregado entre o dedo e o polegar, em canvas 2D: a pele de cima anda com o mouse (ou num vaivém sozinho), os grãos rolam no meio e o medidor mostra a resistência medida do próprio movimento. Areia: poucos grãos grandes e angulosos, a pele prende e solta aos trancos; silte: grãos pequenos, desliza com alguma resistência; argila: camada contínua finíssima, desliza quase livre. Expõe `EduSolosTatLupa({ doc, parent })`. |
| `ensaios/tat/index.js` | Orquestrador do ensaio 2: clique curto (pegar, usar; na bacia pega um punhado; no torrão leva o torrão à mão), segurar o clique com algo na mão (esfregar o punhado com a vista ampliada e o mouse movendo a pele; apertar o torrão; agitar a proveta, que gira para a esquerda em torno do meio), segurar na bacia de areia (procurar torrão), a placa que não vai à mão na vista de perto, nada escrito na mira durante os gestos, tempo correndo sozinho e os ganchos `_t` (`grab`, `use`, `tap`, `press`, `holdFor`, `holdStart` (sem alvo, com o que está na mão), `holdRelease`, `lupa`, `setOrder`, `step`, `aim`, `look`, `focusOn`). Expõe `EduSolosEnsaioTat(ctx)`. |
| `testes/tat_test.js` | Joga o ensaio 2 inteiro em jsdom com a ordem fixa (A siltoso, B argiloso, C arenoso): punhado e vista ampliada nas três bacias (esfregar pouco não anota), o atrito medido (areia > silte > argila), o torrão na mira colorido, pegar, apertar e quebrar o torrão, devolver com Q, procurar torrão na areia, a placa que não vai à mão na vista de perto, plasticidade e dilatância nas duas ordens, pia e pano, provetas (agitar pouco e agitar direito) e a decantação, a matriz 5 × 3, a classificação, o resumo, o Refazer e o `destroy()`. Com `shots`, grava `testes/r/t_*.png` (a vista ampliada vem do próprio canvas). |
| `ensaios/umi/scene.js` | Ensaio 3 (versão 11): bancada de 330 cm com quatro postos. Amostra e balança: bacia com a areia argilosa úmida, concha, caderno e balança de precisão (200 g, 0,01 g). Speedy: o speedy do kit (`kit.speedy`), o estojo de ampolas de carbureto e esferas (`amp`) e o recipiente pequeno de pesar (`rec`). Álcool: suporte (`supA`), pote de aço com espátula e camada de solo (`pote`, chamas azuladas com pontas amareladas), frasco de álcool etílico (`alcool`) e caixa de fósforos (`fosforo`, com o palito e a chama). Frigideira: fogareiro (`fog`, chamas azuis), frigideira com espátula (`frig`, com vapor), balança de 1,5 kg (`balG`, 0,1 g) e placa de vidro (`vidro`, embaça). `showSoil(item, massa, seco)` sobe a camada de solo com a massa e muda a cor do úmido para o seco. Vista de perto do speedy em `FOC.speedy`. Expõe `EduSolosUmiScene`. |
| `ensaios/umi/rules.js` | Regras dos três métodos (o speedy, a espátula, o frasco e o fósforo mudaram na versão 11.1: veja o item 27 do histórico). Pesagens anotadas sozinhas pelo estado do recipiente (vazio, com solo úmido, depois de secar). Speedy: amostra pesada, esferas e ampola, segurar para agitar até o ponteiro parar (pressão de 0,38 kgf/cm² por grama de água, com 3 % a menos de propósito), faixa de 0,2 a 1,5 kgf/cm², umidade pela curva (h sobre a massa úmida, convertida para w), aviso de chama perto. Álcool: P1, P2, álcool, fósforo, chama de 9 s, mexer durante a queima tira mais água (sobra 6 % depois da primeira queima mexendo, 0,4 % depois da segunda), P3 e w. Frigideira: tara com a espátula, amostra, fogo aceso com o fósforo, mexer seca mais rápido, sem mexer por mais de 6 s ou seca no fogo por mais de 5 s queima partículas (a umidade sai maior), vidro embaça enquanto sai vapor, massa constante com diferença de até 0,2 g. Passo a passo de 7 etapas, dicas, problemas e `results()`. Expõe `EduSolosUmiRules`. |
| `ensaios/umi/notebook.js` | Caderno do ensaio 3: uma tabela por método (speedy, álcool, frigideira), a referência da estufa (W0 do solo, 22,0 %) e o botão Comparar com a estufa, sem a lista de anotações (tirada em 20/12); o resumo compara cada método com a estufa. Expõe `EduSolosUmiNotebook`. |
| `ensaios/umi/index.js` | Orquestrador do ensaio 3, feito do `tat/index.js`: clique curto pega ou usa; segurar o clique de mão vazia agita o speedy ou mexe o pote e a frigideira com a espátula; clique curto no pote ou na frigideira pega. Ganchos `_t` como no ensaio 2 (`grab` pega de onde a peça estiver; `use` e `holdFor` também passam o tempo do ensaio). Expõe `EduSolosEnsaioUmi(ctx)`. |
| `testes/umi_test.js` | Joga o ensaio 3 inteiro em jsdom com sorteio fixo: speedy (recusa sem pesar, tara, 12 g, agitar pouco, agitar até parar, leitura na faixa, abrir e limpar), álcool (recusas com o pote na balança, sem álcool e durante a queima; duas queimas mexendo; w perto da estufa), frigideira (recusa na balança pequena, 200 g, fogo, fósforo perto do speedy recusado, mexer, vidro embaçado e depois limpo, duas pesagens com massa constante, sem queima), o caderno com três tabelas e o resumo. Com `shots`, grava `testes/r/u_*.png`. |
| `ensaios/amo/scene.js` | Ensaio 1: os objetos da bancada (`IT`), as estações (`ST`, com `readout` nas balanças), as vistas de perto (`FOC`), os trechos (`SPOTS`), os limites de andar (`BOUNDS`) e as superfícies de soltar (`DROPS`). A sala, a luz e a bancada vêm de `engine/models.js`; o solo, do perfil que o registro escolheu. Expõe `EduSolosAmoScene`. |
| `ensaios/amo/rules.js` | Regras do ensaio 1 (NBR 6457:2024), animações de despejar, encher e repartir, dessecador automático, estufa, relógio e dicas. Expõe `EduSolosAmoRules`. |
| `ensaios/amo/notebook.js` | O conteúdo do caderno e do resumo do ensaio 1. Expõe `EduSolosAmoNotebook`. |
| `ensaios/amo/index.js` | Junta tudo: ponteiro, teclado, mão com até 3 cápsulas, vistas de perto e botões, estufa, tempo, barra de trechos no toque e laço de quadros. Expõe `EduSolosEnsaioAmo(ctx)` (e o nome antigo `EnsaioAmo`), que devolve `enter`, `exit`, `destroy` e os ganchos `_t`. |
| `testes/preview.js` | Vistas de perto dos modelos da sala (versão 8.1): `node testes/preview.js shots pic lim spd pc tat` grava `testes/r/m_*.png` com o mesmo rasterizador; `pagina` grava a sala e o ensaio da Caracterização e da Compactação. As vistas ficam na tabela `VIEWS`, em coordenadas do mundo. |
| `testes/fps_test.js` | Carrega a página como no navegador (motor, registro e os arquivos do ensaio 1), confere as 16 etiquetas e o registro, e joga o ensaio 1 inteiro em jsdom, com trava do ponteiro e tela cheia simuladas, cliques e teclas de verdade e ganchos de teste. Com `shots`, grava imagens em `testes/r/f_*.png` com um rasterizador em software. |

Para rodar os testes: `npm i three@0.128 jsdom pngjs canvas` (com `--legacy-peer-deps` se o npm reclamar), depois `node testes/fps_test.js` ou `node testes/fps_test.js shots`, de dentro da pasta do laboratório. Com `shots`, o teste também grava a vista do campo, o detalhe do frasco de areia, a bancada de preparação, a umidade por métodos rápidos e os limites (o rasterizador aceita a câmera ortográfica do laboratório). `ONLYLAB=1` para depois dessas imagens.

O artefato atual no Claude é "EduSolos: Ensaiar com o laboratório 3D" e tem `index.html`, `lab3d.js`, `lab3d.css`, `world.js` e as pastas `engine/` e `ensaios/` (a pasta `ensaio-amo/` saiu na versão 8). O artefato antigo "EduSolos: laboratório de ensaios em 3D" ficou na versão 6.1. Os testes `smoke2.js` e `chkfield.js` ainda são da página antiga (antes de `lab3d.js`).

## 2. Convenções de coordenadas

- Unidade: centímetro.
- Mundo do projeto: `(x, y, z)` com x ao longo da bancada, y em profundidade (0 é a parede do fundo, cresce para a frente, onde fica a pessoa) e z para cima.
- Three.js usa y para cima, então o kit converte: mundo `(x, y, z)` vira three `(x, z, y)`. A função `V(x, y, z)` em `world.js` faz isso. Nunca escreva posições three direto; use o kit ou `posOf`/`setPos` da cena do ensaio.
- Ângulos de câmera do laboratório (azimute por nível) ficam em `AZ` no `lab3d.js`: `{ lab: 45, prep: 75, car: 15, com: 15, agu: 15, cam: 15 }`. A pessoa não gira a vista; o giro só acontece nas animações de entrada em cada bancada.

## 3. Kit de peças (`world.js`)

Todas recebem o pai (`p`) e posições do mundo. Materiais aceitam uma cor (string) ou um material.

- `box(p, x, y, z, w, d, h, m)` (canto) e `cbox(...)` (centro).
- `cyl(p, cx, cy, z, r, h, m, n, rTop, open)`: cilindro; `open = true` deixa sem tampas (útil para bordas e aros).
- `disc`, `rod(p, a, b, r, m)`, `cylX`, `cylY`, `hose`, `sphere`.
- `bowl(p, cx, cy, z, rFundo, rTopo, h, m)`: tigela por LatheGeometry (bacia, concha, almofariz).
- `tray`, `ring`, `prism`, `pivot(p, x, y, z)` (grupo posicionado), `front`, `display`, `dial`.
- Peças da versão 8.1: `lathe(p, cx, cy, z, [[r, h], ...], m)` (perfil girado em pé), `labelMat(linhas, cor, fundo)` e `wrapLabel(...)` (etiqueta impressa enrolada num cilindro, textura feita por `opt.label` em `lab3d.js`), `dialUp` (manômetro de mostrador para cima), `plateXY` com `roundRect` (placa recortada com furos, vista de cima), `pisseta`, `borboleta` (porca) e `tirante` (haste com rosca).
- Equipamentos prontos: `speedy(p, x, y, z)` (o speedy da bancada de preparação, devolve `{ sp, needle, scr, H, R, dx }`; o ensaio 3 usa o mesmo), `balanca`, `pisseta`, `capsula`, `proveta`, `cronometro`, `termometro`, `caderno`, `espatula`, `prateleira`, `bancada(p, L, D, H)`, `mesa`.
- Materiais exportados: `STEEL`, `STEEL2`, `PORC`, `BRASS`, `glassMat`.

Cuidado: `mat()` guarda materiais em cache e os compartilha entre objetos. Para destacar um objeto (emissivo, opacidade) crie um material próprio, senão o destaque vaza para outros objetos.

## 4. Cena do laboratório (`lab3d.js` + `world.js`)

- Zonas: `prep` Preparação da amostra (encostada na parede), `car` Caracterização, `com` Compactação (só Proctor e CBR), `agu` Água, deformação e resistência, `cam` No campo (SPT, frasco de areia, instrumentação).
- 16 ensaios em `TESTS`, cada um com rótulo na cena. Desde a versão 8, o ensaio 3 é Umidade por métodos rápidos e os limites de liquidez e de plasticidade são um ensaio só (`lim`), com a Caracterização em 4 ensaios.
- Bancada de preparação, ensaio 3 (`umi`): balança, o método do álcool (frasco, prato de porcelana com o solo e chamas, caixa de fósforos), a frigideira sobre o fogareiro (chamas azuis por baixo) e o speedy feito pela foto do Samuel: suporte azul com furos nas bordas, a garrafa de aço deitada com o manômetro de mostrador branco virado para a frente, o segundo cilindro ao lado e a tampa de rosca em T atrás. `anim.umi` balança a garrafa, sobe o ponteiro e acende as chamas. O visor piscando da estufa saiu, e com ele o `anim.blink` e o relógio de 800 ms do `lab3d.js`.
- Caracterização, ensaio 7 (`lim`): um grupo só com o aparelho de Casagrande, a placa de vidro com o rolinho e o gabarito; `anim.lim` roda as duas animações.
- Três níveis de câmera: `lab` (visão geral), `zone` (uma bancada) e `test` (um equipamento). As transições são animadas e mais lentas que no começo, a pedido do Samuel.
- Paredes grossas. O exterior e o campo só aparecem quando se escolhe No campo. `chkfield.js` testa isso.
- Ao entrar numa bancada, as outras ficam transparentes (`DIM = 0.22`) para não atrapalhar a vista. No nível de ensaio, os outros equipamentos da mesma bancada também apagam. Por isso o que é do lugar e não de um ensaio fica fora dos grupos de ensaio: o aterro do campo era parte da instrumentação e sumia no detalhe do frasco de areia; desde a versão 7 ele é o grupo `aterro`, direto na zona `cam`.
- Os rótulos evitam ficar por cima de bancadas e equipamentos e não se sobrepõem.
- No nível de ensaio, o botão Fazer o ensaio aparece para os ensaios do registro (hoje só Amostragem e preparação). O clique cria o ensaio na primeira vez (`EduSolosAssays.create`), guarda a instância e chama `enter(...)` com uma tela de carregamento. Se os arquivos ainda não chegaram, o botão mostra "Carregando o ensaio…" e entra quando chegarem; nesse caso o navegador pode não deixar a tela cheia e o mouse preso começarem sozinhos, e o menu abre pedindo um clique.
- A vista geral usa uma cor de solo neutra (`#b5623a`). A faixa de escolha de solo saiu: um solo só não serve para os 16 ensaios. Cada ensaio declara o dele no registro.

## 4.1 Motor e registro (versão 8)

Antes da versão 8, tudo do ensaio 1 ficava em `ensaio-amo/`, misturando o que é de qualquer ensaio com o que é só dele. Agora:

- `engine/` tem o que todo ensaio em primeira pessoa usa (seção 1). Nada ali sabe de estufa, peneira ou quarteador.
- `ensaios/<id>/` tem só o que é do ensaio: a cena (`scene.js`), as regras (`rules.js`), o caderno e o resumo (`notebook.js`) e o orquestrador (`index.js`).
- `ensaios/registry.js` diz quais ensaios são jogáveis e com que solo. O `lab3d.js` não conhece mais o ensaio 1 pelo nome.
- Continua sem empacotador: scripts comuns, cada um com um nome global (`EduSolos…`). A ordem na página é `engine/soil.js`, `mats.js`, `models.js`, `fps-controller.js`, `anim-engine.js`, `interaction.js`, `sound.js`, `hud.js`, depois `ensaios/registry.js` e `lab3d.js`.

Solo por ensaio (`soilConfig` no registro, lido por `EduSolosSoil.resolve`):

- `{ modo: 'padrao', solo, opcoes }`: abre com a amostra curada (o ensaio 1 usa `areia_argilosa`, com os valores de antes: w natural 22 %, higroscópica 3,2 %, 6,8 kg seco e os passantes de 4,8, 2,0 e 0,42 mm).
- `{ modo: 'conjunto', solos }`: vários ao mesmo tempo, para comparar (o ensaio 2 deve usar `arenoso`, `siltoso` e `argiloso`).
- `{ modo: 'filtrado', opcoes, solo }`: escolha dentro do ensaio, só entre os compatíveis (os limites devem oferecer `argila_mole` e `areia_argilosa`, sem pedregulho).
- Só o perfil `areia_argilosa` já é usado. Os outros têm valores de exemplo para a simulação e precisam ser conferidos antes do ensaio que os usar.

Para pôr um ensaio novo: crie `ensaios/<id>/` com cena, regras, caderno e orquestrador (copie o desenho do ensaio 1), defina `EduSolosEnsaio<Id>` no último arquivo e registre em `ensaios/registry.js` com o mesmo id de `TESTS`. No teste, carregue os arquivos do ensaio antes de clicar em Fazer o ensaio.

O que ainda ficou no ensaio 1 e pode ir para `engine/models.js` quando o segundo ensaio precisar: balança de bancada com visor, cápsula numerada, estufa, dessecador, bandejas e peneiras. Também a escolha do alvo na mira (`pickRay`), que conhece a estufa e o dessecador; o raio em si já é do motor.

## 5. Ensaio 1 jogável (`ensaios/amo/`)

### 5.1 Ideia

Pedido do Samuel: nada de telas de etapa ou folha de ensaio. É um jogo: a pessoa pega os objetos com o mouse, enche a cápsula com a concha, pesa, leva à estufa, destorroa girando a mão de gral, reparte e peneira. A tela mostra só a bancada, uma linha de dica no topo (que dá para esconder), o caderno e o botão de sair.

### 5.2 Fluxo do ensaio (NBR 6457:2024)

1. Umidade natural: pesar 3 cápsulas vazias na balança de precisão, encher com a concha a partir da bacia, pesar úmidas, ajustar a estufa para 105 a 110 °C nos botões do painel (ela começa em 60 °C) e esperar aquecer, levar as cápsulas (de 16 h a 24 h na faixa, porta fechada, o tempo passa pelo relógio), esfriar no dessecador (cerca de 30 min) e pesar secas. Esta é a umidade em estufa: por isso o ensaio 3 virou Umidade por métodos rápidos (ver 8). `w = (M1 − M2) / (M2 − M3)`, média das três.
2. Secagem ao ar: despejar a bacia na bandeja grande, deixar o tempo passar até perto da umidade higroscópica. A bandeja pode ir à balança de 20 kg para ver a massa cair.
3. Destorroar: solo seco no almofariz, mão de gral revestida de borracha, segurar o clique sobre ela para girar. A mão de porcelana também funciona, mas quebra grãos e entra nos "pontos a rever" do resumo.
4. Repartir: a bandeja vai ao repartidor (no chão), que divide a amostra nas duas bandejas de baixo. Repetir com uma das metades até chegar à quantidade.
5. Peneirar: peneira sobre o fundo, despejar, segurar o clique sobre a peneira para sacudir. Quando menos de 7 % fica retido em 4,8 mm, o retido é descartado (Tabela 1).
6. Bandejas de destino na prateleira, com as quantidades de referência:
   - Compactação: 3 kg passando em 4,8 mm.
   - Granulometria: 1 kg da amostra inteira.
   - Massa específica: cerca de 500 g passando em 4,8 mm.
   - Limites: cerca de 200 g passando em 0,42 mm.
   - Uma porção com mais de 2,2 vezes o necessário é recusada com o pedido de repartir de novo.
7. Resultado: tela final com umidade natural, umidade depois da secagem ao ar, massas de cada porção e os pontos fora da norma. Botões Voltar ao laboratório, Refazer o ensaio e Ver a bancada.

### 5.3 Modelo do jogo

- Lote de solo: `{ md, w, br, cr, sv }` (massa seca em kg, umidade, fração de torrões, fração de grãos quebrados, peneiras pelas quais passou). Massa total `md · (1 + w)`.
- `IT`: itens que se pegam (bacia `saco`, concha, cápsulas `cap1..3`, bandeja grande, almofariz, mãos de gral `maoB` borracha e `maoP` porcelana, bandejas pequenas `pan1..4`, peneiras, fundo). Cada um tem `g` (grupo three), `home`, `slot`, `lip` (altura da borda), `kind` e `show()`.
- `ST`: estações com encaixes (`slots`): `balC` balança de precisão, `balP` balança de 20 kg, `balS` balança das peneiras, `est` estufa, `des` dessecador, `rep` repartidor, `rack` suporte das peneiras, `dest:com|gra|mes|lim` bandejas de destino.
- `resolve(held, alvo)` decide o que acontece ao soltar um item sobre outro e devolve `{ label, go }` (ação permitida) ou `{ label, msg }` (recusa com explicação). Todas as regras do ensaio estão aqui.
- Outras funções: `pour`, `scoop`, `regrab` (a concha volta à mão), `putInDes`/`takeFromDes`/`putInDesMany`/`takeManyFromDes`, `sieveAll`/`sieveTake`, `soilLeft`/`soilNeed`/`checkMass`, `estCheck`/`placeEst`/`setDoor`/`estAdjust`/`tickReal`, `tare`/`reading`, `steps`/`issues`, `clockInfo`, `moveSoil`, `split` (com pequenas diferenças fixas em `SPLIT`), `destRule`, `fillDest`, `logCap`, `advance(horas)` (secagem: `w = WH + (w − WH)·e^(−dh/14)` para todo lote exposto), `result()`, `hintText()` (próximo passo).
- Massas das cápsulas: 14,32 g, 15,08 g, 13,71 g. Umidade natural da amostra: 22,0 %. Umidade higroscópica de referência: 3,5 %.

### 5.4 Cena e posições (versão 6)

Bancada `Z = 90` cm de altura, comprimento `BL = 450` cm. Da esquerda para a direita:

| Objeto | Posição (x, y) |
|---|---|
| Bacia de alumínio com a amostra (sem cartão desde a versão 7) | (24, 48) |
| Concha | (18, 82), cabo para a esquerda |
| Caderno | (40, 79) |
| Cápsulas | (56, 80), (65, 80), (74, 80) |
| Balança de precisão `balC` | x 52 a 76, y 22 a 48 |
| Estufa | x 84 a 130, no fundo; seis vagas, três em cada prateleira (z = Z + 16 e Z + 31) |
| Dessecador | (150, 24), ao lado da estufa |
| Bandeja grande | (205, 50), direto na bancada |
| Balança de 20 kg `balP` | plataforma x 250 a 296, y 28 a 72 |
| Prateleira das bandejas de destino | x 296 em diante, na parede |
| Almofariz | (320, 46) |
| Mãos de gral | (300, 80) e (300, 88) |
| Suporte das peneiras | x 350, encaixes em 362, 384, 406 |
| Balança das peneiras `balS` | x 380 a 408, fundo em (394, 60) |
| Repartidor no chão | (508, 52), faixa de chão x 462 a 560 |

Os torrões são poliedros achatados (`rock()`), com a mesma escala para vértices repetidos, para a malha não abrir.

Sala (`ROOM`): x de −80 a 630, y de −16 a 274, pé-direito de 290 cm. Piso de cimento queimado, paredes bege, forro de PVC com oito luminárias tubulares (quatro luzes pontuais), duas janelas basculantes de vidro canelado na parede do fundo, rodapé de granito. Bancada: tampo de granito de 4 cm, espelho de 9 cm na parede, pilares de alvenaria branca e prateleira de granito embaixo, como as bancadas da UFCA.

Modelos (versão 6):
- Concha de amostragem em chapa inox: fundo reto, laterais inclinadas, boca aberta na frente e cabo tubular atrás. Na mão vai com o cabo para baixo e a boca para a frente.
- Cápsulas de alumínio com borda virada e número gravado na lateral.
- Balança centesimal de bancada (corpo creme, painel escuro inclinado com visor de segmentos e teclas, prato quadrado de inox).
- Balança de plataforma de 20 kg (plataforma de inox, coluna atrás e indicador no alto, inclinado para a pessoa).
- Balança de 10 kg no mesmo estilo da centesimal, com prato redondo para o fundo de peneira. O fundo é uma panela aberta feita por `lathe` (parede, borda enrolada e fundo por dentro).
- Estufa com os botões − e + à direita do visor. As balanças não têm tecla de tara (saiu na versão 7.1).
- Almofariz: dois `lathe` (por fora e por dentro, o de dentro com as duas faces) e sem bico (o bico solto aparecia como uma lasca na borda). A luz do sol tem `normalBias = 0.6` para não fazer listras de sombra nas peças curvas.
- Bandejas de destino: quando a porção entra, aparece um saco plástico amarrado (`sacoAmostra`: solo por dentro, plástico transparente por fora, gargalo torcido com nó e etiqueta de papel com o nome do ensaio), com tamanho pela massa (`showBag`, de 0,55 a 1,05). O plástico só tem a face de fora (`FrontSide`, `renderOrder` 2) e a etiqueta fica por fora dele (`renderOrder` 3, y = 7,75 antes do achatamento de 0,78). O saco fica no centro da bandeja (y = 12).
- Estufa: gabinete branco, câmara de inox, duas prateleiras de grade, porta com gaxeta e puxador, painel com visor vermelho de 105 °C.
- Dessecador de vidro com flange, sílica azul, placa de porcelana furada e tampa com pegador.
- Almofariz de porcelana branca, sem bico. Mãos de gral com cabo de madeira, uma com cabeça de porcelana e outra de borracha preta.

Materiais (versão 6.1): Lambert e Phong, com cores em sRGB convertidas para linear (`MT.col`). Aço e alumínio são cinza liso com brilho; o piso é cinza claro sem textura; paredes bege (`#e2d4bb`), pilares em branco quente com rodapé. Ao entrar no ensaio, o renderizador sai em sRGB sem tone mapping e com resolução limitada a 1,25 × (`setRender`); tudo volta ao que era ao sair.

Desempenho (6.1): sem mapa de ambiente nem luzes pontuais (só hemisférica, ambiente e a do sol), sombra de 1024 px, peneiras com aro e disco simples como antes. `buildEnv` continua no arquivo, mas não é chamado.


### 5.5 Câmera: primeira pessoa

- `EduSolosFps`: olho a 162 cm, WASD ou setas a 175 cm/s, trava do ponteiro (`requestPointerLock`) e mira no centro da tela. Área de andar `BOUNDS` em frente à bancada e até o repartidor.
- `SPOTS`: quatro trechos da bancada, só para o título. As teclas 1 a 4 passam o tempo.
- A roda do mouse não faz nada desde a versão 7 (o botão direito é que chega perto), mas o `wheel` continua cancelado para a página não rolar.
- `setFocus({ eye, at })`: a câmera desliza até a pose (mistura `blend` com suavização) e não segue o mouse; `setFocus(null)` volta. Andar com WASD durante o foco sai dele (`onMoveInFocus`).
- `setCursor(on)`: com o mouse preso, o movimento passa a levar uma seta desenhada (`state.cx`, `state.cy`, em pixels do palco) em vez de girar a câmera. `state.paused` (menu aberto) para o andar.

### 5.6 Controles (versão 7)

- Entrar no ensaio pede tela cheia e prende o mouse no mesmo clique de Fazer o ensaio, para o aviso do navegador aparecer uma vez só. Se o navegador não prender, o menu abre e Continuar prende.
- Clique esquerdo: pega o que está na mira; o próximo clique usa ou solta. A concha volta para a mão depois de encher ou despejar (`regrab`).
- Segurar o clique: destorroa (mão de gral no almofariz) ou peneira (peneira sobre o fundo). Durante a ação o rótulo da mira some.
- Peneira sobre o fundo com solo: clique curto (menos de 0,18 s, `shakeWait`) pega a peneira, mesmo sem terminar; segurar peneira. Com a peneira na mão, dá para devolver o solo dela (o que falta peneirar e o retido) numa bandeja grande ou pequena (`sieveTake`), e a concha também tira solo da peneira. A peneira com solo por peneirar não pode ser guardada no suporte (antes o solo sumia junto com o retido); guardar só descarta o retido.
- Cápsulas: com uma cápsula na mão, clicar em outra junta as duas, até três (`stack`). A primeira é a que vai no próximo clique; as outras vão em leque à direita (`updateHeldSlot(..., idx)`). Na estufa, um clique põe todas nas vagas livres; tirar, cada clique junta mais uma. No dessecador, a tampa abre uma vez para pôr todas (`putInDesMany`) e uma vez para tirar todas as que cabem na mão (`takeManyFromDes`). Na balança, vai uma por vez; clicar na cápsula pesada junta ela de novo à mão. Q devolve uma por vez.
- Toque: no primeiro toque aparece uma barra com os quatro trechos da bancada (`setPosts`); tocar num trecho leva a câmera até ele (`fps.teleport`). Arrastar continua girando a vista.
- Botão direito: chega perto do que está na mira e deixa usar o objeto com o cursor (seção 5.6.4). Botão direito de novo, Esc, Q ou andar voltam.
- Esc: fecha o relógio ou a vista de perto; fora disso, abre e fecha o menu.
- Q: devolve o objeto ao lugar dele na bancada (`homeOf`).
- O: liga e desliga as sombras (12.5). C: caderno. R: relógio. T, segurando: o tempo corre (0,5 a 12 h/s). Shift ou espaço, segurando: corre (versão 12.4). 1 a 4: somam 10 min, 1 h, 6 h ou 24 h. F: tela cheia.
- O rótulo da mira é pequeno e meio transparente e só aparece depois de 0,35 s no mesmo alvo (`pendT`), para não piscar a cada objeto que passa. Some enquanto se segura uma ação ou durante uma animação (`an.isBusy()`).

### 5.6.1 Estufa

- Clicar na estufa (com ou sem cápsula) ou o botão direito nela abrem a vista de frente (`enterEstFocus`): a porta abre e aparece o cursor.
- Painel: visor de temperatura e os botões − e + (`sc.BTN`, k `menos` e `mais`). Cada clique muda 1 °C; segurando, repete a cada 0,07 s depois de 0,45 s (`btnHold`). O visor mostra a temperatura escolhida piscando por 1,6 s (`estAdjust`, `tickReal`) e depois volta à temperatura de dentro.
- Modelo: começa a 60 °C (como depois de um solo orgânico). Desde a versão 7.1 não há espera para aquecer: a temperatura de dentro (`S.estT`) é sempre a marcada (`S.estSP`). A secagem depende da temperatura: a 100 °C ou mais, `w` cai com 2,5 h; abaixo, mais devagar (2,5 × 80 / (T − 25)) e guarda um resto de água (0,02 × (105 − T) / 80).
- Cada cápsula conta `estH` (horas na estufa), `estOk` (horas entre 103 °C e 112 °C), `estLow` (abaixo de 100 °C) e `estHigh` (acima de 115 °C). As 16 h a 24 h da norma valem em `estOk`.
- Com uma cápsula na mão, clicar em qualquer lugar da vista põe ela na primeira vaga livre (`placeEst(h)` sem vaga); clicar numa cápsula da estufa tira ela para a mão. Se a estufa não estiver entre 105 °C e 110 °C, um aviso pede para ajustar.

### 5.6.2 Dessecador automático

- Ao pôr uma cápsula (`putInDes`), a tampa abre, a cápsula entra e a tampa fecha. Ao tirar (`takeFromDes`), a tampa abre, a cápsula vem para a mão e a tampa fecha.
- Com a tampa fechada, a cápsula quente esfria em cerca de 30 min (`coolH`).

### 5.6.3 Relógio e caderno

- O relógio da coluna da esquerda tem mostrador, o tempo do ensaio e o que está correndo (`clockInfo`: estufa com a temperatura, dessecador, secagem ao ar).
- "Passar o tempo" ou R abrem a janela de escolher (`timeWin`), com sugestões (`timeSugs`), saltos de 10 min a 24 h e um campo de horas e minutos. Desde a versão 7 o mouse continua preso e a janela usa o cursor desenhado.
- O caderno é uma miniatura no canto inferior esquerdo, com a tecla C, sem soltar a câmera; um ponto vermelho avisa de anotação nova.

### 5.6.4 Vistas de perto e botões

- `enterFocus(alvo)`: a câmera vai para a pose de `sc.FOC` (balanças, dessecador, estufa) ou para uma pose calculada de frente (`lookPose`). Um objeto que está numa balança ou no dessecador leva à vista daquele lugar.
- Na vista de perto aparece o cursor. Passar sobre um botão acende ele (`btnHi`) e mostra o rótulo ao lado do cursor; clicar aperta. Fora dos botões, o clique faz o mesmo que a mira faria naquele ponto (`act`); se pegar alguma coisa, a vista volta.
- Os únicos botões hoje são os − e + da estufa. A tara das balanças entrou na versão 7 e saiu na 7.1, a pedido do Samuel: a de precisão mostra a cápsula com o solo, e a de 20 kg e a de 10 kg mostram só o solo (`reading`).
- O caderno anota o que o visor mostra (`logCap`).

### 5.6.5 Passo a passo, menu e avisos

- Fim do peneiramento: o caderno anota o que passou, o retido e a porcentagem (`h.passed`, `h.ret`). Na de 4,8 mm, diz se o retido ficou abaixo de 7 % (Tabela 1 da NBR 6457, pode ser descartado) ou acima.
- Massa: se depois de começar a secagem ao ar sobrar menos solo seco (`soilLeft`) do que as bandejas que faltam pedem (`soilNeed`), aparece um aviso uma vez, sugerindo reiniciar pelo menu, e o aviso entra na lista de atenção.
- Passo a passo compacto no canto de cima à direita (`.ens-steps`), sempre à vista: as nove etapas da NBR 6457 (`rules.steps()`), com contagem (por exemplo, 2/3 cápsulas), a etapa atual destacada e as feitas riscadas com ✓. Embaixo, em amarelo, o que já saiu errado (`rules.issues()`, a mesma lista do resumo). O caderno aberto fica no mesmo lugar e esconde o passo a passo enquanto estiver aberto.
- Esc (ou o botão Menu no canto) abre o menu no meio da tela. Também abre quando o navegador solta o mouse (`onLock(false)` que não foi a página que pediu). Com o mouse ainda preso, o menu usa o cursor desenhado; o clique vai para o botão sob o cursor (`hud.uiAt`, `hud.uiClick`).
- O menu tem só: título com o nome do ensaio e Continuar; a lista dos controles (sempre aberta); "Na tela", com as chaves da dica do topo e do passo a passo e o botão de tela cheia; e embaixo Reiniciar (pede confirmação) e Sair.
- Na tela cheia, a página pede a trava do Esc (`navigator.keyboard.lock(['Escape'])`), onde o navegador deixa (Chrome e Edge, fora de molduras). Com ela, o Esc chega ao menu sem soltar o mouse; sem ela, o Esc solta o mouse e o menu abre do mesmo jeito.
- O aviso "Para sair do modo tela cheia" é do navegador e a página não consegue esconder. Ele aparece ao entrar na tela cheia e cada vez que o mouse é preso de novo; por isso o menu, o relógio, a estufa e as vistas de perto não soltam o mouse.

### 5.7 Ganchos de teste

`EduSolosEnsaioAmo(...)._t` expõe `IT`, `ST`, `S()`, `sc`, `fps`, `hud`, `drop(item, alvo)`, `put(item, x, y, z)`, `est(item, vaga)` (vaga opcional: sem ela vai para a primeira livre), `click(id)`, `advance(h)`, `grind`, `shake`, `posOf`, `screenOf`, `hint`, `umid`, `clock()`, `held()`, `focus()`, `focusOn(alvo)`, `btn('est', 'mais' | 'menos')`, `reading(balança)`, `hand()` (ids na mão), `steps()`, `issues()`, `view()`, `look(i)` e `aim([x, y, z])`. Os ganchos devolvem ao lugar o que estiver na mão antes de agir. No teste, o cursor desenhado se move mudando `fps.state.cx` e `cy` e disparando um `mousemove`.

## 6. Histórico de decisões

1. Desenho em SVG das telas de ensaio trocado por 3D imitando 2D (Three.js), para ter um único ambiente e só mudar a câmera.
2. Um laboratório único com quatro bancadas e o campo. O frasco de areia foi para o campo; compactação ficou com Proctor e CBR.
3. Bancada de preparação encostada na parede, paredes grossas, exterior escondido até No campo.
4. Transparência das outras bancadas ao entrar numa; rótulos sem sobreposição.
5. A pessoa não gira a vista. Ângulos fixos por bancada (mínimo do seletor em caracterização, água, compactação e campo; máximo em preparação).
6. Animações de câmera e da porta da estufa mais lentas e suaves.
7. Identificação tátil-visual: plasticidade só por grudar na mão quando úmido. A dilatância foi removida no dia 18 e volta no ensaio 2 (decisão de 19/12/2026, seguindo o vídeo de referência).
8. Ensaio 1 como jogo (versão 2): pegar e soltar, sem telas de etapa.
9. Versão 3 (18/12/2026), depois do retorno do Samuel:
   - vista de frente em perspectiva no lugar da isométrica;
   - bacia circular de alumínio no lugar do saco;
   - bandeja grande sem a balança embaixo (a balança de 20 kg é separada);
   - torrões dentro da bandeja (um passava da borda);
   - dessecador saiu da frente da estufa e foi para o lado dela;
   - repartidor no chão, depois do fim da bancada, liberando espaço;
   - controles de clicar para pegar e clicar para usar, com anel no alvo e ficha do objeto.
10. Versão 4 (18/12/2026): andar pela bancada e girar a câmera com o mouse foram descartados (mais bugs, modelar o resto da sala, e controle difícil para professores). No lugar, postos fixos, a cabeça seguindo a mão de leve, a mão como cursor e só três ações. Referências de jogos: The Room, Cooking Simulator, PowerWash Simulator, PC Building Simulator; de estilo, Firewatch, The Witness, Unpacking, Townscaper.
11. Versão 5 (18/12/2026): mão nova com luva e braço de jaleco, pegada própria de cada peça, colisão da mão e do objeto levado, dessecador com tampa, sem fumaça. Correções: a peça sumia ao passar sobre a balança ou a estufa (pairava na origem do grupo) e apertar no alto do cabo da mão de gral tirava ela do almofariz.
12. A umidade em estufa ficou dentro do ensaio 1. O ensaio 3 passa a ser Umidade por métodos rápidos: speedy (DNER-ME 052), frigideira e micro-ondas, comparados com a estufa.

13. Versão 6 (18/12/2026), a partir do zip `laboratorio-3d-fps` que o Samuel mandou (primeira pessoa, em módulos):
   - tela cheia ao entrar; a roda não rola mais a página;
   - caderno recolhido no canto com a tecla C, sem soltar a câmera;
   - a concha volta para a mão depois de usada;
   - estufa vista de frente para escolher a prateleira com o cursor;
   - botão direito olha de perto; Q devolve;
   - atalhos 1 a 4 de troca de trecho removidos;
   - relógio da parede trocado pelo relógio do canto, com tempo acelerado e saltos;
   - dessecador só com a animação de pôr e tirar;
   - modelos novos de concha (como a foto de referência), cápsula, balanças (como as fotos), almofariz e mãos de gral (borracha preta);
   - sala com forro, luminárias, bancada de granito, piso de cimento queimado, paredes bege e janelas basculantes;
   - texturas e materiais PBR em tudo.
14. Versão 6.1 (18/12/2026), depois do retorno do Samuel: a sala estava branca demais e pesada. Cores como no esquema que ele mandou (paredes bege, piso cinza claro liso, bancada com contraste), aço cinza liso, quase sem texturas, sem reflexos e sem luzes extras, resolução limitada; peneiras de volta ao modelo anterior; almofariz todo branco; caderno em miniatura; relógio com botão que abre a janela de escolher o tempo; aviso de clique arrumado em lista.

15. Versão 6.2 (18/12/2026, feita fora desta conversa): tela Ensaiar nova com o laboratório montável (`lab3d.js`, `EduLab3D.mount`), mesmos materiais do ensaio 1 na vista geral, menu no canto com a tecla M e a coluna da esquerda com nome, relógio, objeto na mão e visor.
16. Versão 7 (19/12/2026), refinos para deixar o ensaio 1 final e servir de base para os outros:
   - tela Ensaiar: título numa linha, faixa do solo mais baixa e etiquetas das bancadas menores;
   - aterro do campo fora do grupo da instrumentação (sumia no detalhe do frasco de areia);
   - rótulo da mira discreto, com atraso, e escondido durante as ações;
   - Esc abre o menu no meio da tela (a tecla M saiu), com a dica, o passo a passo e os avisos;
   - o mouse não se solta mais no menu, no relógio nem nas vistas de perto: cursor desenhado no lugar, para o aviso de tela cheia aparecer menos;
   - estufa com botões − e + e temperatura simulada; cápsula vai sozinha para a vaga livre;
   - botão direito chega perto e deixa usar o objeto (tecla TARA nas balanças); roda sem zoom;
   - balanças pesam o recipiente junto, e a tara desconta;
   - fundo de peneira aberto em cima (a borda era um disco fechado); bacia sem o cartão da amostra.

17. Versão 7.1 (19/12/2026), depois do retorno do Samuel: passo a passo fora do menu, compacto no canto direito (o caderno toma o lugar quando aberto); menu reorganizado só com controles e ações; estufa sem espera para aquecer; tara removida; almofariz sem o bico solto e sombras sem listras; saco plástico amarrado com etiqueta em cada bandeja de destino, como os do laboratório.

18. Versão 7.2 (19/12/2026), etapas 1 e 2 do plano técnico do Samuel (`analise_e_plano_tecnico_edusolos.md`):
   - correções: saco da prateleira (etiqueta por fora, plástico de uma face, centralizado), seletor `[data-lab="labels"]` no CSS, proteção contra divisão por zero em `wCap`, rótulo de soltar no ponto do cursor nas vistas de perto, `buildEnv` removido, cópias da textura do solo (`soilClones`) atualizadas em `setSoil`;
   - `destroy()` no ensaio 1 (laço, ouvintes guardados em `offs`, `ResizeObserver`, `fps.destroy`, interface e carregamento, `dispose` da cena) e o ouvinte de `reduce` tirado no `destroy()` do `lab3d.js`;
   - peneira com clique curto para pegar e solo devolvido da peneira; guardar não apaga solo por peneirar;
   - porcentagem retida no caderno e aviso de massa insuficiente;
   - até 3 cápsulas na mão;
   - trechos da bancada no toque.
   - A tecla M continua fora (o menu é o Esc). O `three.min.js` do CDN fica no artefato; no projeto local, use o arquivo do zip.

19. Versão 8 (19/12/2026), etapas 3 e 4 do plano técnico do Samuel:
   - a faixa de escolha de solo saiu da tela Ensaiar, aqui e na prancha do Claude Design; no lugar, o título "Faça os ensaios no laboratório", a linha "Cinco salas e 16 ensaios…" e três passos (entre numa sala, escolha o ensaio, leve o resultado), porque cada ensaio já traz a amostra certa;
   - ensaio 3 como Umidade por métodos rápidos, com speedy, álcool e frigideira (o Samuel confirmou os três; micro-ondas não entra), e o speedy modelado pela foto dele;
   - limites de liquidez e de plasticidade num ensaio só, 16 ensaios no total;
   - o código separado em `engine/` e `ensaios/`, com registro, solo por ensaio, pegada declarada no item e lupa pelas estações com `readout`.

20. Versão 8.1 (19/12/2026), modelos refeitos pelas fotos de referência do Samuel, sem marcas nem logotipos:
   - massa específica: bomba de vácuo com motor creme de aletas, cabeçote cinza, dois manômetros num coletor e frasco de segurança; mangueira de látex âmbar num arco alto que se divide em Y para dois balões de 500 ml de fundo chato (suspensão marrom, etiqueta "500 ml", rolha), sobre um pano marrom; um terceiro balão com funil branco, a pisseta e o termômetro;
   - pisseta: frasco branco leitoso, tampa azul de rosca com estrias, bico azul curvo e "ÁGUA DESTILADA" impresso dos dois lados (também no ensaio 2);
   - speedy: o estojo azul da foto, dois cilindros juntos em pé, placa de cima com três furos em cada ponta e a ponta direita dobrada para baixo, tampa cinza com parafuso de rosca em T no cilindro da esquerda e manômetro de mostrador para cima no da direita;
   - Casagrande: medidas reais (25 × 15 × 14 cm) ampliadas 1,7 vez; base preta, corpo preto com a frente chanfrada, suporte de latão com dois parafusos de fixação e o manípulo de regulagem, contador atrás, concha presa ao eixo do suporte (sobe 1 cm e cai) e a manivela na frente do corpo, com o braço longe de qualquer peça ao girar (antes ela entrava na caixa do contador);
   - Proctor no chão: bandeja grande com alças e o solo úmido num canto, molde de 10 cm por 12,73 cm na base quadrada com dois tirantes e porcas borboleta, colarinho de 5 cm e o soquete com tubo-guia, haste e bola (a haste sobe os 30,5 cm da altura de queda); proveta, balança e cápsulas continuam na bancada.

21. Versão 9 (19/12/2026):
   - soquete do Proctor: sobe e cai inteiro (tubo-guia, haste e bola num pivô só), como o Samuel pediu;
   - ensaio 2 jogável (identificação tátil-visual), pelo documento do Samuel `ensaio_02_analise_tatil_visual.md` e pelo vídeo da UFOP que ele resume: três amostras cegas A, B e C (arenoso, siltoso e argiloso, sorteados a cada início), os sete testes do vídeo (cor e cheiro; tato a seco, com som de atrito; sujar as mãos; bolinha na água; resistência a seco; sedimentação na proveta; dilatância) em qualquer ordem, com o passo a passo sugerindo a do vídeo, e a classificação no caderno. O caderno só anota o que se observa, nunca o nome do solo;
   - decisões do ensaio 2: no teste de sujar as mãos a mão é molhada antes de receber o solo; na dilatância o solo vai na mão seca e a pisseta forma a pasta (é assim que a simulação sabe qual teste está sendo feito). Entre uma amostra e outra a mão é lavada com o sabão. A concha só despeja a amostra na cápsula e na proveta da mesma letra. A resposta exige três solos diferentes, e o resumo avisa quando uma amostra foi classificada com menos de quatro testes;
   - tempos simulados (no relógio, que corre junto com o tempo real): bolinha de silte desmancha em uns 8 s; a de argila fica inteira; areia na proveta clareia em uns 3 s, silte em uns 8 min, argila continua turva por horas (constante de 2,5 h). Valores de exemplo, para conferir;
   - a maquete do ensaio 2 na sala mostra as três amostras, os torrões, as três provetas (a de argila turva), a cápsula com a bolinha e a pisseta;
   - sons em `engine/sound.js`, nos dois ensaios: ao pegar e soltar (pelo material da peça), ao despejar solo e água, ao destorroar, peneirar e esfregar, na porta da estufa, nos botões, nos passos e no caderno; fundo da sala e música ambiente; três chaves no menu (Sons dos materiais, Som da sala, Música).
22. Versão 10 (19/12/2026), ensaio 2 refeito pelo desenho do Samuel (entrevista das 17h38 e respostas das 17h42):
   - a mão saiu toda. No lugar dela, uma placa de cerâmica branca, a pia para lavar a placa e um pano;
   - amostras nas bacias redondas do ensaio 1, com o solo todo dentro e torrões que se escolhem pelo contorno verde que acende em volta do próprio torrão (antes era um anel em cima);
   - cor e aspecto: clicar na bacia abre a vista de perto e os grãos se espalham na superfície;
   - tato a seco: a concha leva solo seco à placa e ele se espalha (som de atrito); cheiro saiu, a pedido do Samuel;
   - plasticidade e lavagem: a pisseta molha a placa, a concha espalha o solo na placa molhada, e a placa vai à pia. Areia e silte saem com a água; a argila deixa resíduo, que só sai com o pano;
   - resistência a seco: segurar o clique no torrão traz o torrão ao meio da tela e aperta; ele quebra na força do solo (silte vira pó a 30 %, argila quebra em pedaços perto de 90 %); a areia não tem torrão, e procurar um conta como o teste;
   - dilatância: solo seco na placa e a pisseta joga água em cima; não há clique a fazer, só observar uns 6 s (a água entra, aflora ou fica, com partes turvas);
   - a bolinha na água das cápsulas saiu (o Samuel não via o intuito);
   - provetas: já com 200 mL de água (escolha minha, para conferir); a concha despeja o solo com a mesma animação do ensaio 1; pegar a proveta e segurar o clique tampa, leva para cima e para baixo e vira; soltar antes de 1,2 s avisa que agitou pouco; devolver ao suporte começa a decantação;
   - ordem livre com guia: o passo a passo diz como fazer cada teste, e a dica muda pelo que está na mão;
   - ensaio 1: o tempo agora corre sozinho, uma hora simulada por hora real, parado com o menu, o relógio ou o resumo abertos (pedido das 17h45);
   - despejar e pegar solo com a concha e o jato da pisseta viraram funções do motor (`pourTo`, `scoopFrom`, `squirt`), as mesmas nos dois ensaios.
23. Versão 10.1 (19/12/2026), pedido do Samuel das 15h21:
   - torrão: o clique leva o torrão à mão; segurar o clique com ele na mão aperta. Na mira, o torrão inteiro fica verde (o contorno saiu). Nada fica escrito por cima dele enquanto aperta (saiu o "% da força"); soltar antes avisa que ainda está inteiro. Q ou a bacia devolvem;
   - grãos: o clique na bacia pega um punhado; segurar o clique abre a vista ampliada (`lupa.js`), com os grãos entre o dedo e o polegar e o atrito diferente em cada solo. Abrir a vista anota a cor e o aspecto; esfregar uns 2 s anota o tato. A vista de perto com grãos espalhados saiu;
   - placa: não vai à mão na vista de perto; depois da pia volta para o lugar dela na bancada; o pano é que se pega e se passa na placa (antes era a placa levada ao pano);
   - pisseta na mão inclinada para frente, com o bico apontando para onde se olha;
   - proveta agitada girando para a esquerda até ficar de ponta-cabeça, em torno do meio dela (antes virava para o corpo);
   - correção (15h34): a regra `.stage.lab3d canvas` do `lab3d.css` esticava o canvas da vista ampliada e ele aparecia achatado; o `hud.css` agora devolve o tamanho dele. O punhado na mão ficou menor e mais à direita;
   - correção (15h37): não se solta mais peça atrás do suporte das provetas nem dentro da pia (`DROPS` em cinco faixas), porque a tábua e a cuba tapavam a peça e ela não dava mais para pegar;
   - pedido das 15h38: o punhado também vai à placa (limpa ou molhada), como a concha, e a mão fica vazia; na proveta continua só a concha;
   - plasticidade e dilatância viraram um teste só: solo seco e depois água, ou água e depois solo, levam à mesma observação; a lavagem na pia completa a anotação (a argila fica grudada e pede o pano). São cinco testes.
24. Versão 10.5 (19/12/2026), revisão do próprio Samuel (zip das 16h09), que substituiu os arquivos:
   - `engine/sound.js` refeito: sons por material (alumínio, alumínio fino, cerâmica, vidro, plástico, saco, pano, torrão, madeira, pele, granito), impacto na bancada ao pousar, solo com grãos por tipo de solo, água em camadas (jato, torneira, agitar), atrito contínuo, quebra de torrão, passos alternados, eco curto de sala e música com dois climas: `home` (tela inicial do laboratório, com `enterHome`, `leaveHome` e `nav`) e `lab` (dentro do ensaio);
   - `lab3d.js` e `lab3d.css`: botão de som na tela inicial do laboratório, com painel de Música, Ambiente e Efeitos; sons ao navegar entre zonas e ensaios;
   - `engine/hud.js` e `hud.css`: menu escuro com duas abas (Opções e Controles), textos mais curtos (Etapas, Dicas, Reiniciar, Sair), linhas do relógio com classe própria (aviso da estufa fora de 105–110 °C);
   - ensaio 1: painel da estufa em LED verde sem tom-mapeamento, avisos da estufa mais curtos, aviso no relógio quando a estufa está fora da faixa, som de vidro e cápsulas no dessecador, som de solo só quando há solo, foco da estufa com a temperatura;
   - ensaio 2: renderOrder da água, da turbidez e do vidro das provetas; agitar a proveta já anota "em suspensão turva" no caderno; procurar torrão vale em qualquer bacia, sem entregar qual é a areia (nas bacias com torrão, um aviso manda clicar num deles); concluir com amostra de menos de 3 testes pede um segundo clique; som de clique ao tranco da areia na vista ampliada; soltar o clique fora do canvas também conta (`pointerup` no documento); o rótulo de soltar segue o cursor na vista de perto;
   - duas correções minhas sobre a revisão: o som de plástico (`MAT.plast`) não confere se o áudio existe e quebrava ao pegar a pisseta sem áudio (no teste); e o aviso de poucos testes (`warnLow`) não voltava depois do Refazer.
25. Versão 10.6 (19/12/2026), pedidos do Samuel das 18h22 e 18h23:
   - piso de cerâmica em placas de 60 cm com rejunte (`tex.piso` e `M.piso` em `engine/mats.js`), o mesmo na vista geral do laboratório (`world.js`) e nas salas dos ensaios (`room` em `engine/models.js`, repetição a cada 120 cm). A textura de cimento queimado (`tex.concrete`) continua no arquivo, mas não é mais usada no piso;
   - bancada da Caracterização na ordem 4 massa específica, 5 limites, 6 peneiramento, 7 sedimentação: em `world.js`, os grupos `lim`, `pen` e `sed` são deslocados (−132, +148 e +135 cm) com as âncoras dos rótulos, e o caderno da bancada foi para x 196; em `lab3d.js`, a lista `TESTS` (numeração, anterior e próximo) e o texto para leitores de tela seguem a nova ordem; `testes/preview.js` aponta as vistas `lim` para o novo lugar.

26. Versão 11 (19/12/2026), pedido do Samuel das 18h45: ensaio 3 jogável.
   - álcool num pote, mexido com a espátula até secar, repetindo o álcool até secar (2 a 3 vezes); frigideira no fogo, mexida com a espátula até secar; fósforo que acende tanto o álcool quanto o fogareiro;
   - normas: speedy e frigideira pela DNIT 456/2025-ME; álcool pela DNER-ME 088/94, cancelada em 10/06/2025 e mantida como base, como o Samuel decidiu;
   - escolhas minhas, para conferir: curva do speedy de exemplo (0,38 kgf/cm² por grama de água); porções da concha de uns 6 g no recipiente do speedy, 25 g no pote e 50 g na frigideira; tara do pote 62,37 g, do recipiente 14,62 g e da frigideira com espátula 412,6 g; a amostra é a areia argilosa do ensaio 1, com a umidade em estufa dele (22,0 %) como referência; o pote no lugar do prato de porcelana do laboratório (a norma fala em cápsula metálica de fundo perfurado);
   - o speedy aberto mostra a garrafa sem o parafuso em T; a frigideira fica com o cabo de lado na balança, para não tapar o visor; o recipiente vazio volta sozinho ao lugar depois de despejar no speedy.

27. Versão 11.1 (20/12/2026), pedido do Samuel das 16h05, com uma foto de vídeo do speedy:
   - speedy: clique abre a tampa (o tampão rosqueado com filetes, a cúpula e o parafuso em T formam `SK.cap` no `kit.speedy`; desenrosca três voltas e vai para a bancada à esquerda); o recipiente pesado despeja pela boca da garrafa (aro de aço e fundo escuro); clique no estojo leva as três esferas e a cápsula de carbureto; clique fecha (enrosca); clique de novo leva o speedy para a frente da câmera e sacode para cima e para baixo por 3,2 s, com o ponteiro subindo; ele volta à bancada e a vista desce 2,8 s sobre o manômetro (`cb.onFocus`). Depois da leitura, clique abre e limpa. Estados: fechado, aberto, amostra, carregado, pronto, agitando, lido. Saiu o segurar o clique para agitar;
   - uma espátula só (`esp`, 38,4 g), que funciona como a mão de gral: vai para dentro do pote ou da frigideira e fica lá (filha do grupo do recipiente, vai junto se ele for pego); segurar o clique nela ou no recipiente mexe em círculos; clique curto pega de volta. Não sai do pote enquanto o álcool queima. A pesagem conta a espátula quando ela está dentro; a pesagem seca precisa estar como a tara (com ou sem espátula), senão o aviso pede para pesar de novo. A frigideira sozinha tem 374,2 g; a tara da norma é com a espátula (412,6 g), e sem ela fica um aviso no resumo;
   - o pote do álcool começa no suporte (`home: 'supA'`; Q devolve ao suporte);
   - frasco de álcool com a escrita no próprio frasco (`kit.wrapLabel`, como a pisseta) e tampa de rosca: vai para o lado do pote, desenrosca, a tampa vai para a bancada, o frasco inclina e despeja um filete, volta e tampa;
   - fósforo: caixa com capa, lixas nos lados e gaveta com palitos; ao usar, a caixa vai para perto do alvo, a gaveta abre, um palito sai, a gaveta fecha, o palito risca na lixa e acende, a chama vai até o álcool ou o fogareiro, acende e o palito é apagado sacudindo.

28. Versão 12 (20/12/2026), pedido do Samuel das 16h48, com fotos do dispersor e do agitador de peneiras:
   - anotações saíram dos cadernos de todos os ensaios (só o 2 e o 3 tinham a lista);
   - sala comum, em teste no ensaio 1 (`engine/labroom.js`): o laboratório inteiro em volta do balcão, com as outras bancadas paradas e sem interação. O balcão de 450 cm do ensaio 1 é maior que a bancada de preparação do laboratório (300 cm, que termina na porta), então a sala ganhou 300 cm para a frente (parede da frente em y = 940 do laboratório) e a porta fica na parede do fundo à direita do repartidor. Os limites de andar do ensaio 1 continuam os de antes (a sala não tem colisão com as outras bancadas);
   - balcão extra na parede da frente, que a vista geral não mostra: a bancada da preparação com a prateleira de frascos, as maquetes da identificação tátil-visual e da umidade, o tanque de lavagem, os blocos de solo indeformado e os sacos de amostra;
   - bancada da Caracterização: 420 cm (era 360), a prateleira de frascos virou a prateleira de peneiras (`peneiras()` em `world.js`: grossas e tampa em cima; finas e fundo embaixo; plaquinha com a abertura em cada uma); agitador de peneiras pela foto (base escura, painel claro com dois botões de girar e visores, peneiras de inox, tirantes com manípulos pretos); dispersor ao lado do banho da sedimentação (base branca, haste com pé de borracha, braço, motor branco com as pontas pretas, copo de inox);
   - `index.html` carrega `engine/labroom.js`; `lab3d.js` passa `labOpt` no contexto dos ensaios; `testes/preview.js` ganhou as vistas `pen`, `disp` e `pnr`.

29. Versão 12.1 (20/12/2026), o Samuel pediu para levar os ensaios 2 e 3 para a sala comum: as cenas `tat` e `umi` chamam `EduSolosLabRoom` com `active` igual ao próprio ensaio, o mesmo `c = 860` e a parede da frente em 940; o balcão extra mostra as maquetes dos outros dois ensaios da preparação. Os índices passam `o.B` e `o.labOpt` às cenas. Sem o laboratório (página sem `lab3d.js`), cada ensaio volta à sala própria de antes.

30. Versão 12.2 (20/12/2026), pedido do Samuel das 17h09 (laboratório completo, por partes; esta é a primeira):
   - andar livre: os limites de andar passam a ser os da sala inteira (`LR.bounds`) e `engine/fps-controller.js` aceita `opt.blocked(x, y)`, que testa a grade de ocupação da sala (`LR.walk`, células de 10 cm, raio da pessoa 18 cm). A grade é marcada pelas peças das outras bancadas e dos móveis que descem abaixo de 1 m e têm mais de 8 cm de altura, e pelo balcão do próprio ensaio (`LR.walk.mark`; no ensaio 1, também o repartidor no chão). Cada eixo anda sozinho, para deslizar rente à bancada;
   - tanque de lavagem de alvenaria refeito como o Samuel descreveu: quadrado de meia parede (96 × 96 cm, 82 cm de altura, paredes de 10 cm) subindo do chão, oco no meio, todo de azulejo (`tex.azulejo` e `M.azulejo` em `engine/mats.js`), com ralo, borda de granito, torneira na parede, mangueira enrolada e balde;
   - balcão de amostras indeformadas na parede da direita do laboratório (atrás de quem está no balcão do ensaio), pelas fotos: tampo de granito sobre base de alvenaria com azulejo e prateleira de baixo; em cima, seis bandejas com blocos de solo (laterítico vermelho, amarelado, um parafinado e um com filme plástico) e torrões soltos; embaixo, peneiras, discos de madeira, balde e caixas;
   - `testes/fps_test.js` confere que os postos estão livres, que a pessoa anda para trás até o meio da sala e para na frente do tampo, e grava a planta da grade em `testes/r/f_mapa.png`.

31. Versão 12.3 (20/12/2026), segunda parte do pedido das 17h09: o lado de fora.
   - `engine/models.js`: `room(parent, R, { noWalls: true })` não faz as paredes nem o rodapé (quem chama faz). Sem a opção, nada muda.
   - `engine/labroom.js`, paredes: cada parede é feita em pedaços em volta dos vãos (`pieces`), com material por face (pintura por dentro, fachada creme por fora). Vão da porta de 140 × 215 cm na parede do fundo (x 570 a 710 do ensaio), quatro vãos de janela de 120 × 80 cm na parede da direita (y 20, 440, 640 e 800, de 140 a 220 cm de altura). Barra escura de 60 cm na fachada, laje e platibanda em cima, soleira de granito.
   - Janelas basculantes de verdade: marco de alumínio, montante no meio e lâminas de vidro claro inclinadas (transparentes); vê-se o pátio de dentro. O plano de céu pintado saiu.
   - Porta de duas folhas de madeira com visor de vidro, chapa de chute e puxadores, que abrem para fora sozinhas quando a pessoa chega a menos de 1,6 m do vão e fecham quando ela se afasta. As folhas ficam fora da malha juntada. `LR.update(dt, x, y)` é chamado a cada quadro pelos três índices; enquanto a porta não abriu 80 %, o vão é bloqueado em `blocked`.
   - Pátio (coordenadas do ensaio x de −330 a 1250, y de −640 a 1126), cercado por grade de barras verticais a cada 15 cm, três travessas e montantes a cada 2,5 m, toda em geometria (sem textura com furos). A grade de ocupação passou a cobrir o pátio; as paredes, a grade e as peças de fora (troncos, arbustos, condensadoras, pés do tripé) ficam marcadas. `LR.bounds` agora é o pátio.
   - Lá fora: calçada de concreto de 1 m em volta do prédio, gramado (textura de grama com manchas secas), terreno de terra batida com o tripé do SPT do laboratório montado (só o que fica acima do chão; o corte do terreno da vista geral fica de fora), caminho de placas da porta até ele, quatro árvores (tronco que afina, galhos, copa de bolos de folha), arbustos ao pé da grade e duas condensadoras de ar-condicionado na fachada da direita. O frasco de areia e o equipamento de infiltração não aparecem (estão guardados, como o Samuel pediu).
   - Limite de visão: depois da grade, gramado até 42 m, uma fileira de 80 árvores entre 17 e 28 m, dois blocos de aula ao longe, céu num domo com degradê e nuvens desenhadas (e uma chapada baixa no horizonte de um lado) e névoa da cor do horizonte de 16 a 43 m. `LR.env(scene, cam)` põe o fundo, a névoa e o alcance da câmera em 70 m; as cenas chamam logo depois de criar a sala.
   - Materiais de fora num cache por cor (`lamC`), para a junção dar uma malha por cor.
   - Testes: o rasterizador dos testes passou a desenhar faces `BackSide` (o domo do céu). `fps_test.js` sai pela porta, anda até a grade e confere que a porta fecha e bloqueia o vão; vistas novas `fora-fachada`, `fora-spt`, `fora-arvore`, `fora-grade`, `fora-lateral`, `janela-dentro`, `porta-aberta` e `ceu`.

32. Versão 12.4 (20/12/2026), terceira parte do pedido das 17h09: luzes, sombras e texturas.
   - `LR.env(scene, cam)` também acerta as luzes. A luz direcional de `P.lights` (a dos ensaios) vira a das luminárias: quase a prumo, centrada na sala, com a sombra cobrindo a sala inteira (mapa de 2048) e o plano perto da câmera de sombra logo abaixo do forro, para o forro, as luminárias e a laje não taparem essa luz. Entra um sol da tarde (segunda direcional, de 35° de altura, vindo da direita e um pouco do fundo) com sombra no pátio inteiro (mapa de 2048, caixa de 25 m): a laje faz sombra nele, então dentro da sala o sol só entra pelas janelas e pela porta aberta, e desenha manchas no chão. A luz hemisférica fica um pouco mais quente.
   - Na sala comum, tudo o que é opaco faz sombra (paredes, laje, bancadas, móveis, árvores, grade, tripé, folhas da porta); vidro, céu e grama não. As cenas só tiram a sombra da casca quando não há sala comum (`if (!LR) room.traverse(...)`).
   - Texturas (`engine/mats.js`): `tex.piso` com 4 × 4 placas de 60 cm por repetição, cada uma de um tom (umas mais quentes, outras mais frias) e manchas leves de porcelanato (a sala e a vista geral repetem a cada 2,40 m); `tex.parede`, pintura com manchas largas e fracas de rolo, em `M.wall` e `M.wallSide`; `tex.reboco`, grão mais grosso, na fachada e na barra. As paredes da sala comum têm coordenadas de textura em metros (repetem a cada 2 m, sem esticar).
   - Duas árvores do pátio saíram de perto da parede da esquerda (a copa passava pela parede).
   - Correr (pedido do Samuel, 20/12, 17h39): `engine/fps-controller.js` anda 1,9 vez mais rápido com Shift ou espaço seguros (`opt.run`), e o balanço da câmera acelera junto. O espaço deixou de acelerar o relógio: o tempo corre só segurando T. A lista de teclas do menu e o aviso de entrada do ensaio 1 mostram "Shift / espaço: Correr".
   - Testes: `fps_test.js` confere que com Shift e com espaço a pessoa anda quase o dobro no mesmo tempo. O rasterizador de `fps_test.js` desenha sombras com `SOMBRA=1` (um mapa de profundidade por luz que faz sombra, com o desvio pela normal como no three) e `SOFORA=1` tira só as vistas da sala comum e de fora.

33. Versão 12.5 (20/12/2026), quarta parte do pedido das 17h09: móveis das fotos.
   - Na sala (`engine/labroom.js`, grupo `mob`, coordenadas do ensaio): dois aparelhos de ar-condicionado split na parede da direita, entre as janelas (y 250 e 563, na altura das condensadoras de fora); quadro branco na parede da esquerda, perto do canto do fundo, com a lista dos ensaios da semana e a fórmula da umidade; mural de cortiça com avisos e relógio na parede da frente (x 638 a 752); estante de aço azul encostada na parede da frente (x 496 a 620), com caixas amarela e marrom, béqueres, provetas, peneiras, estojos de madeira, frascos âmbar e caixas de papelão; duas lixeiras; extintor com placa ao lado da porta; dois jalecos pendurados no fundo, perto do canto da direita; três banquetas do lado da ilha do meio.
   - Lá fora (grupo `obra`): betoneira laranja e carrinho de mão verde perto da porta, três tambores azuis na fachada da direita.
   - Refino: os pilares das bancadas (as do laboratório em `world.js` e a do ensaio em `P.bench`) e o azulejo do tanque e do balcão de indeformadas passam a ter azulejo de 15 cm em tamanho real (coordenadas de textura em cm), como nas fotos. Vale também para a vista geral.
   - Tudo o que fica no chão entra na grade de ocupação. `fps_test.js` ganhou as vistas `moveis-frente`, `quadro`, `split`, `banquetas`, `obra` e `porta-dentro`.
   - `lab3d.js`: a tecla O liga e desliga todas as sombras (laboratório e ensaios, `setShadows`), e a página aberta com `?sombras=0` começa sem elas, para medir o custo delas.
   - `TESTES-E-VISTORIAS.md` (novo, na pasta do protótipo): o roteiro do que conferir num navegador de verdade, porque os testes daqui não abrem o jogo num navegador (sem placa de vídeo, sem névoa, sem som, sem ponteiro de mouse de verdade).

34. Versão 13 (21/12/2026): o Samuel mandou o projeto inteiro atualizado por ele (52 arquivos) e o manual de criação de ensaios. A versão 12.5 ficou guardada em `versoes/laboratorio-v12.5` na pasta do projeto.
   - O que entrou: a pasta `models/` com o catálogo e os modelos separados do `world.js` e do `labroom.js` (o `labroom.js` passou a usar `models/labroom/*`), `studio.html`, `engine/poses.js`, mapa de ambiente procedural (`MT.labEnv`/`MT.lastEnv`) e ACES Filmic no ensaio (`interaction.setRender`), `arcGlide`, `camZoom`, `pourStream`, `hideStream` e `vaporPlume` em `anim-engine.js`, `pickWithInner` e `freeSpotNear` em `interaction.js`, e no ensaio 2 os torrões num pote à frente de cada bacia (clicar no pote pega o primeiro torrão inteiro; na areia, o clique no pote registra grãos soltos; o gesto de procurar torrão na bacia saiu).
   - Testes: `fps_test.js`, `tat_test.js` e `umi_test.js` carregam os scripts na ordem do `index.html` (antes a lista era fixa e não tinha `models/` nem `poses.js`). O `tat_test.js` mira no torrão pela posição dele no pote, clica no pote da areia em vez de procurar na bacia e espera o torrão anterior voltar ao pote antes de pegar outro. Ganchos: `_t.target()` no ensaio 2 (o alvo da mira). Os três passam.
   - Pontos em que o manual e o código diferiam (o Samuel pediu para acertar o manual pelo código; feito em 21/12, o original ficou em `versoes/GUIA-CRIACAO-ENSAIOS-original.md`):
     - o manual configura o `EduSolosFps` com `walk`, `eyeH` e `stepSnd`; o código passa `bounds` e `blocked` (a grade de `LR.walk`), e os passos tocam no laço do ensaio;
     - o manual pede sombras de 1024; a sala comum usa 2048 nas duas luzes (luminárias e sol, desde a 12.4), e `P.lights` usa 1024;
     - o manual diz que `zone` tira a bancada estática para o ensaio montar a interativa no mesmo lugar; no código, `zone` é a zona levada inteira para o balcão extra da parede da frente, sem o aparelho de `active` (que o manual não cita), e o balcão dos ensaios de preparação fica em x 0 a 450 (ensaio 1) ou 0 a 330, e não em x 230 a 530, onde a tabela do manual põe a zona `prep`;
     - o manual dá o exemplo `models/ensaios-car.js`, que ainda não existe (os modelos da caracterização estão em `models/world/caracterizacao.js`);
     - também foram acertados no manual: postos sem teclas (1 a 4 somam tempo), `EduSolosPoses.get` devolvendo `[offset, rot]` pelo `kind`, o botão Copiar JS do estúdio, os nomes das funções de `rules.js` (`holdKind`, `timeSugs`, `advance`, `hintText` etc.), o toast de alerta sem tipo (passar `'warn'` não deixa amarelo), o caderno com `html` e `result`, a lista real de sons (não existe `SND.play`), a ordem dos scripts, o contexto do catálogo no estúdio, o `camZoom` (fecha 10° do FOV de 58°), os materiais que faltavam na tabela, a pegada da ilha (`x 470..560`), o pátio (só o SPT) e o que a sala comum monta sozinha (`env`, `update`, `walk.mark`, balcão extra em `x = -80`, `y 240..540`).
   - Corrida de quem pega dois torrões seguidos no ensaio 2: o torrão que volta ao pote leva 0,32 s, e quem pega outro antes disso fica com a mão marcando "torrão" sem torrão nenhum (o fim da volta esconde o item, que é um só para todos os torrões). Não corrigido; anotado aqui.

35. Versão 14 (21/12/2026), pedido do Samuel das 01h51 e 01h52: o ensaio de granulometria nos moldes dos três primeiros, com o guia e os modelos compartilhados, pela norma que ele mandou (NBR 7181:2025; a DNIT 459/2025-ME de apoio).
   - Só por peneiramento (4.2.4 da norma): a sedimentação é o ensaio 7. No laboratório o ensaio é o 6, Peneiramento (a ordem de `TESTS` em `lab3d.js`), por isso o título "Ensaio 6".
   - Na bancada de caracterização de verdade: a sala comum ganhou `frame: 'lab'`, `hide` e `zone: false` (veja a linha do `labroom.js`); a bancada fica parada com a massa específica, os limites e a sedimentação, e o agitador e a prateleira das peneiras passam a ser do ensaio. A zona de preparação entra parada no lugar dela, e o balcão extra fica vazio. Os ensaios 1 a 3 continuam como antes (os testes deles passam).
   - Modelos novos em `models/granulometria.js` e, em `models/recipientes.js`, o almofariz, a mão de gral e a cápsula com os perfis do ensaio 1 (o ensaio 1 ainda usa os dele). Poses `tampa` e `capgrande` em `engine/poses.js`; sons dos mesmos tipos em `engine/sound.js`; a curva completa da areia argilosa em `engine/soil.js` (`curva`, valores de exemplo coerentes com os passantes que já havia); o quadro branco tem o roteiro do ensaio 6; estilos `.pen-t` e `.pen-curva` em `engine/hud.css`; `models/granulometria.js` no `index.html` e no `studio.html`.
   - Escolhas que valem conferir: agitação de 10 min por jogo (a norma não fixa); amostra de 1.000 g ± 20 g; 10 % do fino em torrões antes do almofariz; balança de 5 kg (0,5 g) para Mt, Mg e o grosso, pela tabela 1 com grãos de 5 a 25 mm; 0,2 % dos grãos quase do tamanho da malha ficam presos em cada peneira; constância de massa ao fim de 12 h na estufa.
   - Conteúdo que não mexi (para o Samuel decidir): o agitador parado do `world.js` (`models/world/caracterizacao.js`, `ES.pen`) tem oito peças no jogo (fundo, seis peneiras e tampa), mais que as seis da norma, e uma peneira de 0,30 mm, que é da série da DNIT 459 e não da NBR 7181 (0,25 mm); a prateleira segue a NBR. No quadro branco, o ensaio 3 cita a DNER-ME 052 para o speedy (o ensaio usa a DNIT 456/2025-ME) e "3 queimas" para o álcool (o ensaio aceita de 2 a 3).

36. Versão 15 (22/12/2026), auditoria completa de usabilidade, modelos 3D, exterior e correções de playtest:
   - **Arquitetura e motor:** extração de `engine/assay-runner.js` e `engine/coffee.js`; unificação da textura de aço inox (`M.steel`), solo granular orgânico com rugosidade dinâmica (`soilTex` + `soilBump`) e colisão unificada entre holograma e pouso real (`resolveOnSurface` com margem 0,4 cm e folga 0,35/0,55 cm, além de `extraObstacles`);
   - **HUD e controles:** janela inicial exclusiva de controles ao entrar; dicas e avisos compactos logo abaixo do painel `ETAPAS` (sem janelas brancas no centro da tela); hologramas restritos a encaixes reais (`isSnapTarget`); orientação do item ao pousar acompanhando o jogador (`dropYawFor`);
   - **Ensaio 1 (Amostragem):** abertura da estufa em 1ª pessoa sem zoom forçado; enchimento progressivo ao despejar; remoção da espera de secagem ao ar para quartear/peneirar; fundo inicia fora da balança (`[426, 62, Z]`); peneiramento na mão com conjunto `fundo + peneira + tampa` (movimento circular) e separação limpa da tampa (com `home0` em `H0`) e da peneira após pousar; estabilização de 0,85 s na balança; café reposicionado na Zona A livre;
   - **Ensaio 2 (Tátil-visual):** solo orgânico irregular na placa cerâmica, pia maior embutida com torneira/cuba detalhadas e correção do soft-lock durante animações;
   - **Ensaio 3 (Umidade rápida):** solo granular realista nos recipientes, agitação do Speedy na mão acompanhando a câmera, ampola animada idêntica ao modelo de borossilicato com CaC₂, animações melhoradas de esferas/espátula, estabilização de 0,85 s nas balanças (`bal` e `balG`), e proteção dupla contra softlock na área de pouso da tampa do Speedy (`CAPOFF` em `extraObstacles` + afastamento automático ao abrir);
   - **Exterior e cenário do Cariri (`models/labroom/externo.js` e `patio.js`):** grama baixa realista sem cones, banco do lago girado para a vista, muro perimetral completo com portão ao norte, substituição das árvores distantes por 48 modelos detalhados do Cariri (incluindo `palmeiraCarnauba`), estacionamento ampliado com 6 veículos em escala real (`sedan`, `hatch`, `pickup`), equipamentos externos dessaturados e areia do SPT suavizada;
   - **Documentação:** `IDEIAS.md` removido; `GUIA-CRIACAO-ENSAIOS.md` e `DOCUMENTACAO.md` atualizados.

37. Versão 16 (23/12/2026), paridade dos ensaios 1 a 4:
   - **Gestos:** despejar, esguichar e pôr álcool saem da mão do jogador, como a concha (`an.yawTo`, `an.carry`). A espátula fica com o cabo virado para a pessoa e só a ponta gira.
   - **Ensaio 4:** etapas pela seção 5.2 da NBR 17212 (água até 1 cm abaixo do gargalo, depois até 1 cm abaixo do traço, repouso, menisco); conta-gotas manual (segurar e soltar no traço); o papel saiu e a secagem é automática; Ms corrigida pela umidade higroscópica (5.2.4); cada amostra usa as peças do mesmo número; a cápsula é a do ensaio 1 e as duas vão juntas na mão; dica e seta fazem cada etapa nas duas amostras. O repouso de 30 min é escolha do jogo: a norma não fixa o tempo.
   - **Modelos:** cápsula com o número para a frente, copo com duas chicanas longas e duas curtas (Fig. 3), dispersor com cabeçote e motor numa coluna (Fig. 1), hélice de três pás (Fig. 2), líquido que acompanha o vidro e menisco com a base no traço.
   - **Mão:** do balcão, a cápsula nova entra na frente; de volta da balança, da estufa ou do dessecador, vai para o fim, e a vez é da que falta. X troca.
   - **Ensaio 1:** a porção de massa específica passa na peneira de 2,0 mm. **Ensaio 2:** a proveta só conta depois de decantar. **Ensaio 3:** a frigideira pede ao menos 150 g.
   - **Interface:** menu numa tela só; caderno com rolagem; quadro branco com o roteiro dos quatro ensaios; setas entre bancadas na vista geral.
   - **Desempenho:** o pátio só é desenhado quando a porta ou uma janela está à vista; um ensaio por vez na memória; a sombra das luminárias só é refeita a cada três quadros quando nada se anima; o caderno só é refeito quando muda.
   - **Cor do aço:** o material guardado entre ensaios era convertido de novo a cada sala montada e escurecia até ficar preto.

38. Versão 16.1 (23/12/2026), transições:
   - **Tempo:** saltos de 10 min ou mais escurecem a tela, dizem quanto tempo passou e a hora nova (`hud.timeFade`). De mão vazia, em 8 % dos saltos de 30 min ou mais, a pessoa volta com um café (`coffee.gift`).
   - **Reiniciar e Refazer:** acontecem com a tela coberta (`restart`). **Conclusão:** 2,4 s depois da última ação, com entrada suave.
   - **Menisco:** vista mais afastada, mostrador ampliado ao lado (`hud.setGauge`) e traço que fica verde no ponto certo. **Termômetro:** desce pelo gargalo, a coluna sobe e a leitura acompanha.
   - **Garrafa de café:** o bico faz parte da borda.

39. Versão 17 (23/12/2026), sistemas comuns:
   - `engine/assay-shell.js` e `engine/systems.js` concentram mão, mira, gestos, foco, teclado, balança, conta-gotas, dica e seta. Os quatro `index.js` passaram de 2.890 para cerca de 335 linhas.
   - **Seta-guia fora da tela:** um sinal discreto na borda mostra para que lado virar (`hud.setEdge`).
   - **Guia:** dica e seta saem de `next`, e seguir só a guia leva ao fim nos quatro ensaios. No ensaio 1, uma porção já peneirada pode ir para uma peneira mais fina.
   - **Mostrador:** manômetro do speedy com valor e faixa, porcentagem ao destorroar e ao peneirar, força dos dedos no torrão. **Visor:** o ensaio 3 ganhou a leitura das duas balanças na tela.
   - A peça devolvida volta ao lugar exato dela; só desvia se outra estiver em cima.

40. Versão 18 (23/12/2026), solo simulado e gestos de quantidade:
   - **Placa do ensaio 2 (`engine/soil-plate.js`):** solo e água numa grade de 39 × 39. Cada ponto guarda altura de solo, água nos poros, água livre, turbidez e quanto foi amassado. A água escorre, infiltra na velocidade de cada solo e se conserva. Areia drena e a água limpa sai em volta; silte vira pasta e a água aflora ao sacudir; na argila a água fica por cima, turva, até ser amassada. Fluxo: solo, água com a pisseta, espátula, sacudir a placa, pia. Os parâmetros são de exemplo, para o comportamento, e pedem conferência.
   - **Provetas:** cada tamanho de grão cai com a sua velocidade, então a água clareia de cima para baixo. Olhar a proveta mostra a coluna ampliada.
   - **Ensaio 3:** álcool aos poucos (12 mL cobrem a amostra; acima de 26 mL é demais, e a chama dura conforme o volume). O manômetro é lido pela pessoa, e a umidade sai da leitura dela.
   - **Ensaios 1, 3 e 4:** o solo entra aos poucos na cápsula, no recipiente do speedy e no pote, com a massa na tela.

41. Versão 19 (23/12/2026), revisão pelos prints:
   - **Tela:** durante os gestos e as vistas de trabalho somem etapas, relógio, caderno e seta. O mostrador virou uma linha embaixo e a borda da tela acende em verde ao chegar ao ponto (laranja se passar). No ponto, a barra diz o próximo passo e o botão vira "Continuar".
   - **Encaixes:** o holograma usa a posição final da peça (`fit`) e só aparece quando ela encaixa. O repartidor aceita de volta qualquer bandeja pequena, vazia ou com solo.
   - **Solo:** a concha guarda a massa que sobra. Cápsula, recipiente, pote e frigideira devolvem à bacia o solo ainda não usado. As bacias dos ensaios 3 e 4 são a mesma peça do ensaio 1.
   - **Ensaio 1:** as balanças de 20 kg e de 10 kg mostram o peso com o recipiente (taras de exemplo). O retido aparece como grãos e só sai da peneira quando é devolvido; guardar não descarta mais. O fundo aceita o solo de volta, e as bandejas dos ensaios enchem em partes, também com a concha. Tampa, fundo e balança ganharam folga.
   - **Ensaio 2:** vista da placa mais longe, com pisseta e espátula de lado. Sacudir mostra a placa de frente e diz o que falta. Com proveta decantando, o relógio anda a 10 s por segundo e os saltos de até 12 h são vistos acontecer. A proveta não entra mais no apoio do suporte.
   - **Ensaio 3:** fósforo refeito, entrando de lado. A espátula é exigida antes de acender, a vista abre direto para mexer e a chama dura 0,8 s por mL.

42. Versão 20 (23/12/2026), estufa e peneira:
   - **Estufa:** a porta abre e fecha no clique, e só com ela aberta as cápsulas entram, uma por clique. Seca só fechada. Depois de 6 min de estufa a cápsula queima a mão e sai com o pegador (`SYS.gripper`), que fica em cima da estufa e leva uma por vez. A dica só manda ao dessecador depois de 16 h entre 103 °C e 112 °C.
   - **Seta fora da tela:** a borda daquele lado acende em verde, no lugar do botão com a setinha.
   - **Peneira:** o solo some em ritmo constante e os grãos retidos aparecem por cima. O retido guarda a peneira em que ficou (`ret`): vai para a bacia e aparece lá, para descarte, para o almofariz (`moido`, volta a passar) ou para uma malha mais grossa (`passa`).
   - **Pouco solo** aparece como grãos em qualquer recipiente (`SYS.soilView`).
   - **Punhado:** esfregar, mesmo pouco, já registra o tato.
   - **Frigideira:** mexer ou olhar mostra como está o solo e avisa quando esquenta demais. O cabo da espátula sai para a direita.

## 7.0.16 Observações dos testes (versão 14)

- `pen_test.js`, `fps_test.js`, `tat_test.js` e `umi_test.js` ok. A cena do ensaio 6 tem 881 malhas e 212 mil triângulos, perto do ensaio 1. No caminho certo a curva sai a menos de 0,2 ponto da referência; sem desmanchar e sem lavar, o Mg sobe de 155 g para 250 g e os dois problemas aparecem no resumo.
- O filete da torneira quase não aparece nas imagens do rasterizador (é curto, de 99,5 cm até a peneira); vale olhar no navegador.

## 7.0.15 Observações dos testes (versão 13)

- `fps_test.js`, `tat_test.js` e `umi_test.js` ok com a versão do Samuel. A cena do ensaio 1 tem 903 malhas e 198 mil triângulos (a sala comum, 515 malhas e 156 mil): cerca de 60 % a mais que na 12.5. Vale medir no navegador (item 2 do roteiro de testes).

## 7.0.14 Observações dos testes (versão 12.5)

- `fps_test.js`, `tat_test.js` e `umi_test.js` ok. A cena do ensaio 1 tem 559 malhas e 126 mil triângulos (a sala comum, 301 malhas e 106 mil).

## 7.0.13 Observações dos testes (versão 12.4)

- `fps_test.js` (ok, também com `SOMBRA=1`): sombra das bancadas no chão, sol só nas manchas das janelas dentro da sala, sombra da grade na grama. `tat_test.js` e `umi_test.js` ok. Malhas e triângulos iguais aos da 12.3; a cena passa a desenhar dois mapas de sombra de 2048 por quadro.
- Não dá para conferir sem navegador: o custo das duas sombras no FPS (a tecla O liga e desliga todas as sombras, no laboratório e nos ensaios, e `?sombras=0` no endereço começa sem elas, versão 12.5), o PCF suave do three e a névoa.

## 7.0.12 Observações dos testes (versão 12.3)

- `fps_test.js` (ok): postos livres; a pessoa sai pela porta e para na grade em y −602 (grade em −634, mais o raio); longe da porta, ela fecha e o vão bloqueia. A cena do ensaio 1 tem 521 malhas e 118 mil triângulos (a sala comum, 263 malhas e 99 mil). `tat_test.js` e `umi_test.js` ok.
- Não dá para conferir sem navegador: o tempo de montagem, o FPS em máquina fraca e como fica a névoa (o rasterizador dos testes não desenha névoa).

## 7.0.11 Observações dos testes (versão 12.2)

- `fps_test.js` (ok): postos livres; andando para trás a partir do primeiro posto a pessoa vai de y 158 a 494; andando para a frente, para em y 119 (o tampo termina em 94, mais o raio). A cena do ensaio 1 tem 477 malhas e 100 mil triângulos. `tat_test.js` e `umi_test.js` ok.

## 7.0.10 Observações dos testes (versão 12)

- Versão 12.1: com a sala comum, a cena do ensaio 2 tem 322 malhas e a do ensaio 3, 372; `tat_test.js`, `umi_test.js` e `fps_test.js` ok.
- `fps_test.js` (ok) com a sala comum: a cena do ensaio 1 tem 430 malhas e 92 mil triângulos; a sala comum sozinha são 172 malhas (uma por material) e 73 mil triângulos. `tat_test.js` e `umi_test.js` ok.
- Não testado num navegador de verdade: o tempo para construir a cópia do laboratório ao entrar no ensaio 1 e os quadros por segundo em máquinas fracas.

## 7.0.9 Observações dos testes (versão 11.1)

- `umi_test.js` (tudo ok) com o fluxo novo: speedy fechado recusa a amostra; abrir põe a tampa fora; fechar devolve a tampa ao lugar; sacudir lê 0,79 kgf/cm² (w = 21,2 %) e o speedy volta ao lugar; espátula no pote, recusada enquanto queima; pesar o pote seco com a espátula, se a tara foi sem ela, pede para pesar de novo; álcool 21,8 %; frigideira com a espátula na tara, 21,9 %, sem queima. `tat_test.js` e `fps_test.js` ok.
- Não testado num navegador de verdade: a sensação de clicar no speedy em cada etapa, o tempo das animações do frasco e do fósforo, e se o speedy na frente da câmera fica bem em telas largas e estreitas.

## 7.0.8 Observações dos testes (versão 11)

- `umi_test.js` (tudo ok): speedy com 11,96 g lê 0,79 kgf/cm² (77 kPa) e dá w = 20,9 %; álcool com duas queimas mexendo dá 21,9 %; frigideira com duas pesagens (577,8 g e 577,7 g) dá 21,9 %, sem queima. `tat_test.js` e `fps_test.js` continuam ok.
- As chamas do fogareiro ficam quase todas por baixo da frigideira; com ela no fogo, o vapor e o aviso dizem que está aceso.
- Não testado num navegador de verdade: segurar o clique para agitar e mexer, o tempo de cada queima na mão da pessoa e o som.

## 7.0.7 Observações dos testes (versão 10.1)

- `tat_test.js` (tudo ok): vista ampliada abre e fecha nas três amostras; esfregar 0,6 s não anota o tato. Resistência média medida na vista: areia 0,49, silte 0,17, argila 0,03. Torrão de silte na mão quebra; o de argila solto a 54 % continua inteiro e depois quebra; torrão devolvido com Q volta à bacia. Placa nas duas ordens; argila deixa resíduo e o pano limpa. Proveta agitada pouco avisa a 32 %. Matriz 5 × 3, 3 de 3 certas, Refazer e `destroy()` ok.
- Não testado num navegador de verdade: o mouse movendo a pele na vista ampliada (no teste só o vaivém sozinho), o som e a sensação de segurar o clique.

## 7.0.6 Observações dos testes (versão 10)

- `tat_test.js` (tudo ok): os seis testes nas três amostras; torrão de silte solto a 8 % volta inteiro e depois quebra a 30 %; o de argila solto a 54 % volta e depois quebra; na areia, procurar torrão conta. Placa: A e C saem limpas na pia; B fica com resíduo e sai com o pano. Concha recusada com a placa suja. Proveta agitada pouco: aviso a 32 %. Depois de 15 min: A clareou em 8 min, B ainda turva, C clareou em 3 s. Matriz 6 × 3 cheia, 3 de 3 certas, Refazer e `destroy()` ok.
- `fps_test.js` do ensaio 1 continua com os mesmos números com o tempo correndo sozinho e o despejo pelo motor.
- Imagens conferidas: bacias e torrões, contorno, torrão no meio da tela, placa nos estados, provetas turvas e o sedimento da areia no fundo (a etiqueta da letra subiu para não cobrir o sedimento).
- Não testado num navegador de verdade: o som, o brilho da água na dilatância, a turbidez vista através do vidro e a sensação de segurar o clique (tempo e força).

## 7.0.5 Observações dos testes (versão 9)

- `tat_test.js`: os sete testes nas três amostras, a matriz 7 × 3 cheia, a recusa de duas classificações iguais, o resumo com 3 de 3 certas, o Refazer limpando e o `destroy()`. Torrão de silte quebra com 30 % da força; o de argila resiste a 54 % e quebra perto de 90 %. A mancha que fica na mão: 0,30 no silte, 0,85 na argila, 0 na areia.
- `fps_test.js` do ensaio 1 continua com os mesmos números.
- O motor de som foi chamado inteiro com um AudioContext de mentira (383 nós criados, nenhum erro); as chaves ficam guardadas.
- Não testado num navegador de verdade: o som em si (timbre e volume, que pedem o ouvido do Samuel), o brilho da pasta na dilatância (o rasterizador do teste não desenha reflexo), a turbidez das provetas vista através do vidro e os cliques no caderno com o cursor desenhado.

## 7.0.4 Observações dos testes (versão 8.1)

- O ensaio 1 continua com os mesmos números (22,0 %; 3.253 g, 1.639 g, 813 g e 387 g; nove etapas, nenhum aviso).
- Vistas de perto `m_*` de cada modelo novo e das salas de Caracterização e Compactação conferidas.
- O rasterizador do teste desenha o vidro com as duas faces, por isso os balões saem mais acinzentados nas imagens do que no navegador.
- Não testado num navegador de verdade: as etiquetas impressas (fonte Arial do sistema) e a ordem de desenho do vidro sobre a suspensão.

## 7.0.3 Observações dos testes (versão 8)

- O ensaio 1 dá os mesmos números da versão 7.2 com o código novo (22,0 %; 3.253 g, 1.639 g, 813 g e 387 g; nove etapas, nenhum aviso).
- 16 etiquetas de ensaio; o botão Fazer o ensaio fica escondido no ensaio 3; o registro tem só o `amo`, com areia argilosa.
- Imagens da bancada de preparação com os três métodos rápidos e da Caracterização com os limites juntos (`f_03` a `f_05`).
- Não testado num navegador de verdade: a faixa nova (altura em notebook e no celular), o carregamento sob demanda pela rede (no teste os arquivos já vêm carregados) e a entrada quando o clique chega antes dos arquivos.

## 7.0.2 Observações dos testes (versão 7.2)

- Ensaio completo: 22,0 %; compactação 3.253 g (o teste agora peneira até o fim), granulometria 1.639 g, massa específica 813 g, limites 387 g; nove etapas e nenhum aviso.
- Três cápsulas: juntas na mão, um clique na estufa põe as três; tirar junta as três; o dessecador abre a tampa uma vez para pôr e uma vez para tirar; na balança vão uma por vez e voltam à mão.
- Peneira: clique curto pega com 3,385 kg por peneirar; o suporte recusa; o solo volta inteiro para a bandeja pequena. Caderno: "passaram 3.253 g, ficaram retidos 132 g (3,9 %)", abaixo de 7 %.
- Toque: a barra aparece no primeiro toque e leva ao trecho 4. `destroy()` tira a interface e o ensaio não reage mais às teclas.

## 7.0.1 Observações dos testes (versão 7.1)

- O ensaio inteiro fecha igual (22,0 %; 3.174 g, 1.639 g, 793 g e 377 g), com as nove etapas marcadas e sem avisos.
- O passo a passo aparece no canto ao entrar, some com o caderno aberto e volta ao fechar. O menu tem 11 linhas de controles e nenhum passo a passo.
- Estufa: marcar 105 °C já deixa ela a 105 °C; o relógio não sugere mais esperar aquecer.
- Os quatro sacos aparecem nas bandejas da prateleira, maiores para compactação e menores para limites.
- Não testado num navegador de verdade: se o almofariz ainda parece estranho com a placa de vídeo (o rasterizador do teste não mostra listras de sombra) e o tamanho do passo a passo em telas menores.

## 7. Observações dos testes (versão 7)

Testado em jsdom com o rasterizador em software, com cliques, teclas, roda, trava do ponteiro e tela cheia simulados. Não foi testado num navegador de verdade.

- O ensaio inteiro fecha como antes: umidade natural 22,0 % com 3 cápsulas, 3,3 % depois da secagem ao ar, compactação 3.174 g, granulometria 1.639 g, massa específica 793 g, limites 377 g. As nove etapas do passo a passo terminam marcadas e sem avisos.
- Entrada: tela cheia pedida e mouse preso na hora, sem menu. Esc abre o menu com a dica e o passo a passo; Continuar fecha. Soltar o mouse pelo navegador abre o menu, e Continuar prende de novo.
- Balança de precisão de perto: o cursor sobre a tecla mostra "TARA: zerar a balança"; com a cápsula 1 no prato o visor vai a 0,00 e, tirando ela, a −14,32.
- Estufa: segurar + por 2,4 s leva de 60 °C a 88 °C; com 105 °C marcados, clicar no meio da estufa põe a cápsula na vaga 0. O relógio sugere 1 h 5 min para aquecer, e a estufa chega a 103 °C nesse tempo.
- Segurando o clique na mão de gral, o rótulo fica vazio.
- Detalhe do frasco de areia: o aterro aparece inteiro.
- Pontos a ver num navegador: se o Esc chega à página na tela cheia (trava do Esc) ou só solta o mouse, o tamanho do título da faixa nas larguras comuns, se as teclas TARA e os botões da estufa ficam fáceis de acertar com o cursor, e quantas vezes o aviso do navegador ainda aparece.

## 7.0 Observações anteriores (versão 6)

Testado em jsdom com o rasterizador em software (texturas lidas do canvas), com cliques, teclas, roda e trava do ponteiro simulados. Não foi testado num navegador com placa de vídeo.

- O ensaio inteiro fecha: umidade natural 22,0 % com 3 cápsulas, 3,3 % depois da secagem ao ar, compactação 3.174 g, granulometria 1.639 g, massa específica 793 g, limites 377 g.
- Tela cheia pedida ao entrar e desfeita ao sair; a câmera trava no primeiro clique e solta ao sair.
- Caderno abre com C e a câmera continua travada. A roda cancela a rolagem e aproxima.
- Concha: pega, enche na bacia (492 g) e continua na mão; Q devolve ao lugar.
- Estufa: clicar com a cápsula abre de frente, porta aberta e mouse solto; clicar na vaga põe a cápsula; botão direito volta e fecha a porta.
- Dessecador: a tampa abre ao pôr a cápsula e está fechada quando ela assenta; tirar faz o mesmo.
- Relógio: tecla 3 soma 6 h; segurar T chega a 11 h por segundo.
- Pontos a ver num navegador: força dos reflexos (`buildEnv`) e das quatro luzes pontuais, velocidade do zoom pela roda, e se o anel das vagas da estufa aparece bem sobre a grade.

## 7.1 Observações anteriores (versão 5)

Testado num Chrome sem placa de vídeo (swiftshader), com mouse e teclado de verdade e pelos ganchos de teste.

- Cápsula: pegar, pairar sobre a balança com o visor ampliado, pesar; o caderno anota.
- Bacia e concha: a mão segura pela borda e pelo cabo; ao levar, sobem por cima das outras peças.
- Dessecador: caminho completo da estufa até a pesagem seca, com as dicas certas em cada passo.
- Almofariz: apertar e girar desfaz os torrões; a mão fecha no cabo e acompanha.
- Troca de posto pelas teclas e pela borda da tela; olhar de perto pela roda.
- Não testado: despejar e peneirar com a mão segurando, toque no celular, fluidez num computador comum.
- A mão é feita de formas simples. Para dobras e deformação de pele, o caminho é modelar e articular no Blender e carregar como glTF, mantendo as pegadas de `gripPose`.
- O braço de jaleco ocupa bastante da tela quando a mão está do lado esquerdo.

## 8. Pendências

- Acabamento da cena: cantos arredondados e sombra de contato. (Luz de céu em duas cores, saída em sRGB e metais e vidro com brilho entraram na versão 6.)
- Samuel vai mandar a lista de equipamentos do laboratório da UFCA para trocar modelos genéricos pelos de lá.
- Normas a confirmar para os ensaios seguintes (documento "passo a passo dos ensaios virtuais").
- Não há como jogar só pelo teclado (pegar e soltar precisa de ponteiro).
- Próximos ensaios jogáveis: seguir o mesmo modelo de `IT`/`ST`/`resolve` em arquivos próprios. Os da bancada de caracterização (massa específica, limites, sedimentação) podem usar a sala com `frame: 'lab'`, como o ensaio 6.
- Ensaio 6: conferir com o Samuel a curva de exemplo da areia argilosa, os 10 min do agitador, a parte em torrões e o tempo da estufa; a estufa não tem os botões de temperatura do ensaio 1 (fica a 110 °C).
- Ajustes das telas do redesign que estão na lista de tarefas (botão de início, animações das telas Aprender e Ensaiar).
- Atualizar `smoke2.js` e `chkfield.js` para a página com `lab3d.js`.
- Laboratório completo (pedido de 20/12, 17h09), por partes: feito andar livre, tanque e balcão de indeformadas (12.2) e o lado de fora com porta, pátio, SPT, árvores, grade, céu, névoa e janelas vazadas (12.3). Feito também luz, sombras, texturas com mais tons e correr com Shift ou espaço (12.4), e os móveis das fotos e os pilares de azulejo (12.5). Falta o refino dos aparelhos um a um (o Samuel pode apontar os que mais destoam, com foto). A vista geral não ganha os 300 cm da frente.
- Ideias para depois do ensaio 3 (19/12, 23h44), no Claude Doc "EduSolos: ideias para depois do ensaio 3": sala comum do laboratório para todos os ensaios, feita do isométrico (só o balcão muda; equipamentos dos outros ensaios bloqueados; balcão extra na parede, fora do isométrico, com itens fora de uso, tanque de lavagem, blocos indeformados e amostras), começando como teste com o ensaio 1; prateleira com todas as peneiras na parede da Caracterização, no lugar da prateleira atual.
- Ensaio 3, lista do Samuel (19/12, 19h28): speedy pelo vídeo, espátula separada e fósforo feitos na versão 11.1; faltam os pontos com bugs que ele vai apontar, modelos melhores e o refino geral.
- Ensaio 3: conferir a curva do speedy, as porções da concha, o tempo de cada queima do álcool e quanto a frigideira queima sem mexer. O mostrador do speedy não tem números; a leitura aparece no aviso e no caderno.
- Ensaio 2: conferir com o Samuel os tempos de decantação, a força de cada torrão, os 200 mL das provetas e os textos do caderno.
- Sons: o Samuel vai trocar todos depois; por enquanto ficam os de `engine/sound.js`.
- Levar para `engine/models.js` a balança, a cápsula, a estufa e o dessecador quando o segundo ensaio precisar deles.
- Conferir os perfis de solo de exemplo (`argila_mole`, `pedregulho`, `arenoso`, `siltoso`, `argiloso`) antes de cada ensaio que os usar.
- Talvez: estufa com a temperatura de solo orgânico (60 °C a 65 °C) como escolha da amostra, quando houver um solo orgânico no catálogo.
