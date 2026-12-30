# Histórico de Edições — EduSolos 3D

Registro cronológico de correções e melhorias aplicadas ao projeto a partir da auditoria técnica.

---

## 2026-12-29 — Fase 1: Bugs funcionais e softlocks

**Contexto:** Primeira etapa do plano de correções da auditoria técnica, focada em eliminar travamentos de inicialização/contexto WebGL, condições de corrida, softlocks de fluxo nos ensaios, colisão ausente e cálculos fora do domínio físico.

**Achados resolvidos (10/10):**

- **A-01 (`lab3d.js`)**: Envolvida a criação do `THREE.WebGLRenderer` em `try/catch` com fallback para `antialias: false` e mensagem de erro amigável no palco; adicionados listeners `webglcontextlost` e `webglcontextrestored` com pausa/retomada segura do loop `raf`, reconstrução do `labEnv` e remoção dos listeners em `destroy()`.
- **A-05 (`lab3d.js`, `ensaios/registry.js`)**: Adicionadas guardas `!gone` e feedback visual de falha em `openAssayById(k)`; em `registry.js`, remoção automática das tags `<script>` inseridas em `document.head` quando o carregamento de um ensaio falha, evitando duplicação em novas tentativas.
- **A-06 (`engine/hud.js`)**: Adicionada guarda `if (!rd) return;` em `showRd()` e no listener de clique dos botões de ajuste (`RB`) do painel de leitura.
- **A-14 (`engine/labroom.js`)**: Corrigido o registro da pegada de colisão (`occ`) da bancada esquerda e do repartidor usando `leftBenchComposed.items['esq_bancada'].g` e `leftBenchComposed.items['esq_repartidor'].g` em vez de comparar `node.name` (sobrescrito pelo modelo).
- **A-21 (`ensaios/cbr/guia.js`)**: Substituído filtro truthy (`return v`) por `return v != null` em `steps()` e `infoText()` para não descartar leituras válidas de `0,00 mm` no relógio comparador.
- **A-23 (`ensaios/cbr/rules.js`, `ensaios/cbr/penetracao.js`)**: Exposta `advance` no contexto `x` e substituído `S.h += T[13] / 60` por `x.advance(T[13] / 60)` ao concluir a penetração, mantendo sincronizados os relógios de estufa, resfriamento e imersão/drenagem.
- **A-26 (`ensaios/compactacao/rules.js`)**: Corrigido o loop de `pular()` para avançar enquanto `!basta() && n < maxPts` (em vez de `for (n = n0 + 1; n <= NORMA.pontos; n++)`) e ajustada a mensagem de log para evitar `"pontos 6 a 5"` quando o usuário pula após 5 pontos com menos de 2 no ramo úmido.
- **A-28 (`ensaios/peneiramento/rules.js`, `ensaios/peneiramento/pesagem.js`)**: Exigida a pesagem de `Mf` antes de carregar o peneiramento fino (`F`); chamado `x.confere()` também na finalização do peneiramento grosso (`h === fundo`) e de `mostraW()`, e liberado `S.parte = null` (mantendo permissão de descarte do fundo) caso `F` termine antes de `G`, eliminando o softlock de `S.done`.
- **A-37 (`ensaios/umidade/speedy.js`)**: Protegido o cálculo `w = h / (100 - h)` contra `h >= 100` (e `sp.m <= 0`), evitando `Infinity`, `NaN` ou umidade negativa, marcando `ok: false` e registrando aviso claro no log e no cartão informativo.
- **A-39 (`ensaios/tatil/rules.js`)**: Adicionada verificação de `if (sujas().length)` após o laço principal de `next()`, garantindo que o guia oriente a lavagem da placa no tanque mesmo quando o teste 5 (provetas) for concluído antes da lavagem.

---

## 2026-12-29 — Fase 2: Memória WebGL e ciclo de vida

**Contexto:** Segunda etapa do plano de correções, eliminando vazamentos de geometrias, materiais, texturas, render targets, Blob URLs, timers em segundo plano e listeners externos fora do contêiner do palco.

**Achados resolvidos (5/5):**

- **A-03 (`engine/assay-runner.js`, `engine/assay-shell.js`, `engine/particulas.js`, `engine/anim-engine.js`, `engine/mats.js`, `lab3d.js`)**: Adicionado `destroy()` em `createGuideArrow` (descartando `cone`, `haste`, `mat` e removendo setas da cena) chamado ao destruir o ensaio; adicionado `destroy()` em `EduSolosParticulas` (removendo sprites e descartando `SpriteMaterial`, preservando a textura compartilhada) chamado em `anim.destroy()`; rastreado o `WebGLRenderTarget` do PMREM em `mats.js` com `disposeLabEnv(renderer)` chamado em `lab3d.js` no `destroy()` e antes da reconstrução em `webglcontextrestored`.
- **A-08 (`engine/sound.js`)**: Revogada a Blob URL do Worker imediatamente após `new Worker(u)`; pausado o temporizador `canta()` quando a aba fica oculta (`document.hidden`) ou o modo passa para `'off'`, retomando automaticamente ao voltar à aba.
- **A-10 (`lab3d.js`)**: Armazenadas referências dos listeners externos `#sh` (`change`) e `#again` (`click`) para remoção limpa em `destroy()`.
- **A-15 (`engine/labroom.js`, `engine/models.js`)**: Aplicado `disposeUnusedMat` também aos nós de `g` após o merge do `LabRoom`; limpo `fm.userData = {}` no material clonado do piso em `engine/models.js` para que ele e suas 3 texturas clonadas (`map`, `roughnessMap`, `bumpMap`) não herdem `shared: true` e sejam descartados corretamente.
- **A-41 (`estudio/estudio.js`)**: Envolvida a inicialização do `WebGLRenderer` em `try/catch` (com fallback `antialias: false`) e adicionados handlers `webglcontextlost`/`webglcontextrestored`; adicionado descarte via `EduSolosAssayRunner.disposeScene` em `miniatura()` (para modelos não-vivos), `fecha()` e `vazio()` (cotas, escala e régua).

---

## 2026-12-29 — Fase 3: Desempenho (30 fps desktop/mobile) e animações independentes de FPS

**Contexto:** Terceira etapa do plano de correções, focada em reduzir custo de GPU/CPU por quadro e na carga inicial para notebooks integrados e celulares (meta de 30 fps), além de tornar as animações dinâmicas por `delta time` para se comportarem igual em qualquer taxa de quadros.

**Achados resolvidos (8/8 — inclui `A-09` antecipado a pedido do usuário):**

- **A-02 (`engine/assay-shell.js`)**: Criado `dropPointCached(h, sx, sy)` invalidado uma vez por quadro em `updateReticle()`, eliminando até 2 chamadas redundantes de raycast/teste de colisão por quadro (`target`, `labelFor`, `updateGhost`).
- **A-07 (`lab3d.js`, `engine/assay-runner.js`, `engine/assay-shell.js`)**: Limite de `pixelRatio` em `1.5` para telas de toque (`pointer: coarse`); dirty-check em `createContactShadows` para só regravar `instanceMatrix.needsUpdate` quando alguma peça se move ou muda de visibilidade; cache do array `alvosMira()` em vez de `.filter()` por quadro.
- **A-09 (`engine/assay-shell.js`)**: `sh.sacode(dt)` e `sh.emborca(t, alto, longe, dt)` convertidos de fatores fixos (`0.45`, `0.6`, `0.5`) para suavização exponencial `1 - Math.exp(-k * dt)`, mantendo a mesma velocidade visual em 30, 60 ou 144 fps.
- **A-11 (`models/termicos.js`, `models/mao.js`)**: Reduzida a resolução síncrona dos Marching Cubes (`luvas_termicas`: passo `0.3` → `0.38`, manga `40×44` → `24×24`; `mao`: passo `0.2` → `0.3`, manga `44×96` → `28×48`), reduzindo drasticamente triângulos e tempo de construção.
- **A-12 (`models/labroom/externo.js`)**: Adicionado cache `getFoliageMat` (via `WeakMap` por `MT`) para os materiais de folhagem de arbustos, juncos, árvores brasileiras e palmeiras, permitindo que o `mergeByMaterial` do `LabRoom` agrupe as malhas.
- **A-13 (`engine/labroom.js`)**: Shadow map da luz solar (`sun`) reduzido de `2048×2048` para `1024×1024`, cortando em 4× o fill rate de sombra externa.
- **A-16 (`engine/oven.js`)**: Fechadas as faixas mortas de temperatura (`100–102 °C` e `113–115 °C`) em `seca()` e adicionada deduplicação `lastVisor` em `visor()` para evitar repinturas de canvas redundantes durante o pisca-pisca.
- **A-18 (`engine/mistura.js`, `engine/systems.js`, `models/limites.js`)**: `pose()` em `mistura.js` convertido para `1 - Math.exp(-12 * dt)`; chama do fósforo em `systems.js` baseada em tempo real (`performance.now()`); `slerp` de `encerra()` em `escova()` baseado em `an.sm(u)`; `computeVertexNormals()` da poça de água em `enxague()` limitado a no máximo ~20 Hz (`normAcc >= 0.05`); vetores temporários (`bx0`, `bx1`, `bx2`) reutilizados em `models/limites.js`.

---

## 2026-12-29 — Fase 4: Usabilidade mobile e acabamento dos ensaios

**Contexto:** Quarta e última etapa do plano de correções da auditoria, resolvendo problemas de controle de câmera em toque (mobile), guardas numéricas e inconsistências de caderno/guia/regras nos ensaios.

**Achados resolvidos (11/11):**

- **A-04 (`engine/fps-controller.js`)**: Adicionado rastreamento de `lookPointerId`, listener `pointercancel`, filtro de movimento por `dragLook` e `pointerId` no modo toque, e reset de `lookPointerId` em `enable()`, evitando que múltiplos toques ou cancelamentos travem ou saltem a câmera no celular.
- **A-22 (`ensaios/cbr/notebook.js`)**: Ajustados limites e ticks do eixo Y de forma dinâmica nos gráficos-resumo de `ρd`, `ISC` e `Expansão`, evitando cortes ou barras fora de escala.
- **A-25 (`ensaios/cbr/notebook.js`)**: Exibição da reta tangente condicionada a `e.t.c != null && m > 0`, evitando renderizar tangente inválida/nula.
- **A-31 (`ensaios/peneiramento/rules.js`)**: Protegida a divisão `b / fz` contra `fz === 0`, evitando `Infinity`/`NaN`.
- **A-32 (`ensaios/sedimentacao/contas.js`)**: Protegida a interpolação logarítmica contra `Math.log(l[i][0] / l[i - 1][0]) === 0` em `interpola()`.
- **A-33 (`ensaios/limites/rules.js`)**: Estendida a verificação de violação de temperatura de estufa para cobrir `r.ll.concat(r.lp)` (antes checava apenas parte do conjunto).
- **A-34 (`ensaios/limites/guia.js`)**: Substituído o valor fixo `8` cápsulas por `NLL + NLP`.
- **A-35 (`ensaios/picnometro/scene.js`)**: Normalizada a leitura de solo para `opt.soil || (Array.isArray(opt.soils) ? opt.soils[0] : opt.soils)`.
- **A-36 (`ensaios/picnometro/rules.js`)**: Corrigido fallback de temperatura em `getRhoAgua()` e `getM1Calibrado()` para `isFinite(tn) ? tn : 20`, evitando que `0 °C` seja tratado como falsy e convertido para `20 °C`. *(Nota: a parte secundária de `advance(0.25)` com dispersores em paralelo foi mantida para revisão futura.)*
- **A-38 (`ensaios/umidade/scene.js`)**: Normalizada a leitura de solo para `opt.soil || (Array.isArray(opt.soils) ? opt.soils[0] : opt.soils)`.
- **A-40 (`ensaios/tatil/notebook.js`)**: Alinhado o limiar de contagem de testes no caderno de `< 4` para `< 3` para coincidir com `rules.js`.

---

## Itens da auditoria mantidos / adiados (registro para referência)

- **A-29 (`ensaios/sedimentacao/contas.js:7`) — `VERIFICAR NA NORMA`**: O valor `VISC[25]` (viscosidade da água a `35 °C`) consta como `7.45`. Mantido sem alteração até conferência direta na norma aplicável.
- **Itens cosméticos ou de baixo impacto adiados**:
  - `A-17`: draw calls/triângulos excedentes em modelos individuais.
  - `A-19`: geometrias/materiais não compartilhados em `cbr`, `systems`, `models` e `coffee`.
  - `A-20`: pequenos excessos de segmentos/acabamento cosmético.
  - `A-24`: valores fixos de `isc`/`exp` nos CPs de equipe (`cbr`).
  - `A-27`: `w1: 0.09` fixo em `compactacao`.
  - `A-30`: massa fixa de `120 g` para solo arenoso em `sedimentacao`.
  - `A-36` (parcial): contabilização de `advance(0.25)` com dispersores paralelos em `picnometro`.

## Próximos passos sugeridos (roadmap de melhorias futuras)

- Sistema de formação de grãos e textura do solo.
- Sistema da compactação.
- Sistema da concha e demais interações de ensaios.
- Sistema do guia e seta.
- Refinamento geral de animações.

---

## 2026-12-29 — Ajuste pós-regressão (Fase 4 + Fase 2)

- **`engine/fps-controller.js` (`A-04`)**: Adicionado `doc.removeEventListener('pointercancel', onPointerUpFallback)` em `destroy()`.
- **`engine/sound.js` (`A-08`)**: Extraído `onVisChange` e adicionado `unbindVis()` chamado em `muda('off')`, evitando vazamento do ouvinte `visibilitychange` ao sair do laboratório.
- **Resultado final da suíte `testes/rodar.js`**: **801/801 conferências aprovadas** (`validate-catalog.js` OK, 8/8 `comum.js` OK após correção dos 2 ouvintes).

---

## 2026-12-29 — Frente 2: Sistema de guia, seta e feedback ao usuário

**Contexto:** Melhoria da precisão, estabilidade visual e consistência entre o texto da dica, a seta-guia 3D e o indicador de borda em todos os ensaios.

**Alterações aplicadas (4 arquivos):**

- **`engine/assay-runner.js` (`createGuideArrow`)**:
  - Criados `visChain()` e `visibleBounds()` para calcular o `Box3` da seta ignorando malhas filhas invisíveis e nós `userData.ns`, evitando seta deslocada acima ou ao lado de estações com acessórios ocultos.
  - Adicionada guarda `isFinite()` nas coordenadas de destino e no ponto `{ em: [...] }`, evitando posição `NaN`.
  - Adicionado `targetKey()` e suavização exponencial (`1 - Math.exp(-14 * step)`) independente de FPS quando o mesmo alvo se move, com salto imediato (sem deslizar pela sala) quando o alvo muda.
  - Limitado `phase` a `Math.PI * 20` (múltiplo comum de `1` e `0.7`) e `step` a `0.1 s`.
- **`engine/systems.js` (`guide`)**:
  - Alinhada a regra de `guideTarget()` com `hintText()` para aceitar peças do mesmo `kind` (`held.kind === t.kind`), evitando que a seta aponte de volta para outra cápsula/bandeja igual na bancada enquanto o texto já considera a peça correta na mão.
- **`engine/assay-shell.js` (`updateEdge`, `alvos`)**:
  - Adicionada guarda `isFinite()` após a projeção `_v.copy(p).project(sc.cam)` em `updateEdge()`.
  - Em `alvos()`, checagem de `blocked()` movida antes de `rules.next(held, spot)` para evitar trabalho desnecessário quando a tela está bloqueada.
- **`engine/hud.js` (`setEdge`)**:
  - Adicionada guarda `if (a != null && !isFinite(a)) a = null;` para nunca aplicar `NaN` no posicionamento CSS do indicador de borda.

**Validação executada:**
- `node --check` OK nos 4 arquivos modificados.
- `node testes/rodar.js guia` — 12/12 conferências (`amo`, `tat`, `umi`, `pic`).
- `node testes/rodar.js comum` — 148/148 conferências (8 ensaios).
- `node testes/rodar.js avisos` — 28/28 conferências.
- `node testes/rodar.js efeitos` — 14/14 conferências.

---

## 2026-12-29 — Frente 1: QA automatizado e checklist de "olhos frescos"

**Contexto:** Adicionada camada leve de QA automatizado contra ações de usuário distraído/mobile e checklist manual enxuto para o que o Node não enxerga.

**Arquivos criados/alterados:**

- **`testes/estresse.js` (novo)**: Testa nos 9 ensaios (`amo`, `tat`, `umi`, `pic`, `lim`, `pen`, `sed`, `pc`, `cbr`): abertura/fechamento rápido de caderno (`C`), relógio (`R`) e `Escape`; alternância repetida de seta-guia (`G`) e dica (`H`); multi-toque com `pointercancel` na câmera; variação de passo de quadro (`120/60/30/15 fps`) conferindo ausência de `NaN`/`Infinity` em peças e câmera; reinício limpo e saída sem ouvintes vazados.
- **`testes/rodar.js`**: Registrado `estresse.js` para todos os 9 ensaios (`node testes/rodar.js estresse`).
- **`CHECKLIST_QA.md` (novo)**: Roteiro rápido (5 min/ensaio) para conferência visual/toque/áudio no Desktop e Celular + modelo de diário de defeitos em 1 linha.

**Validação executada:**
- `node --check testes/estresse.js` e `node --check testes/rodar.js` — OK.
- `node testes/rodar.js estresse` — **63/63 conferências aprovadas** em 27 s (9 ensaios × 7 conferências).

---

## 2026-12-29 — Frente 3: Refino de compactação, concha, despejo e partículas

**Contexto:** Polimento das interações e animações principais (compactação, concha, despejo de solo e partículas de poeira/respingo), mantendo comportamento idêntico em qualquer taxa de quadros (`delta time`).

**Alterações aplicadas (3 arquivos):**

- **`engine/compactar.js`**:
  - Substituídos os fatores lineares `Math.min(1, dt * 14)`, `Math.min(1, dt * 9)` e `Math.min(1, dt * 16)` em `golpes()` e `alavanca()` por suavização exponencial (`1 - Math.exp(-k * dt)`), deixando o soquete e a alavanca do macaco com a mesma sensação em 30, 60 ou 144 fps.
  - Ampliado o impacto visual de cada golpe em `golpes()` para 3 pequenas nuvens de poeira distribuídas pelo raio do soquete (`soq.r * 0.55`), reutilizando o pool fixo de 16 sprites.
- **`engine/anim-engine.js`**:
  - Em `pourTo()`, `soilMesh.scale.y` agora só é reduzido enquanto `mid` ainda não disparou, e é restaurado explicitamente para `soilY0` no callback final, evitando que a concha/bacia fique permanentemente "amassada" após despejos.
  - Em `pourTo()`, a cor do filete de solo (`pourStream`) passa a herdar `o.lot.color` quando disponível, acompanhando a cor real do solo despejado (areia clara, argila escura, etc.) em vez de usar sempre um marrom fixo.
  - Em `scoopFrom()`, restauração explícita de `soilMesh.scale.y = 1` ao final do enchimento da concha.
- **`engine/particulas.js`**:
  - Adicionada guarda `isFinite()` em `solta()` para ignorar posições inválidas.
  - Limitado `dt` a `Math.min(0.1, Math.max(0, dt || 0))` em `tick()` para evitar explosão de partículas ao voltar para a aba.

**Validação executada:**
- `node --check` OK nos 3 arquivos alterados.
- `node testes/rodar.js efeitos`: **14/14**.
- `node testes/rodar.js sobreposicao`: **9/9**.
- `node testes/rodar.js amo`: **58/58**.
- `node testes/rodar.js umi`: **54/54**.
- `node testes/rodar.js estresse`: **63/63** (9 ensaios).
- `node testes/rodar.js "pc.js jogo"`: **12/12**.
- `node testes/rodar.js "cbr.js jogo"`: **16/16**.

---

## 2026-12-29 — Revisão crítica e correções das Frentes 1, 2 e 3

**Contexto:** Auditoria interna comparando todos os 38 arquivos alterados + 3 criados contra o pacote original. Foram identificados e corrigidos 3 defeitos/fragilidades introduzidos nas Frentes 1–3:

- **`engine/anim-engine.js` (Frente 3)**: `o.lot` é uma string (`SOIL.id`), não um objeto com `.color`. A cor do filete em `pourTo()` agora lê diretamente `(grM || grains[0].material).color` após `grainsFlow()` pintar o material dos grãos.
- **`engine/systems.js` (Frente 2)**: Revertida a flexibilização `held.kind === t.kind` em `guideTarget()`. Quando um ensaio exige uma peça específica (ex.: `cap1` seca enquanto a pessoa segura `cap2` vazia), aceitar apenas o `kind` podia apontar a seta para o destino errado em vez de apontar para `cap1`.
- **`testes/tela.js` e `testes/estresse.js` (Frente 1)**: `t.corre()` usava passo fixo de `16 ms`, então `estresse.js` não testava realmente taxas de quadros diferentes. Adicionado parâmetro opcional `stepMs` em `t.corre(s, stepMs)` e atualizado `estresse.js` para exercitar passos reais de `8`, `16`, `33` e `66 ms` (`125 / 62 / 30 / 15 fps`).

**Validação executada:**
- `node --check` OK nos 4 arquivos alterados.
- `node scripts/validate-catalog.js` — 141/141 modelos OK, 0 desvios de piso, 54/54 poses OK.
- `node testes/rodar.js estresse` — **63/63**.
- `node testes/rodar.js guia` — **12/12**.
- `node testes/rodar.js efeitos` — **14/14**.

---

## 2026-12-29 — Aprofundamento das Frentes 3, 2 e 1 (solo/grãos/concha + guia + QA)

**Contexto:** Aprofundamento técnico das lacunas identificadas na revisão crítica das Frentes 1, 2 e 3.

**Alterações aplicadas (5 arquivos):**

- **Frente 3 — Textura de solo (`engine/mats.js`, `engine/systems.js`)**:
  - Criado `tex.soil` (albedo granular neutro seamless 256×256 com microgrãos minerais) — `soilMat()` já referenciava `MT.tex.soil`, mas a textura nunca havia sido criada e todos os solos renderizavam com `map: null`.
  - Criado `tex.soilRough` (rugosidade granular seamless linear) conectado em `soilMat()` como `roughnessMap`.
- **Frente 3 — Formação de grãos (`models/recipientes.js`)**:
  - Refinado `REC.graos`: jitter determinístico na posição radial/angular (removendo o padrão artificial de espiral uniforme), proporções anisotrópicas variadas por grão, variação mineral sutil por instância (`setColorAt`) e dirty-check `(lastC, lastTam)` para evitar recálculo desnecessário de matrizes.
- **Frente 3 — Concha e despejo contínuo (`engine/systems.js`)**:
  - Clamp seguro `Math.max(0, Math.min(1, r || 0))` em `scoopLoad()`.
  - Suavização exponencial `1 - Math.exp(-7 * dt)` em `pourer` (independente de FPS).
  - Em `scoopPour()`, adicionado filete contínuo de solo (`an.pourStream`) com a cor real pintada em `grM`, alinhando o visual do despejo contínuo da concha ao de `pourTo()`.
- **Frente 2 — Guia do CBR (`ensaios/cbr/guia.js`)**:
  - Corrigido o caso `m.rasa && x.naBase() && held === mol` em `moldar()`, que retornava `null` e pulava para o passo do tanque de imersão antes de pousar e pesar o molde. Agora retorna `['Pouse o molde na bancada.', 'mol', null]`.
- **Frente 1 — QA fora de ordem e integridade do guia (`testes/estresse.js`)**:
  - Expandido para 9 conferências por ensaio (81 conferências no total): agora pega a peça inicial, abre/fecha caderno e relógio com a peça na mão, devolve com `Q` e valida que `hintText` nunca fica vazio e `guideTarget` sempre aponta para um ID existente em `IT`/`ST` (ou `{ em }`) tanto de mão vazia quanto segurando peça.

**Validação executada:**
- `node --check` OK nos 5 arquivos alterados.
- `node scripts/validate-catalog.js` — 141/141 modelos OK, 0 desvios de piso, 54/54 poses OK.
- `node testes/rodar.js estresse` — **81/81** (9 ensaios × 9 conferências).
- `node testes/rodar.js comum` — **148/148**.
- `node testes/rodar.js guia` — **12/12** | `efeitos` — **14/14** | `sobreposicao` — **9/9**.
- `node testes/rodar.js "pc.js jogo"` — **12/12** | `cbr.js jogo` — **16/16**.

---

## 2026-12-29 — Frente 4: Tutorial de primeiro acesso (Desktop + Mobile + Pular)

**Contexto:** Evolução do sistema `Primeiros passos` já existente na arquitetura do laboratório para funcionar de forma natural em Desktop e Celular, com opção explícita de pular e retorno limpo à dica do ensaio.

**Alterações aplicadas (5 arquivos):**

- **`engine/assay-runner.js` (`createFirstSteps`)**:
  - Detecção automática de tela de toque (`matchMedia('(pointer: coarse)')`), alternando entre instruções de Desktop (mouse, `W/A/S/D`, `Q`) e Celular (arrastar dedo, botões de direção/postos, toque para pegar/soltar/Devolver).
  - Adicionados `skip()` (encerra imediatamente, salva `edusolos_primeiros = '1'` no `localStorage` e dispara `done(true)`) e `sync()` (zera referência de câmera/posição no `reset()` para teleporte não contar como passo concluído).
  - Adicionado limite de variação de rotação por quadro (`Math.min(0.8, ...)`) para evitar pulo acidental por teleporte.
- **`engine/hud.js` e `engine/hud.css`**:
  - Adicionado botão discreto `Pular` (`.ens-skip`) na barra de dica `.ens-hint`, visível apenas enquanto o tutorial está ativo (`hud.setTutorial(on)`).
- **`engine/assay-shell.js`**:
  - Conectado `onSkipPrimeiros`, `hud.setTutorial(!!pTxt)`, `prim.sync()` em `reset()` e mensagens claras ao concluir (`Pronto! Siga a dica, a seta verde (G) e abra o caderno (C) quando precisar.`) ou pular (`Tutorial pulado. Você pode revê-lo em Menu → Primeiros passos.`).
- **`testes/efeitos.js`**:
  - Adicionadas 2 novas conferências validando exibição do botão `Pular` durante o tutorial, encerramento imediato ao clicar e persistência de `edusolos_primeiros = '1'`.

**Validação executada:**
- `node --check` OK nos 4 arquivos JS alterados.
- `node testes/rodar.js efeitos` — **16/16**.
- `node testes/rodar.js avisos` — **28/28**.
- `node testes/rodar.js estresse` — **81/81** (9 ensaios).

---

## 2026-12-29 — Hotfix TDZ em `lab3d.js`

- **`lab3d.js`**: Movida a declaração `let gone = false;` da linha 781 (após `resize()` e `entrance()`) para o início do bloco (antes de `onFirstAudio`, `kick()` e `resize()`), corrigindo `Uncaught ReferenceError: Cannot access 'gone' before initialization` no navegador.

---

## 2026-12-29 — Ajuste de navegação Laboratório → Bancada (`lab3d.js`)

- **`lab3d.js` (`choose`)**: No nível do laboratório (`st.lv === 'lab'`), clicar em qualquer ponto da bancada (inclusive sobre um equipamento) agora sempre chama `goZone(h.z)` em vez de pular direto para `goTest(h.k)`, alinhando o clique ao destaque de `overId()`. No nível de bancada (`st.lv === 'zone'`), clicar em outra bancada também leva para `goZone(h.z)` em vez de abrir direto um ensaio de outra bancada.

---

## 2026-12-29 — Correções de QA visual (peneira, tátil-visual e LL)

**Contexto:** Correções diretas a partir dos testes manuais do usuário no navegador (4 prints).

**Alterações aplicadas (4 arquivos):**

- **`models/recipientes.js` (`REC.graos`)**:
  - Removido `m.setColorAt()` no `InstancedMesh` compartilhando `o.soilMat`, que fazia os grãos renderizarem pretos na peneira e na bacia.
  - Substituída a distribuição em espiral ordenada do centro para fora (`Math.sqrt((i + 0.5) / n)`) por uma tabela pseudo-aleatória determinística (PRNG) espalhada por todo o disco (`maxR * Math.sqrt(pt.u)`), evitando aglomeração no centro e deixando os grãos bem aleatórios na peneira e na bacia mesmo em pequenas quantidades.
- **`ensaios/tatil/rules.js` (`showPro`)**:
  - Durante a agitação (`st.shaking`), o sedimento sólido do fundo (`pv.sed`) agora fica oculto (`baseH = 0`) em vez de permanecer como bloco fixo (`0,85` a `1,6`).
  - Após agitar (`st.t0 != null`), a camada sedimentada no fundo cresce gradualmente a partir de `0` proporcionalmente a `settled` (`3.15 * settled` na areia, `2.15 * settled` no silte, `1.5 * settled` na argila), refletindo a decantação real.
- **`ensaios/limites/liquidez.js` e `ensaios/limites/guia.js`**:
  - Adicionada parada automática do aparelho (manual ou elétrico) em dois casos de falha: (1) ao atingir `60` golpes sem fechar `13 mm` (pasta seca demais) e (2) ao passar em excesso após fechar `13 mm` (`s.n >= Math.max(45, Math.ceil(s.real * 1.6))`), marcando `s.estourou`, impedindo registrar ponto absurdo (como 157 golpes) e orientando limpar a concha com a espátula e repetir o ponto. Pequenos desvios (1–2 golpes a mais) continuam aceitos normalmente.

**Validação executada:**
- `node --check` OK nos 4 arquivos alterados.
- `node scripts/validate-catalog.js` — 141/141 modelos OK, 0 desvios de piso, 54/54 poses OK.
- `node testes/rodar.js tat` — **55/55**.
- `node testes/rodar.js lim` — **82/82** (`ll1`, `ll2`, `lp`, `fim`, `erros`, `comum`, `estresse`, `jato`).
- `node testes/rodar.js amo` — **60/60**.

## 2026-12-29 — Ajustes de UX: CBR em pé na grelha e compactação por clique no círculo

- **CBR — Corpo de prova em pé para retirar o prato com haste (`ensaios/cbr/scene.js`, `ensaios/cbr/expansao.js`, `testes/cbr.js`)**:
  - Adicionadas posições em pé na grelha (`ESCORRE_PE`) sobre `CB.ESCORRE.topo`.
  - Durante os 15 min de drenagem (`k.esc < GOTA`), o conjunto permanece deitado com a boca inclinada para baixo; ao clicar para tirar o prato com haste (`tiraHaste`), o conjunto se ergue suavemente em pé na grelha antes de abrir a sobrecarga bipartida e retirar a haste, ficando em pé dali em diante (inclusive ao retornar à grelha já escorrido).
  - Atualizada verificação em `testes/cbr.js` confirmando que o corpo de prova termina em pé (`boca.y > 0.99`) após a retirada da haste.
- **Compactação por clique no círculo (`engine/compactar.js`, `engine/assay-shell.js`, `testes/pc.js`)**:
  - Alterada a mecânica de `golpes()` (usada no Proctor e no CBR): clicar ou tocar em qualquer ponto do círculo do molde move o soquete diretamente para o ponto escolhido (respeitando o limite interno `lim()`) e dispara o golpe mesmo em cliques rápidos; manter pressionado continua repetindo golpes e acompanhando o cursor.
  - Adicionado anel tracejado de prévia da mira no mapa SVG e sincronização imediata do cursor (`curX`/`curY` + `drop.aim`) no `pointerdown` em `engine/assay-shell.js` (melhorando cliques rápidos e toque).
  - Atualizados textos do mostrador/aviso e o teste de mira/golpe em `testes/pc.js`.
- **Validação**: `node testes/pc.js` (todas as suítes), `node testes/cbr.js` (todas as suítes) e `node testes/estresse.js` (`pc` e `cbr`) aprovados sem falhas.

## 2026-12-29 — Frente 5: Verificação normativa (A-29), revisão de itens adiados e template para novos ensaios

- **A-29 (`ensaios/sedimentacao/contas.js`) — Verificado na norma**:
  - Conferida a Tabela 2 da **ABNT NBR 7181:2025** (e Tabela F2 da **DNIT 459/2025-ME**): o valor publicado para `35 °C` é literalmente `7,45 × 10⁻⁶ g·s/cm²` (mesmo que o valor físico da água a 35 °C seja ~`7,35`). Mantido `VISC[25] = 7.45` para fidelidade às tabelas oficiais da norma e adicionada nota explicativa no código.
- **A-36 (parcial, `ensaios/picnometro/rules.js`) — Corrigido**:
  - Registrado `h0: S.h` ao iniciar cada dispersor (`dispAnims[d]`); ao finalizar, o relógio avança apenas `Math.max(0, da.h0 + 0.25 - S.h)`, evitando dupla contagem (30 min em vez de 15 min) quando os dois dispersores funcionam em paralelo.
- **Revisão dos demais itens adiados de baixo impacto**:
  - `A-24` (CPs de equipe no CBR), `A-27` (`w1 = 0,09` no Proctor) e `A-30` (`120 g` para solo arenoso na sedimentação): mantidos intencionalmente como parâmetros de calibração do solo padrão (`areia_argilosa`), com orientação de derivação por `SOIL` documentada para futuros ensaios multi-solo.
  - `A-17`, `A-19`, `A-20`: micro-otimizações cosméticas/geométricas sem impacto funcional; manter como melhoria oportunista apenas se houver gargalo real em aparelhos de entrada.
- **Template padrão para novos ensaios (`GUIA_NOVO_ENSAIO.md`, novo)**:
  - Criado guia técnico com estrutura de arquivos, esqueletos prontos (`contas.js`, `scene.js`, `rules.js`, `index.js`), regras de qualidade consolidadas das Frentes 1–4 e checklist mínimo de publicação.
- **Validação**: `node --check` OK; `node testes/sed.js conta` (14/14); `node testes/pic.js` (10/10); `node scripts/validate-catalog.js` (141/141 modelos, 0 desvios de piso); `node testes/estresse.js` (`pic` 9/9 e `sed` 9/9).

## 2026-12-29 — Modo Celular: Joystick virtual, botões de ação e HUD compacto de toque

- **Movimento analógico por joystick (`engine/fps-controller.js`)**:
  - Adicionado `setMove(str, fwd, run)` com suporte a velocidade analógica proporcional ao deslocamento do polegar e corrida automática ao encostar na borda do anel (`mag > 0.88`), mantendo colisão de bancadas e limpeza automática em `clearKeys()`/`enable()`.
- **Joystick, botões contextuais e HUD de celular (`engine/hud.js`, `engine/hud.css`, `index.html`)**:
  - Adicionado `viewport-fit=cover` em `index.html` e suporte a `env(safe-area-inset-*)` no HUD mobile.
  - Ativação automática em telas de toque (`pointer: coarse` ou primeiro toque) + chave manual em **Menu → Na tela → Controles de toque** (salva em `edusolos_mob`), permitindo testar ou alternar inclusive no desktop.
  - **Joystick esquerdo (`.ens-joy`)**: captura de `pointerId`, reset em `pointerup`/`pointercancel`/`blur`, e ocultação automática em vistas de perto (`.perto`), sessões ativas (`.quieto`) e caderno aberto (`.comcad`).
  - **Bloco de ação direito (`.ens-macts`)**: botão principal grande (`Usar` / `Pegar` / `Soltar` / `Segurar`, aceitando toque e segurar) + botões contextuais que só aparecem quando fazem sentido (`Devolver`, `Zoom/Voltar`, `Girar +45°`, `Trocar`).
  - **HUD compacto (`.ens.mob`)**: oculta `<kbd>` de teclado, compacta relógio/peça na mão no topo esquerdo, move o botão do caderno para o topo direito ao lado do Menu, reposiciona dica/postos/avanço sem sobreposição em retrato e paisagem, e adapta o modal **Controles** para instruções de toque.
- **Separação toque vs. arrasto de câmera (`engine/assay-shell.js`)**:
  - Fora da vista de perto, tocar e arrastar na tela gira a câmera sem disparar cliques acidentais nas peças; toques rápidos sem arrasto (`<= 10 px`, `< 380 ms`) continuam acionando normalmente, além do botão dedicado `Usar`.
- **Validação**: `node --check` OK; `testes/efeitos.js` (**21/21**, incluindo 5 novas conferências do modo celular e joystick); `testes/rodar.js comum` (**148/148**); `testes/rodar.js estresse` (**81/81**, 0 ouvintes vazados nos 9 ensaios).

## 2026-12-29 — Redesign completo do HUD mobile (sem rolagem, barra superior unificada e ergonomia de polegar)

- **Barra de locais (`.ens-posts`) removida no modo celular**: eliminada a faixa inferior redundante agora que há joystick livre.
- **Barra superior unificada de 38 px (`engine/hud.css`, `engine/hud.js`)**:
  - Relógio compactado em uma única linha horizontal (`[relógio] 08:30 [Tempo]`), alinhado na mesma altura do Caderno e do Menu no canto direito.
  - Dica movida para o **topo-centro** (entre relógio e caderno/menu em paisagem; logo abaixo da barra em retrato), deixando 100% da bancada desobstruída.
- **Ergonomia de joystick e botões**:
  - Joystick e bloco de ação deslocados para dentro e ligeiramente acima das quinas extremas (`left/right: max(26-28px, 4.5-4.8vw)`, `bottom: max(22px, 6vh)`), na zona natural dos polegares.
- **Modais sem rolagem em celular deitado**:
  - **Menu**: grade horizontal compacta (ações em 2 colunas + Na tela e Som lado a lado), cabendo tudo em 1 tela sem corte.
  - **Caderno**: folha limpa cobrindo a tela (`z-index: 8`, sem vazar o relógio atrás), removido `"C fecha"` e tipografia/espaçamento adensados.
  - **Passar o tempo, Controles, Leitura e Resultado**: compactados para telas baixas de paisagem (`pre` em 6 colunas, margens reduzidas e sem atalhos de teclado).
- **Validação**: `node --check engine/hud.js` OK; `testes/efeitos.js` (**21/21**); `testes/rodar.js estresse` (**81/81**).

## Modo Celular v3 (Redesign HUD Mobile + Correção de Interações + Trava Paisagem)
- **Botões mobile limpos (`engine/hud.js`, `engine/hud.css`, `engine/assay-shell.js`)**: removidos `Girar`, `Zoom` e `Devolver`. Mantido 1 botão principal contextual (`Pegar`, `Usar`, `Beber`, `Agitar`, `Peneirar`, `Esfregar`, `Apertar`, `Soltar`), 1 botão secundário discreto (`Soltar`) apenas quando a peça na mão tem uso principal + opção de pousar na bancada, e `Trocar` quando há 2+ peças na mão.
- **Devolução na pílula do item (`engine/hud.js`, `engine/hud.css`)**: no celular, a ficha do item na mão vira uma pílula dark-glass compacta abaixo do relógio com ícone `↩`; tocar nela devolve qualquer item (inclusive itens `noDrop` como torrão, punhado, papel-filtro e bolinha) ao lugar de origem.
- **Café e itens de uso na mão (`engine/coffee.js`, `engine/assay-shell.js`)**: corrigido `coffee.labelFor()` para exibir `Beber café` quando a xícara tem café; 1 toque em `Beber` no celular já bebe direto; corrigido `GEST.*.move` para funcionar com `pointermove` em telas de toque.
- **Visual mobile na identidade do EduSolos (`engine/hud.css`)**: dark-glass `#0d1519` + amarelo `#ffc83d` unificado em relógio, pílula da mão, caderno, menu, dica fina no topo-centro, joystick e botões; corrigidos conflitos de `@media (max-width:760px)` (`min-height: 560px`), posição do botão `Dica` e tamanho dos mostradores (`ens-gauge` / `ens-dose`) em paisagem baixa; rótulo redundante da mira ocultado quando mostra apenas `Soltar`/`Beber` no vazio.
- **Trava paisagem no laboratório + Hub 3D responsivo (`engine/hud.js`, `engine/hud.css`, `engine/assay-shell.js`, `lab3d.css`)**: aviso automático para girar o celular quando um ensaio está aberto em retrato (com tentativa de `screen.orientation.lock('landscape')`), mantendo o Hub 3D adaptado tanto para retrato quanto para paisagem.
- **Textos adaptados para toque (`engine/hud.js`)**: instruções de teclado/mouse (`Segure o clique`, `Clique`, `Q devolve`, `Esc ou botão direito`) convertidas automaticamente para linguagem de toque no modo celular.
- **Validação**: `testes/efeitos.js` (24/24), `testes/rodar.js comum` (148/148) e `testes/rodar.js estresse` (81/81).

## 2026-12-30 — Celular e tablet: toque pelo aparelho, virada automática, modo de gráficos e correções da auditoria

Girar a peça ao pousar e aproximar (vista de perto) continuam fora do toque, de propósito.

- **Toque só em celular e tablet (`engine/hud.js`, `engine/assay-shell.js`)**: o modo de toque segue o aparelho (`pointer: coarse`). Saiu a chave **Menu → Na tela → Controles de toque** e a preferência `edusolos_mob` (apagada ao abrir). Num notebook com tela de toque, tocar na tela não liga mais o joystick.
- **Virada automática, também em tablets (`engine/interaction.js`)**: ao abrir o ensaio no celular ou tablet, pede a tela cheia no mesmo toque e trava em paisagem (`screen.orientation.lock`), destravando ao sair. Onde a trava não existe (iPhone e iPad), o aviso de girar continua cobrindo a tela em pé.
- **Modo de gráficos (`engine/graficos.js`, novo; Menu → Gráficos)**: Auto, Leve, Médio e Alto, para computador e celular, guardado em `edusolos_graficos`. Cada nível define resolução, sombras (simples ou suaves), tamanho dos mapas de sombra e limite de quadros (30 no celular em Leve e Médio, 60 em Alto). O Automático começa em Médio no celular e Alto no computador, mede 4 s de cada ensaio e desce um nível (até dois) quando os quadros ficam abaixo de 75% da meta; o nível aprendido fica em `edusolos_graficos_auto` e o ensaio avisa uma vez. Substitui a **Nitidez alta** (`io.nitidez` segue como atalho para Alto). A vista geral (`lab3d.js`) usa o mesmo nível. O antialias continua ligado em todos os níveis, porque só muda ao recriar o renderizador.
- **Limite de quadros (`engine/assay-runner.js`)**: o quadro que chega antes do limite é pulado inteiro, e o seguinte recebe o tempo todo, então as animações levam o mesmo tempo.
- **Etapas no celular (`engine/hud.js`, `engine/hud.css`)**: pílula "Etapa n de m" embaixo do relógio; tocar abre a lista por cima e fecha no mesmo toque. Leitor de tela anuncia só a troca de etapa; a dica deixou de ser região viva.
- **Textos de toque**: primeiros passos reescritos para joystick, botão Pegar/Soltar e pílula da peça (`engine/assay-runner.js`); `mobTxt` tira qualquer letra de tecla entre parênteses e troca "mouse" por "dedo"; a legenda da lupa do tátil também (`ensaios/tatil/lupa.js`). Ao fechar o menu no celular não aparece mais "Toque na tela para voltar a olhar em volta". A lista de controles do celular inclui o "Segurar o botão" próprio de cada ensaio.
- **Som (`engine/sound.js`, `lab3d.js`, `engine/assay-shell.js`)**: o som acorda também no `pointerup` e no `click` (o `pointerdown` do dedo não libera áudio no iOS); `navigator.audioSession.type = 'playback'` no Safari 17+; `pagehide` silencia.
- **Tela pequena (`engine/hud.css`, `lab3d.css`, `index.html`)**: área de toque ampliada (sem mudar o desenho) em Menu, Caderno, × da dica, Pular, Tempo, pílulas; chaves e ações do menu com 40 px; mostradores no alto em paisagem baixa, longe do bloco de botões; setas da vista geral respeitam a safe area; página inicial deitada sem rolar, com a faixa numa linha.
- **Outros**: o verbo do botão de ação aceita `act` vindo da regra (`lb.act` ou `hk.act`), com o texto do rótulo como reserva; pré-carga dos ensaios pulada com economia de dados ou rede 2G/3G; joystick com descrição para leitor de tela.
- **Testes**: `testes/som.js` com `removeEventListener` no documento falso; `testes/efeitos.js` confere gráficos, Automático, toque num computador, pílula de etapas e textos de toque; `testes/tela.js` expõe o canvas.
- **Validação**: `node testes/rodar.js`, 902 conferências, tudo certo.
- **Ajustes finais de integração**: área de toque das pílulas `Etapa` e peça na mão ajustada para `top/bottom: -2px` (sem sobreposição no `gap: 5px`), menu mobile compactado em `max-height: 460px` para caber em telas de 360 px sem rolar, e regex de atalhos em `mobTxt` restrita às teclas reais do jogo (`Q, C, E, F, G, V, R, X, T`).

## 2026-12-29 — HUD do celular refeito e correções da análise

- **HUD (`engine/hud.css`, `engine/hud.js`, `engine/assay-shell.js`)**: as medidas saem de poucas variáveis (`--tq`, `--fm`, `--bt`, `--jy`) que crescem do celular ao tablet; alvos de 44 px ou mais e letra de 13 px ou mais. Relógio inteiro abre o tempo; etapa ("3/10") e dica numa faixa só; o nome da peça da mão fica em cima do botão de agir; Voltar no lugar do joystick; mapa dos golpes grande, à direita.
- **Joystick**: a área toda responde, e o anel vai até o polegar, com folga no meio. Toque curto ali vale para a peça embaixo do dedo.
- **Toque**: pega o que está embaixo do dedo, e não a mira do centro. Dedo parado numa peça de segurar começa o gesto. Soltar outro dedo não larga o que o botão segura. Vibração curta no Android.
- **Vistas de perto**: o texto mandava "segurar o botão" com o botão escondido. Agora `SYS.sessions().comoToca()` diz se é botão, dedo na tela ou nada, e o HUD e o texto acompanham.
- **Gráficos no Automático**: começa no Médio; desce na hora; com folga, sobe um nível na abertura do ensaio seguinte (no celular, até o Médio). O nível reprovado fica três dias de fora, e escolher Automático no menu recomeça do zero.
- **Speedy**: leitura fora da curva aparece vazia no caderno, e não como 0,0 %.
- **Guias**: `GUIA_NOVO_ENSAIO.md` entrou em `GUIA-CRIACAO-ENSAIOS.md` (seção 16) e saiu; o ensaio completo de exemplo já está na seção 3.
- **Recorte da tela (`engine/interaction.js`)**: `viewport-fit=cover` entra só com o ensaio aberto e sai com ele, para não mexer nas outras páginas do app.
- **No app**: `engine/graficos.js` em `Laboratorio3D.jsx`.

## 2026-12-30 — Laboratório só em computador e notebook

- **Aviso (`engine/aparelho.js`, `lab3d.css`)**: celular e tablet recebem um aviso com o endereço e o botão de enviar ou copiar o link. No app ele aparece antes de baixar o 3D. Notebook com tela de toque entra; tablet, só com mouse e num navegador que prende o ponteiro.
- **Saiu**: joystick, botões de toque, textos adaptados, trava de paisagem, barra de postos e os estilos deles. A última versão com o modo celular está no commit `24acd09` do repositório.
- **Ficou**: modo de gráficos, primeiros passos com Pular, golpe por clique no mapa, anúncio de etapa para leitor de tela e as correções da auditoria.
