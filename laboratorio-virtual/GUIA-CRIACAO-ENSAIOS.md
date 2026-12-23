# Guia Completo de Criação de Novos Ensaios — EduSolos 3D

Este documento é o manual técnico e pedagógico oficial para construir, integrar e validar novos ensaios no **EduSolos 3D**, tomando como referência direta a arquitetura consolidada nos três ensaios jogáveis existentes: **Amostragem e preparação (`amo`)**, **Identificação tátil-visual (`tat`)** e **Umidade por métodos rápidos (`umi`)**.

---

## 1. Visão Geral da Arquitetura

O EduSolos 3D é uma aplicação web **100% vanilla JavaScript (IIFEs) + Three.js r128**, projetada para abrir diretamente via `file://` sem bundler, sem servidor obrigatório e sem assets binários externos (todas as texturas, sons e mapas de reflexo são gerados proceduralmente em memória).

### Princípios Arquiteturais Inegociáveis

1. **Arquivos de ensaio enxutos (composição + regras):** um ensaio em `ensaios/<id>/` deve atuar como **montador de cena e definidor de regras**. Geometrias reutilizáveis pertencem a `models/`, materiais a `engine/mats.js`, animações a `engine/anim-engine.js`, poses na mão a `engine/poses.js` e interações/colisões a `engine/interaction.js`.
2. **Zero arquivos externos (100% `file://` safe):** nunca use `fetch()`, `TextureLoader` de arquivos locais PNG/HDR ou arquivos MP3/WAV externos. Use `MT.draw()`, `MT.plateTex()`, `MT.lcdTex()`, `MT.labEnv()` e `EduSolosSound`.
3. **Performance garantida em notebook com vídeo integrado (iGPU + 8 GB RAM):**
   - PBR seletivo (`MeshStandardMaterial`) apenas em metais, vidro, porcelana, granito e azulejo; superfícies foscas e grandes em `MeshLambertMaterial`.
   - Zero `MeshPhysicalMaterial` (o shader de `clearcoat` causa travamentos de compilação GLSL em iGPU).
   - Sombras `PCFSoftShadowMap`: `1024×1024` na vista isométrica e em `P.lights()`; na sala comum (`engine/labroom.js`, `LR.env`), as duas luzes que fazem sombra (luminárias e sol) usam `2048×2048`. A tecla **O** liga e desliga todas as sombras, para comparar o FPS. `pixelRatio <= 1.2` nos ensaios (`io.setRender`) e `<= 1.5` na vista isométrica.
   - Mapas de ambiente e texturas compartilhadas sempre cacheados em `WeakMap`.
4. **Carregamento sob demanda:** os scripts de cada ensaio são registrados em `ensaios/registry.js` e carregados em segundo plano por `lab3d.js` após a abertura da página.

### Mapa de Pastas e Responsabilidades

| Caminho | Papel no Projeto |
| :--- | :--- |
| `index.html` | Página principal; carrega, nesta ordem, Three.js, `world.js`, `engine/soil.js`, `engine/mats.js`, `engine/models.js`, `engine/scene-composer.js`, `engine/labroom.js`, `models/*` (catálogo e modelos), `engine/fps-controller.js`, `engine/poses.js`, `engine/anim-engine.js`, `engine/interaction.js`, `engine/sound.js`, `engine/hud.js`, `ensaios/registry.js` e `lab3d.js`. Os arquivos de cada ensaio vêm sob demanda pelo registro. |
| `studio.html` | Inspetor 3D interativo (modelos registrados no catálogo, cenas completas e aba **Poses na Mão** para calibrar `offset`/`rot`). |
| `world.js` | Constrói o laboratório isométrico completo (5 zonas, 16 estações, pátio externo e `kit` de primitivas). |
| `lab3d.js` | Controlador da vista isométrica, câmera ortográfica, etiquetas anti-cruzamento, som e entrada/saída nos ensaios. |
| `engine/mats.js` | Texturas procedurais, paleta PBR/Lambert `MT.M`, `MT.labEnv()`/`MT.lastEnv()` (PMREM), `MT.draw()`, `MT.lcdTex()`, `MT.plateTex()`. |
| `engine/models.js` | `EduSolosModels(T, kit, M)`: iluminação padrão (`lights()`: hemisférica, uma direcional com sombra e uma de preenchimento, e `scene.environment = MT.lastEnv()`), casca da sala (`room()`), bancada (`bench()`) e utilitários geométricos. Os arquivos de `models/` penduram seus construtores nessa mesma função (`EduSolosModels.estacoes`, `.mobiliario` etc.), por isso `engine/models.js` carrega antes deles. |
| `engine/labroom.js` | Sala comum em primeira pessoa baseada no `world.js`: as demais bancadas mescladas (`mergeStatic`), balcão extra, porta que abre sozinha, janelas vazadas, móveis (`models/labroom/*`), pátio cercado, céu, névoa e as luzes (`env`). |
| `engine/anim-engine.js` | Motor de animações (`anim`, `seq`, `glide`, `arcGlide`, `pourTo`, `scoopFrom`, `squirt`, `pourStream`, `vaporPlume`). |
| `engine/interaction.js` | Tela cheia, `setRender()` (ACES Filmic + sRGB), raycast (`cast`) e colisão/afastamento na bancada (`dropAt`, `freeSpotNear`). |
| `engine/fps-controller.js` | Movimentação WASD, Shift ou espaço para correr (×1,9), Pointer Lock, postos (`spots`), colisão de caminhada pela função `blocked(x, y)` e modo foco (`setFocus`). |
| `engine/hud.js` + `hud.css` | Toda a interface em primeira pessoa (mira, card do item segurado, etapas, toasts, relógio/passar tempo, caderno, resultado e menu Esc). |
| `engine/poses.js` | Dicionário central de poses na mão (`offset` e `rot`) para todos os itens seguráveis do projeto. |
| `engine/soil.js` | Catálogo de solos (`CAT`), `resolve()` de perfis, matemática de lotes (`lot`, `mass`, `mix`, `take`, `airDry`) e formatação pt-BR. |
| `engine/sound.js` | Síntese procedural WebAudio (música Lo-Fi Rhodes, ambiente, pássaros e efeitos sonoros). |
| `models/*.js` | Catálogo modular de peças 3D compartilhadas (`catalog.js`, `recipientes.js`, `balancas.js`, `termicos.js`, `ensaios-prep.js`, `ensaios-car.js`, `world/*`, `labroom/*`). |
| `ensaios/registry.js` | Registro único dos ensaios jogáveis (`id`, nome, lista de arquivos, `factory`, `soilConfig`). |
| `ensaios/<id>/` | Código específico de cada ensaio (`scene.js`, `rules.js`, `notebook.js`, `index.js` + módulos auxiliares opcionais como `lupa.js`). |

---

## 2. Os 16 Ensaios e o Uso do Balcão Real do Isométrico

Um requisito central do EduSolos 3D é que **cada ensaio jogável aconteça no mesmo balcão/local onde ele aparece no laboratório isométrico (`world.js`)**, mantendo coerência espacial completa quando o aluno sai da vista geral e entra em primeira pessoa.

### Mapa das 5 Zonas e dos 16 Ensaios (`TESTS` em `lab3d.js`)

| ID | Nome do Ensaio | Zona (`world.js`) | Status |
| :--- | :--- | :--- | :--- |
| `amo` | Amostragem e preparação | `prep` (Preparação da amostra) | Implementado |
| `tat` | Identificação tátil-visual | `prep` (Preparação da amostra) | Implementado |
| `umi` | Umidade por métodos rápidos | `prep` (Preparação da amostra) | Implementado |
| `pic` | Massa específica dos sólidos | `car` (Caracterização); jogável na bancada da frente | Implementado |
| `lim` | Limites de liquidez e plasticidade | `car` (Caracterização) | Planejado |
| `pen` | Peneiramento | `car` (Caracterização) | Planejado |
| `sed` | Sedimentação | `car` (Caracterização) | Planejado |
| `pc` | Compactação Proctor | `com` (Compactação) | Planejado |
| `cbr` | Índice de Suporte Califórnia | `com` (Compactação) | Planejado |
| `per` | Permeabilidade | `agu` (Água, deformação e resistência) | Planejado |
| `ade` | Adensamento | `agu` (Água, deformação e resistência) | Planejado |
| `exp` | Expansão e colapso | `agu` (Água, deformação e resistência) | Planejado |
| `cis` | Cisalhamento direto | `agu` (Água, deformação e resistência) | Planejado |
| `spt` | Sondagem SPT | `cam` (No campo — pátio externo) | Planejado |
| `fra` | Frasco de areia | `cam` (No campo — pátio externo) | Planejado |
| `ins` | Instrumentação de campo | `cam` (No campo — pátio externo) | Planejado |

### Conversão de Coordenadas: `world.js` → `engine/labroom.js`

No `world.js` (vista isométrica), o laboratório ocupa `X ∈ [0, 960]` e `Y ∈ [0, 680]`.
No `engine/labroom.js` (sala em primeira pessoa), a transformação padrão com `C = 860` é:

```js
// engine/labroom.js
toEnsaio(X_iso, Y_iso) => [860 - Y_iso, X_iso]
// Portanto:
//   x_ensaio = 860 - Y_iso
//   y_ensaio = X_iso
//   z_ensaio = Z_iso  (altura do tampo das bancadas: Z = 90 cm)
```

### Coordenadas Reais de Cada Bancada na Sala Comum (`labroom.js`)

| Zona | Ocupação no Isométrico (`world.js`) | Ocupação na Sala Comum (`labroom.js`, `C = 860`) | Orientação do Operador |
| :--- | :--- | :--- | :--- |
| **`prep`** | `X: 0..90`, `Y: 330..630` | A pegada do isométrico cairia em `x: 230..530`, `y: 0..90`, mas os ensaios 1 a 3 montam o balcão deles em `x: 0..BL` (`BL = 450` no `amo`, `330` no `tat` e no `umi`), `y: 0..94`, encostado na parede do fundo. Os aparelhos da zona `prep` que não são do ensaio vão para o balcão extra (abaixo). | De frente para `-y` (parede do fundo `y = 0`), `yaw = 0` |
| **`car`** | `X: 60..480`, `Y: 0..90` | `x: 770..860`, `y: 60..480` (tampo `z = 90`) | De frente para `+x` (parede direita `x = 860`), `yaw = -Math.PI / 2` |
| **`com`** | Bancada em `X: 560..790`, `Y: 300..390`; Proctor no chão ao lado | Ilha central em `x: 470..560`, `y: 560..790` (`z = 90`); o Proctor fica no chão a oeste dela (perto de `x 430, y 630`) | Livre em torno da ilha; três banquetas do lado oeste (`x ≈ 372`) |
| **`agu`** | Bancada em `X: 500..630`, prensas e permeâmetro até `X ≈ 905`, `Y: 0..90` | `x: 770..860`, `y: 500..905` | De frente para `+x` (parede direita `x = 860`), `yaw = -Math.PI / 2` |
| **`cam`** | `X: -727..-112`, `Y: 310..651` | Não entra na sala comum. No pátio (`LR.YARD`: `x -330..1250`, `y -640..1126`) só o tripé do SPT, montado em `x 300, y -390`; o frasco de areia e a instrumentação estão guardados. A porta fica em `LR.DOOR = [570, 710]` na parede do fundo. | Área aberta no pátio |

### O que a Sala Comum Monta Sozinha

- **Opções da versão 14:** `frame: 'lab'` (coordenadas do laboratório, veja abaixo), `hide(lab)` (peças a tirar das bancadas paradas, além das de `active`, que saem delas também) e `zone: false` (sem balcão extra).
- **Balcão extra:** a zona passada em `zone` (padrão `'prep'`) é levada inteira para um balcão na parede `x = -80` da sala (a parede da frente do laboratório), de `y = 240` a `y = 540`, virado para dentro, **sem** os aparelhos listados em `active` (os do próprio ensaio). Foi montado e conferido com a zona `prep` (300 cm); com outra zona, como `car` (420 cm), o balcão fica mais comprido e ainda não foi testado.
- **Bancadas paradas:** as zonas de `zones` (padrão `['car', 'com', 'agu']`) entram no lugar do isométrico, juntadas por material.
- **Paredes, porta e janelas:** porta de duas folhas em `x 570..710` da parede do fundo, que abre quando a pessoa chega perto; quatro janelas vazadas na parede `x = 860`, em `y 20, 440, 640 e 800`.
- **Móveis e pátio:** splits, quadro branco (com a lista do ensaio ativo), mural, relógio, estante azul, lixeiras, extintor, jalecos, banquetas, tanque de alvenaria, balcão de amostras indeformadas; lá fora, calçada, gramado, SPT, árvores, betoneira, carrinho, tambores, grade, céu e névoa.
- **O que o ensaio precisa chamar:** `LR.env(scene, cam)` logo depois de criar a sala (fundo, névoa, alcance da câmera e as duas luzes), `LR.walk.mark(...)` para a bancada e os equipamentos de chão do ensaio, e `LR.update(dt, x, y)` a cada quadro (é o que abre e fecha a porta). Ao `EduSolosFps` vão `LR.bounds` e `LR.walk.blocked`.

### Como Usar o Balcão Certo ao Criar um Ensaio Novo

`EduSolosLabRoom` já aceita os parâmetros `zone` (a zona que o ensaio vai substituir por versões interativas) e `zones` (as demais zonas que entram estáticas via `mergeStatic`):

```js
// Exemplo para um ensaio da bancada de Caracterização ('car'), como Limites ('lim'):
const LR = opt.B && opt.labOpt && root.EduSolosLabRoom ? root.EduSolosLabRoom({
  T: T, P: P, M: M, MT: MT, kit: K, B: opt.B, labOpt: opt.labOpt,
  c: 860, front: 940,
  active: ['lim'],                // aparelhos do próprio ensaio: não aparecem no balcão extra
  zone: 'car',                    // zona levada para o balcão extra, sem os de 'active'
  zones: ['prep', 'com', 'agu']   // zonas que ficam paradas no lugar do isométrico
}) : null;
if (LR) { root3.add(LR.g); LR.env(scene, cam); LR.walk.mark(770, 60, 860, 480); }
```

**Opção usada pelo ensaio 6 (`pen`): o ensaio na bancada de verdade, com as coordenadas do laboratório.** Com `frame: 'lab'`, a sala volta num grupo girado e o ensaio passa a usar as coordenadas do próprio `world.js` (x ao longo da parede do fundo, y para dentro da sala). A bancada fica parada no lugar, com os aparelhos dos outros ensaios, e o ensaio tira dela só o que é dele (`active` e `hide`):

```js
// ensaios/pen/scene.js
const LR = root.EduSolosLabRoom({
  T: T, P: P, M: M, MT: MT, kit: K, B: opt.B, labOpt: opt.labOpt, c: 860, front: 940,
  frame: 'lab',                          // coordenadas do laboratório (world.js)
  active: ['pen'],                       // o agitador parado sai da bancada; o ensaio põe o dele
  zone: false,                           // sem balcão extra
  zones: ['car', 'prep', 'com', 'agu'],  // todas paradas no lugar delas
  hide: function (lab) {                 // e a prateleira das peneiras da bancada 'car'
    return lab.shelves.filter(function (s) { for (let p = s; p; p = p.parent) if (p === lab.zones.car) return true; return false; });
  }
});
root3.add(LR.g); LR.env(scene, cam);
LR.walk.mark(200, 100, 280, 300);        // marcas, bounds, blocked, update e DOOR já vêm nas coordenadas do laboratório
```

Assim, um aparelho do ensaio fica em `x 316, y 42` da bancada (`car` corre de `x 60` a `480`, `y 0` a `90`), e os postos ficam na frente dela (`y ≈ 150`, `yaw = 0`). `LR.toEnsaio` devolve o próprio ponto.

**Regra prática de construção da cena em outras bancadas (`car`, `com`, `agu`):** com `zone: 'car'` e `zones` sem `'car'`, o lugar da bancada de caracterização fica vazio na sala, e o ensaio monta ali a sua.
- **Opção A (recomendada para manter a matemática simples):** construa o grupo local do balcão do ensaio em coordenadas locais `(x_local, y_local, z)` (como os 3 ensaios de `prep`, com a bancada correndo ao longo de `x` e parede em `y = 0`), e posicione/rotacione esse subgrupo para encaixar exatamente sobre a pegada real da bancada (`car`: rotação `Y = -Math.PI/2` encostada em `x = 860`; `agu`: mesma orientação em `y = 500..905`; `com`: ilha central em `x = 418..560, y = 560..790`).
- **Opção B (direta em coordenadas da sala):** posicione a bancada e equipamentos diretamente nas coordenadas `LR.toEnsaio(X, Y)`, ajustando `DROPS` e `SPOTS` para o lado onde o aluno fica de pé (ex.: para `car`, aluno em `x ≈ 680`, olhando para `+x`, `yaw ≈ -Math.PI/2`).
- **Para ensaios de campo (`cam` — `spt`, `fra`, `ins`):** mantenha `zones: ['prep', 'car', 'com', 'agu']` dentro da sala e construa a estação interativa no pátio `LR.YARD`, iniciando a câmera FPS já do lado de fora (ou permitindo sair pela porta `LR.DOOR`).
- **Sempre marque a área da bancada na grade de colisão do andar:** use `LR.walk.mark(x0, y0, x1, y1)` para o jogador não atravessar a bancada nem os equipamentos de chão. A grade tem células de 10 cm e a pessoa tem raio de 18 cm.

---

## 3. Anatomia e Ciclo de Vida de um Ensaio

Todo ensaio vive em `ensaios/<id>/` com 4 arquivos padrão (mais arquivos auxiliares opcionais, como `lupa.js` em `tat`):

```text
ensaios/<id>/
├── scene.js      -> Monta a sala (LabRoom), luzes, bancada, itens (IT), estações (ST), DROPS, FOC e partículas.
├── rules.js      -> Estado (S), regras normativas (ABNT/DNIT), ações resolve(held, target), ações contínuas e tempo.
├── notebook.js   -> Renderiza o HTML do caderno técnico (C) e o relatório final de avaliação/comparação.
└── index.js      -> Orquestrador: conecta scene, rules, notebook, HUD, FPS, Anim, Interaction, Sound e expõe { enter, exit, destroy }.
```

### Casca e Sistemas Comuns (versão 17)

O `index.js` de um ensaio novo tem poucas linhas: chama `EduSolosShell.create(o, cfg)` (`engine/assay-shell.js`) e só declara o que é próprio dele. A lista de opções e o contrato das regras estão no começo desse arquivo; `ensaios/picnometro/index.js` é o exemplo mais curto. **Nada que sirva a outro ensaio fica na pasta de um ensaio.**

| Sistema | Onde | Uso |
| :--- | :--- | :--- |
| Mão com várias peças, troca com X, devolver, pousar, organizar | casca | `hand: { kind, max }` |
| Gestos de segurar o clique | casca | regras devolvem `{ k, dur, label }` (o rótulo vira "Segure o clique para…") em `holdKind` ou `heldHoldKind`; `gestures[k]` tem `start`, `step`, `end` |
| Peça dentro de outra na mira | casca | `inside(id, held)` |
| Dica, seta-guia e aviso na borda da tela | `EduSolosSystems.guide` | uma função `next(held, posto)` que devolve `[dica, peça, alvo]` |
| Balança que estabiliza e anota | `EduSolosSystems.balance` | `start`, `cancel`, `tick`, `disp` |
| Pingar até o ponto certo | `EduSolosSystems.dropper` | `open({ tool, level, set, target, tol, ... })` |
| Despejar aos poucos (líquido ou solo) | `EduSolosSystems.pourer`, `scoopPour` | `open({ tool, at, rate, min, max, level, add, gauge, ok, msg })` |
| Ferramenta sobre uma superfície, guiada pelo cursor | `EduSolosSystems.surface` | `open({ tool, center, R, focus, pose, act, gauge, msg })` |
| Mexer dentro de um recipiente, com a vista de perto | `EduSolosSystems.stirrer` | `open({ focus, stir(liga), gauge, done, msg })` |
| Riscar o fósforo e acender | `EduSolosSystems.match` | `strike(caixa, { p, yaw, tilt }, fogo)` |
| Mostrador com a borda da tela em verde | `EduSolosSystems.dose` | `dose(v, min, max, texto, rótulo)`; `pronto` diz o que vem depois |
| Concha com massa | `CONCHA`, `scoopLoad` | o que sobra fica nela (`left` no `pourer`) |
| Relógio mais lento e tempo que passa à vista | regras | `rate(ritmo)` e `lapse(horas)` → `{ secs, focus }` |
| Grãos soltos | `recipientes.graos` | `set(quantidade, tamanho)` |
| Juntar os gestos acima | `EduSolosSystems.sessions` | as regras devolvem `session` |
| Solo e água numa malha | `engine/soil-plate.js` | `addSoil`, `addWater`, `stir`, `shake`, `wash`, `step`, `stats` |
| Decantação por tamanho de grão | `EduSolosSystems.column` | `at(profundidade, h)`, `mean`, `clearTime` |
| Leitura feita pelo aluno | `cb.onRead` | `{ title, unit, max, step, value, ok(lido) }` |
| Mostrador ao olhar uma peça | regras | `peek(alvo, mão)` |
| Itens, estações e solo da cena | `EduSolosSystems.sceneKit` | `item`, `station`, `soilMat` |
| Mostrador ao lado da mira | `cb.onGauge` | `{ t, label }` ou `{ dy, tol }` |
| Etapas | `EduSolosSystems.steps` | linhas `[texto, feitas, total]` |
| Tempo, café, reinício, resultado, quadro branco | casca | automático |
| Botões do caderno | casca | `data-cad="ação:valor"` chama `rules.cadAction` |

### Contrato de Registro (`ensaios/registry.js`)

Ao criar um ensaio novo (por exemplo, `lim` — Limites de liquidez e plasticidade), adicione uma única entrada em `ensaios/registry.js`:

```js
register('lim', {
  n: 'Limites de liquidez e plasticidade',
  files: [
    'ensaios/lim/scene.js',
    'ensaios/lim/rules.js',
    'ensaios/lim/notebook.js',
    'ensaios/lim/index.js'
  ],
  factory: 'EduSolosEnsaioLim',
  soilConfig: {
    modo: 'filtrado',
    solo: 'areia_argilosa',
    opcoes: ['areia_argilosa', 'argila_mole', 'argiloso']
  }
});
```

O `lab3d.js` automaticamente:
1. Faz o `preload` em segundo plano 1,2s após abrir o site.
2. Exibe o botão **"Fazer o ensaio"** quando o usuário seleciona o equipamento correspondente na vista da bancada.
3. Chama `EduSolosAssays.create(id, ensCtx)` na primeira entrada e guarda a instância até `destroy()`.

### Contrato da Factory (`index.js`)

A função global declarada em `factory` recebe `o` (`{ T, B, kit, bb, labOpt, renderer, stage, reduce, soilConfig }`; o `soilConfig` vem do registro) e **deve retornar** pelo menos:

```js
return {
  enter: function (onBack) { /* guarda onBack, pede tela cheia, fps.enable(true), fps.requestLock(), cortina de carregamento, setRender(true), SND.enter(), inicia o laço RAF */ },
  exit: function () { /* cortina, para o RAF, sai da tela cheia e do pointer lock, setRender(false), SND.leave(), chama onBack() */ },
  destroy: function () { /* cancela RAF, io.destroy(), fps.destroy(), hud.destroy(), dispose de geometrias/materiais/texturas */ }
  // os três ensaios também devolvem isOpen(), _s, _scene, _cam, _ui e os ganchos de teste _t
};
```

> **Atenção ao `dispose()`:** nunca chame `dispose()` em texturas marcadas com `userData.shared === true` (criadas por `engine/mats.js` e reutilizadas por toda a aplicação). Faça `if (t && !(t.userData && t.userData.shared)) t.dispose()`.

---

## 4. Sistema de Coordenadas, Câmera FPS e Superfícies

### Convenção de Coordenadas do EduSolos

O código inteiro dos ensaios adota a convenção de engenharia/arquitetura **`(x, y, z)` em centímetros**, onde:
- `x` = comprimento ao longo da bancada;
- `y` = profundidade (afastamento da parede);
- `z` = altura (vertical para cima).

Como o Three.js usa `Y` para cima, a conversão usada em todos os `scene.js` é sempre:

```js
// Mundo (x, y, z) -> Three.js (x, z, y)
function setPos(it, x, y, z) { it.g.position.set(x, z, y); }
function posOf(it) { return [it.g.position.x, it.g.position.z, it.g.position.y]; }
```

### Configuração do `EduSolosFps`

Em `index.js`, o controlador FPS recebe os postos (`spots`), os limites (`bounds`) e a colisão (`blocked`):

```js
const fps = root.EduSolosFps({
  T: T, cam: sc.cam, canvas: cv, reduce: reduce,
  spots: sc.SPOTS,        // ex.: [{ n: 'Casagrande', x: 690, y: 310, yaw: -Math.PI / 2, pitch: -0.35 }]
  bounds: sc.BOUNDS,      // LR.bounds na sala comum
  blocked: sc.BLOCKED,    // LR.walk.blocked na sala comum
  onSpot: function (idx, spot) { hud.setSpot(idx, spot, fps.spots.length); }
  // opcionais: eyeZ (altura do olho, padrão 162 cm), fov (padrão 58°), speed (175 cm/s), run (1,9)
});
// os passos tocam no laço do ensaio: if (SND && fps.state.bobAmt > 0.35) { ... SND.passo(); }
```

### Superfícies de Pouso (`DROPS`) e Vistas de Foco (`FOC`)

- **`SPOTS`**: os trechos da bancada, `{ n, x, y, yaw, pitch }` (e `dz` opcional). No computador a pessoa anda até eles; no toque, a barra de trechos leva a câmera direto (`fps.teleport(i)`). As teclas 1 a 4 não são postos: somam tempo ao relógio do ensaio. Para quem fica de frente para a parede `x = 860`, use `yaw = -Math.PI / 2` e `x ≈ 690` (fora do tampo, que vai até `x = 770`).
- **`DROPS`**: array de retângulos `{ z, x0, x1, y0, y1 }` onde o usuário pode soltar itens segurados. Exclua áreas ocupadas por equipamentos fixos (pia, fogareiro, suporte) para que `io.dropAt()` nunca deixe itens flutuarem sobre eles.
- **`FOC`**: dicionário de câmeras de aproximação usadas ao clicar com o **botão direito** (ou foco automático após uma medição, como no Speedy):

```js
FOC: {
  casagrande: { eye: [x + 12, y + 36, Z + 34], at: [x, y, Z + 12] },
  balanca:    { eye: [bx, by + 40, Z + 32],    at: [bx, by, Z + 10] }
}
```

---

## 5. Criação de Modelos 3D, Materiais PBR e Performance

### Onde Criar os Modelos: em `models/`, Não no `scene.js`

Sempre que um equipamento puder ser inspecionado no `studio.html` ou reutilizado entre o `world.js` e um ensaio, crie o construtor em `models/<categoria>.js` e registre-o em `models/catalog.js`:

```js
// Arquivo models/ensaios-car.js já existe no projeto (além das estações em
// estão hoje em models/world/caracterizacao.js, como EduSolosModels.estacoes.pic, .lim etc.)
(function (root) {
  const MNS = (root.EduSolosModels = root.EduSolosModels || {});   // engine/models.js já criou a função
  const CAR = (MNS.car = MNS.car || {});

  CAR.casagrande = function (d, g, opt) {
    const T = d.T, M = d.M, MT = d.MT, K = d.K;   // o mesmo contexto do studio (CAT.createContext)
    // Monte as peças com base apoiada em y_three = 0 (z_mundo = 0)
    // Retorne referências animáveis (ex.: { concha, manivela, cinzel })
    return { concha: concha, manivela: manivela };
  };

  // Registro automático no Studio 3D (se models/catalog.js estiver presente)
  if (root.EduSolosCatalog) {
    root.EduSolosCatalog.register('casagrande', {
      name: 'Aparelho de Casagrande (LL)',
      cat: 'Caracterização',
      animated: true,
      build: function (ctx) {   // ctx = { T, B, K, MT, M, P, soils, safeClone, ... }
        const g = new ctx.T.Group();
        const parts = CAR.casagrande(ctx, g);
        return {
          g: g,
          animate: function (t) { parts.manivela.rotation.z = t * 4; }
        };
      }
    });
  }
})(this);
```

Depois, adicione `<script src="models/ensaios-car.js"></script>` em `index.html` e `studio.html` junto dos outros `models/*.js`: depois de `engine/models.js` (que cria `EduSolosModels`) e antes de `engine/fps-controller.js`. Como o `world.js` só chama os construtores dentro de `buildLab`, ele pode carregar antes.

### Paleta de Materiais (`engine/mats.js` — `MT.M`)

Use sempre os materiais compartilhados de `MT.M` em vez de instanciar `new THREE.MeshStandardMaterial` repetidamente:

| Categoria | Materiais Disponíveis em `MT.M` | Tipo Interno | Uso Recomendado |
| :--- | :--- | :--- | :--- |
| **Metais PBR** | `steel`, `aluD`, `inoxD`, `steelDark`, `alum`, `chrome`, `brass` | `MeshStandardMaterial` | Conchas, balanças, anéis, peneiras, hastes, latão, parafusos. |
| **Porcelana / Cerâmica** | `porc`, `porcIn`, `azulejo` | `MeshStandardMaterial` | Almofariz, cápsulas de porcelana, placa esmaltada, potes de torrões. |
| **Vidros PBR** | `glass`, `glassEdge` | `MeshStandardMaterial` | Picnômetros, provetas, placa de vidro, dessecador, janelas. |
| **Bancada** | `granite`, `graniteEdge` | `MeshStandardMaterial` | Tampo e rodapé das bancadas. |
| **Foscas Leves** | `rubber`, `wood`, `plastic`, `plasticDark`, `plasticGray`, `keyGray`, `paint`, `paintGray`, `gasket`, `mesh`, `frosted`, `silica`, `grid`, `piso`, `wall`, `wallSide`, `forro`, `masonry`, `concrete`, `plinth`, `frame`, `ledHousing`, `shelf`, `shelfDark`, `paperTag`, `foot` | `MeshLambertMaterial` | Cabos, borrachas, carcaças foscas, piso, paredes, rótulos, bases. |
| **Autoiluminados** | `led`, `sky` | `MeshBasicMaterial` | Luminárias tubulares, céu externo, chamas/indicadores. |

### Diretrizes de Material Customizado (Quando Realmente Necessário)

- Se criar um material metálico/esmaltado próprio via `MT.std({ color, metalness, roughness, envMapIntensity })`:
  - Mantenha `metalness <= 0.75` para peças médias e `<= 0.30` para peças escuras (como ferro fundido ou esmalte grafite), evitando que fiquem pretas vistas de cima.
  - Nunca use `MeshPhysicalMaterial` nem `bumpMap`/`roughnessMap` de alta resolução em superfícies grandes.
- **Mapa de ambiente (reflexos):** `P.lights(scene, MT, o)` aplica automaticamente `scene.environment = MT.lastEnv()` (o mapa PMREM da sala já em cache). Você não precisa recriar `PMREMGenerator` em cada ensaio.
- **Texturas procedurais rápidas:**
  - `MT.draw(w, h, fn, srgb)` → cria `CanvasTexture` em repetição; sRGB, a não ser que `srgb === false`.
  - `MT.plateTex(['Linha 1', 'Linha 2'], opts)` → placas, etiquetas de amostras e marcas.
  - `MT.lcdTex({ digits: 6, unit: 'g' })` → visor digital 7-segmentos com `.userData.paint('12,34', true)`.

### Regras Geométricas de Qualidade

1. **Zero Z-fighting:** nunca sobreponha dois planos/tampas na mesma cota; mantenha folga mínima de `0.06 cm` ou use `renderOrder` com `depthWrite: false` em camadas translúcidas.
2. **Sem vãos em malhas orgânicas:** blocos/torrões/camadas de solo devem ser volumes fechados (esfera deformada ou malha extrudada fechada), nunca planos soltos desconectados das paredes laterais.
3. **Chamas e líquidos:** valide sempre a altura máxima (`Box3`) de chamas/jatos em relação ao fundo do recipiente acima (ex.: no fogareiro, `max.y <= 7.93` para fundo da frigideira em `8.00`).
4. **Sombras leves:** use `castShadow = false` em vidros, líquidos, vapores, etiquetas, chamas e peças muito pequenas (< 1 cm).

---

## 6. Poses na Mão (`engine/poses.js`) e Calibração no Studio

Toda peça que o usuário pode segurar tem sua pose centralizada em `engine/poses.js`:

```js
// engine/poses.js
cinzel: {
  offset: [13, -15, -35],   // [direita (+X), altura (-Y = abaixo do olho), profundidade (-Z = à frente)] em cm
  rot: [0.12, -0.45, 0.08], // [pitch, yaw, roll] em radianos (ordem YXZ relativa à câmera)
  label: 'Cinzel de ranhura (LL)',
  assay: 'Ensaio 4 — Limites',
  catId: 'cinzel_ll'        // ID registrado no EduSolosCatalog para aparecer na aba "Poses na Mão"
}
```

### Fluxo de Calibração Sem Chute

1. Cadastre o item em `engine/poses.js` com `label`, `assay` e `catId` (sempre preserve esses metadados ao editar!).
2. A chave da pose é o `kind` do item. Os três ensaios aplicam a pose sozinhos na função `item(id, kind, g, o)` do `scene.js`; `get` devolve um par `[offset, rot]` (para um `kind` sem pose, a pose padrão):
   ```js
   const hd = root.EduSolosPoses ? root.EduSolosPoses.get(kind) : [];
   const it = Object.assign({ id: id, kind: kind, g: g, holdOffset: hd[0], holdRot: hd[1] }, o || {});
   ```
   `EduSolosPoses` também tem `info(kind)` (a entrada inteira), `list()` e `set(kind, offset, rot)`.
3. Abra `studio.html` → aba **"Poses na Mão"** → selecione o item, ajuste os sliders ao vivo vendo o enquadramento em primeira pessoa e clique em **Copiar JS**. A linha copiada traz só `offset` e `rot`; ao colar em `engine/poses.js`, mantenha `label`, `assay` e `catId`.

---

## 7. Animações, Cutscenes e Efeitos (`engine/anim-engine.js`)

Inicialize `EduSolosAnim` passando **`cam: sc.cam`** e **`scene: sc.root3`** para habilitar filetes contínuos:

```js
const an = root.EduSolosAnim({
  T: T, reduce: reduce, posOf: sc.posOf, setPos: sc.setPos,
  grains: sc.grains, paint: sc.paint, grM: sc.grM,
  drops: sc.drops, cam: sc.cam, scene: sc.root3
});
```

### Catálogo de Funções Prontas de `an`

| Método | Assinatura | Quando Usar |
| :--- | :--- | :--- |
| `an.anim` | `anim(dur, fn(u), done)` | Animação simples com progresso `u ∈ [0, 1]`. |
| `an.seq` | `seq([[dur1, fn1], [dur2, fn2]], done)` | Sequência encadeada de etapas (ex.: aproximar → inclinar → despejar → recuar). |
| `an.glide` | `glide(item, toPos, toRot, dur, done)` | Translação linear suave até uma posição na bancada ou estação. |
| `an.arcGlide` | `arcGlide(item, toPos, toRot, dur, done, arcH)` | Deslocamento em arco (sobe `arcH` cm no meio) para encaixar peças em balanças, suportes ou recipientes. |
| `an.yawTo` / `an.carry` | `yawTo(p0, alvo)`, `carry(item, p0, q0, p1, giro, inclinação, e, arco)` | Levar uma peça da mão até o alvo com o bico (+x) virado para ele, sem salto de giro. `pourTo`, `scoopFrom` e `squirt` já usam os dois. |
| `an.pourTo` | `pourTo(item, anchor, { lot, mid, done, dur })` | Inclina recipiente sobre alvo, dispara `grainsFlow` e executa `mid()` no pico do despejo. |
| `an.scoopFrom` | `scoopFrom(concha, topPos, { mid, done })` | Movimento de mergulhar e levantar a concha colhendo solo. |
| `an.squirt` | `squirt(pisseta, anchor, { dur, color, onProgress, mid, done })` | Aproxima pisseta, aperta o frasco e desenha filete contínuo (`pourStream`). |
| `an.pourStream` / `hideStream` | `pourStream(from, to, k, { color, radius, opacity, arc })` | Filete parabólico 3D contínuo para água, álcool ou líquidos em geral. |
| `an.vaporPlume` | `vaporPlume(group, timeSec, { speed, height, radius, maxOp })` | Anima esferas translúcidas de vapor/fumaça subindo em espiral suave com fade-out orgânico. |
| `an.step` / `an.isBusy` / `an.reset` | `step(dt)` a cada quadro | O laço do ensaio chama `an.step(dt)`; `isBusy()` diz se há animação correndo; `reset()` limpa tudo no Refazer. |
| `an.updateHeldSlot` | `updateHeldSlot(item, cam, dt, bobPhase, bobAmt, idx)` | Mantém o item (ou leque de cápsulas `idx = 0..2`) acompanhando a câmera FPS com balanço natural ao andar. |

### Boas Práticas de Coreografia (Padrão dos Ensaios 1–3)

- **Retorno automático à bancada:** ferramentas de uso pontual (pisseta, frasco de álcool, pano, fósforos) devem retornar sozinhas para `home0` (via `io.freeSpotNear` + `an.glide`) ao concluir a ação, em vez de ficarem presas na mão do usuário sem necessidade.
- **Todo gesto parte da mão do jogador:** a concha é a referência. Nada de posição fixa ao lado do alvo.
- **Deslocamentos sem teleporte:** ao encerrar uma animação, interpole suavemente a descida até a posição final da bancada para evitar "pulo duplo" entre o fim da animação e o `regrab`/pouso.

---

## 8. Interação, Colisão e Prioridade de Itens Internos (`engine/interaction.js`)

```js
const io = root.EduSolosInteraction({ T: T, stage: stage, renderer: renderer, cam: sc.cam });
```

### Recursos Essenciais para Todo Ensaio Novo

1. **`io.setRender(true / false)`:** ao entrar, ativa `sRGBEncoding`, `ACESFilmicToneMapping` (`exposure = 0.98`) e `pixelRatio <= 1.2`; ao sair, restaura exatamente o estado do laboratório isométrico.
2. **Colisão inteligente na bancada (`io.dropAt` e `io.freeSpotNear`):**
   - Sempre passe `opt = { item: held, sc: sc, ignore: [held], rot: [...] }` para `io.dropAt(sx, sy, lift, sc.DROPS, opt)`.
   - O motor mede a pegada 2D real (`Box3` em cache) do item e, se houver colisão com outro objeto na bancada, faz busca espiral automática pelo espaço livre mais próximo (`nudged = true`).
   - Use `io.freeSpotNear(item.home0, item, sc, sc.DROPS)` ao devolver um item com `Q` ou no retorno automático após uso, garantindo que dois objetos nunca fiquem sobrepostos.

---

## 9. Motor de Regras, Solos e Tempo Simulado (`rules.js` + `engine/soil.js`)

### Estrutura Recomendada de `rules.js`

Mantenha `rules.js` **100% desacoplado de DOM/eventos de mouse**, comunicando-se apenas via `sc` (cena), `an` (animações), `hud` (mensagens) e `cb` (callbacks como `onCad`, `onFocus`, `onRegrab`, `sound`, `onDone`):

1. **Estado único `S` e `reset()`:** centralize todo o estado do ensaio (pesagens, leituras, etapas concluídas, relógio `S.h`, histórico `S.log`, desvios `S.issues`, conclusão `S.done`). Os três ensaios devolvem de `rules.js` um objeto com, entre outros, `reset`, `getState`, `resolve`, `tap`, `holdKind`, `holdStep`, `holdEnd`, `onPick`, `onDrop`, `reading`, `advance`, `tickReal`, `clockInfo`, `timeSugs`, `steps`, `issues`, `hintText`, `infoText`, `conclude` e `results` (os nomes abaixo seguem esses).
2. **Seleção de solos (`engine/soil.js`):**
   - Use `EduSolosSoil.resolve(o.soilConfig, escolha)` para obter os solos configurados no `registry.js`: modo `conjunto` devolve a lista `solos`; nos outros modos (`padrao`, `filtrado`), devolve um solo só, a `escolha` se ela estiver em `opcoes`, senão `solo`. A página ainda não passa escolha nenhuma.
   - Solos em `EduSolosSoil.CAT`: `areia_argilosa`, `argila_mole`, `pedregulho`, `arenoso`, `siltoso` e `argiloso`.
   - Para operações de massa/umidade, use os utilitários exatos `lot(md, w, extra)`, `mass(l)`, `mix(a, b)`, `take(l, m)` e `airDry(l, WH, dh)`.
3. **Ação de clique (`resolve(held, targetId)`):**
   - Retorna `{ label: 'Texto curto da mira', go: fn }` quando a ação é válida;
   - Retorna `{ label: 'Motivo curto', msg: 'Explicação pedagógica no toast' }` quando a ação é bloqueada por regra normativa (ex.: *"Pese a cápsula vazia (tara) antes de pôr o solo"*).
4. **Ações contínuas de segurar o clique (`holdKind(target)`, `holdStep`, `holdEnd`; com algo na mão, `heldHoldKind(held)` no `tat`):**
   - Usada para gestos físicos contínuos: destorroar no almofariz, peneirar, apertar torrão, agitar proveta, mexer com espátula, golpear o aparelho de Casagrande.
5. **Passagem de tempo (`timeSugs()` + `advance(horas)`; `tickReal(dt)` corre o que anda no relógio de verdade):**
   - Ofereça apenas saltos de tempo relevantes ao estado atual do ensaio (ex.: *"24 h na estufa"*, *"15 min na sedimentação"*, *"Resfriar no dessecador"*).
6. **Erros pedagógicos (`issue(msg)`, função interna que acrescenta a `S.issues`) em vez de travar o aluno:**
   - Sempre que possível, **permita o erro técnico realista** e registre a consequência física no resultado e no caderno (`issue(...)`), seguindo a filosofia didática dos ensaios 1–3 (ex.: esquecer a tara, usar mão de porcelana em vez de borracha, queimar solo na frigideira sem mexer, agitar Speedy perto de chama).

---

## 10. Interface, Textos Pedagógicos e Caderno (`engine/hud.js` + `notebook.js`)

### Padrão de Redação dos Textos no EduSolos

- **Idioma e formato numérico:** português brasileiro (`pt-BR`), vírgula decimal via `EduSolosSoil.fmt.num(v, casas)`, unidades do SI/normas brasileiras com espaço (`25,4 g`, `18,2 %`, `0,45 kgf/cm²`, `105 °C`).
- **Rótulos da mira (`label`):** verbos curtos no infinitivo, até 4–5 palavras (*"Pesar na balança"*, *"Pôr água com a pisseta"*, *"Golpear no Casagrande"*).
- **Card do item na mão (`infoText`):** 2 linhas: `[Nome do objeto, Estado atual + dica curta do próximo uso]`.
- **Toasts (`hud.toast(msg, tipo)`):** uma frase direta, sem jargão desnecessário. Tipos: `'info'` (neutro/orientação, fica 6 s), `'ok'` (etapa concluída, 2,6 s) e **sem tipo** para alerta técnico ou de segurança (fica 4,2 s, em amarelo). Passar `'warn'` não dá o amarelo: qualquer tipo preenchido tira o alerta.
- **Painel de etapas (`steps`):** até 9 passos curtos, no infinitivo, no canto superior direito, marcando automaticamente cada etapa concluída à medida que o estado `S` avança.
- **Dica contextual (`hint()`):** uma única frase no topo dizendo qual é o próximo passo natural baseado no que está na mão e no que falta fazer.
- **Mesmas palavras em todos os ensaios:** Pôr, Encher, Despejar, Passar ao (outro recipiente), Encaixar, Pesar; "Passe o tempo (R)"; Concha, Pisseta, Balança de precisão, Cápsula C-1.
- **Dica e seta-guia saem da mesma conta** (`next` em `ensaios/picnometro/rules.js`), e cada etapa é feita em todas as réplicas antes da seguinte.
- **Referência normativa real:** cite a norma ABNT NBR ou DNIT correspondente no cabeçalho do caderno e nas observações finais (ex.: ABNT NBR 6457, NBR 6459, NBR 7180, NBR 7181, NBR 7182, DNIT 456/2025-ME).

### Estrutura do `notebook.js`

O `notebook.js` expõe duas funções, as duas com `(S, sc, rules)`: `html(...)` devolve o HTML do caderno, que vai para `hud.setNotebook(html, n)`; `result(...)` devolve o resumo como objeto `{ title, lead, rows, obs }`, que vai para `hud.showResult(r, sair, refazer)`:
1. **Cabeçalho:** nome do ensaio, norma de referência e identificação da amostra.
2. **Tabela de medições:** valores preenchidos em tempo real conforme o aluno pesa/lê no laboratório (`—` para campos ainda não medidos).
3. **Cálculos e resultado:** fórmula explícita com os números medidos pelo aluno, valor final e comparação com o valor de referência real da amostra.
4. **Observações técnicas:** lista dos acertos e de eventuais `S.issues` cometidos durante o ensaio, explicando *por que* afetaram o resultado.

---

## 11. Áudio Procedural (`engine/sound.js`)

Não crie áudios novos fora de `engine/sound.js`. Obtenha a instância única via `const SND = root.EduSolosSound ? root.EduSolosSound.get() : null;` e use os métodos prontos:

| Chamada | Efeito Sonoro |
| :--- | :--- |
| `SND.wake()` | Liga o áudio no primeiro clique (o navegador exige um gesto). |
| `SND.enter()` / `SND.leave()` | Transição suave de música/ambiente ao entrar e sair do ensaio (`enterHome` / `leaveHome` na vista geral). |
| `SND.passo()` | Passos discretos ao caminhar, chamados pelo laço do ensaio. |
| `SND.ui()` / `SND.nav(up)` / `SND.page()` | Cliques de interface, navegação e virar página do caderno. |
| `SND.beep()` / `SND.no()` | Bipe da balança ou da estufa / aviso de ação recusada. |
| `SND.porta()` | Abertura/fechamento de porta (estufa, dessecador). |
| `SND.pick(kind)` / `SND.put(kind)` | Pegar e pousar um item; o som sai do material ligado ao `kind` (alumínio, cerâmica, vidro, plástico, saco, pano, torrão, madeira, pele, granito). |
| `SND.hit(material, k)` / `SND.tap(target)` / `SND.use(kind, target)` | Batida num material, toque numa estação, uso de uma ferramenta num alvo. |
| `SND.solo(dur, tipo)` / `SND.agua(dur, tipo)` / `SND.crack()` | Solo caindo, água (jato, agitar) e quebra. |
| `SND.rub(kind)` / `SND.stopRub()` | Atrito contínuo enquanto o clique está seguro (esfregar, peneirar, mexer). |

Não existe `SND.play(nome)`.

Se um novo ensaio precisar de um som inédito (ex.: batida metálica do soquete de Proctor ou golpe da concha de Casagrande), adicione um sintetizador leve (oscilador + envelope + ruído filtrado) dentro de `engine/sound.js`, conectado a `bus.sons` para obedecer automaticamente ao botão de mudo do usuário.

---

### Padrões Atuais de HUD, Colisão, Holograma e Balanças (v15)

- **Janela inicial de controles:** ao entrar em qualquer ensaio, exibe-se apenas o modal limpo de controles (sem abrir o menu inteiro por cima).
- **Dica e avisos compactos:** `hud.toast()` e `hud.showInfo()` exibem avisos discretos abaixo do painel `ETAPAS` no canto direito — **nunca** modais brancos no centro da tela ao clicar em estações.
- **Hologramas apenas em encaixes reais (`fit`):** a regra que encaixa uma peça devolve `fit: [[x, y, z], [rx, ry, rz]]`, o lugar exato onde ela vai ficar. Só então o holograma aparece. Uma estação com vaga (`slots`) também atrai a peça apontada perto dela.
- **Colisão unificada e zonas reservadas (`extraObstacles`):** o preview (`preview: true`) e o pouso real (`dropAt`) compartilham exatamente a mesma folga (`0,35 cm` cápsulas / `0,55 cm` demais itens) e margem de borda (`0,4 cm`). Zonas onde peças animadas pousam na bancada (como a tampa desenroscada do Speedy em `CAPOFF`) devem ser registradas em `sc.extraObstacles` **e** protegidas defensivamente na animação para evitar softlock.
- **Orientação na mesa:** soltar um item preserva o ângulo da mão conforme a orientação do jogador (`dropYawFor`), ajustável com a roda do mouse.
- **Estabilização de balanças:** balanças digitais usam oscilação de ~0,85 s (`balSettle`) antes de travar e registrar a leitura no caderno.
- **Peneiramento manual:** peneira-se na mão (fora da balança), clicando no fundo para erguer o conjunto (`fundo + peneira + tampa`) e segurando o clique; para separar na bancada, retira-se a tampa clicando nela e depois separa-se a peneira clicando na peneira.

## 12. Checklist Completo para Criar e Validar um Novo Ensaio

### Passo a Passo de Criação

1. **Planejamento normativo e espacial:**
   - Defina o ID oficial (de `TESTS` em `lab3d.js`, ex.: `lim`, `pic`, `pen`, `pc`).
   - Identifique a zona/balcão no isométrico (`car`, `com`, `agu` ou `cam`) e confira a posição exata via `LR.toEnsaio(X, Y)`.
   - Liste todos os itens seguráveis (`IT`), estações fixas (`ST`), postos `SPOTS`, vistas de foco `FOC` e etapas pedagógicas.
2. **Modelos 3D e Poses:**
   - Crie os novos modelos em `models/<modulo>.js` usando `MT.M` (PBR seletivo) e registre-os em `models/catalog.js`.
   - Adicione os novos `<script>` em `index.html` e `studio.html`.
   - Cadastre as poses em `engine/poses.js` e calibre-as na aba **Poses na Mão** do `studio.html`.
3. **Arquivos do ensaio (`ensaios/<id>/`):**
   - `scene.js`: chame `P.lights(scene, MT, o)`, instancie `EduSolosLabRoom` passando `active: ['<id>']`, `zone: '<zona>'` e `zones: [outras]`, chame `LR.env(scene, cam)`, monte a bancada interativa na pegada da seção 2, marque-a com `LR.walk.mark` e retorne `{ scene, root3, cam, LR, IT, ST, DROPS, FOC, SPOTS, BOUNDS, BLOCKED, posOf, setPos, ring, ringM, ... }`.
   - `rules.js`: implemente `S`, `reset()`, `resolve()`, `tap()`, `holdKind()`, `holdStep()`, `holdEnd()`, `tickReal()`, `timeSugs()`, `advance()`, `steps()`, `hintText()`, `infoText()`, `conclude()` e `results()`.
   - `notebook.js`: implemente as tabelas de medição, cálculos, comparação com referência e diagnóstico de erros.
   - `index.js`: conecte `EduSolosInteraction`, `EduSolosAnim` (com `cam` e `scene`), `EduSolosFps` (com `bounds` e `blocked`), `EduSolosHud` e `EduSolosSound`, chame `sc.LR.update(dt, fps.state.x, fps.state.y)` a cada quadro, use `io.dropAt` com colisão e `io.freeSpotNear` ao devolver itens.
4. **Registro:**
   - Adicione `register('<id>', ...)` em `ensaios/registry.js`.

### Checklist Obrigatório de Validação Antes de Entregar

- [ ] **Sintaxe:** todos os `.js` novos e alterados passam em `node --check <arquivo>`.
- [ ] **Integridade HTML:** todos os scripts novos constam em `index.html` e `studio.html` sem caminhos quebrados, na ordem descrita na seção 5.
- [ ] **Coerência espacial:** ao sair do isométrico e entrar no ensaio, o aluno está diante do mesmo balcão, vendo as demais bancadas da sala nas posições corretas.
- [ ] **3D Studio:** todos os novos modelos renderizam limpos no `studio.html` e as poses na mão não cortam a câmera nem flutuam fora do enquadramento.
- [ ] **Interação e colisão:** soltar itens na bancada afasta automaticamente em caso de colisão; devolver com `Q` não empilha objetos; ferramentas dentro de recipientes podem ser pegas de volta sem dificuldade.
- [ ] **Visual e iGPU (8 GB RAM):** zero `MeshPhysicalMaterial`, zero `console.log`, `scene.environment` herdado via `MT.lastEnv()`, `castShadow = false` em vidros/líquidos/partículas, sombras como na seção 1 e `dispose()` limpo ao destruir o ensaio.
- [ ] **Testes automáticos:** um `testes/<id>_test.js` no molde de `tat_test.js` e `umi_test.js` (jsdom, scripts na ordem do `index.html`, ganchos `_t`) passa do começo ao fim, e o roteiro `TESTES-E-VISTORIAS.md` foi feito no navegador.
- [ ] **Fluxo pedagógico completo:** é possível concluir o ensaio do início ao fim, visualizar o caderno (`C`) com cálculos corretos em `pt-BR`, testar caminhos com erro técnico (`issue`) e reiniciar pelo menu (`Esc`) sem deixar objetos ou estados residuais.
