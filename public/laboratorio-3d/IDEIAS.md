# Ideias e Backlog — EduSolos Lab3D

Registro contínuo de funcionalidades, melhorias de UX e detalhes de imersão planejados para o laboratório 3D.

---

## 1. Popup de próximo ensaio ao finalizar
- **Ideia**: ao concluir um ensaio, o resumo final (`hud.showResult`) exibe um botão para iniciar diretamente o próximo ensaio na sequência (`amo → tat → umi`), sem precisar voltar manualmente ao menu/maquete.
- **Base técnica pronta**:
  - `ensaios/registry.js`: definir ordem/`next` entre ensaios (`EduSolosAssays.nextOf(id)`).
  - `engine/hud.js`: adicionar botão opcional `onNext` / `nextLabel` em `showResult`.
  - `engine/assay-runner.js` + `lab3d.js`: encadear saída do ensaio atual com `REG.load(nextId)` + `enterTest(nextId)` com cortina de transição.

## 2. Guia visual 3D (setinha verde translúcida flutuante, desativável)
- **Ideia**: marcador 3D em formato de seta verde translúcida apontando para baixo e flutuando acima do objeto/estação do próximo passo. Pode ser ativado/desativado pelo jogador.
- **Base técnica planejada**:
  - Malha única leve (`ConeGeometry` + haste `CylinderGeometry` em `MeshBasicMaterial` transparente `#22c55e`, `depthWrite: false`, `castShadow = false`) criada no `engine/assay-runner.js`.
  - Cada `rules.js` expõe `guideTarget(held)` devolvendo a chave de item/estação do próximo passo (ou destino quando já está segurando algo).
  - Toggle no menu (`Esc`) + atalho de teclado (ex.: `G`), persistido em `localStorage` (com `try/catch` para `file://`), respeitando `prefers-reduced-motion`.

## 3. Garrafa de café + xícara interativa (easter egg / imersão)
- **Status**: **CONCLUÍDO** (garrafa térmica bege + pires + xícara branca emborcada nos 3 ensaios e no `studio.html`).
- **Implementado**:
  - Modelos canônicos em `models/recipientes.js`: `garrafa_cafe` (base preta, alça lateral, rolha roscada, tampa-copo externa e `socket_bico`), `pires_cafe` e `xicara_cafe` (com `cafe` interno dinâmico, `opt.upsideDown` e `socket_boca`).
  - Pose `xicara` em `engine/poses.js` e sons em `engine/sound.js`.
  - Controlador compartilhado `engine/coffee.js`: pegar/desvirar xícara, tirar tampa externa, desenroscar rolha, servir café com jato + vapor, beber (clique no vazio ou tecla `B`, 3 goles), fechar rolha/tampa, soltar em qualquer ponto livre da bancada (`DROPS`) e devolver emborcada ao pires (`Q`).

## 4. Colisão e áreas de inserção (`DROPS`) nas bancadas
- **Status**: **CONCLUÍDO**
- **O que foi corrigido**:
  1. `ensaios/tatil/scene.js` e `ensaios/umidade/scene.js` agora derivam `DROPS` da largura real de `LR.benches.frente` (**`450 cm`**, `x0: 4, x1: 446, y0: 6, y1: 86`), liberando os `120 cm` que antes ficavam bloqueados e toda a profundidade do tampo.
  2. `collectObstacles()` em `engine/interaction.js` passou a incluir `LR.benches.estufa` quando `LR.hasStaticOven` está ativo (além de `sc.extraObstacles` para obstáculos futuros).
  3. `resolveOnSurface()` agora centraliza com segurança quando `minX > maxX` ou `minY > maxY` (evita deixar itens fora da borda).
  - *Próximo passo futuro*: incluir `bancada_esquerda` e outras superfícies de `LR.surfaces` quando entrar a xícara de café ("deixar em qualquer lugar").

## 5. Feedback visual e "game feel"
- **Silhueta *ghost* antes de soltar**: ao segurar um objeto e mirar na bancada, contorno verde (cabe) ou vermelho (colide) com o tamanho exato do *footprint* do item.
- **Relógio de parede vivo**: ponteiros giram de verdade conforme o tempo virtual avança (`R`/`T`).
- **Luz do sol acompanhando as horas**: pular horas altera o ângulo e a cor da luz solar (manhã → tarde → noite/luz fria).
- **Check animado no quadro branco**: a cada etapa concluída, um risco/✓ é marcado no quadro branco da sala 3D.
- **Indicador discreto para itens extras**: contorno sutil ou ícone pequeno em objetos interativos extras (café, etc.) para não confundir com itens do ensaio.
- **Animação *snap* no agitador**: ao encaixar fundo → peneiras → tampa e girar os manípulos estrelados, encaixe com leve *snap* e clique metálico.

## 6. Mecânicas e interações de bancada
- **Girar objeto na mão (`E` / scroll)** antes de soltar na bancada (alinhar frigideira, espátula, peneira, caderno ou xícara).
- **Empilhar / encaixar manualmente** peças compatíveis (ex.: cápsulas, peneiras em sequência + tampa por cima antes de travar).
- **Largar em qualquer superfície** (`LR.surfaces`, incluindo bancada da esquerda e outras bancadas livres).
- **Inspecionar / girar na mão** (aproximar o item da câmera para ler rótulo, manômetro ou malha da peneira).
- **Agachar (`Ctrl`)** para ler visores e menisco nas provetas na altura dos olhos.
- **Abertura/fechamento manual de tampas e portas** (desenroscar Speedy/frasco de álcool, abrir estufa e dessecador).
- **Botões físicos interativos nos equipamentos**: clicar direto em *TARE* da balança, *MIN/HZ* do agitador ou liga/desliga do fogareiro/estufa.
- **Cronômetro físico de bancada**: pegar e acionar o cronômetro 3D para marcar tempos de espera.
- **Limpeza entre usos**: espátula, placa de vidro ou mão de gral ficam empoeirados após uso e podem ser limpos na pia/pano.
- **Atalho "Organizar bancada"** no menu (`Esc`) para devolver itens soltos aos lugares iniciais com animação de *glide*.

