# EduSolos: laboratório de ensaios em 3D

Versão 7 (19/12/2026). Esta é a versão que você reorganizou no artefato "EduSolos: Ensaiar com o laboratório 3D": um motor comum (`engine/`), um registro de ensaios (`ensaios/registry.js`) e uma pasta por ensaio. Dois ensaios jogáveis: 1 Amostragem e preparação (`amo`) e 2 Identificação tátil-visual (`tat`).

## 1. Arquivos

| Arquivo | O que faz |
|---|---|
| `index.html` | A tela Ensaiar inteira (cabeçalho, faixa de abertura e o laboratório). Mostra a ordem de carga dos scripts. |
| `three.min.js` | Three.js r128, para abrir sem internet. O `index.html` do artefato usa o CDN do cdnjs. |
| `world.js` | O laboratório e o campo: kit de peças, vista geral, zonas, mesas. Define `buildLab`. |
| `lab3d.js` + `lab3d.css` | `EduLab3D.mount(elemento, opções)`: monta a vista geral, a navegação por sala e por ensaio e abre os ensaios do registro. |
| `engine/` | O que todos os ensaios usam igual (seção 3). |
| `ensaios/registry.js` | Lista dos ensaios jogáveis (seção 4). |
| `ensaios/amo/`, `ensaios/tat/` | Um ensaio por pasta: `scene.js` (cena), `rules.js` (regras puras), `notebook.js` (caderno e resumo) e `index.js` (orquestrador). O `tat` tem ainda `lupa.js`. |

Abra o `index.html` por um servidor local (`npx serve`). Em `file://` os ensaios carregados sob demanda podem falhar.

## 2. Usar em outra página

Ordem dos scripts (a mesma do `index.html`): `three.min.js`, `world.js`, `engine/soil.js`, `mats.js`, `models.js`, `fps-controller.js`, `anim-engine.js`, `interaction.js`, `sound.js`, `hud.js`, `ensaios/registry.js` e, por último, `lab3d.js`. Folhas de estilo: `lab3d.css` e `engine/hud.css`.

```js
const lab = EduLab3D.mount(elemento, { fill: true });
lab.destroy();
```

- `fill: true`: o palco ocupa a altura do pai, sem proporção fixa, e o ensaio aberto cobre a janela (tela cheia do navegador; se for negada, cobre por CSS em `.stage.lab3d.fill.ens-on`).
- `soil: { cor }` e `lab.setSoil(cor)`: cor do solo da vista geral. Na tela Ensaiar não são usados: cada ensaio traz o solo dele.
- `lab.entrance()`: repete a animação de entrada.
- `destroy()`: para o desenho, tira os ouvintes, fecha os ensaios abertos (`destroy()` de cada um) e libera a memória.
- O registro carrega os arquivos de cada ensaio pelo endereço da página (`ensaios/amo/scene.js`...). Se a página não estiver na pasta do laboratório, troque os endereços em `files` antes de montar. O `Laboratorio3D.jsx` do React faz isso.

## 3. Motor (`engine/`)

| Arquivo | Papel |
|---|---|
| `soil.js` | Catálogo de solos (cor, umidade natural e higroscópica, massa seca, peneiras, LL, LP, Gs, o que se sente na tátil-visual) e as contas de lote. Só `areia_argilosa` está conferido; os outros são valores de exemplo coerentes. |
| `mats.js` | Materiais e texturas desenhadas em canvas, sem imagens. Cores em sRGB, convertidas para linear; o renderizador sai em sRGB. |
| `models.js` | Peças de bancada comuns (sala, bancada, formas simples). Coordenadas em cm: x ao longo da bancada, y em profundidade (0 = parede), z para cima. O Three.js usa (x, z, y). |
| `fps-controller.js` | Câmera em primeira pessoa: WASD, mouse preso (PointerLock), colisão e toque. Cada ensaio passa os próprios limites e trechos da bancada. |
| `anim-engine.js` | Animações por tempo, fluxo de grãos e o objeto na mão. |
| `interaction.js` | O que todo ensaio faz ao entrar, mirar e sair: tela cheia com a trava do Esc, ouvintes que o `destroy()` tira de uma vez, tamanho do palco, raios da mira. |
| `hud.js` + `hud.css` | Interface por cima da cena: mira, rótulo, dica, menu (controles, dica, passo a passo, tela cheia, som, reiniciar, sair), caderno, relógio, ficha do que está na mão, lupa das balanças e resumo. |
| `sound.js` | Sons gerados no navegador (materiais, sala, música). Só ligam depois do primeiro clique. |

## 4. Registro de ensaios

`ensaios/registry.js` diz quais ensaios são jogáveis. Cada entrada tem:

- `n`: nome do ensaio.
- `files`: scripts do ensaio, em ordem; vêm em segundo plano logo depois que a página abre.
- `factory`: nome da função global que o último script define. Ela recebe `{ T, B, kit, bb, renderer, stage, reduce, soilConfig }` e devolve `{ enter, exit, destroy }`.
- `soilConfig`: o solo do ensaio. `padrao` (um solo curado), `conjunto` (vários ao mesmo tempo, como as amostras A, B e C do ensaio 2) ou `filtrado` (a pessoa escolhe entre alguns).

Para pôr um ensaio novo: criar `ensaios/<id>/` com os quatro arquivos, registrar aqui com o mesmo id de `TESTS` em `lab3d.js` e pronto. O botão "Fazer o ensaio" aparece só para os ensaios registrados.

## 5. Lista de ensaios (`TESTS` em `lab3d.js`)

16 ensaios em 5 salas: Preparação da amostra (amostragem e preparação, identificação tátil-visual, umidade por métodos rápidos), Caracterização (massa específica dos grãos, peneiramento, sedimentação, limites de liquidez e plasticidade), Compactação (Proctor, ISC), Água, deformação e resistência (permeabilidade, adensamento, expansão e colapso, cisalhamento direto) e No campo (SPT, frasco de areia, instrumentação). Os documentos em `documentos/` falam em 18 ensaios; a diferença está nas decisões de reunir ensaios, ainda não passadas para os documentos.

## 6. Ensaio 1, Amostragem e preparação (NBR 6457:2024)

Pesar cápsulas, pegar o solo úmido, estufa a 105–110 °C por 16 a 24 h, esfriar no dessecador e pesar de novo; secar ao ar, destorroar, repartir no repartidor e peneirar. Passo a passo, caderno com os números e relógio que corre e pode ser acelerado. O fluxo e as regras estão em `ensaios/amo/rules.js`.

## 7. Ensaio 2, Identificação tátil-visual

Três amostras cegas (A, B e C): arenoso, siltoso e argiloso, em ordem sorteada. Cinco testes feitos com as mãos, a partir do vídeo da UFOP: cor e aspecto, tato no punhado esfregado (vista ampliada em `lupa.js`, com medidor de resistência), plasticidade e dilatância na placa, resistência do torrão seco e sedimentação na proveta. A pessoa anota o que observou e, no fim, classifica cada amostra no caderno. O que cada solo faz em cada teste está em `PROPS` de `ensaios/tat/rules.js`.

## 8. Controles

WASD anda; clique pega e usa; segurar o clique destorroa, peneira ou esfrega; botão direito chega perto; Q devolve ao lugar; C abre o caderno; R passa o tempo; 1 a 4 avançam 10 min, 1 h, 6 h e 24 h; F tela cheia; Esc abre o menu. No celular, os controles de toque do `fps-controller.js`.

## 9. Pendências

- A faixa da tela Ensaiar diz "16 ensaios"; os documentos dizem 18. Conferir qual vale.
- O catálogo de solos ainda não foi conferido, a não ser a areia argilosa.
- Testar em celular real e em notebook simples (desempenho, mouse preso e tela cheia).
- Os ensaios 3 a 16 aparecem na vista geral, mas ainda não são jogáveis.
- `.stage` e `.ens-*` são classes globais de `lab3d.css` e `engine/hud.css`. Se o site já usa `.stage`, renomear.
